<?php

namespace Database\Seeders;

use App\Models\Docente;
use App\Models\ProyectoCoordinacion;
use Illuminate\Database\Seeder;

class DatosDemostracionAcademicaSeeder extends Seeder
{
    public function run(): void
    {
        $datosDocentes = [
            [
                'nombre' => 'Mariana',
                'apellido' => 'Rojas',
                'cedula' => 'V-90000001',
                'email' => 'mariana.rojas@example.test',
                'telefono' => '0255-000-1001',
                'titulo_academico' => 'Médica Veterinaria',
                'especialidad' => 'Salud pública veterinaria',
                'activo' => true,
            ],
            [
                'nombre' => 'Luisana',
                'apellido' => 'Pérez',
                'cedula' => 'V-90000002',
                'email' => 'luisana.perez@example.test',
                'telefono' => '0255-000-1002',
                'titulo_academico' => 'Médica Veterinaria',
                'especialidad' => 'Medicina de animales de compañía',
                'activo' => true,
            ],
            [
                'nombre' => 'José Antonio',
                'apellido' => 'Castillo',
                'cedula' => 'V-90000003',
                'email' => 'jose.castillo@example.test',
                'telefono' => '0255-000-1003',
                'titulo_academico' => 'Médico Veterinario',
                'especialidad' => 'Producción bovina',
                'activo' => true,
            ],
            [
                'nombre' => 'Ana Belén',
                'apellido' => 'Mendoza',
                'cedula' => 'V-90000004',
                'email' => 'ana.mendoza@example.test',
                'telefono' => '0255-000-1004',
                'titulo_academico' => 'Médica Veterinaria',
                'especialidad' => 'Producción avícola y bioseguridad',
                'activo' => true,
            ],
            [
                'nombre' => 'Carlos Eduardo',
                'apellido' => 'Vázquez',
                'cedula' => 'V-90000005',
                'email' => 'carlos.vazquez@example.test',
                'telefono' => '0255-000-1005',
                'titulo_academico' => 'Médico Veterinario',
                'especialidad' => 'Parasitología animal',
                'activo' => true,
            ],
            [
                'nombre' => 'Rosa Elena',
                'apellido' => 'Quintero',
                'cedula' => 'V-90000006',
                'email' => 'rosa.quintero@example.test',
                'telefono' => '0255-000-1006',
                'titulo_academico' => 'Médica Veterinaria',
                'especialidad' => 'Medicina preventiva y extensión rural',
                'activo' => true,
            ],
        ];

        $docentes = [];

        foreach ($datosDocentes as $datosDocente) {
            $docentes[$datosDocente['cedula']] = Docente::query()->firstOrCreate(
                ['cedula' => $datosDocente['cedula']],
                $datosDocente,
            );
        }

        $proyectos = [
            [
                'codigo' => 'ACAR-2025-001',
                'nombre' => 'Jornadas de vacunación y desparasitación de caninos y felinos en Payara',
                'descripcion' => 'Jornadas comunitarias de atención preventiva y orientación a familias sobre el cuidado de animales de compañía.',
                'objetivo' => 'Promover la prevención de enfermedades frecuentes en perros y gatos de la comunidad.',
                'trayecto' => 'II',
                'seccion' => 'A',
                'periodo_academico' => '2025-I',
                'docente_cedula' => 'V-90000002',
                'comunidad' => 'Payara, municipio Páez',
                'fecha_inicio' => '2025-03-10',
                'fecha_fin' => '2025-07-18',
                'estado' => 'completado',
                'estudiantes' => [
                    ['nombre' => 'Daniela García', 'cedula' => 'V-91000001', 'es_lider' => true],
                    ['nombre' => 'Miguel Tovar', 'cedula' => 'V-91000002', 'es_lider' => false],
                    ['nombre' => 'Andrea Salas', 'cedula' => 'V-91000003', 'es_lider' => false],
                ],
            ],
            [
                'codigo' => 'ACAR-2025-002',
                'nombre' => 'Educación comunitaria sobre tenencia responsable en La Goajira',
                'descripcion' => 'Actividades educativas y visitas de orientación a vecinos del sector La Goajira, en Acarigua.',
                'objetivo' => 'Fortalecer prácticas de cuidado, vacunación y control reproductivo de mascotas.',
                'trayecto' => 'III',
                'seccion' => 'B',
                'periodo_academico' => '2025-II',
                'docente_cedula' => 'V-90000001',
                'comunidad' => 'La Goajira, Acarigua',
                'fecha_inicio' => '2025-09-15',
                'fecha_fin' => '2026-01-30',
                'estado' => 'completado',
                'estudiantes' => [
                    ['nombre' => 'Valentina Rivas', 'cedula' => 'V-91000004', 'es_lider' => true],
                    ['nombre' => 'José Manuel Díaz', 'cedula' => 'V-91000005', 'es_lider' => false],
                    ['nombre' => 'Camila Figueroa', 'cedula' => 'V-91000006', 'es_lider' => false],
                    ['nombre' => 'Pedro Pacheco', 'cedula' => 'V-91000007', 'es_lider' => false],
                ],
            ],
            [
                'codigo' => 'ACAR-2026-001',
                'nombre' => 'Plan preventivo de salud animal para pequeños productores de Baraure',
                'descripcion' => 'Levantamiento de necesidades y sesiones de acompañamiento sobre manejo sanitario de animales de producción.',
                'objetivo' => 'Apoyar a productores locales en la identificación temprana de problemas sanitarios.',
                'trayecto' => 'IV',
                'seccion' => 'A',
                'periodo_academico' => '2026-I',
                'docente_cedula' => 'V-90000003',
                'comunidad' => 'Baraure, municipio Araure',
                'fecha_inicio' => '2026-02-16',
                'fecha_fin' => '2026-06-26',
                'estado' => 'completado',
                'estudiantes' => [
                    ['nombre' => 'Luisana Colmenares', 'cedula' => 'V-91000008', 'es_lider' => true],
                    ['nombre' => 'Gabriel Márquez', 'cedula' => 'V-91000009', 'es_lider' => false],
                    ['nombre' => 'Paola Araujo', 'cedula' => 'V-91000010', 'es_lider' => false],
                ],
            ],
            [
                'codigo' => 'ACAR-2026-002',
                'nombre' => 'Bioseguridad en pequeñas unidades avícolas de La Lucía',
                'descripcion' => 'Diagnóstico de prácticas de bioseguridad y elaboración de recomendaciones para unidades de producción avícola.',
                'objetivo' => 'Mejorar la prevención de enfermedades mediante prácticas básicas de higiene y control.',
                'trayecto' => 'V',
                'seccion' => 'C',
                'periodo_academico' => '2026-II',
                'docente_cedula' => 'V-90000004',
                'comunidad' => 'La Lucía, municipio Araure',
                'fecha_inicio' => '2026-09-08',
                'fecha_fin' => null,
                'estado' => 'activo',
                'estudiantes' => [
                    ['nombre' => 'María Fernanda León', 'cedula' => 'V-91000011', 'es_lider' => true],
                    ['nombre' => 'Javier Giménez', 'cedula' => 'V-91000012', 'es_lider' => false],
                    ['nombre' => 'Sofía Castillo', 'cedula' => 'V-91000013', 'es_lider' => false],
                    ['nombre' => 'Andrés Páez', 'cedula' => 'V-91000014', 'es_lider' => false],
                ],
            ],
            [
                'codigo' => 'ACAR-2026-003',
                'nombre' => 'Control sanitario y registro básico de bovinos en Camburito',
                'descripcion' => 'Acompañamiento a familias productoras para organizar registros sanitarios y reconocer signos de alerta.',
                'objetivo' => 'Fomentar el seguimiento preventivo de los rebaños bovinos de la zona.',
                'trayecto' => 'IV',
                'seccion' => 'B',
                'periodo_academico' => '2026-II',
                'docente_cedula' => 'V-90000003',
                'comunidad' => 'Camburito, municipio Araure',
                'fecha_inicio' => '2026-09-22',
                'fecha_fin' => null,
                'estado' => 'activo',
                'estudiantes' => [
                    ['nombre' => 'Ricardo Pérez', 'cedula' => 'V-91000015', 'es_lider' => true],
                    ['nombre' => 'Natalia Ojeda', 'cedula' => 'V-91000016', 'es_lider' => false],
                    ['nombre' => 'Samuel Rojas', 'cedula' => 'V-91000017', 'es_lider' => false],
                ],
            ],
            [
                'codigo' => 'ACAR-2026-004',
                'nombre' => 'Prevención de ectoparásitos en bovinos de Mijagüito',
                'descripcion' => 'Evaluación participativa de prácticas de prevención y orientación sobre el uso responsable de tratamientos veterinarios.',
                'objetivo' => 'Reducir riesgos asociados a infestaciones parasitarias en animales de producción.',
                'trayecto' => 'III',
                'seccion' => 'C',
                'periodo_academico' => '2026-II',
                'docente_cedula' => 'V-90000005',
                'comunidad' => 'Mijagüito, municipio Araure',
                'fecha_inicio' => '2026-10-05',
                'fecha_fin' => null,
                'estado' => 'activo',
                'estudiantes' => [
                    ['nombre' => 'Gabriela Mendoza', 'cedula' => 'V-91000018', 'es_lider' => true],
                    ['nombre' => 'Emilio Soteldo', 'cedula' => 'V-91000019', 'es_lider' => false],
                    ['nombre' => 'Victoria Páez', 'cedula' => 'V-91000020', 'es_lider' => false],
                ],
            ],
            [
                'codigo' => 'ACAR-2026-005',
                'nombre' => 'Orientación veterinaria para familias productoras de Durigua',
                'descripcion' => 'Encuentros con habitantes del sector para conversar sobre manejo preventivo y canalización de consultas veterinarias.',
                'objetivo' => 'Facilitar el acceso a información práctica sobre bienestar y salud animal.',
                'trayecto' => 'II',
                'seccion' => 'B',
                'periodo_academico' => '2026-II',
                'docente_cedula' => 'V-90000006',
                'comunidad' => 'Durigua, Acarigua',
                'fecha_inicio' => '2026-09-30',
                'fecha_fin' => null,
                'estado' => 'pausado',
                'estudiantes' => [
                    ['nombre' => 'Marcos Silva', 'cedula' => 'V-91000021', 'es_lider' => true],
                    ['nombre' => 'Elena Rivas', 'cedula' => 'V-91000022', 'es_lider' => false],
                    ['nombre' => 'Diego Mendoza', 'cedula' => 'V-91000023', 'es_lider' => false],
                ],
            ],
            [
                'codigo' => 'ACAR-2026-006',
                'nombre' => 'Diagnóstico participativo de salud animal en el casco central de Acarigua',
                'descripcion' => 'Recopilación de inquietudes de la comunidad y diseño de una propuesta de actividades preventivas.',
                'objetivo' => 'Priorizar necesidades de atención y educación veterinaria en sectores urbanos de Acarigua.',
                'trayecto' => 'I',
                'seccion' => 'A',
                'periodo_academico' => '2026-II',
                'docente_cedula' => 'V-90000001',
                'comunidad' => 'Casco central, Acarigua',
                'fecha_inicio' => '2026-12-10',
                'fecha_fin' => '2027-03-26',
                'estado' => 'planificado',
                'estudiantes' => [
                    ['nombre' => 'Isabella Tovar', 'cedula' => 'V-91000024', 'es_lider' => true],
                    ['nombre' => 'Adrián Figueroa', 'cedula' => 'V-91000025', 'es_lider' => false],
                    ['nombre' => 'Carolina Vásquez', 'cedula' => 'V-91000026', 'es_lider' => false],
                ],
            ],
        ];

        foreach ($proyectos as $datosProyecto) {
            $estudiantes = $datosProyecto['estudiantes'];
            $docente = $docentes[$datosProyecto['docente_cedula']];
            unset($datosProyecto['estudiantes'], $datosProyecto['docente_cedula']);

            $datosProyecto['docente_id'] = $docente->id;
            $datosProyecto['responsable'] = trim($docente->nombre.' '.$docente->apellido);
            $datosProyecto['ubicacion'] = $datosProyecto['comunidad'];

            $proyecto = ProyectoCoordinacion::query()->firstOrCreate(
                ['codigo' => $datosProyecto['codigo']],
                $datosProyecto,
            );

            foreach ($estudiantes as $estudiante) {
                $proyecto->estudiantes()->firstOrCreate(
                    ['cedula' => $estudiante['cedula']],
                    $estudiante,
                );
            }
        }
    }
}
