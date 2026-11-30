<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bitacora_sistema', function (Blueprint $table) {
            $table->id();
            $table->string('modulo', 60)->index();        // inventario, movimientos, proyectos, reportes, sistema
            $table->string('accion', 60)->index();        // crear, actualizar, eliminar, movimiento, exportar
            $table->string('entidad_tipo', 60)->nullable();
            $table->unsignedBigInteger('entidad_id')->nullable();
            $table->string('descripcion', 300);
            $table->jsonb('detalles')->nullable();
            $table->string('usuario', 120)->default('Coordinador Académico');
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bitacora_sistema');
    }
};
