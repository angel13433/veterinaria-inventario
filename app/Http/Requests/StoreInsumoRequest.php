<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreInsumoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'categoria_id' => ['required', 'exists:categorias,id'],
            'codigo_sku' => ['required', 'string', 'max:60', 'unique:insumos,codigo_sku'],
            'nombre' => ['required', 'string', 'max:180'],
            'descripcion' => ['nullable', 'string'],
            'principio_activo' => ['nullable', 'string', 'max:150'],
            'presentacion' => ['nullable', 'string', 'max:100'],
            'unidad_medida' => ['required', 'string', 'max:30'],
            'stock_actual' => ['nullable', 'numeric', 'min:0'],
            'stock_minimo' => ['required', 'numeric', 'min:0'],
            'precio_unitario_estimado' => ['nullable', 'numeric', 'min:0'],
            'lote_actual' => ['nullable', 'string', 'max:80'],
            'fecha_vencimiento' => ['nullable', 'date'],
            'requiere_refrigeracion' => ['boolean'],
            'temperatura_almacenamiento' => ['nullable', 'string', 'max:50'],
            'observaciones' => ['nullable', 'string'],
        ];
    }
}
