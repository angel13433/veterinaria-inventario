<?php

namespace App\Http\Controllers;

use App\Models\BitacoraSistema;
use App\Models\Categoria;
use App\Models\Insumo;
use App\Models\MovimientoInventario;
use App\Models\ProyectoCoordinacion;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class InsumoWebController extends Controller
{
    private const CACHE_TTL = 1800; // 30 minutos; se invalida en cada mutación

    /**
     * Limpia las cachés locales tras cualquier mutación de inventario, proyectos o movimientos.
     */
    private function clearInventoryCaches(): void
    {
        Cache::forget('dashboard_payload_v1');
        Cache::forget('header_alerts_v1');
        Cache::forget('insumos_index_v1');
        Cache::forget('insumos_select_v1');
        Cache::forget('movimientos_page_1_v1');
        Cache::forget('proyectos_index_v1');
        Cache::forget('proyectos_select_v1');
        Cache::forget('categorias_list_v1');
        Cache::forget('vinculacion_payload_v1');
        Cache::forget('reportes_payload_v1');
    }

    /**
     * Dashboard general con estilo e indicadores base (UPTP "Juan de Jesús Montilla").
     */
    public function dashboard(): Response
    {
        $payload = Cache::remember('dashboard_payload_v1', self::CACHE_TTL, function () {
            $insumoStats = Insumo::selectRaw("
                COUNT(*) as total_insumos,
                COUNT(*) FILTER (WHERE stock_actual <= stock_minimo) as bajo_stock,
                COUNT(*) FILTER (WHERE requiere_refrigeracion = true) as refrigerados,
                COUNT(*) FILTER (WHERE fecha_vencimiento IS NOT NULL AND fecha_vencimiento <= ?) as por_vencer
            ", [now()->addDays(45)->toDateString()])->first();

            $proyectoStats = ProyectoCoordinacion::selectRaw("
                COUNT(*) as total_proyectos,
                COUNT(*) FILTER (WHERE estado = 'activo') as proyectos_activos
            ")->first();

            $movStats = MovimientoInventario::selectRaw("
                COUNT(*) FILTER (WHERE tipo IN ('salida', 'asignacion_proyecto')) as prestamos_vigentes,
                COUNT(*) FILTER (WHERE EXTRACT(MONTH FROM fecha_movimiento) = ? AND EXTRACT(YEAR FROM fecha_movimiento) = ?) as movimientos_mes
            ", [now()->month, now()->year])->first();

            $totalCategorias = Cache::remember('categorias_count_v1', self::CACHE_TTL, fn () => Categoria::count());

            $insumosBajoStock = (int) ($insumoStats->bajo_stock ?? 0);
            $proximosAVencer = (int) ($insumoStats->por_vencer ?? 0);
            $refrigerados = (int) ($insumoStats->refrigerados ?? 0);

            // Solo proyectos en ejecución real ('activo')
            $proyectosRecientes = ProyectoCoordinacion::select('id', 'nombre', 'codigo', 'responsable', 'ubicacion', 'estado', 'created_at')
                ->where('estado', 'activo')
                ->orderBy('created_at', 'desc')
                ->take(5)
                ->get();

            $ultimosMovimientos = MovimientoInventario::select('id', 'insumo_id', 'proyecto_coordinacion_id', 'tipo', 'cantidad', 'fecha_movimiento')
                ->orderBy('fecha_movimiento', 'desc')
                ->take(20)
                ->get();

            $insumosParaTransaccion = Insumo::select('id', 'nombre', 'codigo_sku', 'stock_actual', 'unidad_medida')
                ->orderBy('nombre', 'asc')
                ->get();

            $proyectosParaTransaccion = ProyectoCoordinacion::select('id', 'nombre', 'codigo', 'responsable', 'ubicacion')
                ->orderBy('nombre', 'asc')
                ->get();

            $alertas = [
                [
                    'id' => 1,
                    'title' => 'Insumos en stock crítico',
                    'detail' => "{$insumosBajoStock} insumos están en o por debajo de su stock mínimo",
                    'tone' => $insumosBajoStock > 0 ? 'red' : 'green',
                ],
                [
                    'id' => 2,
                    'title' => 'Cadena de frío activa',
                    'detail' => "{$refrigerados} productos biológicos refrigerados",
                    'tone' => 'green',
                ],
                [
                    'id' => 3,
                    'title' => 'Próximos a vencer',
                    'detail' => "{$proximosAVencer} insumos con vencimiento dentro de 45 días",
                    'tone' => 'amber',
                ],
            ];

            return [
                'metrics' => [
                    'total_insumos' => (int) ($insumoStats->total_insumos ?? 0),
                    'insumos_bajo_stock' => $insumosBajoStock,
                    'total_categorias' => (int) $totalCategorias,
                    'proyectos_activos' => (int) ($proyectoStats->proyectos_activos ?? 0),
                    'total_proyectos' => (int) ($proyectoStats->total_proyectos ?? 0),
                    'prestamos_vigentes' => (int) ($movStats->prestamos_vigentes ?? 0),
                    'movimientos_mes' => (int) ($movStats->movimientos_mes ?? 0),
                    'alertas_epidemiologicas' => $insumosBajoStock + $proximosAVencer,
                ],
                'proyectos_recientes' => $proyectosRecientes->toArray(),
                'ultimos_movimientos' => $ultimosMovimientos->toArray(),
                'insumos_select' => $insumosParaTransaccion->toArray(),
                'proyectos_select' => $proyectosParaTransaccion->toArray(),
                'alertas' => $alertas,
            ];
        });

        return Inertia::render('Dashboard/Index', $payload);
    }

    /**
     * Muestra el catálogo principal de insumos.
     */
    public function index(Request $request): Response
    {
        $hasFilters = $request->filled('categoria_id') || $request->filled('search') || $request->filled('estado');

        $fetchInsumos = function () use ($request) {
            $query = Insumo::with('categoria:id,nombre,slug')->orderBy('nombre', 'asc');

            if ($request->filled('categoria_id')) {
                $query->where('categoria_id', $request->input('categoria_id'));
            }
            if ($request->filled('search')) {
                $search = $request->input('search');
                $query->where(function ($q) use ($search) {
                    $q->where('nombre', 'ilike', "%{$search}%")
                      ->orWhere('codigo_sku', 'ilike', "%{$search}%")
                      ->orWhere('principio_activo', 'ilike', "%{$search}%")
                      ->orWhere('lote_actual', 'ilike', "%{$search}%");
                });
            }
            if ($request->filled('estado')) {
                $query->where('estado', $request->input('estado'));
            }

            return $query->get()->map(function ($insumo) {
                return [
                    'id' => $insumo->id,
                    'categoria_id' => $insumo->categoria_id,
                    'codigo_sku' => $insumo->codigo_sku,
                    'nombre' => $insumo->nombre,
                    'descripcion' => $insumo->descripcion,
                    'principio_activo' => $insumo->principio_activo,
                    'presentacion' => $insumo->presentacion,
                    'unidad_medida' => $insumo->unidad_medida,
                    'stock_actual' => (float) $insumo->stock_actual,
                    'stock_minimo' => (float) $insumo->stock_minimo,
                    'precio_unitario_estimado' => (float) $insumo->precio_unitario_estimado,
                    'lote_actual' => $insumo->lote_actual,
                    'fecha_vencimiento' => $insumo->fecha_vencimiento ? $insumo->fecha_vencimiento->format('Y-m-d') : null,
                    'estado' => $insumo->estado,
                    'requiere_refrigeracion' => (bool) $insumo->requiere_refrigeracion,
                    'temperatura_almacenamiento' => $insumo->temperatura_almacenamiento,
                    'observaciones' => $insumo->observaciones,
                    'es_stock_bajo' => (float) $insumo->stock_actual <= (float) $insumo->stock_minimo,
                    'categoria' => $insumo->categoria ? [
                        'id' => $insumo->categoria->id,
                        'nombre' => $insumo->categoria->nombre,
                    ] : null,
                ];
            })->values()->all();
        };

        $insumos = $hasFilters
            ? $fetchInsumos()
            : Cache::remember('insumos_index_v1', self::CACHE_TTL, $fetchInsumos);

        $insumosCol = collect($insumos);
        $categorias = Cache::remember('categorias_list_v1', self::CACHE_TTL, fn () => Categoria::select('id', 'nombre')->orderBy('nombre', 'asc')->get()->toArray());
        $proyectos = Cache::remember('proyectos_select_v1', self::CACHE_TTL, fn () => ProyectoCoordinacion::select('id', 'nombre', 'codigo')->orderBy('nombre', 'asc')->get()->toArray());

        return Inertia::render('Insumos/Index', [
            'insumos' => $insumos,
            'categorias' => $categorias,
            'proyectos' => $proyectos,
            'filters' => [
                'search' => $request->input('search', ''),
                'categoria_id' => $request->input('categoria_id', null),
                'estado' => $request->input('estado', null),
            ],
            'stats' => [
                'total_insumos' => $insumosCol->count(),
                'stock_critico' => $insumosCol->where('es_stock_bajo', true)->count(),
                'cadena_frio' => $insumosCol->where('requiere_refrigeracion', true)->count(),
            ],
        ]);
    }

    /**
     * Guarda un nuevo insumo en PostgreSQL y registra en la bitácora integral.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'categoria_id' => 'required|exists:categorias,id',
            'codigo_sku' => 'required|string|max:60|unique:insumos,codigo_sku',
            'nombre' => 'required|string|max:180',
            'descripcion' => 'nullable|string',
            'principio_activo' => 'nullable|string|max:150',
            'presentacion' => 'nullable|string|max:100',
            'unidad_medida' => 'required|string|max:30',
            'stock_actual' => 'required|numeric|min:0',
            'stock_minimo' => 'required|numeric|min:0',
            'precio_unitario_estimado' => 'nullable|numeric|min:0',
            'lote_actual' => 'nullable|string|max:80',
            'fecha_vencimiento' => 'nullable|date',
            'estado' => 'required|in:disponible,por_agotar,agotado,vencido,inactivo',
            'requiere_refrigeracion' => 'boolean',
            'temperatura_almacenamiento' => 'nullable|string|max:50',
            'observaciones' => 'nullable|string',
        ]);

        $insumo = Insumo::create($validated);

        if ((float)$insumo->stock_actual > 0) {
            $user = User::first();
            MovimientoInventario::create([
                'insumo_id' => $insumo->id,
                'user_id' => $user?->id,
                'tipo' => 'entrada',
                'cantidad' => $insumo->stock_actual,
                'stock_anterior' => 0,
                'stock_posterior' => $insumo->stock_actual,
                'lote' => $insumo->lote_actual,
                'fecha_vencimiento_lote' => $insumo->fecha_vencimiento,
                'motivo' => 'Inventario Inicial',
                'fecha_movimiento' => now(),
                'observaciones' => 'Registro de inventario inicial al dar de alta el insumo',
            ]);
        }

        BitacoraSistema::registrar(
            'inventario',
            'crear',
            "Se registró el insumo {$insumo->nombre} (SKU: {$insumo->codigo_sku}) con stock inicial {$insumo->stock_actual} {$insumo->unidad_medida}.",
            'Insumo',
            $insumo->id,
            ['sku' => $insumo->codigo_sku, 'stock' => $insumo->stock_actual, 'estado' => $insumo->estado],
            $request->ip()
        );

        $this->clearInventoryCaches();

        return redirect()->back()->with('success', "Insumo {$insumo->nombre} creado correctamente.");
    }

    /**
     * Actualiza un insumo existente y registra en la bitácora integral.
     */
    public function update(Request $request, Insumo $insumo)
    {
        $validated = $request->validate([
            'categoria_id' => 'required|exists:categorias,id',
            'codigo_sku' => 'required|string|max:60|unique:insumos,codigo_sku,' . $insumo->id,
            'nombre' => 'required|string|max:180',
            'descripcion' => 'nullable|string',
            'principio_activo' => 'nullable|string|max:150',
            'presentacion' => 'nullable|string|max:100',
            'unidad_medida' => 'required|string|max:30',
            'stock_minimo' => 'required|numeric|min:0',
            'precio_unitario_estimado' => 'nullable|numeric|min:0',
            'lote_actual' => 'nullable|string|max:80',
            'fecha_vencimiento' => 'nullable|date',
            'estado' => 'required|in:disponible,por_agotar,agotado,vencido,inactivo',
            'requiere_refrigeracion' => 'boolean',
            'temperatura_almacenamiento' => 'nullable|string|max:50',
            'observaciones' => 'nullable|string',
        ]);

        $estadoAnterior = $insumo->estado;
        $insumo->update($validated);

        $notaEstado = $estadoAnterior !== $insumo->estado
            ? " (Estado: {$estadoAnterior} → {$insumo->estado})"
            : '';

        BitacoraSistema::registrar(
            'inventario',
            'actualizar',
            "Se actualizó la ficha del insumo {$insumo->nombre} (SKU: {$insumo->codigo_sku}){$notaEstado}.",
            'Insumo',
            $insumo->id,
            ['sku' => $insumo->codigo_sku, 'estado' => $insumo->estado],
            $request->ip()
        );

        $this->clearInventoryCaches();

        return redirect()->back()->with('success', "Insumo {$insumo->nombre} actualizado con éxito.");
    }

    /**
     * Elimina (soft delete) un insumo y registra en la bitácora integral.
     */
    public function destroy(Request $request, Insumo $insumo)
    {
        $nombre = $insumo->nombre;
        $sku = $insumo->codigo_sku;
        $id = $insumo->id;

        $insumo->delete();

        BitacoraSistema::registrar(
            'inventario',
            'eliminar',
            "Se dio de baja el insumo {$nombre} (SKU: {$sku}).",
            'Insumo',
            $id,
            ['sku' => $sku],
            $request->ip()
        );

        $this->clearInventoryCaches();

        return redirect()->back()->with('success', "Insumo {$nombre} eliminado correctamente.");
    }

    /**
     * Registra un movimiento de inventario, actualiza el stock y registra en bitácora integral.
     */
    public function storeMovimiento(Request $request)
    {
        $validated = $request->validate([
            'insumo_id' => 'required|exists:insumos,id',
            'tipo' => 'required|in:entrada,salida,ajuste_positivo,ajuste_negativo,asignacion_proyecto,devolucion',
            'cantidad' => 'required|numeric|gt:0',
            'proyecto_coordinacion_id' => 'nullable|exists:proyectos_coordinacion,id',
            'motivo' => 'required|string|max:200',
            'comprobante_referencia' => 'nullable|string|max:100',
            'lote' => 'nullable|string|max:80',
            'fecha_vencimiento_lote' => 'nullable|date',
            'observaciones' => 'nullable|string',
        ]);

        $user = User::first();

        DB::transaction(function () use ($validated, $user, $request) {
            $insumo = Insumo::lockForUpdate()->findOrFail($validated['insumo_id']);
            $stockAnterior = (float) $insumo->stock_actual;
            $estadoAnterior = $insumo->estado;
            $cantidad = (float) $validated['cantidad'];

            $esIngreso = in_array($validated['tipo'], ['entrada', 'ajuste_positivo', 'devolucion']);

            if ($esIngreso) {
                $stockPosterior = $stockAnterior + $cantidad;
            } else {
                if ($cantidad > $stockAnterior) {
                    throw ValidationException::withMessages([
                        'cantidad' => "Stock insuficiente. Hay {$stockAnterior} {$insumo->unidad_medida} disponibles y se intentó descontar {$cantidad}.",
                    ]);
                }
                $stockPosterior = $stockAnterior - $cantidad;
            }

            if ($stockPosterior <= 0) {
                $nuevoEstado = 'agotado';
            } elseif ($stockPosterior <= (float) $insumo->stock_minimo) {
                $nuevoEstado = 'por_agotar';
            } else {
                $nuevoEstado = 'disponible';
            }

            $insumoUpdate = [
                'stock_actual' => $stockPosterior,
                'estado' => $nuevoEstado,
            ];

            if (!empty($validated['lote'])) {
                $insumoUpdate['lote_actual'] = $validated['lote'];
            }
            if (!empty($validated['fecha_vencimiento_lote'])) {
                $insumoUpdate['fecha_vencimiento'] = $validated['fecha_vencimiento_lote'];
            }

            $insumo->update($insumoUpdate);

            $movimiento = MovimientoInventario::create([
                'insumo_id' => $insumo->id,
                'user_id' => $user?->id,
                'proyecto_coordinacion_id' => $validated['proyecto_coordinacion_id'] ?? null,
                'tipo' => $validated['tipo'],
                'cantidad' => $cantidad,
                'stock_anterior' => $stockAnterior,
                'stock_posterior' => $stockPosterior,
                'lote' => $validated['lote'] ?? $insumo->lote_actual,
                'fecha_vencimiento_lote' => $validated['fecha_vencimiento_lote'] ?? $insumo->fecha_vencimiento,
                'motivo' => $validated['motivo'],
                'comprobante_referencia' => $validated['comprobante_referencia'] ?? null,
                'fecha_movimiento' => now(),
                'observaciones' => $validated['observaciones'] ?? null,
            ]);

            $cambioEstado = $estadoAnterior !== $nuevoEstado ? " · Estado: {$estadoAnterior} → {$nuevoEstado}" : '';
            BitacoraSistema::registrar(
                'movimientos',
                $validated['tipo'],
                "Movimiento ({$validated['tipo']}) de {$cantidad} {$insumo->unidad_medida} en {$insumo->nombre}. Stock: {$stockAnterior} → {$stockPosterior}{$cambioEstado}. Motivo: {$validated['motivo']}",
                'MovimientoInventario',
                $movimiento->id,
                [
                    'insumo_id' => $insumo->id,
                    'proyecto_id' => $validated['proyecto_coordinacion_id'] ?? null,
                    'stock_anterior' => $stockAnterior,
                    'stock_posterior' => $stockPosterior,
                ],
                $request->ip()
            );
        });

        $this->clearInventoryCaches();

        return redirect()->back()->with('success', 'Transacción de inventario procesada y stock actualizado correctamente.');
    }

    /**
     * Módulo de Movimientos de Inventario y Bitácora Integral del Sistema.
     */
    public function movimientos(Request $request): Response
    {
        $hasFilters = $request->filled('insumo_id')
            || $request->filled('tipo')
            || $request->filled('proyecto_coordinacion_id')
            || $request->filled('modulo_bitacora')
            || $request->filled('search_bitacora');
        $page = (int) $request->input('page', 1);

        $fetchData = function () use ($request) {
            $query = MovimientoInventario::with([
                'insumo:id,nombre,codigo_sku,unidad_medida',
                'proyecto:id,nombre,codigo,responsable',
                'user:id,name',
            ])->orderBy('fecha_movimiento', 'desc');

            if ($request->filled('insumo_id')) {
                $query->where('insumo_id', $request->input('insumo_id'));
            }
            if ($request->filled('tipo')) {
                $query->where('tipo', $request->input('tipo'));
            }
            if ($request->filled('proyecto_coordinacion_id')) {
                $query->where('proyecto_coordinacion_id', $request->input('proyecto_coordinacion_id'));
            }

            $bitacoraQuery = BitacoraSistema::orderBy('created_at', 'desc');
            if ($request->filled('modulo_bitacora')) {
                $bitacoraQuery->where('modulo', $request->input('modulo_bitacora'));
            }
            if ($request->filled('search_bitacora')) {
                $s = $request->input('search_bitacora');
                $bitacoraQuery->where(function ($q) use ($s) {
                    $q->where('descripcion', 'ilike', "%{$s}%")
                      ->orWhere('accion', 'ilike', "%{$s}%")
                      ->orWhere('usuario', 'ilike', "%{$s}%");
                });
            }

            return [
                'movimientos' => $query->paginate(15)->withQueryString()->toArray(),
                'bitacora' => $bitacoraQuery->take(60)->get()->toArray(),
            ];
        };

        $data = (!$hasFilters && $page === 1)
            ? Cache::remember('movimientos_page_1_v1', self::CACHE_TTL, $fetchData)
            : $fetchData();

        $insumos = Cache::remember('insumos_select_v1', self::CACHE_TTL, fn () => Insumo::select('id', 'nombre', 'codigo_sku', 'stock_actual', 'unidad_medida')->orderBy('nombre', 'asc')->get()->toArray());
        $proyectos = Cache::remember('proyectos_select_v1', self::CACHE_TTL, fn () => ProyectoCoordinacion::select('id', 'nombre', 'codigo')->orderBy('nombre', 'asc')->get()->toArray());

        return Inertia::render('Movimientos/Index', [
            'movimientos' => $data['movimientos'],
            'bitacora' => $data['bitacora'],
            'insumos' => $insumos,
            'proyectos' => $proyectos,
            'filters' => [
                'insumo_id' => $request->input('insumo_id', null),
                'tipo' => $request->input('tipo', null),
                'proyecto_coordinacion_id' => $request->input('proyecto_coordinacion_id', null),
                'modulo_bitacora' => $request->input('modulo_bitacora', null),
                'search_bitacora' => $request->input('search_bitacora', ''),
            ],
        ]);
    }

    /**
     * Módulo de Proyectos Sociotecnológicos y Brigadas.
     */
    public function proyectos(): Response
    {
        $payload = Cache::remember('proyectos_index_v1', self::CACHE_TTL, function () {
            return [
                'proyectos' => ProyectoCoordinacion::withCount('movimientos')
                    ->orderBy('created_at', 'desc')
                    ->get()
                    ->toArray(),
                'insumos' => Cache::remember('insumos_select_v1', self::CACHE_TTL, fn () => Insumo::select('id', 'nombre', 'codigo_sku', 'stock_actual', 'unidad_medida')->orderBy('nombre', 'asc')->get()->toArray()),
            ];
        });

        return Inertia::render('Proyectos/Index', $payload);
    }

    /**
     * Crea un nuevo proyecto sociotecnológico y lo registra en bitácora.
     */
    public function storeProyecto(Request $request)
    {
        $validated = $request->validate([
            'codigo' => 'required|string|max:50|unique:proyectos_coordinacion,codigo',
            'nombre' => 'required|string|max:200',
            'descripcion' => 'nullable|string',
            'responsable' => 'required|string|max:150',
            'ubicacion' => 'required|string|max:200',
            'fecha_inicio' => 'nullable|date',
            'estado' => 'required|in:planificado,activo,pausado,completado,cancelado',
        ]);

        $proyecto = ProyectoCoordinacion::create($validated);

        BitacoraSistema::registrar(
            'proyectos',
            'crear',
            "Se creó el proyecto sociotecnológico [{$proyecto->codigo}] {$proyecto->nombre} en {$proyecto->ubicacion} (Estado: {$proyecto->estado}).",
            'ProyectoCoordinacion',
            $proyecto->id,
            ['codigo' => $proyecto->codigo, 'estado' => $proyecto->estado, 'responsable' => $proyecto->responsable],
            $request->ip()
        );

        $this->clearInventoryCaches();

        return redirect()->back()->with('success', "Proyecto {$proyecto->nombre} registrado correctamente.");
    }

    /**
     * Actualiza un proyecto sociotecnológico y lo registra en bitácora.
     */
    public function updateProyecto(Request $request, ProyectoCoordinacion $proyecto)
    {
        $validated = $request->validate([
            'codigo' => 'required|string|max:50|unique:proyectos_coordinacion,codigo,' . $proyecto->id,
            'nombre' => 'required|string|max:200',
            'descripcion' => 'nullable|string',
            'responsable' => 'required|string|max:150',
            'ubicacion' => 'required|string|max:200',
            'fecha_inicio' => 'nullable|date',
            'estado' => 'required|in:planificado,activo,pausado,completado,cancelado',
        ]);

        $estadoAnterior = $proyecto->estado;
        $proyecto->update($validated);

        $cambioEstado = $estadoAnterior !== $proyecto->estado ? " (Estado: {$estadoAnterior} → {$proyecto->estado})" : '';
        BitacoraSistema::registrar(
            'proyectos',
            'actualizar',
            "Se actualizó el proyecto [{$proyecto->codigo}] {$proyecto->nombre}{$cambioEstado}.",
            'ProyectoCoordinacion',
            $proyecto->id,
            ['codigo' => $proyecto->codigo, 'estado' => $proyecto->estado],
            $request->ip()
        );

        $this->clearInventoryCaches();

        return redirect()->back()->with('success', "Proyecto {$proyecto->nombre} actualizado con éxito.");
    }

    /**
     * Módulo de Vinculación Comunitaria / INSAI.
     */
    public function vinculacion(): Response
    {
        $payload = Cache::remember('vinculacion_payload_v1', self::CACHE_TTL, function () {
            $proyectos = ProyectoCoordinacion::withCount('movimientos')
                ->orderBy('created_at', 'desc')
                ->get();

            $entregasComunitarias = MovimientoInventario::with([
                'insumo:id,nombre,codigo_sku,unidad_medida',
                'proyecto:id,nombre,codigo,ubicacion,responsable',
            ])
                ->whereNotNull('proyecto_coordinacion_id')
                ->orderBy('fecha_movimiento', 'desc')
                ->take(20)
                ->get();

            $comunidadesUnicas = $proyectos->pluck('ubicacion')->filter()->unique()->count();

            return [
                'proyectos' => $proyectos->toArray(),
                'entregas' => $entregasComunitarias->toArray(),
                'stats' => [
                    'comunidades_atendidas' => $comunidadesUnicas,
                    'brigadas_activas' => $proyectos->where('estado', 'activo')->count(),
                    'despachos_campo' => $entregasComunitarias->count(),
                ],
            ];
        });

        return Inertia::render('Vinculacion/Index', $payload);
    }

    /**
     * Módulo de Reportes y Bitácoras.
     */
    public function reportes(): Response
    {
        $payload = Cache::remember('reportes_payload_v1', self::CACHE_TTL, function () {
            $insumos = Insumo::with('categoria:id,nombre')
                ->orderBy('nombre', 'asc')
                ->get()
                ->map(fn ($i) => [
                    'id' => $i->id,
                    'codigo_sku' => $i->codigo_sku,
                    'nombre' => $i->nombre,
                    'categoria' => $i->categoria?->nombre ?? 'General',
                    'stock_actual' => (float) $i->stock_actual,
                    'stock_minimo' => (float) $i->stock_minimo,
                    'unidad_medida' => $i->unidad_medida,
                    'precio_unitario_estimado' => (float) $i->precio_unitario_estimado,
                    'valor_total' => round((float) $i->stock_actual * (float) $i->precio_unitario_estimado, 2),
                    'fecha_vencimiento' => $i->fecha_vencimiento ? $i->fecha_vencimiento->format('Y-m-d') : null,
                    'requiere_refrigeracion' => (bool) $i->requiere_refrigeracion,
                    'estado' => $i->estado,
                ]);

            $movimientosRecientes = MovimientoInventario::with([
                'insumo:id,nombre,codigo_sku,unidad_medida',
                'proyecto:id,nombre,codigo',
            ])
                ->orderBy('fecha_movimiento', 'desc')
                ->take(50)
                ->get();

            $bitacora = BitacoraSistema::orderBy('created_at', 'desc')
                ->take(100)
                ->get();

            $resumenMovimientos = MovimientoInventario::selectRaw('tipo, COUNT(*) as total, SUM(cantidad) as unidades')
                ->groupBy('tipo')
                ->get();

            return [
                'insumos' => $insumos->values()->all(),
                'movimientos' => $movimientosRecientes->toArray(),
                'bitacora' => $bitacora->toArray(),
                'resumen_movimientos' => $resumenMovimientos->toArray(),
                'stats' => [
                    'valor_inventario' => round($insumos->sum('valor_total'), 2),
                    'total_insumos' => $insumos->count(),
                    'stock_critico' => $insumos->filter(fn ($i) => $i['stock_actual'] <= $i['stock_minimo'])->count(),
                    'total_movimientos' => $resumenMovimientos->sum('total'),
                ],
            ];
        });

        return Inertia::render('Reportes/Index', $payload);
    }
}
