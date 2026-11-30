<?php

namespace App\Http\Controllers;

use App\Models\Docente;
use App\Models\ProyectoCoordinacion;
use App\Models\ProyectoEstudiante;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Dashboard/Index', [
            'metrics' => [
                'total_proyectos' => ProyectoCoordinacion::count(),
                'proyectos_activos' => ProyectoCoordinacion::where('estado', 'activo')->count(),
                'proyectos_completados' => ProyectoCoordinacion::where('estado', 'completado')->count(),
                'docentes_activos' => Docente::where('activo', true)->count(),
                'estudiantes_registrados' => ProyectoEstudiante::count(),
            ],
            'proyectos_por_trayecto' => ProyectoCoordinacion::query()
                ->select('trayecto')
                ->selectRaw('COUNT(*) AS total')
                ->whereNotNull('trayecto')
                ->groupBy('trayecto')
                ->orderBy('trayecto')
                ->get(),
            'proyectos_recientes' => ProyectoCoordinacion::query()
                ->with('docente:id,nombre,apellido')
                ->withCount('estudiantes')
                ->latest('created_at')
                ->latest('id')
                ->take(6)
                ->get(),
        ]);
    }
}
