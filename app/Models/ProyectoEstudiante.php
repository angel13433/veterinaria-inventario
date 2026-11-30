<?php

namespace App\Models;

use Database\Factories\ProyectoEstudianteFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProyectoEstudiante extends Model
{
    /** @use HasFactory<ProyectoEstudianteFactory> */
    use HasFactory;

    protected $fillable = [
        'proyecto_coordinacion_id',
        'nombre',
        'cedula',
        'es_lider',
    ];

    protected function casts(): array
    {
        return [
            'es_lider' => 'boolean',
        ];
    }

    public function proyecto(): BelongsTo
    {
        return $this->belongsTo(ProyectoCoordinacion::class, 'proyecto_coordinacion_id');
    }
}
