<?php

namespace App\Http\Controllers;

use App\Models\ConfiguracionSistema;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ConfiguracionController extends Controller
{
    private const FORMATOS_DOCUMENTOS = ['pdf', 'doc', 'docx', 'odt', 'xls', 'xlsx', 'ods'];

    private const ESTADOS_PROYECTO = ['planificado', 'activo', 'pausado', 'completado', 'cancelado'];

    public function index(): Response
    {
        return Inertia::render('Configuracion/Index', [
            'configuracion' => ConfiguracionSistema::current(),
            'formatosDisponibles' => self::FORMATOS_DOCUMENTOS,
            'estadosProyecto' => self::ESTADOS_PROYECTO,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'institucion_nombre' => ['required', 'string', 'max:180'],
            'nombre_programa' => ['required', 'string', 'max:150'],
            'sede' => ['required', 'string', 'max:180'],
            'correo_contacto' => ['nullable', 'email', 'max:255'],
            'telefono_contacto' => ['nullable', 'string', 'max:40'],
            'periodo_academico' => ['required', 'string', 'max:30'],
            'trayectos' => ['required', 'array', 'list', 'min:1', 'max:12'],
            'trayectos.*' => ['required', 'string', 'max:50', 'distinct'],
            'secciones' => ['required', 'array', 'list', 'min:1', 'max:40'],
            'secciones.*' => ['required', 'string', 'max:50', 'distinct'],
            'prefijo_codigo' => ['required', 'alpha_dash', 'min:2', 'max:12'],
            'estado_proyecto_predeterminado' => ['required', Rule::in(self::ESTADOS_PROYECTO)],
            'formatos_documentos' => ['required', 'array', 'list', 'min:1', 'max:7'],
            'formatos_documentos.*' => ['required', 'string', Rule::in(self::FORMATOS_DOCUMENTOS), 'distinct'],
            'tamano_maximo_documento_kb' => ['required', 'integer', 'min:128', 'max:2048'],
            'cantidad_documentos_por_envio' => ['required', 'integer', 'min:1', 'max:3'],
            'separador_csv' => ['required', Rule::in([',', ';', "\t"])],
            'incluir_cedulas_en_reportes' => ['required', 'boolean'],
            'color_acento' => ['required', Rule::in(['verde', 'azul', 'morado'])],
            'formato_fecha' => ['required', Rule::in(['DD/MM/YYYY', 'YYYY-MM-DD'])],
        ], [
            'trayectos.min' => 'Configura al menos un trayecto.',
            'secciones.min' => 'Configura al menos una sección.',
            'formatos_documentos.min' => 'Selecciona al menos un formato de documento.',
            'tamano_maximo_documento_kb.max' => 'El límite por archivo no puede superar 2048 KB debido a la configuración del servidor.',
            'cantidad_documentos_por_envio.max' => 'Se pueden permitir como máximo 3 documentos por envío.',
        ]);

        ConfiguracionSistema::current()->fill($validated)->save();

        return redirect()
            ->route('configuracion.index')
            ->with('success', 'La configuración se guardó correctamente.');
    }
}
