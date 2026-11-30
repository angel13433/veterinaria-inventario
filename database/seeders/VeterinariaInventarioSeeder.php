<?php

namespace Database\Seeders;

use App\Models\Categoria;
use App\Models\Insumo;
use App\Models\MovimientoInventario;
use App\Models\ProyectoCoordinacion;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class VeterinariaInventarioSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Usuarios Veterinarios y de Coordinación
        $coordinador = User::firstOrCreate(
            ['email' => 'coordinacion@veterinaria.gob'],
            [
                'name' => 'Dra. Elena Ramos (Coordinadora)',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );

        $veterinarioCampo = User::firstOrCreate(
            ['email' => 'campo@veterinaria.gob'],
            [
                'name' => 'Dr. Carlos Mendoza (Veterinario de Campo)',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );

        // 2. Proyectos de Coordinación Veterinaria
        $proyectosData = [
            [
                'codigo' => 'PROY-VAC-2026',
                'nombre' => 'Campaña Masiva de Vacunación Antirrábica 2026',
                'descripcion' => 'Inmunización canina y felina en distritos rurales y suburbanos prioritarios.',
                'responsable' => 'Dra. Elena Ramos',
                'ubicacion' => 'Zona Rural Norte y Periferia',
                'fecha_inicio' => Carbon::parse('2026-01-15'),
                'fecha_fin' => Carbon::parse('2026-12-15'),
                'estado' => 'activo',
            ],
            [
                'codigo' => 'PROY-EST-2026',
                'nombre' => 'Jornada Integral de Esterilización Quirúrgica',
                'descripcion' => 'Castración y esterilización gratuita para control de natalidad animal en refugios y albergues.',
                'responsable' => 'Dr. Carlos Mendoza',
                'ubicacion' => 'Clínica Móvil Veterinaria - Sector Centro',
                'fecha_inicio' => Carbon::parse('2026-03-01'),
                'fecha_fin' => Carbon::parse('2026-09-30'),
                'estado' => 'activo',
            ],
            [
                'codigo' => 'PROY-ZOON-SUR',
                'nombre' => 'Monitoreo Epidemiológico y Control de Zoonosis',
                'descripcion' => 'Muestreo serológico, desparasitación estratégica en granjas y evaluación de fauna sinantrópica.',
                'responsable' => 'Dr. Mario Valenzuela',
                'ubicacion' => 'Comunidades Agropecuarias del Sur',
                'fecha_inicio' => Carbon::parse('2026-02-10'),
                'fecha_fin' => Carbon::parse('2026-11-20'),
                'estado' => 'activo',
            ],
        ];

        $proyectos = [];
        foreach ($proyectosData as $item) {
            $proyectos[$item['codigo']] = ProyectoCoordinacion::create($item);
        }

        // 3. Categorías de Insumos Veterinarios
        $categoriasData = [
            [
                'nombre' => 'Fármacos y Medicamentos',
                'slug' => 'farmacos-medicamentos',
                'descripcion' => 'Antibióticos, antiinflamatorios, anestésicos y analgésicos de uso veterinario.',
            ],
            [
                'nombre' => 'Biológicos y Vacunas',
                'slug' => 'biologicos-vacunas',
                'descripcion' => 'Vacunas virales/bacterianas, sueros y toxoides que exigen refrigeración.',
            ],
            [
                'nombre' => 'Material Médico Quirúrgico',
                'slug' => 'material-medico-quirurgico',
                'descripcion' => 'Suturas, jeringas, agujas, gasas, guantes, bisturís y descartables.',
            ],
            [
                'nombre' => 'Alimentos y Suplementos',
                'slug' => 'alimentos-suplementos',
                'descripcion' => 'Alimento balanceado, sales minerales, complejos vitamínicos y sustitutos lácteos.',
            ],
            [
                'nombre' => 'Equipos e Insumos de Campo',
                'slug' => 'equipos-insumos-campo',
                'descripcion' => 'Termos de nitrógeno, hieleras portátiles, lazos de captura, lectores de microchip y básculas.',
            ],
        ];

        $categorias = [];
        foreach ($categoriasData as $item) {
            $categorias[$item['slug']] = Categoria::create($item);
        }

        // 4. Insumos Veterinarios Realistas
        $insumosData = [
            // Vacunas y Biológicos
            [
                'categoria_slug' => 'biologicos-vacunas',
                'codigo_sku' => 'VAC-RAB-10D',
                'nombre' => 'Vacuna Antirrábica Inactivada (Rabisin / Nobivac Rabies)',
                'principio_activo' => 'Virus Rábico inactivado cepa Pasteur',
                'presentacion' => 'Frasco vial multidosis 10 dosis (10 ml)',
                'unidad_medida' => 'frasco',
                'stock_actual' => 120.00,
                'stock_minimo' => 30.00,
                'precio_unitario_estimado' => 18.50,
                'lote_actual' => 'LT-2026-RAB04',
                'fecha_vencimiento' => Carbon::now()->addMonths(8),
                'estado' => 'disponible',
                'requiere_refrigeracion' => true,
                'temperatura_almacenamiento' => '2°C a 8°C',
                'observaciones' => 'Mantener estrictamente en cadena de frío sin congelar.',
            ],
            [
                'categoria_slug' => 'biologicos-vacunas',
                'codigo_sku' => 'VAC-OCT-BOV',
                'nombre' => 'Vacuna Clostridial Octavalente Bovina/Ovina',
                'principio_activo' => 'Toxoides de Clostridium chauvoei, septicum, novyi, perfringens',
                'presentacion' => 'Frasco 250 ml (50 dosis)',
                'unidad_medida' => 'frasco',
                'stock_actual' => 15.00,
                'stock_minimo' => 10.00,
                'precio_unitario_estimado' => 42.00,
                'lote_actual' => 'LT-CLOST-992',
                'fecha_vencimiento' => Carbon::now()->addMonths(14),
                'estado' => 'disponible',
                'requiere_refrigeracion' => true,
                'temperatura_almacenamiento' => '2°C a 8°C',
                'observaciones' => 'Para prevención de carbunclo sintomático y enterotoxemias.',
            ],
            // Fármacos
            [
                'categoria_slug' => 'farmacos-medicamentos',
                'codigo_sku' => 'MED-KET-100',
                'nombre' => 'Ketamina Clorhidrato 100 mg/ml',
                'principio_activo' => 'Ketamina HCl 100mg/ml',
                'presentacion' => 'Frasco ampolla 50 ml',
                'unidad_medida' => 'frasco',
                'stock_actual' => 8.00,
                'stock_minimo' => 10.00,
                'precio_unitario_estimado' => 24.00,
                'lote_actual' => 'KETA-8812',
                'fecha_vencimiento' => Carbon::now()->addMonths(12),
                'estado' => 'por_agotar',
                'requiere_refrigeracion' => false,
                'temperatura_almacenamiento' => 'Ambiente < 30°C',
                'observaciones' => 'Sustancia psicotrópica regulada sujeta a control de recetario archivado.',
            ],
            [
                'categoria_slug' => 'farmacos-medicamentos',
                'codigo_sku' => 'MED-XYL-20',
                'nombre' => 'Xilacina Sedante 2% (20 mg/ml)',
                'principio_activo' => 'Xilacina clorhidrato',
                'presentacion' => 'Frasco 50 ml',
                'unidad_medida' => 'frasco',
                'stock_actual' => 25.00,
                'stock_minimo' => 8.00,
                'precio_unitario_estimado' => 16.50,
                'lote_actual' => 'XYL-7740',
                'fecha_vencimiento' => Carbon::now()->addMonths(16),
                'estado' => 'disponible',
                'requiere_refrigeracion' => false,
                'temperatura_almacenamiento' => 'Ambiente < 25°C',
                'observaciones' => 'Pre-anestésico y relajante muscular para cirugías en campo.',
            ],
            [
                'categoria_slug' => 'farmacos-medicamentos',
                'codigo_sku' => 'MED-MELOX-05',
                'nombre' => 'Meloxicam Inyectable 5 mg/ml',
                'principio_activo' => 'Meloxicam',
                'presentacion' => 'Frasco 20 ml',
                'unidad_medida' => 'frasco',
                'stock_actual' => 3.00,
                'stock_minimo' => 5.00,
                'precio_unitario_estimado' => 12.00,
                'lote_actual' => 'MEL-3321',
                'fecha_vencimiento' => Carbon::now()->addDays(20), // Próximo a vencer
                'estado' => 'por_agotar',
                'requiere_refrigeracion' => false,
                'temperatura_almacenamiento' => 'Ambiente fresco',
                'observaciones' => 'Lote con vencimiento cercano.',
            ],
            [
                'categoria_slug' => 'farmacos-medicamentos',
                'codigo_sku' => 'MED-IVER-1P',
                'nombre' => 'Ivermectina 1% Endectocida',
                'principio_activo' => 'Ivermectina',
                'presentacion' => 'Frasco 500 ml',
                'unidad_medida' => 'frasco',
                'stock_actual' => 40.00,
                'stock_minimo' => 10.00,
                'precio_unitario_estimado' => 22.00,
                'lote_actual' => 'IVM-2025-01',
                'fecha_vencimiento' => Carbon::now()->addMonths(20),
                'estado' => 'disponible',
                'requiere_refrigeracion' => false,
                'temperatura_almacenamiento' => '15°C a 30°C protegido de la luz',
                'observaciones' => 'Uso en ganado y equinos para parásitos gastrointestinales y ectoparásitos.',
            ],
            // Quirúrgico
            [
                'categoria_slug' => 'material-medico-quirurgico',
                'codigo_sku' => 'MAT-JER-3ML',
                'nombre' => 'Jeringas Descartables 3 ml con Aguja 21G x 1.5"',
                'principio_activo' => null,
                'presentacion' => 'Caja x 100 unidades',
                'unidad_medida' => 'caja',
                'stock_actual' => 85.00,
                'stock_minimo' => 20.00,
                'precio_unitario_estimado' => 9.50,
                'lote_actual' => 'JER-2026-B',
                'fecha_vencimiento' => Carbon::now()->addYears(3),
                'estado' => 'disponible',
                'requiere_refrigeracion' => false,
                'temperatura_almacenamiento' => null,
                'observaciones' => 'Esterilizado con óxido de etileno.',
            ],
            [
                'categoria_slug' => 'material-medico-quirurgico',
                'codigo_sku' => 'MAT-SUT-VIC',
                'nombre' => 'Sutura Ácido Poliglicólico (Vicryl) 2-0 con Aguja Curva',
                'principio_activo' => null,
                'presentacion' => 'Caja x 36 sobres estériles',
                'unidad_medida' => 'caja',
                'stock_actual' => 14.00,
                'stock_minimo' => 5.00,
                'precio_unitario_estimado' => 45.00,
                'lote_actual' => 'SUT-9981',
                'fecha_vencimiento' => Carbon::now()->addYears(2),
                'estado' => 'disponible',
                'requiere_refrigeracion' => false,
                'temperatura_almacenamiento' => null,
                'observaciones' => 'Sutura absorbible para planos musculares y ligaduras en esterilizaciones.',
            ],
            // Alimentos
            [
                'categoria_slug' => 'alimentos-suplementos',
                'codigo_sku' => 'ALI-CAN-REC',
                'nombre' => 'Alimento Balanceado Canino Convalecencia y Alta Energía',
                'principio_activo' => 'Proteína cruda 32%, Grasa 20%',
                'presentacion' => 'Bolsa 15 kg',
                'unidad_medida' => 'bolsa',
                'stock_actual' => 30.00,
                'stock_minimo' => 8.00,
                'precio_unitario_estimado' => 38.00,
                'lote_actual' => 'ALIM-CAN-03',
                'fecha_vencimiento' => Carbon::now()->addMonths(10),
                'estado' => 'disponible',
                'requiere_refrigeracion' => false,
                'temperatura_almacenamiento' => 'Lugar seco sobre pallets',
                'observaciones' => 'Nutrición para animales rescatados en postoperatorio inmediato.',
            ],
            // Insumos de campo
            [
                'categoria_slug' => 'equipos-insumos-campo',
                'codigo_sku' => 'EQP-LEC-CHIP',
                'nombre' => 'Lector Universal de Microchips RFID ISO 11784/11785 FDX-B',
                'principio_activo' => null,
                'presentacion' => 'Unidad con estuche y cable de carga',
                'unidad_medida' => 'unidad',
                'stock_actual' => 6.00,
                'stock_minimo' => 2.00,
                'precio_unitario_estimado' => 110.00,
                'lote_actual' => 'SERIE-RFID-2026',
                'fecha_vencimiento' => null,
                'estado' => 'disponible',
                'requiere_refrigeracion' => false,
                'temperatura_almacenamiento' => null,
                'observaciones' => 'Equipo reutilizable para brigadas de identificación animal.',
            ],
            [
                'categoria_slug' => 'equipos-insumos-campo',
                'codigo_sku' => 'EQP-HLR-VAC',
                'nombre' => 'Hielera Térmica Portátil de Campo 12 Litros con Termómetro Digital',
                'principio_activo' => null,
                'presentacion' => 'Unidad térmica con 4 paquetes de gel refrigerante',
                'unidad_medida' => 'unidad',
                'stock_actual' => 12.00,
                'stock_minimo' => 4.00,
                'precio_unitario_estimado' => 65.00,
                'lote_actual' => 'HIEL-PORT-12L',
                'fecha_vencimiento' => null,
                'estado' => 'disponible',
                'requiere_refrigeracion' => false,
                'temperatura_almacenamiento' => null,
                'observaciones' => 'Garantiza autonomía de 18 horas a < 6°C para transporte de biológicos.',
            ],
        ];

        $insumosCreados = [];
        foreach ($insumosData as $item) {
            $catSlug = $item['categoria_slug'];
            unset($item['categoria_slug']);
            $item['categoria_id'] = $categorias[$catSlug]->id;

            $insumo = Insumo::create($item);
            $insumosCreados[$insumo->codigo_sku] = $insumo;

            // Registrar movimiento inicial de apertura de inventario
            MovimientoInventario::create([
                'insumo_id' => $insumo->id,
                'user_id' => $coordinador->id,
                'proyecto_coordinacion_id' => null,
                'tipo' => 'entrada',
                'cantidad' => $insumo->stock_actual,
                'stock_anterior' => 0.00,
                'stock_posterior' => $insumo->stock_actual,
                'lote' => $insumo->lote_actual,
                'fecha_vencimiento_lote' => $insumo->fecha_vencimiento,
                'motivo' => 'Inventario inicial de arranque del sistema',
                'comprobante_referencia' => 'ACTA-APERTURA-2026-001',
                'fecha_movimiento' => Carbon::now()->subDays(15),
                'observaciones' => 'Ingreso de existencias físicas validadas en almacén central.',
            ]);
        }

        // 5. Movimientos adicionales realistas (Asignaciones a proyectos y salidas de campo)
        $vacAntirrabica = $insumosCreados['VAC-RAB-10D'];
        $jeringas = $insumosCreados['MAT-JER-3ML'];
        $suturas = $insumosCreados['MAT-SUT-VIC'];
        $ketamina = $insumosCreados['MED-KET-100'];

        // Asignación de vacunas a Campaña Antirrábica
        $stockAnt = $vacAntirrabica->stock_actual;
        $cantidadAsignada = 20.00;
        $stockNuevo = $stockAnt - $cantidadAsignada;
        MovimientoInventario::create([
            'insumo_id' => $vacAntirrabica->id,
            'user_id' => $coordinador->id,
            'proyecto_coordinacion_id' => $proyectos['PROY-VAC-2026']->id,
            'tipo' => 'asignacion_proyecto',
            'cantidad' => $cantidadAsignada,
            'stock_anterior' => $stockAnt,
            'stock_posterior' => $stockNuevo,
            'lote' => $vacAntirrabica->lote_actual,
            'fecha_vencimiento_lote' => $vacAntirrabica->fecha_vencimiento,
            'motivo' => 'Despacho a brigada móvil para jornada antirrábica rural',
            'comprobante_referencia' => 'GUIA-DESPACHO-014',
            'fecha_movimiento' => Carbon::now()->subDays(3),
            'observaciones' => 'Transportado en termos con monitoreo constante de temperatura.',
        ]);
        $vacAntirrabica->update(['stock_actual' => $stockNuevo]);

        // Asignación de jeringas
        $stockAntJ = $jeringas->stock_actual;
        $cantJ = 15.00;
        $stockNuevoJ = $stockAntJ - $cantJ;
        MovimientoInventario::create([
            'insumo_id' => $jeringas->id,
            'user_id' => $veterinarioCampo->id,
            'proyecto_coordinacion_id' => $proyectos['PROY-VAC-2026']->id,
            'tipo' => 'asignacion_proyecto',
            'cantidad' => $cantJ,
            'stock_anterior' => $stockAntJ,
            'stock_posterior' => $stockNuevoJ,
            'lote' => $jeringas->lote_actual,
            'fecha_vencimiento_lote' => $jeringas->fecha_vencimiento,
            'motivo' => 'Suministro de jeringas descartables para campaña antirrábica',
            'comprobante_referencia' => 'VALE-SALIDA-089',
            'fecha_movimiento' => Carbon::now()->subDays(3),
            'observaciones' => 'Despachado a Dr. Carlos Mendoza para trabajo en terreno.',
        ]);
        $jeringas->update(['stock_actual' => $stockNuevoJ]);

        // Asignación de suturas y ketamina para Jornada de Esterilización
        $stockAntS = $suturas->stock_actual;
        $cantS = 4.00;
        $stockNuevoS = $stockAntS - $cantS;
        MovimientoInventario::create([
            'insumo_id' => $suturas->id,
            'user_id' => $veterinarioCampo->id,
            'proyecto_coordinacion_id' => $proyectos['PROY-EST-2026']->id,
            'tipo' => 'asignacion_proyecto',
            'cantidad' => $cantS,
            'stock_anterior' => $stockAntS,
            'stock_posterior' => $stockNuevoS,
            'lote' => $suturas->lote_actual,
            'fecha_vencimiento_lote' => $suturas->fecha_vencimiento,
            'motivo' => 'Uso en cirugías de castración canina y felina en albergue',
            'comprobante_referencia' => 'ORDEN-QUI-2026-05',
            'fecha_movimiento' => Carbon::now()->subDays(1),
            'observaciones' => 'Suturas absorbibles para quirófano móvil.',
        ]);
        $suturas->update(['stock_actual' => $stockNuevoS]);

        // Salida/Merma por rotura de frasco
        $stockAntK = $ketamina->stock_actual;
        $cantK = 1.00;
        $stockNuevoK = $stockAntK - $cantK;
        MovimientoInventario::create([
            'insumo_id' => $ketamina->id,
            'user_id' => $coordinador->id,
            'proyecto_coordinacion_id' => null,
            'tipo' => 'ajuste_negativo',
            'cantidad' => $cantK,
            'stock_anterior' => $stockAntK,
            'stock_posterior' => $stockNuevoK,
            'lote' => $ketamina->lote_actual,
            'fecha_vencimiento_lote' => $ketamina->fecha_vencimiento,
            'motivo' => 'Rotura accidental de ampolla durante descarga de almacén',
            'comprobante_referencia' => 'ACTA-MERMA-003',
            'fecha_movimiento' => Carbon::now()->subHours(12),
            'observaciones' => 'Reporte firmado por supervisión y archivado en libro de control.',
        ]);
        $ketamina->stock_actual = $stockNuevoK;
        $ketamina->recalcularEstado();
    }
}
