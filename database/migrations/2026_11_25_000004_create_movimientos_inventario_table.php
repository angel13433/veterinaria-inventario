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
        Schema::create('movimientos_inventario', function (Blueprint $table) {
            $table->id();
            $table->foreignId('insumo_id')->constrained('insumos')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('proyecto_coordinacion_id')->nullable()->constrained('proyectos_coordinacion')->nullOnDelete();
            $table->enum('tipo', ['entrada', 'salida', 'ajuste_positivo', 'ajuste_negativo', 'asignacion_proyecto', 'devolucion']);
            $table->decimal('cantidad', 12, 2);
            $table->decimal('stock_anterior', 12, 2);
            $table->decimal('stock_posterior', 12, 2);
            $table->string('lote', 80)->nullable();
            $table->date('fecha_vencimiento_lote')->nullable();
            $table->string('motivo', 200)->comment('Compra, donación, jornada de vacunación, esterilización, merma, vencimiento, etc.');
            $table->string('comprobante_referencia', 100)->nullable()->comment('Nro factura, orden de despacho, acta de entrega');
            $table->dateTime('fecha_movimiento')->useCurrent();
            $table->text('observaciones')->nullable();
            $table->timestamps();

            $table->index(['insumo_id', 'fecha_movimiento']);
            $table->index(['tipo', 'fecha_movimiento']);
            $table->index('proyecto_coordinacion_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('movimientos_inventario');
    }
};
