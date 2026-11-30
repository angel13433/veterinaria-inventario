<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Insumo extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'insumos';

    protected $fillable = [
        'categoria_id',
        'codigo_sku',
        'nombre',
        'descripcion',
        'principio_activo',
        'presentacion',
        'unidad_medida',
        'stock_actual',
        'stock_minimo',
        'precio_unitario_estimado',
        'lote_actual',
        'fecha_vencimiento',
        'estado',
        'requiere_refrigeracion',
        'temperatura_almacenamiento',
        'observaciones',
    ];

    protected $casts = [
        'categoria_id' => 'integer',
        'stock_actual' => 'decimal:2',
        'stock_minimo' => 'decimal:2',
        'precio_unitario_estimado' => 'decimal:2',
        'fecha_vencimiento' => 'date',
        'requiere_refrigeracion' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Categoría a la que pertenece el insumo.
     */
    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class, 'categoria_id');
    }

    /**
     * Movimientos históricos de inventario para este insumo.
     */
    public function movimientos(): HasMany
    {
        return $this->hasMany(MovimientoInventario::class, 'insumo_id');
    }

    /**
     * Determina si el insumo está bajo de stock respecto al mínimo fijado.
     */
    public function getEsStockBajoAttribute(): bool
    {
        return (float)$this->stock_actual <= (float)$this->stock_minimo;
    }

    /**
     * Determina si el insumo está próximo a vencer (dentro de los próximos 30 días).
     */
    public function getProximoAVencerAttribute(): bool
    {
        if (!$this->fecha_vencimiento) {
            return false;
        }

        return $this->fecha_vencimiento->isFuture() && $this->fecha_vencimiento->diffInDays(now()) <= 30;
    }

    /**
     * Recalcula y actualiza automáticamente el estado según el stock y la fecha de vencimiento.
     */
    public function recalcularEstado(): void
    {
        if ($this->fecha_vencimiento && $this->fecha_vencimiento->isPast()) {
            $this->estado = 'vencido';
        } elseif ((float)$this->stock_actual <= 0) {
            $this->estado = 'agotado';
        } elseif ((float)$this->stock_actual <= (float)$this->stock_minimo) {
            $this->estado = 'por_agotar';
        } else {
            $this->estado = 'disponible';
        }

        $this->save();
    }
}
