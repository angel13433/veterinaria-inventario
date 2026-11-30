<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Insumo;
use App\Models\MovimientoInventario;
use App\Models\ProyectoCoordinacion;
use App\Models\BitacoraSistema;
use App\Models\User;

class DemostracionSeeder extends Seeder
{
    /**
     * Carga controlada y realista para la presentación y demostración:
     * - Exactamente 2 Proyectos Sociotecnológicos del PNF Medicina Veterinaria UPTP "J.J. Montilla"
     * - 5 Insumos clave con stock, lotes, vencimiento y categorías reales
     * - Movimientos reales de Entrada (compra/dotación institucional)
     * - Movimientos reales de Asignación / Salida a los 2 Proyectos y sus Brigadas
     * - Registro en Bitácora del Sistema con trazabilidad de cada acción
     */
    public function run(): void
    {
        // 1. Limpiar registros previos de tablas de dominio para evitar duplicados o inconsistencias
        DB::statement('TRUNCATE TABLE movimientos_inventario CASCADE;');
        DB::statement('TRUNCATE TABLE insumos CASCADE;');
        DB::statement('TRUNCATE TABLE proyectos_coordinacion CASCADE;');
        DB::statement('TRUNCATE TABLE bitacora_sistema CASCADE;');

        // Obtener usuario coordinador
        $coordinador = User::first();
        $userId = $coordinador ? $coordinador->id : null;

        // 2. Registrar los 2 Proyectos Sociotecnológicos del PNF Medicina Veterinaria (Acarigua - Araure)
        $proyecto1 = ProyectoCoordinacion::create([
            'codigo' => 'PST-VAC-2026-01',
            'nombre' => 'Plan de Vacunación Bovina y Control Sanitario de Rumiantes',
            'descripcion' => 'Inmunización y desparasitación de rebaños bovinos y bufalinos en comunidades periurbanas de Acarigua.',
            'responsable' => 'María González (Estudiante Líder) / Tutor: Dr. Ramón Silva',
            'ubicacion' => 'Comunidad El Paují, Municipio Páez (Acarigua)',
            'fecha_inicio' => '2026-10-01',
            'fecha_fin' => '2026-12-15',
            'estado' => 'activo',
        ]);

        $proyecto2 = ProyectoCoordinacion::create([
            'codigo' => 'PST-CAP-2026-02',
            'nombre' => 'Diagnóstico Parasitológico y Manejo Sanitario Caprino y Ovino',
            'descripcion' => 'Evaluación coprológica, desparasitación focalizada y asistencia técnica pecuaria a pequeños productores de Araure.',
            'responsable' => 'Carlos Rojas (Estudiante Líder) / Tutora: Dra. Andrea Morales',
            'ubicacion' => 'Sector La Esperanza, Municipio Araure',
            'fecha_inicio' => '2026-10-15',
            'fecha_fin' => '2026-12-20',
            'estado' => 'activo',
        ]);

        BitacoraSistema::create([
            'modulo' => 'proyectos',
            'accion' => 'crear',
            'entidad_tipo' => 'ProyectoCoordinacion',
            'entidad_id' => $proyecto1->id,
            'descripcion' => "Registro formal del proyecto sociotecnológico '{$proyecto1->nombre}' con la comunidad de El Paují.",
            'detalles' => [
                'codigo' => $proyecto1->codigo,
                'lider' => $proyecto1->responsable,
                'ubicacion' => $proyecto1->ubicacion,
            ],
            'usuario' => 'Coordinador Académico',
            'ip_address' => '127.0.0.1',
        ]);

        BitacoraSistema::create([
            'modulo' => 'proyectos',
            'accion' => 'crear',
            'entidad_tipo' => 'ProyectoCoordinacion',
            'entidad_id' => $proyecto2->id,
            'descripcion' => "Registro formal del proyecto sociotecnológico '{$proyecto2->nombre}' en Sector La Esperanza.",
            'detalles' => [
                'codigo' => $proyecto2->codigo,
                'lider' => $proyecto2->responsable,
                'ubicacion' => $proyecto2->ubicacion,
            ],
            'usuario' => 'Coordinador Académico',
            'ip_address' => '127.0.0.1',
        ]);

        // 3. Registrar 5 Insumos Veterinarios Esenciales con stock inicial 0 para asentar sus entradas
        // Cat 1: Fármacos y Medicamentos
        // Cat 2: Biológicos y Vacunas
        // Cat 3: Material Médico Quirúrgico
        // Cat 5: Equipos e Insumos de Campo

        $insumo1 = Insumo::create([
            'categoria_id' => 1, // Fármacos y Medicamentos
            'codigo_sku' => 'MED-IVER-1P',
            'nombre' => 'Ivermectina 1% Solución Inyectable',
            'descripcion' => 'Endectocida de amplio espectro para bovinos, ovinos y caprinos.',
            'principio_activo' => 'Ivermectina 10 mg/ml',
            'presentacion' => 'Frasco 500 ml',
            'unidad_medida' => 'frasco',
            'stock_actual' => 0,
            'stock_minimo' => 5,
            'precio_unitario_estimado' => 22.50,
            'lote_actual' => 'LOTE-IV26-09',
            'fecha_vencimiento' => '2028-07-26',
            'estado' => 'disponible',
            'requiere_refrigeracion' => false,
            'temperatura_almacenamiento' => '15°C a 30°C',
        ]);

        $insumo2 = Insumo::create([
            'categoria_id' => 2, // Biológicos y Vacunas
            'codigo_sku' => 'VAC-RAB-VET',
            'nombre' => 'Vacuna Antirrábica Inactivada Bovina/Canina',
            'descripcion' => 'Inmunógeno monovalente inactivado con adyuvante para prevención de la rabia.',
            'principio_activo' => 'Virus Rábico Cepa Pasteur Inactivado',
            'presentacion' => 'Frasco 50 dosis (100 ml)',
            'unidad_medida' => 'frasco',
            'stock_actual' => 0,
            'stock_minimo' => 6,
            'precio_unitario_estimado' => 45.00,
            'lote_actual' => 'LOTE-VR26-03',
            'fecha_vencimiento' => '2027-10-15',
            'estado' => 'disponible',
            'requiere_refrigeracion' => true,
            'temperatura_almacenamiento' => '2°C a 8°C (Cadena de Frío Estricta)',
        ]);

        $insumo3 = Insumo::create([
            'categoria_id' => 3, // Material Médico Quirúrgico
            'codigo_sku' => 'MAT-JER-3ML',
            'nombre' => 'Jeringas Descartables 3 ml con Aguja 21G x 1.5"',
            'descripcion' => 'Jeringas estériles atóxicas para administración parenteral pecuaria.',
            'principio_activo' => null,
            'presentacion' => 'Caja 100 unidades',
            'unidad_medida' => 'caja',
            'stock_actual' => 0,
            'stock_minimo' => 10,
            'precio_unitario_estimado' => 12.00,
            'lote_actual' => 'LOTE-JG26-88',
            'fecha_vencimiento' => '2029-11-26',
            'estado' => 'disponible',
            'requiere_refrigeracion' => false,
        ]);

        $insumo4 = Insumo::create([
            'categoria_id' => 1, // Fármacos y Medicamentos
            'codigo_sku' => 'MED-OXI-L200',
            'nombre' => 'Oxitetraciclina L.A. 200 mg/ml',
            'descripcion' => 'Antibiótico inyectable de larga acción para infecciones respiratorias y sistémicas.',
            'principio_activo' => 'Oxitetraciclina Base 200 mg',
            'presentacion' => 'Frasco 250 ml',
            'unidad_medida' => 'frasco',
            'stock_actual' => 0,
            'stock_minimo' => 4,
            'precio_unitario_estimado' => 18.00,
            'lote_actual' => 'LOTE-OX26-11',
            'fecha_vencimiento' => '2027-12-30',
            'estado' => 'disponible',
            'requiere_refrigeracion' => false,
        ]);

        $insumo5 = Insumo::create([
            'categoria_id' => 5, // Equipos e Insumos de Campo
            'codigo_sku' => 'EQP-HLR-VAC',
            'nombre' => 'Hielera Térmica Portátil de Campo 12 Litros con Termómetro Digital',
            'descripcion' => 'Contenedor aislante para transporte de biológicos con monitoreo de temperatura.',
            'principio_activo' => null,
            'presentacion' => 'Unidad con sensores',
            'unidad_medida' => 'unidad',
            'stock_actual' => 0,
            'stock_minimo' => 2,
            'precio_unitario_estimado' => 65.00,
            'lote_actual' => 'LOTE-EQ26-01',
            'fecha_vencimiento' => null,
            'estado' => 'disponible',
            'requiere_refrigeracion' => false,
        ]);

        $insumos = [$insumo1, $insumo2, $insumo3, $insumo4, $insumo5];
        foreach ($insumos as $ins) {
            BitacoraSistema::create([
                'modulo' => 'inventario',
                'accion' => 'crear',
                'entidad_tipo' => 'Insumo',
                'entidad_id' => $ins->id,
                'descripcion' => "Alta en catálogo del insumo '{$ins->nombre}' [{$ins->codigo_sku}].",
                'detalles' => [
                    'sku' => $ins->codigo_sku,
                    'nombre' => $ins->nombre,
                    'unidad' => $ins->unidad_medida,
                ],
                'usuario' => 'Coordinador Académico',
                'ip_address' => '127.0.0.1',
            ]);
        }

        // 4. Registrar Entradas Reales (Dotación inicial del PNF Medicina Veterinaria)
        // Insumo 1: +40 frascos
        $this->registrarEntrada($insumo1, 40, 'Dotación Institucional UPTP - MPPEU', 'DOC-ING-2026-01', $userId);
        // Insumo 2: +25 frascos vacunas
        $this->registrarEntrada($insumo2, 25, 'Asignación Convenio Sanitario INSAI Portuguesa', 'ACTA-INS-2026-89', $userId);
        // Insumo 3: +70 cajas jeringas
        $this->registrarEntrada($insumo3, 70, 'Dotación Material Quirúrgico Almacén Central UPTP', 'ORD-SUM-2026-14', $userId);
        // Insumo 4: +20 frascos oxitetraciclina
        $this->registrarEntrada($insumo4, 20, 'Dotación Farmacia Veterinaria Docente', 'ACTA-FAR-2026-05', $userId);
        // Insumo 5: +6 unidades hieleras térmicas
        $this->registrarEntrada($insumo5, 6, 'Equipamiento de Campo para Brigadas PNF', 'FAC-EQU-2026-72', $userId);

        // 5. Registrar Asignaciones / Salidas Reales vinculadas a los 2 Proyectos Sociotecnológicos
        // Despacho a Proyecto 1 (Comunidad El Paují): Vacuna antirrábica, jeringas y hielera térmica
        $this->registrarSalidaAProyecto(
            $insumo2,
            5,
            $proyecto1,
            'Jornada de vacunación antirrábica a productores de la Comunidad El Paují',
            'VAL-BRIG-014',
            $userId
        );
        $this->registrarSalidaAProyecto(
            $insumo3,
            10,
            $proyecto1,
            'Insumos desechables para brigada de vacunación bovina en El Paují',
            'VAL-BRIG-014',
            $userId
        );
        $this->registrarSalidaAProyecto(
            $insumo5,
            2,
            $proyecto1,
            'Asignación en custodia de cadena de frío a brigadistas del Proyecto 014',
            'ACTA-PREST-03',
            $userId
        );

        // Despacho a Proyecto 2 (Sector La Esperanza): Ivermectina, Oxitetraciclina y jeringas
        $this->registrarSalidaAProyecto(
            $insumo1,
            6,
            $proyecto2,
            'Desparasitación masiva de rebaños caprinos en Sector La Esperanza',
            'VAL-BRIG-021',
            $userId
        );
        $this->registrarSalidaAProyecto(
            $insumo4,
            3,
            $proyecto2,
            'Tratamiento de afecciones respiratorias en apriscos de La Esperanza',
            'VAL-BRIG-021',
            $userId
        );
        $this->registrarSalidaAProyecto(
            $insumo3,
            5,
            $proyecto2,
            'Jeringas descartables para dosificación de desparasitantes en ovinos',
            'VAL-BRIG-021',
            $userId
        );

        // 6. Registro de sincronización inicial en bitácora
        BitacoraSistema::create([
            'modulo' => 'sistema',
            'accion' => 'inicializar',
            'entidad_tipo' => 'Sistema',
            'entidad_id' => null,
            'descripcion' => 'Inicialización integral del sistema completada con 2 proyectos sociotecnológicos y movimientos transaccionales de inventario vinculados.',
            'detalles' => [
                'proyectos_activos' => 2,
                'insumos_activos' => 5,
                'entregas_registradas' => 6,
                'institucion' => 'UPTP "Juan de Jesús Montilla"',
                'sede' => 'Acarigua - Araure, Portuguesa',
            ],
            'usuario' => 'Coordinador Académico',
            'ip_address' => '127.0.0.1',
        ]);
    }

