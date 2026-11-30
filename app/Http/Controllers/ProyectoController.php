<?php

namespace App\Http\Controllers;

use App\Models\ConfiguracionSistema;
use App\Models\Docente;
use App\Models\ProyectoCoordinacion;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Throwable;

class ProyectoController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Proyectos/Index', $this->formData());
    }

    public function edit(ProyectoCoordinacion $proyecto): Response
    {
        $proyecto->load('estudiantes', 'documentos');

        return Inertia::render('Proyectos/Index', $this->formData($proyecto));
    }

    public function store(Request $request): RedirectResponse
    {
        $configuracion = ConfiguracionSistema::current();
        $request->merge([
            'periodo_academico' => $request->input('periodo_academico') ?: $configuracion->periodo_academico,
            'estado' => $request->input('estado') ?: $configuracion->estado_proyecto_predeterminado,
        ]);
        $this->normalizeProjectCode($request);
        $validated = $request->validate(
            $this->rules($request, null, $configuracion),
            $this->messages($configuracion),
        );
        $estudiantes = $this->studentsWithLeader(
            $validated['estudiantes'],
            (int) $validated['lider_index'],
        );
        $documentos = $validated['documentos'] ?? [];
        unset($validated['estudiantes'], $validated['lider_index'], $validated['documentos']);

        $docente = Docente::findOrFail($validated['docente_id']);
        $validated['codigo'] = filled($validated['codigo'] ?? null)
            ? Str::upper($validated['codigo'])
            : Str::upper($configuracion->prefijo_codigo).'-'.now()->format('Y').'-'.(string) Str::ulid();

        $storedPaths = [];

        try {
            $proyecto = DB::transaction(function () use ($validated, $estudiantes, $documentos, $docente, &$storedPaths): ProyectoCoordinacion {
                $proyecto = ProyectoCoordinacion::create($this->projectAttributes($validated, $docente));
                $proyecto->estudiantes()->createMany($estudiantes);
                $this->storeDocuments($proyecto, $documentos, $storedPaths);

                return $proyecto;
            });
        } catch (Throwable $exception) {
            $this->deleteStoredDocuments($storedPaths);

            throw $exception;
        }

        return redirect()
            ->route('historial.index')
            ->with('success', "Proyecto {$proyecto->nombre} registrado correctamente.");
    }

    public function update(Request $request, ProyectoCoordinacion $proyecto): RedirectResponse
    {
        $configuracion = ConfiguracionSistema::current();
        $this->normalizeProjectCode($request);
        $validated = $request->validate(
            $this->rules($request, $proyecto, $configuracion),
            $this->messages($configuracion),
        );
        $estudiantes = $this->studentsWithLeader(
            $validated['estudiantes'],
            (int) $validated['lider_index'],
        );
        $documentos = $validated['documentos'] ?? [];
        unset($validated['estudiantes'], $validated['lider_index'], $validated['documentos']);

        $docente = Docente::findOrFail($validated['docente_id']);
        $storedPaths = [];

        try {
            DB::transaction(function () use ($proyecto, $validated, $estudiantes, $documentos, $docente, &$storedPaths): void {
                $proyecto->update($this->projectAttributes($validated, $docente));
                $proyecto->estudiantes()->delete();
                $proyecto->estudiantes()->createMany($estudiantes);
                $this->storeDocuments($proyecto, $documentos, $storedPaths);
            });
        } catch (Throwable $exception) {
            $this->deleteStoredDocuments($storedPaths);

            throw $exception;
        }

        return redirect()
            ->route('historial.index')
            ->with('success', "Proyecto {$proyecto->nombre} actualizado correctamente.");
    }

    /**
     * @return array<string, mixed>
     */
    private function formData(?ProyectoCoordinacion $proyecto = null): array
    {
        $configuracion = ConfiguracionSistema::current();
        $docentesQuery = Docente::query()->where('activo', true);

        if ($proyecto?->docente_id) {
            $docentesQuery->orWhere('id', $proyecto->docente_id);
        }

        $trayectos = $configuracion->trayectos;
        $secciones = $configuracion->secciones;

        if ($proyecto && $proyecto->trayecto && ! in_array($proyecto->trayecto, $trayectos, true)) {
            $trayectos[] = $proyecto->trayecto;
        }

        if ($proyecto && $proyecto->seccion && ! in_array($proyecto->seccion, $secciones, true)) {
            $secciones[] = $proyecto->seccion;
        }

        return [
            'proyecto' => $proyecto,
            'configuracion' => [
                'periodo_academico' => $configuracion->periodo_academico,
                'trayectos' => $trayectos,
                'secciones' => $secciones,
                'prefijo_codigo' => $configuracion->prefijo_codigo,
                'estado_proyecto_predeterminado' => $configuracion->estado_proyecto_predeterminado,
                'formatos_documentos' => $configuracion->formatos_documentos,
                'tamano_maximo_documento_kb' => $configuracion->tamano_maximo_documento_kb,
                'cantidad_documentos_por_envio' => $configuracion->cantidad_documentos_por_envio,
                'formato_fecha' => $configuracion->formato_fecha,
            ],
            'docentes' => $docentesQuery
                ->orderBy('apellido')
                ->orderBy('nombre')
                ->get(['id', 'nombre', 'apellido', 'cedula', 'activo']),
        ];
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    private function rules(
        Request $request,
        ?ProyectoCoordinacion $proyecto = null,
        ?ConfiguracionSistema $configuracion = null,
    ): array {
        $configuracion ??= ConfiguracionSistema::current();
        $codigoRule = Rule::unique('proyectos_coordinacion', 'codigo');
        $estudiantes = $request->input('estudiantes');
        $studentIndexes = is_array($estudiantes) ? array_keys($estudiantes) : [];
        $formatosDocumento = implode(',', $configuracion->formatos_documentos);
        $trayectosPermitidos = $configuracion->trayectos;
        $seccionesPermitidas = $configuracion->secciones;

        if ($proyecto) {
            $codigoRule->ignore($proyecto->getKey());

            if (! in_array($proyecto->trayecto, $trayectosPermitidos, true)) {
                $trayectosPermitidos[] = $proyecto->trayecto;
            }

            if (! in_array($proyecto->seccion, $seccionesPermitidas, true)) {
                $seccionesPermitidas[] = $proyecto->seccion;
            }
        }

        return [
            'codigo' => ['nullable', 'string', 'max:50', $codigoRule],
            'nombre' => ['required', 'string', 'max:150'],
            'trayecto' => ['required', 'string', Rule::in($trayectosPermitidos)],
            'seccion' => ['required', 'string', Rule::in($seccionesPermitidas)],
            'periodo_academico' => ['required', 'string', 'max:30'],
            'docente_id' => ['required', 'integer', Rule::exists('docentes', 'id')],
            'comunidad' => ['required', 'string', 'max:200'],
            'objetivo' => ['nullable', 'string'],
            'descripcion' => ['nullable', 'string'],
            'fecha_inicio' => ['required', 'date'],
            'fecha_fin' => ['nullable', 'date', 'after_or_equal:fecha_inicio'],
            'estado' => ['required', Rule::in(['planificado', 'activo', 'pausado', 'completado', 'cancelado'])],
            'estudiantes' => ['required', 'array', 'list', 'min:1', 'max:50'],
            'estudiantes.*' => ['required', 'array:nombre,cedula'],
            'estudiantes.*.nombre' => ['required', 'string', 'max:150'],
            'estudiantes.*.cedula' => ['nullable', 'string', 'max:30'],
            'lider_index' => ['required', 'integer', Rule::in($studentIndexes)],
            'documentos' => ['sometimes', 'array', 'list', 'max:'.$configuracion->cantidad_documentos_por_envio],
            'documentos.*' => ['required', 'array:tipo,nombre,archivo'],
            'documentos.*.tipo' => ['required', 'string', Rule::in(['acta_evaluacion', 'informe_proyecto', 'otro'])],
            'documentos.*.nombre' => ['nullable', 'string', 'max:150'],
            'documentos.*.archivo' => [
                'required',
                'file',
                'mimes:'.$formatosDocumento,
                'extensions:'.$formatosDocumento,
                'max:'.$configuracion->tamano_maximo_documento_kb,
            ],
        ];
    }

    private function normalizeProjectCode(Request $request): void
    {
        $codigo = $request->input('codigo');

        if (is_string($codigo)) {
            $request->merge(['codigo' => Str::upper(trim($codigo))]);
        }
    }

    /**
     * @return array<string, string>
     */
    private function messages(ConfiguracionSistema $configuracion): array
    {
        $formatosPredeterminados = ['pdf', 'doc', 'docx', 'odt', 'xls', 'xlsx', 'ods'];
        $extensionMessage = $configuracion->formatos_documentos === $formatosPredeterminados
            ? 'Usa una extensión permitida: PDF, DOC, DOCX, ODT, XLS, XLSX u ODS.'
            : 'Usa una extensión permitida: '.implode(', ', array_map('strtoupper', $configuracion->formatos_documentos)).'.';
        $tamanoMaximo = $configuracion->tamano_maximo_documento_kb % 1024 === 0
            ? ($configuracion->tamano_maximo_documento_kb / 1024).' MB'
            : $configuracion->tamano_maximo_documento_kb.' KB';

        return [
            'codigo.unique' => 'Ese código de proyecto ya está registrado.',
            'lider_index.required' => 'Selecciona al estudiante líder del proyecto.',
            'lider_index.in' => 'El líder debe pertenecer al grupo de estudiantes del proyecto.',
            'documentos.max' => "Puedes cargar hasta {$configuracion->cantidad_documentos_por_envio} documentos por envío.",
            'documentos.*.tipo.required' => 'Selecciona el tipo de cada documento.',
            'documentos.*.tipo.in' => 'Selecciona un tipo de documento válido.',
            'documentos.*.archivo.required' => 'Selecciona el archivo de cada documento agregado.',
            'documentos.*.archivo.file' => 'El documento seleccionado no es válido.',
            'documentos.*.archivo.mimes' => 'Los documentos deben ser PDF, Word u hoja de cálculo.',
            'documentos.*.archivo.extensions' => $extensionMessage,
            'documentos.*.archivo.max' => "Cada documento debe pesar como máximo {$tamanoMaximo}.",
        ];
    }

    /**
     * @param  array<int, array{nombre: string, cedula?: ?string}>  $estudiantes
     * @return array<int, array{nombre: string, cedula?: ?string, es_lider: bool}>
     */
    private function studentsWithLeader(array $estudiantes, int $liderIndex): array
    {
        foreach ($estudiantes as $index => $estudiante) {
            $estudiantes[$index]['es_lider'] = $index === $liderIndex;
        }

        return $estudiantes;
    }

    /**
     * @param  array<int, array{tipo: string, nombre?: ?string, archivo: UploadedFile}>  $documentos
     * @param  list<string>  $storedPaths
     */
    private function storeDocuments(ProyectoCoordinacion $proyecto, array $documentos, array &$storedPaths): void
    {
        foreach ($documentos as $documento) {
            $archivo = $documento['archivo'];
            $ruta = $archivo->store("proyectos/{$proyecto->getKey()}/documentos");

            if (! is_string($ruta)) {
                throw new RuntimeException('No se pudo guardar un documento del proyecto.');
            }

            $storedPaths[] = $ruta;

            $proyecto->documentos()->create([
                'tipo' => $documento['tipo'],
                'nombre' => $documento['nombre'] ?? null,
                'nombre_original' => $archivo->getClientOriginalName(),
                'ruta' => $ruta,
                'mime_type' => $archivo->getMimeType(),
                'tamano' => (int) $archivo->getSize(),
            ]);
        }
    }

    /**
     * @param  list<string>  $storedPaths
     */
    private function deleteStoredDocuments(array $storedPaths): void
    {
        if ($storedPaths === []) {
            return;
        }

        try {
            if (! Storage::disk()->delete($storedPaths)) {
                Log::error('Failed to remove project documents after a database transaction failed.', [
                    'paths' => $storedPaths,
                ]);
            }
        } catch (Throwable $exception) {
            Log::error('Failed to remove project documents after a database transaction failed.', [
                'paths' => $storedPaths,
                'exception' => $exception,
            ]);
        }
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function projectAttributes(array $validated, Docente $docente): array
    {
        return [
            ...$validated,
            'responsable' => Str::limit(trim($docente->nombre.' '.$docente->apellido), 150, ''),
            'ubicacion' => $validated['comunidad'],
        ];
    }
}
