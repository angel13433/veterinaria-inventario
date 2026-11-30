<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('configuraciones_sistema', function (Blueprint $table) {
            $table->id();
            $table->string('institucion_nombre', 180);
            $table->string('nombre_programa', 150);
            $table->string('sede', 180);
            $table->string('correo_contacto')->nullable();
            $table->string('telefono_contacto', 40)->nullable();
            $table->string('periodo_academico', 30);
            $table->json('trayectos');
            $table->json('secciones');
            $table->string('prefijo_codigo', 12);
            $table->string('estado_proyecto_predeterminado', 30);
            $table->json('formatos_documentos');
            $table->unsignedSmallInteger('tamano_maximo_documento_kb');
            $table->unsignedTinyInteger('cantidad_documentos_por_envio');
            $table->string('separador_csv', 1);
            $table->boolean('incluir_cedulas_en_reportes');
            $table->string('color_acento', 20);
            $table->string('formato_fecha', 20);
            $table->timestamps();
        });

        DB::table('configuraciones_sistema')->insert([
            'institucion_nombre' => 'UPTP "Juan de Jesús Montilla"',
            'nombre_programa' => 'PNF Medicina Veterinaria',
            'sede' => 'Acarigua - Araure, Portuguesa',
            'correo_contacto' => null,
            'telefono_contacto' => null,
            'periodo_academico' => now()->format('Y').'-II',
            'trayectos' => json_encode(['I', 'II', 'III', 'IV', 'V'], JSON_THROW_ON_ERROR),
            'secciones' => json_encode(['A', 'B', 'C', 'D', 'E', 'F'], JSON_THROW_ON_ERROR),
            'prefijo_codigo' => 'PROY',
            'estado_proyecto_predeterminado' => 'planificado',
            'formatos_documentos' => json_encode(['pdf', 'doc', 'docx', 'odt', 'xls', 'xlsx', 'ods'], JSON_THROW_ON_ERROR),
            'tamano_maximo_documento_kb' => 2048,
            'cantidad_documentos_por_envio' => 3,
            'separador_csv' => ';',
            'incluir_cedulas_en_reportes' => true,
            'color_acento' => 'verde',
            'formato_fecha' => 'DD/MM/YYYY',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('configuraciones_sistema');
    }
};
