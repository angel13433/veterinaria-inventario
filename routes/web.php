<?php

use App\Http\Controllers\ConfiguracionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DocenteController;
use App\Http\Controllers\HistorialProyectoController;
use App\Http\Controllers\ProyectoController;
use App\Http\Controllers\ProyectoDocumentoController;
use App\Http\Controllers\ReporteController;
use Illuminate\Support\Facades\Route;

Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard.index');
Route::get('/configuracion', [ConfiguracionController::class, 'index'])->name('configuracion.index');
Route::put('/configuracion', [ConfiguracionController::class, 'update'])->name('configuracion.update');

Route::get('/proyectos', [ProyectoController::class, 'create'])->name('proyectos.create');
Route::post('/proyectos', [ProyectoController::class, 'store'])->name('proyectos.store');
Route::get('/proyectos/{proyecto}/editar', [ProyectoController::class, 'edit'])
    ->whereNumber('proyecto')
    ->name('proyectos.edit');
Route::put('/proyectos/{proyecto}', [ProyectoController::class, 'update'])
    ->whereNumber('proyecto')
    ->name('proyectos.update');
Route::get('/proyectos/{proyecto}/documentos/{documento}', [ProyectoDocumentoController::class, 'download'])
    ->whereNumber(['proyecto', 'documento'])
    ->scopeBindings()
    ->name('proyectos.documentos.download');

Route::get('/docentes', [DocenteController::class, 'index'])->name('docentes.index');
Route::post('/docentes', [DocenteController::class, 'store'])->name('docentes.store');
Route::put('/docentes/{docente}', [DocenteController::class, 'update'])
    ->whereNumber('docente')
    ->name('docentes.update');

Route::get('/historial', [HistorialProyectoController::class, 'index'])->name('historial.index');

Route::get('/reportes', [ReporteController::class, 'index'])->name('reportes.index');
Route::get('/reportes/proyectos.csv', [ReporteController::class, 'proyectosCsv'])->name('reportes.proyectos.csv');
Route::get('/reportes/docentes.csv', [ReporteController::class, 'docentesCsv'])->name('reportes.docentes.csv');
