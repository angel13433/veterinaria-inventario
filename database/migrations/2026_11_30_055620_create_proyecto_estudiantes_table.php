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
        Schema::create('proyecto_estudiantes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proyecto_coordinacion_id')
                ->constrained('proyectos_coordinacion')
                ->cascadeOnDelete();
            $table->string('nombre', 150);
            $table->string('cedula', 30)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('proyecto_estudiantes');
    }
};
