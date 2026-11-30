<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMovimientoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'insumo_id' => ['required', 'exists:insumos,id'],
            'proyecto_coordinacion_id' => ['nullable', 'exists:proyectos_coordinacion,id'],
            'tipo' => ['required', 'in:entrada,salida,ajuste_positivo,ajuste_negativo,asignacion_proyecto,devolucion'],
            'cantidad' => ['required', 'numeric', 'gt:0'],
            'lote' => ['nullable', 'string', 'max:80'],
            'fecha_vencimiento_lote' => ['nullable', 'date'],
            'motivo' => ['required', 'string', 'max:200'],
            'comprobante_referencia' => ['nullable', 'string', 'max:100'],
            'fecha_movimiento' => ['nullable', 'date'],
            'observaciones' => ['nullable', 'string'],
        ];
    }
}
