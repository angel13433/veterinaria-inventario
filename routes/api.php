<?php

use App\Http\Controllers\InventarioController;
use App\Http\Controllers\MovimientoController;
use App\Models\Categoria;
use App\Models\ProyectoCoordinacion;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - Inventario Coordinación Veterinaria
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {
    // Catálogos de apoyo para formularios y vistas
    Route::get('/categorias', function () {
        return response()->json([
            'success' => true,
            'data' => Categoria::where('activo', true)->orderBy('nombre')->get(),
        ]);
    });

    Route::get('/proyectos', function () {
        return response()->json([
            'success' => true,
            'data' => ProyectoCoordinacion::where('estado', 'activo')->orderBy('nombre')->get(),
        ]);
    });

    // Gestión de Insumos / Items de Inventario
    Route::apiResource('insumos', InventarioController::class);

    // Movimientos de Inventario (Kardex: Entradas, Salidas, Ajustes, Asignaciones)
    Route::get('movimientos', [MovimientoController::class, 'index']);
    Route::post('movimientos', [MovimientoController::class, 'store']);
});
