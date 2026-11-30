<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProyectoCoordinacion extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'proyectos_coordinacion';

    protected $fillable = [
        'codigo',
        'nombre',
        'descripcion',
        'responsable',
        'ubicacion',
        'fecha_inicio',
        'fecha_fin',
        'estado',
    ];

    protected $casts = [
        'fecha_inicio' => 'date',
        'fecha_fin' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Movimientos de inventario asociados o asignados a este proyecto.
     */
    public function movimientos(): HasMany
    {
        return $this->hasMany(MovimientoInventario::class, 'proyecto_coordinacion_id');
    }
}
