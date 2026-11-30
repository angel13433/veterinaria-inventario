<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BitacoraSistema extends Model
{
    protected $table = 'bitacora_sistema';

    protected $fillable = [
        'modulo',
        'accion',
        'entidad_tipo',
        'entidad_id',
        'descripcion',
        'detalles',
        'usuario',
        'ip_address',
    ];

    protected $casts = [
        'detalles' => 'array',
    ];

    /**
     * Registra un evento en la bitácora integral del sistema.
     */
    public static function registrar(
        string $modulo,
        string $accion,
        string $descripcion,
        ?string $entidadTipo = null,
        ?int $entidadId = null,
        ?array $detalles = null,
        ?string $ip = null
    ): void {
        try {
            self::create([
                'modulo' => $modulo,
                'accion' => $accion,
                'entidad_tipo' => $entidadTipo,
                'entidad_id' => $entidadId,
                'descripcion' => $descripcion,
                'detalles' => $detalles,
                'usuario' => 'Coordinador Académico',
                'ip_address' => $ip,
            ]);
        } catch (\Throwable $e) {
            // No interrumpir el flujo principal si falla la bitácora
            report($e);
        }
    }
}