    private function registrarEntrada(Insumo $insumo, float $cantidad, string $motivo, string $referencia, ?int $userId): void
    {
        $stockAnterior = $insumo->stock_actual;
        $stockPosterior = $stockAnterior + $cantidad;

        $insumo->update([
            'stock_actual' => $stockPosterior,
            'estado' => $stockPosterior <= $insumo->stock_minimo ? 'por_agotar' : 'disponible',
        ]);

        $mov = MovimientoInventario::create([
            'insumo_id' => $insumo->id,
            'user_id' => $userId,
            'proyecto_coordinacion_id' => null,
            'tipo' => 'entrada',
            'cantidad' => $cantidad,
            'stock_anterior' => $stockAnterior,
            'stock_posterior' => $stockPosterior,
            'lote' => $insumo->lote_actual,
            'fecha_vencimiento_lote' => $insumo->fecha_vencimiento,
            'motivo' => $motivo,
            'comprobante_referencia' => $referencia,
            'fecha_movimiento' => now()->subDays(rand(1, 4)),
            'observaciones' => 'Ingreso verificado en almacén central de medicina veterinaria.',
        ]);

        BitacoraSistema::create([
            'modulo' => 'movimientos',
            'accion' => 'movimiento',
            'entidad_tipo' => 'MovimientoInventario',
            'entidad_id' => $mov->id,
            'descripcion' => "Entrada de inventario: +{$cantidad} {$insumo->unidad_medida} de '{$insumo->nombre}' [Ref: {$referencia}].",
            'detalles' => [
                'tipo' => 'entrada',
                'sku' => $insumo->codigo_sku,
                'cantidad' => $cantidad,
                'stock_anterior' => $stockAnterior,
                'stock_posterior' => $stockPosterior,
                'motivo' => $motivo,
            ],
            'usuario' => 'Coordinador Académico',
            'ip_address' => '127.0.0.1',
        ]);
    }

