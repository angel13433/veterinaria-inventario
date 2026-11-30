<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MovimientoInventario extends Model
{
    use HasFactory;

    protected $table = 'movimientos_inventario';

    protected $fillable = [
        'insumo_id',
        'user_id',
        'proyecto_coordinacion_id',
        'tipo',
        'cantidad',
        'stock_anterior',
        'stock_posterior',
        'lote',
        'fecha_vencimiento_lote',
        'motivo',
        'comprobante_referencia',
        'fecha_movimiento',
        'observaciones',
    ];

    protected $casts = [
        'insumo_id' => 'integer',
        'user_id' => 'integer',
        'proyecto_coordinacion_id' => 'integer',
        'cantidad' => 'decimal:2',
        'stock_anterior' => 'decimal:2',
        'stock_posterior' => 'decimal:2',
        'fecha_vencimiento_lote' => 'date',
        'fecha_movimiento' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Insumo afectado en este movimiento.
     */
    public function insumo(): BelongsTo
    {
        return $this->belongsTo(Insumo::class, 'insumo_id');
    }

    /**
     * Usuario que registró el movimiento.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Proyecto o área de coordinación al que se asignó/vinculó el insumo (opcional).
     */
    public function proyecto(): BelongsTo
    {
        return $this->belongsTo(ProyectoCoordinacion::class, 'proyecto_coordinacion_id');
    }
}
