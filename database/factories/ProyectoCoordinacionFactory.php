<?php

namespace Database\Factories;

use App\Models\ProyectoCoordinacion;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProyectoCoordinacion>
 */
class ProyectoCoordinacionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'codigo' => 'PROY-'.fake()->unique()->bothify('####-????'),
            'nombre' => fake()->sentence(5),
            'descripcion' => fake()->paragraph(),
            'responsable' => fake()->name(),
            'ubicacion' => fake()->city(),
            'fecha_inicio' => fake()->date(),
            'fecha_fin' => fake()->date(),
            'estado' => 'planificado',
            'trayecto' => 'I',
            'seccion' => 'A',
            'periodo_academico' => '2026-I',
            'objetivo' => fake()->sentence(),
            'comunidad' => fake()->city(),
        ];
    }
}
