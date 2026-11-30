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
        Schema::create('insumos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('categoria_id')->constrained('categorias')->restrictOnDelete();
            $table->string('codigo_sku', 60)->unique()->comment('Código de barra o SKU único');
            $table->string('nombre', 180);
            $table->text('descripcion')->nullable();
            $table->string('principio_activo', 150)->nullable()->comment('Relevante para medicamentos y fármacos');
            $table->string('presentacion', 100)->nullable()->comment('Ej: Frasco 100ml, Caja 50 unidades, Bolsa 15kg');
            $table->string('unidad_medida', 30)->comment('unidad, ml, l, mg, g, kg, dosis, frasco, caja');
            $table->decimal('stock_actual', 12, 2)->default(0.00);
            $table->decimal('stock_minimo', 12, 2)->default(5.00);
            $table->decimal('precio_unitario_estimado', 10, 2)->nullable();
            $table->string('lote_actual', 80)->nullable();
            $table->date('fecha_vencimiento')->nullable();
            $table->enum('estado', ['disponible', 'por_agotar', 'agotado', 'vencido', 'inactivo'])->default('disponible');
            $table->boolean('requiere_refrigeracion')->default(false)->comment('Cadena de frío');
            $table->string('temperatura_almacenamiento', 50)->nullable()->comment('Ej: 2°C a 8°C');
            $table->text('observaciones')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['categoria_id', 'estado']);
            $table->index('fecha_vencimiento');
            $table->index('stock_actual');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('insumos');
    }
};
