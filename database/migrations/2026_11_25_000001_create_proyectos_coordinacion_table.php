<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('proyectos_coordinacion', function (Blueprint $table) {
            $table->id();
            $table->string('codigo', 50)->unique()->comment('Código identificador único, ej: PROY-VAC-2026');
            $table->string('nombre', 150);
            $table->text('descripcion')->nullable();
            $table->string('responsable', 150)->nullable()->comment('Médico veterinario o coordinador a cargo');
            $table->string('ubicacion', 200)->nullable()->comment('Zona, clínica, centro de acopio o comunidad');
            $table->date('fecha_inicio')->nullable();
            $table->date('fecha_fin')->nullable();
            $table->enum('estado', ['planificado', 'activo', 'pausado', 'completado', 'cancelado'])->default('activo');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['estado', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('proyectos_coordinacion');
    }
};
