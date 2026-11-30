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
        Schema::table('proyectos_coordinacion', function (Blueprint $table) {
            $table->string('trayecto', 50)->nullable();
            $table->string('seccion', 50)->nullable();
            $table->string('periodo_academico', 30)->nullable();
            $table->text('objetivo')->nullable();
            $table->string('comunidad', 200)->nullable();
            $table->foreignId('docente_id')
                ->nullable()
                ->constrained('docentes')
                ->nullOnDelete();
        });

        DB::table('proyectos_coordinacion')
            ->whereNull('comunidad')
            ->update(['comunidad' => DB::raw('ubicacion')]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('proyectos_coordinacion', function (Blueprint $table) {
            $table->dropForeign(['docente_id']);
            $table->dropColumn([
                'trayecto',
                'seccion',
                'periodo_academico',
                'objetivo',
                'comunidad',
                'docente_id',
            ]);
        });
    }
};
