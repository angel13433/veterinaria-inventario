<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInsumoRequest;
use App\Http\Requests\UpdateInsumoRequest;
use App\Models\Insumo;
use App\Models\MovimientoInventario;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InventarioController extends Controller
{
    /**
     * Listar insumos con filtros (búsqueda por nombre/código/principio activo, categoría, estado y stock bajo).
     */
    public function index(Request $request): JsonResponse
    {
        $query = Insumo::with('categoria');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('nombre', 'like', "%{$search}%")
                  ->orWhere('codigo_sku', 'like', "%{$search}%")
                  ->orWhere('principio_activo', 'like', "%{$search}%");
            });
        }

        if ($request->filled('categoria_id')) {
            $query->where('categoria_id', $request->input('categoria_id'));
        }

        if ($request->filled('estado')) {
            $query->where('estado', $request->input('estado'));
        }

        if ($request->boolean('stock_bajo')) {
            $query->whereColumn('stock_actual', '<=', 'stock_minimo');
        }

        if ($request->boolean('requiere_refrigeracion')) {
            $query->where('requiere_refrigeracion', true);
        }

        $insumos = $query->orderBy('nombre')->paginate($request->input('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $insumos,
        ]);
    }

    /**
     * Registrar un nuevo insumo y opcionalmente su stock de apertura bajo transacción.
     */
    public function store(StoreInsumoRequest $request): JsonResponse
    {
        $insumo = DB::transaction(function () use ($request) {
            $data = $request->validated();
            $stockInicial = (float)($data['stock_actual'] ?? 0);
            $data['stock_actual'] = $stockInicial;

            // Determinar estado inicial
            if ($stockInicial <= 0) {
                $data['estado'] = 'agotado';
            } elseif ($stockInicial <= (float)$data['stock_minimo']) {
                $data['estado'] = 'por_agotar';
            } else {
                $data['estado'] = 'disponible';
            }

            $insumo = Insumo::create($data);

            // Si se suministró stock inicial mayor a 0, registrar el movimiento de apertura
            if ($stockInicial > 0) {
                MovimientoInventario::create([
                    'insumo_id' => $insumo->id,
                    'user_id' => auth()->id() ?? $request->input('user_id'),
                    'tipo' => 'entrada',
                    'cantidad' => $stockInicial,
                    'stock_anterior' => 0.00,
                    'stock_posterior' => $stockInicial,
                    'lote' => $insumo->lote_actual,
                    'fecha_vencimiento_lote' => $insumo->fecha_vencimiento,
                    'motivo' => 'Stock inicial de apertura de insumo',
                    'fecha_movimiento' => now(),
                ]);
            }

            return $insumo->load('categoria');
        });

        return response()->json([
            'success' => true,
            'message' => 'Insumo creado exitosamente.',
            'data' => $insumo,
        ], 201);
    }

    /**
     * Obtener el detalle de un insumo junto con sus últimos movimientos.
     */
    public function show(Insumo $insumo): JsonResponse
    {
        $insumo->load(['categoria', 'movimientos' => function ($q) {
            $q->with(['user:id,name,email', 'proyecto:id,codigo,nombre'])
              ->latest('fecha_movimiento')
              ->take(15);
        }]);

        return response()->json([
            'success' => true,
            'data' => $insumo,
        ]);
    }

    /**
     * Actualizar datos descriptivos, categoría o parámetros de un insumo.
     * (Los cambios en stock físico deben canalizarse a través de MovimientoController).
     */
    public function update(UpdateInsumoRequest $request, Insumo $insumo): JsonResponse
    {
        $data = $request->validated();
        $insumo->update($data);
        $insumo->recalcularEstado();

        return response()->json([
            'success' => true,
            'message' => 'Insumo actualizado exitosamente.',
            'data' => $insumo->fresh('categoria'),
        ]);
    }

    /**
     * Eliminación suave (soft delete) del insumo.
     */
    public function destroy(Insumo $insumo): JsonResponse
    {
        $insumo->delete();

        return response()->json([
            'success' => true,
            'message' => 'Insumo deshabilitado correctamente.',
        ]);
    }
}
