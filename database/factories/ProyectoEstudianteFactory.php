<?php

namespace Database\Factories;

use App\Models\ProyectoCoordinacion;
use App\Models\ProyectoEstudiante;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProyectoEstudiante>
 */
class ProyectoEstudianteFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'proyecto_coordinacion_id' => ProyectoCoordinacion::factory(),
            'nombre' => fake()->name(),
            'cedula' => fake()->optional()->numerify('V-########'),
        ];
    }
}
