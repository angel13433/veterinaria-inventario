<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateInsumoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $insumoId = $this->route('insumo') ? (is_object($this->route('insumo')) ? $this->route('insumo')->id : $this->route('insumo')) : null;

        return [
            'categoria_id' => ['sometimes', 'required', 'exists:categorias,id'],
            'codigo_sku' => ['sometimes', 'required', 'string', 'max:60', Rule::unique('insumos', 'codigo_sku')->ignore($insumoId)],
            'nombre' => ['sometimes', 'required', 'string', 'max:180'],
            'descripcion' => ['nullable', 'string'],
            'principio_activo' => ['nullable', 'string', 'max:150'],
            'presentacion' => ['nullable', 'string', 'max:100'],
            'unidad_medida' => ['sometimes', 'required', 'string', 'max:30'],
            'stock_minimo' => ['sometimes', 'required', 'numeric', 'min:0'],
            'precio_unitario_estimado' => ['nullable', 'numeric', 'min:0'],
            'lote_actual' => ['nullable', 'string', 'max:80'],
            'fecha_vencimiento' => ['nullable', 'date'],
            'requiere_refrigeracion' => ['boolean'],
            'temperatura_almacenamiento' => ['nullable', 'string', 'max:50'],
            'observaciones' => ['nullable', 'string'],
        ];
    }
}
