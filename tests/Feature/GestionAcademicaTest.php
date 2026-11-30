<?php

namespace Tests\Feature;

use App\Models\ConfiguracionSistema;
use App\Models\Docente;
use App\Models\ProyectoCoordinacion;
use App\Models\ProyectoDocumento;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class GestionAcademicaTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_teacher_registration_creates_an_active_teacher(): void
    {
        $response = $this->post('/docentes', [
            'nombre' => 'Laura',
            'apellido' => 'Gómez',
            'cedula' => 'V-87654321',
            'email' => 'laura@example.test',
            'telefono' => '04140000000',
            'titulo_academico' => 'Médica Veterinaria',
            'especialidad' => 'Producción animal',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('docentes', [
            'cedula' => 'V-87654321',
            'nombre' => 'Laura',
            'activo' => true,
        ]);
    }

    public function test_project_registration_stores_academic_details_and_student_group(): void
    {
        $docente = Docente::factory()->create();

        $response = $this->post('/proyectos', [
            'nombre' => 'Plan sanitario comunitario',
            'trayecto' => 'III',
            'seccion' => 'B',
            'periodo_academico' => '2026-II',
            'docente_id' => $docente->id,
            'lider_index' => 1,
            'comunidad' => 'Comunidad La Esperanza',
            'objetivo' => 'Mejorar la atención veterinaria comunitaria.',
            'descripcion' => 'Jornadas de diagnóstico y prevención.',
            'fecha_inicio' => '2026-09-01',
            'fecha_fin' => '2026-12-01',
            'estado' => 'planificado',
            'estudiantes' => [
                ['nombre' => 'Ana Ruiz', 'cedula' => 'V-12345678'],
                ['nombre' => 'Luis Pérez', 'cedula' => 'V-23456789'],
            ],
        ]);

        $response->assertRedirectToRoute('historial.index');

        $proyecto = ProyectoCoordinacion::query()->where('nombre', 'Plan sanitario comunitario')->firstOrFail();
        $this->assertStringStartsWith('PROY-2026-', $proyecto->codigo);
        $this->assertSame($docente->id, $proyecto->docente_id);
        $this->assertDatabaseHas('proyecto_estudiantes', [
            'proyecto_coordinacion_id' => $proyecto->id,
            'nombre' => 'Ana Ruiz',
            'cedula' => 'V-12345678',
            'es_lider' => false,
        ]);
        $this->assertDatabaseHas('proyecto_estudiantes', [
            'proyecto_coordinacion_id' => $proyecto->id,
            'nombre' => 'Luis Pérez',
            'cedula' => 'V-23456789',
            'es_lider' => true,
        ]);
    }

    public function test_project_registration_accepts_and_normalizes_a_manual_code(): void
    {
        $docente = Docente::factory()->create();
        $payload = $this->validProjectPayload($docente);
        $payload['codigo'] = ' pst-manual-26 ';

        $response = $this->post('/proyectos', $payload);

        $response->assertRedirectToRoute('historial.index');
        $this->assertDatabaseHas('proyectos_coordinacion', [
            'codigo' => 'PST-MANUAL-26',
            'nombre' => 'Proyecto de prueba',
        ]);
    }

    public function test_project_registration_rejects_duplicate_manual_codes_case_insensitively(): void
    {
        $docente = Docente::factory()->create();
        ProyectoCoordinacion::factory()->create(['codigo' => 'PST-MANUAL-26']);
        $payload = $this->validProjectPayload($docente);
        $payload['codigo'] = ' pst-manual-26 ';

        $response = $this->from('/proyectos')->post('/proyectos', $payload);

        $response->assertSessionHasErrors([
            'codigo' => 'Ese código de proyecto ya está registrado.',
        ]);
        $this->assertDatabaseCount('proyectos_coordinacion', 1);
    }

    public function test_project_registration_stores_uploaded_documents_and_allows_download(): void
    {
        config(['filesystems.default' => 's3']);
        Storage::fake('s3');
        $docente = Docente::factory()->create();
        $payload = $this->validProjectPayload($docente);
        $payload['documentos'] = [[
            'tipo' => 'acta_evaluacion',
            'nombre' => 'Acta firmada',
            'archivo' => UploadedFile::fake()->createWithContent('acta.pdf', "%PDF-1.4\n".str_repeat('contenido ', 10)),
        ]];

        $response = $this->post('/proyectos', $payload);

        $response->assertRedirectToRoute('historial.index');
        $proyecto = ProyectoCoordinacion::query()->where('nombre', 'Proyecto de prueba')->firstOrFail();
        $documento = ProyectoDocumento::query()->where('proyecto_coordinacion_id', $proyecto->id)->firstOrFail();
        $this->assertSame('acta_evaluacion', $documento->tipo);
        $this->assertSame('Acta firmada', $documento->nombre);
        Storage::disk('s3')->assertExists($documento->ruta);

        $this->get(route('proyectos.documentos.download', [$proyecto, $documento]))
            ->assertOk()
            ->assertDownload('acta.pdf');
    }

    public function test_project_registration_rejects_unsupported_document_formats(): void
    {
        $docente = Docente::factory()->create();
        $payload = $this->validProjectPayload($docente);
        $payload['documentos'] = [[
            'tipo' => 'informe_proyecto',
            'archivo' => UploadedFile::fake()->create('informe.exe', 10, 'application/x-msdownload'),
        ]];

        $response = $this->from('/proyectos')->post('/proyectos', $payload);

        $response->assertSessionHasErrors([
            'documentos.0.archivo' => 'Los documentos deben ser PDF, Word u hoja de cálculo.',
        ]);
        $this->assertDatabaseCount('proyectos_coordinacion', 0);
    }

    public function test_project_registration_rejects_documents_over_two_megabytes(): void
    {
        $docente = Docente::factory()->create();
        $payload = $this->validProjectPayload($docente);
        $payload['documentos'] = [[
            'tipo' => 'informe_proyecto',
            'archivo' => UploadedFile::fake()->create('informe.pdf', 2049, 'application/pdf'),
        ]];

        $response = $this->from('/proyectos')->post('/proyectos', $payload);

        $response->assertSessionHasErrors([
            'documentos.0.archivo' => 'Cada documento debe pesar como máximo 2 MB.',
        ]);
        $this->assertDatabaseCount('proyectos_coordinacion', 0);
    }

    public function test_project_document_download_cannot_cross_project_boundaries(): void
    {
        Storage::fake('local');
        $proyecto = ProyectoCoordinacion::factory()->create();
        $otroProyecto = ProyectoCoordinacion::factory()->create();
        $ruta = UploadedFile::fake()->createWithContent('informe.pdf', "%PDF-1.4\ncontenido")
            ->store("proyectos/{$proyecto->id}/documentos", 'local');
        $documento = $proyecto->documentos()->create([
            'tipo' => 'informe_proyecto',
            'nombre_original' => 'informe.pdf',
            'ruta' => $ruta,
            'mime_type' => 'application/pdf',
            'tamano' => 20,
        ]);

        $this->get(route('proyectos.documentos.download', [$otroProyecto, $documento]))
            ->assertNotFound();
    }

    public function test_project_registration_requires_the_selected_leader_to_be_in_the_student_group(): void
    {
        $docente = Docente::factory()->create();
        $payload = $this->validProjectPayload($docente);
        $payload['lider_index'] = 1;

        $response = $this->from('/proyectos')->post('/proyectos', $payload);

        $response->assertSessionHasErrors([
            'lider_index' => 'El líder debe pertenecer al grupo de estudiantes del proyecto.',
        ]);
        $this->assertDatabaseCount('proyectos_coordinacion', 0);
    }

    public function test_project_registration_rejects_missing_academic_fields(): void
    {
        $response = $this->from('/proyectos')->post('/proyectos', []);

        $response->assertSessionHasErrors([
            'nombre',
            'trayecto',
            'seccion',
            'docente_id',
            'comunidad',
            'fecha_inicio',
            'estudiantes',
        ]);
        $this->assertDatabaseCount('proyectos_coordinacion', 0);
    }

    public function test_global_settings_are_persisted_and_shared_with_application_pages(): void
    {
        $this->get('/configuracion')->assertInertia(fn (Assert $page) => $page
            ->component('Configuracion/Index')
            ->has('configuracion.trayectos', 5)
            ->where('configuracion.prefijo_codigo', 'PROY'));

        $payload = $this->validSettingsPayload();
        $payload['institucion_nombre'] = 'Instituto de Ciencias Veterinarias';
        $payload['nombre_programa'] = 'Programa de Salud Animal';
        $payload['correo_contacto'] = 'coordinacion@example.test';
        $payload['color_acento'] = 'azul';

        $this->put(route('configuracion.update'), $payload)
            ->assertRedirectToRoute('configuracion.index');

        $this->assertDatabaseHas('configuraciones_sistema', [
            'id' => ConfiguracionSistema::SINGLETON_ID,
            'institucion_nombre' => 'Instituto de Ciencias Veterinarias',
            'nombre_programa' => 'Programa de Salud Animal',
            'correo_contacto' => 'coordinacion@example.test',
            'color_acento' => 'azul',
        ]);

        $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->where('appConfig.institucion_nombre', 'Instituto de Ciencias Veterinarias')
            ->where('appConfig.color_acento', 'azul'));
    }

    public function test_global_settings_reject_document_limits_above_server_capacity(): void
    {
        $payload = $this->validSettingsPayload();
        $payload['tamano_maximo_documento_kb'] = 2049;

        $this->from('/configuracion')->put('/configuracion', $payload)
            ->assertSessionHasErrors('tamano_maximo_documento_kb');

        $this->assertDatabaseHas('configuraciones_sistema', [
            'id' => ConfiguracionSistema::SINGLETON_ID,
            'tamano_maximo_documento_kb' => 2048,
        ]);
    }

    public function test_project_creation_uses_configured_options_and_defaults(): void
    {
        ConfiguracionSistema::current()->update([
            'periodo_academico' => '2028-I',
            'trayectos' => ['IX'],
            'secciones' => ['Z'],
            'prefijo_codigo' => 'VET',
            'estado_proyecto_predeterminado' => 'activo',
        ]);

        $docente = Docente::factory()->create();
        $payload = $this->validProjectPayload($docente);
        unset($payload['codigo'], $payload['periodo_academico'], $payload['estado']);

        $this->from('/proyectos')->post('/proyectos', $payload)
            ->assertSessionHasErrors(['trayecto', 'seccion']);

        $payload['trayecto'] = 'IX';
        $payload['seccion'] = 'Z';
        $this->post('/proyectos', $payload)->assertRedirectToRoute('historial.index');

        $proyecto = ProyectoCoordinacion::query()->where('nombre', 'Proyecto de prueba')->firstOrFail();
        $this->assertStringStartsWith('VET-'.now()->format('Y').'-', $proyecto->codigo);
        $this->assertSame('2028-I', $proyecto->periodo_academico);
        $this->assertSame('activo', $proyecto->estado);
    }

    public function test_csv_reports_follow_separator_and_cedula_privacy_settings(): void
    {
        ConfiguracionSistema::current()->update([
            'separador_csv' => ',',
            'incluir_cedulas_en_reportes' => false,
        ]);
        $docente = Docente::factory()->create(['cedula' => 'V-76543210']);
        $proyecto = ProyectoCoordinacion::factory()->create(['docente_id' => $docente->id]);
        $proyecto->estudiantes()->create([
            'nombre' => 'Estudiante de reporte',
            'cedula' => 'V-12345678',
            'es_lider' => true,
        ]);

        $projectsCsv = $this->get('/reportes/proyectos.csv')->assertOk()->streamedContent();
        $teachersCsv = $this->get('/reportes/docentes.csv')->assertOk()->streamedContent();

        $this->assertStringContainsString('Código,Título', $projectsCsv);
        $this->assertStringContainsString('Estudiante de reporte', $projectsCsv);
        $this->assertStringNotContainsString('V-12345678', $projectsCsv);
        $this->assertStringNotContainsString('Cédula del tutor', $projectsCsv);
        $this->assertStringContainsString('Nombre,Apellido,Correo', $teachersCsv);
        $this->assertStringNotContainsString('V-76543210', $teachersCsv);
        $this->assertStringNotContainsString('Cédula', $teachersCsv);
    }

    public function test_teacher_registration_rejects_duplicate_identity_documents(): void
    {
        Docente::factory()->create(['cedula' => 'V-76543210']);

        $response = $this->from('/docentes')->post('/docentes', [
            'nombre' => 'María',
            'apellido' => 'Pérez',
            'cedula' => 'V-76543210',
            'email' => 'maria@example.test',
            'telefono' => '04140000000',
            'titulo_academico' => 'Médica Veterinaria',
            'especialidad' => 'Salud animal',
        ]);

        $response->assertSessionHasErrors('cedula');
        $this->assertDatabaseCount('docentes', 1);
    }

    public function test_history_filters_projects_by_academic_trayecto(): void
    {
        $docente = Docente::factory()->create();
        $includedProject = ProyectoCoordinacion::factory()->create([
            'docente_id' => $docente->id,
            'trayecto' => 'II',
            'nombre' => 'Proyecto que coincide',
        ]);
        $includedProject->estudiantes()->create([
            'nombre' => 'Estudiante líder',
            'es_lider' => true,
        ]);
        $documento = $includedProject->documentos()->create([
            'tipo' => 'informe_proyecto',
            'nombre' => 'Informe final',
            'nombre_original' => 'informe.pdf',
            'ruta' => "proyectos/{$includedProject->id}/documentos/informe.pdf",
            'mime_type' => 'application/pdf',
            'tamano' => 100,
        ]);
        ProyectoCoordinacion::factory()->create([
            'docente_id' => $docente->id,
            'trayecto' => 'IV',
            'nombre' => 'Proyecto fuera del filtro',
        ]);

        $response = $this->get('/historial?trayecto=II');

        $response->assertInertia(fn (Assert $page) => $page
            ->component('Historial/Index')
            ->has('proyectos.data', 1)
            ->where('proyectos.data.0.id', $includedProject->id)
            ->where('proyectos.data.0.estudiantes.0.es_lider', true)
            ->where('proyectos.data.0.documentos.0.id', $documento->id)
            ->where('filters.trayecto', 'II'));
    }

    public function test_updating_a_project_replaces_its_student_group(): void
    {
        $docente = Docente::factory()->create();
        $proyecto = ProyectoCoordinacion::factory()->create(['docente_id' => $docente->id]);
        $proyecto->estudiantes()->create(['nombre' => 'Estudiante anterior']);

        $response = $this->put("/proyectos/{$proyecto->id}", [
            'codigo' => $proyecto->codigo,
            'nombre' => 'Proyecto actualizado',
            'trayecto' => 'IV',
            'seccion' => 'A',
            'periodo_academico' => '2026-II',
            'docente_id' => $docente->id,
            'lider_index' => 0,
            'comunidad' => 'Comunidad nueva',
            'objetivo' => 'Objetivo actualizado',
            'descripcion' => 'Descripción actualizada',
            'fecha_inicio' => '2026-09-01',
            'fecha_fin' => '2026-12-01',
            'estado' => 'activo',
            'estudiantes' => [
                ['nombre' => 'Estudiante nuevo', 'cedula' => 'V-45678901'],
            ],
        ]);

        $response->assertRedirectToRoute('historial.index');
        $this->assertDatabaseMissing('proyecto_estudiantes', [
            'proyecto_coordinacion_id' => $proyecto->id,
            'nombre' => 'Estudiante anterior',
        ]);
        $this->assertDatabaseHas('proyecto_estudiantes', [
            'proyecto_coordinacion_id' => $proyecto->id,
            'nombre' => 'Estudiante nuevo',
            'cedula' => 'V-45678901',
            'es_lider' => true,
        ]);
    }

    public function test_reports_show_academic_totals_and_export_project_data_as_csv(): void
    {
        $docente = Docente::factory()->create();
        $proyecto = ProyectoCoordinacion::factory()->create([
            'docente_id' => $docente->id,
            'nombre' => 'Proyecto de reporte',
            'trayecto' => 'I',
            'estado' => 'activo',
        ]);
        $proyecto->estudiantes()->create([
            'nombre' => 'Estudiante de reporte',
            'cedula' => 'V-34567890',
            'es_lider' => true,
        ]);

        $this->get('/reportes')->assertInertia(fn (Assert $page) => $page
            ->component('Reportes/Index')
            ->where('metrics.total_proyectos', 1)
            ->where('metrics.estudiantes_registrados', 1)
            ->has('por_estado', 1));

        $response = $this->get('/reportes/proyectos.csv');

        $response->assertOk()->assertDownload();
        $this->assertStringContainsString('Proyecto de reporte', $response->streamedContent());
        $this->assertStringContainsString('Estudiante de reporte', $response->streamedContent());
        $this->assertStringContainsString('Líder del proyecto', $response->streamedContent());
    }

    public function test_legacy_inventory_and_community_modules_are_no_longer_routable(): void
    {
        $this->get('/insumos')->assertNotFound();
        $this->get('/movimientos')->assertNotFound();
        $this->get('/vinculacion')->assertNotFound();
        $this->getJson('/api/v1/insumos')->assertNotFound();
    }

    /**
     * @return array<string, mixed>
     */
    private function validProjectPayload(Docente $docente): array
    {
        return [
            'codigo' => 'PST-PRUEBA-26',
            'nombre' => 'Proyecto de prueba',
            'trayecto' => 'II',
            'seccion' => 'A',
            'periodo_academico' => '2026-II',
            'docente_id' => $docente->id,
            'lider_index' => 0,
            'comunidad' => 'Comunidad de prueba',
            'fecha_inicio' => '2026-09-01',
            'estado' => 'planificado',
            'estudiantes' => [
                ['nombre' => 'Estudiante líder', 'cedula' => 'V-12345678'],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function validSettingsPayload(): array
    {
        return [
            'institucion_nombre' => 'UPTP "Juan de Jesús Montilla"',
            'nombre_programa' => 'PNF Medicina Veterinaria',
            'sede' => 'Acarigua - Araure, Portuguesa',
            'correo_contacto' => null,
            'telefono_contacto' => null,
            'periodo_academico' => '2026-II',
            'trayectos' => ['I', 'II', 'III', 'IV', 'V'],
            'secciones' => ['A', 'B', 'C', 'D', 'E', 'F'],
            'prefijo_codigo' => 'PROY',
            'estado_proyecto_predeterminado' => 'planificado',
            'formatos_documentos' => ['pdf', 'doc', 'docx', 'odt', 'xls', 'xlsx', 'ods'],
            'tamano_maximo_documento_kb' => 2048,
            'cantidad_documentos_por_envio' => 3,
            'separador_csv' => ';',
            'incluir_cedulas_en_reportes' => true,
            'color_acento' => 'verde',
            'formato_fecha' => 'DD/MM/YYYY',
        ];
    }
}
