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
        Schema::create('proyecto_documentos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proyecto_coordinacion_id')
                ->constrained('proyectos_coordinacion')
                ->cascadeOnDelete();
            $table->string('tipo', 50);
            $table->string('nombre', 150)->nullable();
            $table->string('nombre_original');
            $table->string('ruta');
            $table->string('mime_type', 127)->nullable();
            $table->unsignedBigInteger('tamano');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('proyecto_documentos');
    }
};