    private function registrarSalidaAProyecto(
        Insumo $insumo,
        float $cantidad,
        ProyectoCoordinacion $proyecto,
        string $motivo,
        string $referencia,
        ?int $userId
    ): void {
        $stockAnterior = $insumo->stock_actual;
        $stockPosterior = max(0, $stockAnterior - $cantidad);

        $estado = 'disponible';
        if ($stockPosterior <= 0) {
            $estado = 'agotado';
        } elseif ($stockPosterior <= $insumo->stock_minimo) {
            $estado = 'por_agotar';
        }

        $insumo->update([
            'stock_actual' => $stockPosterior,
            'estado' => $estado,
        ]);

        $mov = MovimientoInventario::create([
            'insumo_id' => $insumo->id,
            'user_id' => $userId,
            'proyecto_coordinacion_id' => $proyecto->id,
            'tipo' => 'asignacion_proyecto',
            'cantidad' => $cantidad,
            'stock_anterior' => $stockAnterior,
            'stock_posterior' => $stockPosterior,
            'lote' => $insumo->lote_actual,
            'fecha_vencimiento_lote' => $insumo->fecha_vencimiento,
            'motivo' => $motivo,
            'comprobante_referencia' => $referencia,
            'fecha_movimiento' => now()->subHours(rand(2, 28)),
            'observaciones' => "Entrega autorizada por Coordinación para brigada en {$proyecto->ubicacion}.",
        ]);

        BitacoraSistema::create([
            'modulo' => 'movimientos',
            'accion' => 'movimiento',
            'entidad_tipo' => 'MovimientoInventario',
            'entidad_id' => $mov->id,
            'descripcion' => "Despacho a brigada: {$cantidad} {$insumo->unidad_medida} de '{$insumo->nombre}' asignadas al proyecto '{$proyecto->nombre}' [Ref: {$referencia}].",
            'detalles' => [
                'tipo' => 'asignacion_proyecto',
                'sku' => $insumo->codigo_sku,
                'proyecto' => $proyecto->nombre,
                'comunidad' => $proyecto->ubicacion,
                'cantidad' => $cantidad,
                'stock_anterior' => $stockAnterior,
                'stock_posterior' => $stockPosterior,
            ],
            'usuario' => 'Coordinador Académico',
            'ip_address' => '127.0.0.1',
        ]);
    }
}
