<?php

namespace App\Http\Controllers;

use App\Models\ConfiguracionSistema;
use App\Models\Docente;
use App\Models\ProyectoCoordinacion;
use App\Models\ProyectoEstudiante;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReporteController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Reportes/Index', [
            'metrics' => [
                'total_proyectos' => ProyectoCoordinacion::count(),
                'proyectos_activos' => ProyectoCoordinacion::where('estado', 'activo')->count(),
                'proyectos_completados' => ProyectoCoordinacion::where('estado', 'completado')->count(),
                'docentes_activos' => Docente::where('activo', true)->count(),
                'estudiantes_registrados' => ProyectoEstudiante::count(),
            ],
            'por_estado' => ProyectoCoordinacion::query()
                ->select('estado')
                ->selectRaw('COUNT(*) AS total')
                ->groupBy('estado')
                ->orderBy('estado')
                ->get(),
            'por_trayecto' => ProyectoCoordinacion::query()
                ->select('trayecto')
                ->selectRaw('COUNT(*) AS total')
                ->whereNotNull('trayecto')
                ->groupBy('trayecto')
                ->orderBy('trayecto')
                ->get(),
            'por_comunidad' => ProyectoCoordinacion::query()
                ->select('comunidad')
                ->selectRaw('COUNT(*) AS total')
                ->whereNotNull('comunidad')
                ->where('comunidad', '<>', '')
                ->groupBy('comunidad')
                ->orderByDesc('total')
                ->limit(6)
                ->get(),
            'por_periodo' => ProyectoCoordinacion::query()
                ->select('periodo_academico')
                ->selectRaw('COUNT(*) AS total')
                ->whereNotNull('periodo_academico')
                ->groupBy('periodo_academico')
                ->orderByDesc('periodo_academico')
                ->limit(6)
                ->get(),
            'docentes_con_proyectos' => Docente::query()
                ->withCount('proyectos')
                ->where('activo', true)
                ->orderByDesc('proyectos_count')
                ->orderBy('apellido')
                ->limit(5)
                ->get(['id', 'nombre', 'apellido']),
        ]);
    }

    public function proyectosCsv(): StreamedResponse
    {
        $configuracion = ConfiguracionSistema::current();
        $separador = $configuracion->separador_csv;
        $incluirCedulas = $configuracion->incluir_cedulas_en_reportes;

        return response()->streamDownload(function () use ($separador, $incluirCedulas): void {
            $stream = fopen('php://output', 'wb');

            if ($stream === false) {
                throw new RuntimeException('No se pudo abrir la salida del reporte.');
            }

            fwrite($stream, "\xEF\xBB\xBF");
            $encabezados = [
                'Código',
                'Título',
                'Trayecto',
                'Sección',
                'Periodo académico',
                'Tutor del proyecto',
                'Líder del proyecto',
            ];

            if ($incluirCedulas) {
                array_splice($encabezados, 6, 0, ['Cédula del tutor']);
                array_splice($encabezados, 8, 0, ['Cédula del líder']);
            }

            array_push($encabezados,
                'Comunidad',
                'Estudiantes',
                'Estado',
                'Fecha de inicio',
                'Fecha de cierre',
            );
            fputcsv($stream, $encabezados, $separador, '"', '\\');

            ProyectoCoordinacion::query()
                ->with([
                    'docente:id,nombre,apellido,cedula',
                    'estudiantes:id,proyecto_coordinacion_id,nombre,cedula,es_lider',
                ])
                ->orderBy('id')
                ->chunkById(200, function ($proyectos) use ($stream, $separador, $incluirCedulas): void {
                    foreach ($proyectos as $proyecto) {
                        $estudiantes = $proyecto->estudiantes
                            ->map(fn ($estudiante): string => trim($estudiante->nombre.($incluirCedulas && $estudiante->cedula ? ' '.$estudiante->cedula : '')))
                            ->implode(' | ');
                        $lider = $proyecto->estudiantes->first(fn ($estudiante): bool => $estudiante->es_lider);

                        $fila = [
                            $this->protectCsvValue($proyecto->codigo),
                            $this->protectCsvValue($proyecto->nombre),
                            $this->protectCsvValue($proyecto->trayecto),
                            $this->protectCsvValue($proyecto->seccion),
                            $this->protectCsvValue($proyecto->periodo_academico),
                            $this->protectCsvValue($proyecto->docente
                                ? $proyecto->docente->nombre.' '.$proyecto->docente->apellido
                                : $proyecto->responsable),
                            $this->protectCsvValue($lider?->nombre),
                        ];

                        if ($incluirCedulas) {
                            array_splice($fila, 6, 0, [$this->protectCsvValue($proyecto->docente?->cedula)]);
                            array_splice($fila, 8, 0, [$this->protectCsvValue($lider?->cedula)]);
                        }

                        array_push($fila,
                            $this->protectCsvValue($proyecto->comunidad ?? $proyecto->ubicacion),
                            $this->protectCsvValue($estudiantes),
                            $this->protectCsvValue($proyecto->estado),
                            $proyecto->fecha_inicio?->format('Y-m-d'),
                            $proyecto->fecha_fin?->format('Y-m-d'),
                        );
                        fputcsv($stream, $fila, $separador, '"', '\\');
                    }
                });

            fclose($stream);
        }, 'reporte-proyectos-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function docentesCsv(): StreamedResponse
    {
        $configuracion = ConfiguracionSistema::current();
        $separador = $configuracion->separador_csv;
        $incluirCedulas = $configuracion->incluir_cedulas_en_reportes;

        return response()->streamDownload(function () use ($separador, $incluirCedulas): void {
            $stream = fopen('php://output', 'wb');

            if ($stream === false) {
                throw new RuntimeException('No se pudo abrir la salida del reporte.');
            }

            fwrite($stream, "\xEF\xBB\xBF");
            $encabezados = [
                'Nombre',
                'Apellido',
                'Correo',
                'Teléfono',
                'Título académico',
                'Especialidad',
                'Estado',
                'Proyectos registrados',
            ];

            if ($incluirCedulas) {
                array_splice($encabezados, 2, 0, ['Cédula']);
            }
            fputcsv($stream, $encabezados, $separador, '"', '\\');

            Docente::query()
                ->withCount('proyectos')
                ->orderBy('apellido')
                ->orderBy('nombre')
                ->chunkById(200, function ($docentes) use ($stream, $separador, $incluirCedulas): void {
                    foreach ($docentes as $docente) {
                        $fila = [
                            $this->protectCsvValue($docente->nombre),
                            $this->protectCsvValue($docente->apellido),
                            $this->protectCsvValue($docente->email),
                            $this->protectCsvValue($docente->telefono),
                            $this->protectCsvValue($docente->titulo_academico),
                            $this->protectCsvValue($docente->especialidad),
                            $docente->activo ? 'Activo' : 'Inactivo',
                            $docente->proyectos_count,
                        ];

                        if ($incluirCedulas) {
                            array_splice($fila, 2, 0, [$this->protectCsvValue($docente->cedula)]);
                        }

                        fputcsv($stream, $fila, $separador, '"', '\\');
                    }
                });

            fclose($stream);
        }, 'reporte-docentes-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function protectCsvValue(?string $value): string
    {
        $value ??= '';

        return preg_match('/^[\t\r ]*[=+\-@]/u', $value) === 1
            ? "'".$value
            : $value;
    }
}
