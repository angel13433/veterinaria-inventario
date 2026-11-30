<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMovimientoRequest;
use App\Models\Insumo;
use App\Models\MovimientoInventario;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class MovimientoController extends Controller
{
    /**
     * Historial de movimientos con filtros.
     */
    public function index(Request $request): JsonResponse
    {
        $query = MovimientoInventario::with([
            'insumo:id,codigo_sku,nombre,unidad_medida',
            'user:id,name',
            'proyecto:id,codigo,nombre',
        ]);

        if ($request->filled('insumo_id')) {
            $query->where('insumo_id', $request->input('insumo_id'));
        }

        if ($request->filled('tipo')) {
            $query->where('tipo', $request->input('tipo'));
        }

        if ($request->filled('proyecto_coordinacion_id')) {
            $query->where('proyecto_coordinacion_id', $request->input('proyecto_coordinacion_id'));
        }

        if ($request->filled('fecha_desde')) {
            $query->whereDate('fecha_movimiento', '>=', $request->input('fecha_desde'));
        }

        if ($request->filled('fecha_hasta')) {
            $query->whereDate('fecha_movimiento', '<=', $request->input('fecha_hasta'));
        }

        $movimientos = $query->latest('fecha_movimiento')->paginate($request->input('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $movimientos,
        ]);
    }

    /**
     * Registrar un movimiento de inventario con bloqueo pesimista y actualización segura de stock.
     */
    public function store(StoreMovimientoRequest $request): JsonResponse
    {
        $movimiento = DB::transaction(function () use ($request) {
            $data = $request->validated();
            $insumoId = $data['insumo_id'];
            $cantidad = (float)$data['cantidad'];
            $tipo = $data['tipo'];

            // Bloqueo pesimista de fila para prevenir condiciones de carrera concurrentes
            /** @var Insumo $insumo */
            $insumo = Insumo::where('id', $insumoId)->lockForUpdate()->firstOrFail();

            $stockAnterior = (float)$insumo->stock_actual;
            $stockPosterior = $stockAnterior;

            // Determinar si incrementa o reduce stock
            $esIngreso = in_array($tipo, ['entrada', 'ajuste_positivo', 'devolucion']);
            $esEgreso = in_array($tipo, ['salida', 'ajuste_negativo', 'asignacion_proyecto']);

            if ($esIngreso) {
                $stockPosterior = $stockAnterior + $cantidad;
            } elseif ($esEgreso) {
                if ($cantidad > $stockAnterior) {
                    throw ValidationException::withMessages([
                        'cantidad' => [
                            "Stock insuficiente para {$insumo->nombre}. Disponible: {$stockAnterior} {$insumo->unidad_medida}, solicitado: {$cantidad} {$insumo->unidad_medida}."
                        ]
                    ]);
                }
                $stockPosterior = $stockAnterior - $cantidad;
            }

            // Actualizar stock y lote/vencimiento en insumo si se ingresa información nueva
            $insumo->stock_actual = $stockPosterior;
            if (!empty($data['lote'])) {
                $insumo->lote_actual = $data['lote'];
            }
            if (!empty($data['fecha_vencimiento_lote'])) {
                $insumo->fecha_vencimiento = $data['fecha_vencimiento_lote'];
            }

            // Recalcular estado del insumo
            if ($insumo->fecha_vencimiento && $insumo->fecha_vencimiento->isPast()) {
                $insumo->estado = 'vencido';
            } elseif ($stockPosterior <= 0) {
                $insumo->estado = 'agotado';
            } elseif ($stockPosterior <= (float)$insumo->stock_minimo) {
                $insumo->estado = 'por_agotar';
            } else {
                $insumo->estado = 'disponible';
            }
            $insumo->save();

            // Registrar movimiento en el kardex
            return MovimientoInventario::create([
                'insumo_id' => $insumo->id,
                'user_id' => auth()->id() ?? $request->input('user_id'),
                'proyecto_coordinacion_id' => $data['proyecto_coordinacion_id'] ?? null,
                'tipo' => $tipo,
                'cantidad' => $cantidad,
                'stock_anterior' => $stockAnterior,
                'stock_posterior' => $stockPosterior,
                'lote' => $data['lote'] ?? $insumo->lote_actual,
                'fecha_vencimiento_lote' => $data['fecha_vencimiento_lote'] ?? $insumo->fecha_vencimiento,
                'motivo' => $data['motivo'],
                'comprobante_referencia' => $data['comprobante_referencia'] ?? null,
                'fecha_movimiento' => $data['fecha_movimiento'] ?? now(),
                'observaciones' => $data['observaciones'] ?? null,
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Movimiento de inventario registrado correctamente.',
            'data' => $movimiento->load(['insumo', 'proyecto', 'user']),
        ], 201);
    }
}
