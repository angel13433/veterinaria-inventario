<?php

use App\Http\Controllers\InsumoWebController;
use Illuminate\Support\Facades\Route;

// Dashboard general
Route::get('/', [InsumoWebController::class, 'dashboard'])->name('dashboard');
Route::get('/dashboard', [InsumoWebController::class, 'dashboard'])->name('dashboard.index');

// Catálogo de Insumos CRUD
Route::get('/insumos', [InsumoWebController::class, 'index'])->name('insumos.index');
Route::post('/insumos', [InsumoWebController::class, 'store'])->name('insumos.store');
Route::put('/insumos/{insumo}', [InsumoWebController::class, 'update'])->name('insumos.update');
Route::delete('/insumos/{insumo}', [InsumoWebController::class, 'destroy'])->name('insumos.destroy');

// Movimientos / Bitácora y Transacciones
Route::get('/movimientos', [InsumoWebController::class, 'movimientos'])->name('movimientos.index');
Route::post('/movimientos', [InsumoWebController::class, 'storeMovimiento'])->name('movimientos.store');

// Proyectos Sociotecnológicos y Brigadas
Route::get('/proyectos', [InsumoWebController::class, 'proyectos'])->name('proyectos.index');
Route::post('/proyectos', [InsumoWebController::class, 'storeProyecto'])->name('proyectos.store');
Route::put('/proyectos/{proyecto}', [InsumoWebController::class, 'updateProyecto'])->name('proyectos.update');

// Vinculación Comunitaria / INSAI
Route::get('/vinculacion', [InsumoWebController::class, 'vinculacion'])->name('vinculacion.index');

// Reportes y Bitácoras
Route::get('/reportes', [InsumoWebController::class, 'reportes'])->name('reportes.index');
