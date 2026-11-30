<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProyectoDocumento extends Model
{
    protected $fillable = [
        'proyecto_coordinacion_id',
        'tipo',
        'nombre',
        'nombre_original',
        'ruta',
        'mime_type',
        'tamano',
    ];

    protected $hidden = [
        'ruta',
    ];

    public function proyecto(): BelongsTo
    {
        return $this->belongsTo(ProyectoCoordinacion::class, 'proyecto_coordinacion_id');
    }
}
