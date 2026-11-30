<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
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
        'objetivo',
        'trayecto',
        'seccion',
        'periodo_academico',
        'docente_id',
        'comunidad',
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

    public function docente(): BelongsTo
    {
        return $this->belongsTo(Docente::class, 'docente_id');
    }

    public function estudiantes(): HasMany
    {
        return $this->hasMany(ProyectoEstudiante::class, 'proyecto_coordinacion_id');
    }

    public function documentos(): HasMany
    {
        return $this->hasMany(ProyectoDocumento::class, 'proyecto_coordinacion_id');
    }
}
