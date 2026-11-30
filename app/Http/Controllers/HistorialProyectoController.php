<?php

namespace App\Http\Controllers;

use App\Models\ConfiguracionSistema;
use App\Models\Docente;
use App\Models\ProyectoCoordinacion;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HistorialProyectoController extends Controller
{
    public function index(Request $request): Response
    {
        $configuracion = ConfiguracionSistema::current();
        $search = trim($request->string('search')->toString());
        $filters = [
            'search' => $search,
            'trayecto' => $request->string('trayecto')->toString(),
            'seccion' => $request->string('seccion')->toString(),
            'estado' => $request->string('estado')->toString(),
            'docente_id' => $request->string('docente_id')->toString(),
            'periodo_academico' => $request->string('periodo_academico')->toString(),
        ];

        $proyectos = ProyectoCoordinacion::query()
            ->with([
                'docente:id,nombre,apellido,cedula',
                'estudiantes:id,proyecto_coordinacion_id,nombre,cedula,es_lider',
                'documentos:id,proyecto_coordinacion_id,tipo,nombre,nombre_original',
            ])
            ->withCount('estudiantes')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $term = '%'.mb_strtolower($search).'%';

                $query->where(function (Builder $query) use ($term): void {
                    $query->whereRaw('LOWER(nombre) LIKE ?', [$term])
                        ->orWhereRaw('LOWER(codigo) LIKE ?', [$term])
                        ->orWhereRaw('LOWER(comunidad) LIKE ?', [$term])
                        ->orWhereHas('docente', function (Builder $docentesQuery) use ($term): void {
                            $docentesQuery
                                ->whereRaw('LOWER(nombre) LIKE ?', [$term])
                                ->orWhereRaw('LOWER(apellido) LIKE ?', [$term])
                                ->orWhereRaw('LOWER(cedula) LIKE ?', [$term]);
                        })
                        ->orWhereHas('estudiantes', function (Builder $estudiantesQuery) use ($term): void {
                            $estudiantesQuery
                                ->whereRaw('LOWER(nombre) LIKE ?', [$term])
                                ->orWhereRaw('LOWER(cedula) LIKE ?', [$term]);
                        });
                });
            })
            ->when($filters['trayecto'] !== '', fn (Builder $query): Builder => $query->where('trayecto', $filters['trayecto']))
            ->when($filters['seccion'] !== '', fn (Builder $query): Builder => $query->whereRaw('LOWER(seccion) = ?', [mb_strtolower($filters['seccion'])]))
            ->when($filters['estado'] !== '', fn (Builder $query): Builder => $query->where('estado', $filters['estado']))
            ->when($filters['docente_id'] !== '', fn (Builder $query): Builder => $query->where('docente_id', $filters['docente_id']))
            ->when($filters['periodo_academico'] !== '', fn (Builder $query): Builder => $query->where('periodo_academico', $filters['periodo_academico']))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Historial/Index', [
            'proyectos' => $proyectos,
            'docentes' => Docente::query()
                ->orderBy('apellido')
                ->orderBy('nombre')
                ->get(['id', 'nombre', 'apellido']),
            'filters' => $filters,
            'trayectos' => $configuracion->trayectos,
            'secciones' => $configuracion->secciones,
            'estados' => [
                'planificado' => 'Planificado',
                'activo' => 'En ejecución',
                'pausado' => 'Pausado',
                'completado' => 'Completado',
                'cancelado' => 'Cancelado',
            ],
        ]);
    }
}
