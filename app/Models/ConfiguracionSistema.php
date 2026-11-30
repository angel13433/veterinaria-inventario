<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ConfiguracionSistema extends Model
{
    public const SINGLETON_ID = 1;

    protected $table = 'configuraciones_sistema';

    protected $fillable = [
        'institucion_nombre',
        'nombre_programa',
        'sede',
        'correo_contacto',
        'telefono_contacto',
        'periodo_academico',
        'trayectos',
        'secciones',
        'prefijo_codigo',
        'estado_proyecto_predeterminado',
        'formatos_documentos',
        'tamano_maximo_documento_kb',
        'cantidad_documentos_por_envio',
        'separador_csv',
        'incluir_cedulas_en_reportes',
        'color_acento',
        'formato_fecha',
    ];

    protected $casts = [
        'trayectos' => 'array',
        'secciones' => 'array',
        'formatos_documentos' => 'array',
        'tamano_maximo_documento_kb' => 'integer',
        'cantidad_documentos_por_envio' => 'integer',
        'incluir_cedulas_en_reportes' => 'boolean',
    ];

    public static function current(): self
    {
        return static::query()->findOrFail(self::SINGLETON_ID);
    }
}
