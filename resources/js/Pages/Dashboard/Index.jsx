import React, { useState } from 'react';
import {
    SafetyCertificateOutlined,
    PlusOutlined,
    SearchOutlined,
    AlertOutlined,
    EnvironmentOutlined,
    ReadOutlined,
    ArrowUpOutlined,
    InboxOutlined,
    ProjectOutlined,
} from '@ant-design/icons';
import { Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import ModalTransaccion from '@/Components/ModalTransaccion';
import ModalFormProyecto from '@/Components/ModalFormProyecto';

/* ======= StatCard base del sistema ======= */
function StatCard({ label, value, change, icon: Icon, accent }) {
    const styles = {
        green: { bg: '#e8f4ee', color: '#229464' },
        teal: { bg: '#e6f3f4', color: '#278f91' },
        amber: { bg: '#fff3e3', color: '#d18a27' },
        red: { bg: '#fbeceb', color: '#d35b58' },
    };
    const st = styles[accent] || styles.green;

    return (
        <div
            style={{
                borderRadius: 16,
                border: '1px solid #e5ece8',
                background: '#ffffff',
                padding: 20,
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>{label}</span>
                <span
                    style={{
                        width: 36,
                        height: 36,
                        borderRadius: 12,
                        background: st.bg,
                        color: st.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 18,
                    }}
                >
                    <Icon />
                </span>
            </div>
            <div style={{ marginTop: 20, fontSize: 30, fontWeight: 800, letterSpacing: '-0.04em', color: '#19342b' }}>
                {value}
            </div>
            <div style={{ marginTop: 4, fontSize: 11, fontWeight: 600, color: '#64748b' }}>{change}</div>
        </div>
    );
}

/* ======= Status pill ======= */
function StatusBadge({ color, label }) {
    const styles = {
        green: { bg: '#e8f4ee', color: '#26855e' },
        amber: { bg: '#fff3e3', color: '#b77921' },
        blue: { bg: '#eaf1fb', color: '#3975ae' },
    };
    const st = styles[color] || styles.green;
    return (
        <span
            style={{
                display: 'inline-flex',
                borderRadius: 999,
                padding: '4px 10px',
                fontSize: 10,
                fontWeight: 700,
                background: st.bg,
                color: st.color,
            }}
        >
            {label}
        </span>
    );
}

/* ======= AlertItem ======= */
function AlertItem({ title, detail, tone }) {
    const styles = {
        amber: { bg: '#fff3e3', color: '#d18a27' },
        red: { bg: '#fbeceb', color: '#d35b58' },
        green: { bg: '#e8f4ee', color: '#26855e' },
    };
    const st = styles[tone] || styles.amber;
    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                borderRadius: 12,
                border: '1px solid #f0f4f2',
                padding: 12,
            }}
        >
            <span
                style={{
                    marginTop: 2,
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    background: st.bg,
                    color: st.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    flexShrink: 0,
                }}
            >
                <AlertOutlined />
            </span>
            <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>{title}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 3 }}>{detail}</div>
            </div>
        </div>
    );
}

/* ======= Mini bar chart SVG ======= */
function ActividadBarChart({ movimientos = [] }) {
    const dayLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Hoy'];
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push(d.toISOString().slice(0, 10));
    }

    const grouped = days.map((day, idx) => {
        const dayMovs = movimientos.filter(
            (m) => m.fecha_movimiento && m.fecha_movimiento.slice(0, 10) === day
        );
        return {
            label: dayLabels[idx],
            entradas: dayMovs.filter((m) => ['entrada', 'ajuste_positivo'].includes(m.tipo)).length,
            salidas: dayMovs.filter((m) => ['salida', 'ajuste_negativo'].includes(m.tipo)).length,
            devoluciones: dayMovs.filter((m) => ['devolucion', 'asignacion_proyecto'].includes(m.tipo)).length,
        };
    });

    const hasData = movimientos.length > 0;

    if (!hasData) {
        return (
            <div style={{ marginTop: 20, padding: '24px 12px', textAlign: 'center', fontSize: 13, color: '#64748b', background: '#f8faf9', borderRadius: 12 }}>
                Sin movimientos de inventario registrados en los últimos 7 días.
            </div>
        );
    }

    const max = Math.max(1, ...grouped.flatMap((x) => [x.entradas, x.salidas, x.devoluciones]));

    return (
        <div style={{ marginTop: 24, display: 'flex', alignItems: 'flex-end', gap: 8, height: 112, padding: '0 8px' }}>
            {grouped.map((g, index) => {
                const ent = Math.max(2, (g.entradas / max) * 88);
                const sal = Math.max(2, (g.salidas / max) * 88);
                const dev = Math.max(2, (g.devoluciones / max) * 88);

                return (
                    <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 1, height: 88, width: '100%', maxWidth: 40 }}>
                            <span style={{ width: '33.33%', height: ent, background: '#2bb673', borderRadius: '2px 2px 0 0' }} />
                            <span style={{ width: '33.33%', height: sal, background: '#f0ad4e', borderRadius: '2px 2px 0 0' }} />
                            <span style={{ width: '33.33%', height: dev, background: '#8cb7a3', borderRadius: '2px 2px 0 0' }} />
                        </div>
                        <span style={{ fontSize: 10, color: '#94a3b8' }}>{g.label}</span>
                    </div>
                );
            })}
        </div>
    );
}

/* ======= DASHBOARD PRINCIPAL ======= */
export default function DashboardIndex({
    metrics = {},
    proyectos_recientes = [],
    ultimos_movimientos = [],
    insumos_select = [],
    proyectos_select = [],
    alertas = [],
}) {
    const [openModalTransaccion, setOpenModalTransaccion] = useState(false);
    const [openModalProyecto, setOpenModalProyecto] = useState(false);
    const [showProjectSearch, setShowProjectSearch] = useState(false);
    const [projectSearch, setProjectSearch] = useState('');

    const estadoMap = {
        activo: { color: 'green', text: 'En ejecución' },
        planificado: { color: 'amber', text: 'Por iniciar' },
        completado: { color: 'blue', text: 'Completado' },
        pausado: { color: 'amber', text: 'Pausado' },
        cancelado: { color: 'blue', text: 'Cancelado' },
    };

    const alertasMostrar = alertas && alertas.length > 0 ? alertas : [];

    const proyectosFiltrados = (proyectos_recientes || []).filter((p) => {
        if (!projectSearch.trim()) return true;
        const q = projectSearch.toLowerCase();
        return (
            (p.nombre || '').toLowerCase().includes(q) ||
            (p.responsable || '').toLowerCase().includes(q) ||
            (p.ubicacion || '').toLowerCase().includes(q)
        );
    });

    const proyectosEnEjecucion = metrics.proyectos_activos || 0;

    return (
        <AppLayout title="Dashboard General">
            {/* ===== Cabecera bienvenida + botón Nueva transacción de inventario ===== */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    flexWrap: 'wrap',
                    gap: 16,
                    marginBottom: 32,
                }}
            >
                <div>
                    <p style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600, color: '#27a16a', marginBottom: 8 }}>
                        <span style={{ fontSize: 14 }}>⚡</span>
                        Resumen operativo · PNF Medicina Veterinaria (UPTP "J.J. Montilla")
                    </p>
                    <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', color: '#19342b', margin: 0 }}>
                        Buenos días, Coordinador
                    </h2>
                    <p style={{ marginTop: 4, fontSize: 14, color: '#64748b' }}>
                        Aquí tienes una vista general de la actividad del programa en Acarigua - Araure.
                    </p>
                </div>
                <button
                    onClick={() => setOpenModalTransaccion(true)}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        borderRadius: 12,
                        background: '#0f6b4f',
                        color: '#fff',
                        padding: '12px 18px',
                        fontSize: 14,
                        fontWeight: 700,
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: '0 5px 14px rgba(15,107,79,0.2)',
                    }}
                >
                    <PlusOutlined /> Nueva transacción de inventario
                </button>
            </div>

            {/* ===== 4 StatCards ===== */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 16,
                    marginBottom: 24,
                }}
            >
                <StatCard
                    label="Proyectos en ejecución"
                    value={proyectosEnEjecucion}
                    change={proyectosEnEjecucion === 0 ? 'Sin proyectos en ejecución' : `${metrics.total_proyectos || 0} registrados`}
                    icon={ProjectOutlined}
                    accent="green"
                />
                <StatCard
                    label="Insumos en stock"
                    value={metrics.total_insumos || 0}
                    change={`${metrics.total_categorias || 0} categorías`}
                    icon={InboxOutlined}
                    accent="teal"
                />
                <StatCard
                    label="Préstamos y salidas"
                    value={metrics.prestamos_vigentes || 0}
                    change="Movimientos de egreso"
                    icon={ArrowUpOutlined}
                    accent="amber"
                />
                <StatCard
                    label="Alertas epidemiológicas"
                    value={String(metrics.alertas_epidemiologicas ?? 0).padStart(2, '0')}
                    change="Requieren atención"
                    icon={SafetyCertificateOutlined}
                    accent="red"
                />
            </div>

            {/* ===== Proyectos Sociotecnológicos + Alertas row ===== */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1.65fr) minmax(320px, 0.8fr)',
                    gap: 24,
                    marginBottom: 24,
                }}
            >
                {/* Proyectos Sociotecnológicos en ejecución */}
                <section
                    style={{
                        borderRadius: 16,
                        border: '1px solid #e5ece8',
                        background: '#ffffff',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 16,
                            padding: '20px 24px',
                            borderBottom: '1px solid #f0f4f2',
                        }}
                    >
                        <div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#19342b', margin: 0 }}>
                                Proyectos sociotecnológicos en ejecución
                            </h3>
                            <p style={{ marginTop: 4, fontSize: 12, color: '#64748b', marginBottom: 0 }}>
                                Seguimiento de brigadas activas e insumos vinculados
                            </p>
                        </div>

                        {proyectos_recientes.length > 0 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {showProjectSearch && (
                                    <input
                                        type="text"
                                        value={projectSearch}
                                        onChange={(e) => setProjectSearch(e.target.value)}
                                        placeholder="Filtrar proyecto..."
                                        autoFocus
                                        style={{
                                            borderRadius: 8,
                                            border: '1px solid #e5ece8',
                                            padding: '7px 10px',
                                            fontSize: 12,
                                            color: '#19342b',
                                            outline: 'none',
                                            width: 170,
                                        }}
                                    />
                                )}
                                <button
                                    onClick={() => {
                                        if (showProjectSearch) setProjectSearch('');
                                        setShowProjectSearch(!showProjectSearch);
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        borderRadius: 8,
                                        border: '1px solid #e5ece8',
                                        background: '#fff',
                                        padding: '8px 12px',
                                        fontSize: 12,
                                        fontWeight: 600,
                                        color: '#475569',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <SearchOutlined style={{ fontSize: 14 }} /> Buscar proyecto
                                </button>
                            </div>
                        )}
                    </div>

                    {proyectos_recientes.length === 0 ? (
                        <div
                            style={{
                                padding: '42px 24px',
                                textAlign: 'center',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flex: 1,
                            }}
                        >
                            <div
                                style={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 14,
                                    background: '#f1f7f3',
                                    color: '#0f6b4f',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 22,
                                    marginBottom: 14,
                                }}
                            >
                                <ProjectOutlined />
                            </div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: '#1e293b' }}>
                                No hay proyectos sociotecnológicos en ejecución
                            </div>
                            <p style={{ fontSize: 12, color: '#64748b', maxWidth: 420, margin: '6px 0 18px', lineHeight: 1.5 }}>
                                Actualmente no existen proyectos activos en campo. Registra un proyecto sociotecnológico para vincular brigadas y asignar insumos.
                            </p>
                            <button
                                onClick={() => setOpenModalProyecto(true)}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    borderRadius: 10,
                                    background: '#0f6b4f',
                                    color: '#fff',
                                    padding: '10px 16px',
                                    fontSize: 13,
                                    fontWeight: 700,
                                    border: 'none',
                                    cursor: 'pointer',
                                }}
                            >
                                <PlusOutlined /> Agregar proyecto sociotecnológico
                            </button>
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', minWidth: 680, textAlign: 'left', borderCollapse: 'collapse' }}>
                                <thead style={{ background: '#f8faf9' }}>
                                    <tr style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b' }}>
                                        <th style={{ padding: '14px 24px' }}>Título del proyecto</th>
                                        <th style={{ padding: '14px 16px' }}>Estudiante líder</th>
                                        <th style={{ padding: '14px 16px' }}>Comunidad beneficiada</th>
                                        <th style={{ padding: '14px 16px' }}>Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {proyectosFiltrados.slice(0, 5).map((proyecto, idx) => {
                                        const status = estadoMap[proyecto.estado] || { color: 'green', text: proyecto.estado };
                                        return (
                                            <tr
                                                key={proyecto.id || idx}
                                                style={{
                                                    fontSize: 12,
                                                    color: '#475569',
                                                    borderTop: idx > 0 ? '1px solid #f0f4f2' : 'none',
                                                }}
                                            >
                                                <td style={{ padding: '16px 24px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                        <span
                                                            style={{
                                                                width: 32,
                                                                height: 32,
                                                                borderRadius: 8,
                                                                background: '#e9f5ee',
                                                                color: '#2a9b69',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: 16,
                                                                flexShrink: 0,
                                                            }}
                                                        >
                                                            🩺
                                                        </span>
                                                        <span style={{ fontWeight: 600, color: '#1e293b' }}>
                                                            {proyecto.nombre}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px' }}>{proyecto.responsable || 'Coordinación'}</td>
                                                <td style={{ padding: '16px' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
                                                        <EnvironmentOutlined style={{ fontSize: 14, color: '#94a3b8' }} />
                                                        {proyecto.ubicacion || 'Sector Central'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '16px' }}>
                                                    <StatusBadge color={status.color} label={status.text} />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {proyectosFiltrados.length === 0 && (
                                        <tr>
                                            <td colSpan={4} style={{ padding: '24px', textAlign: 'center', fontSize: 12, color: '#64748b' }}>
                                                No se encontraron proyectos con ese criterio de búsqueda.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'center', borderTop: '1px solid #f0f4f2', padding: 12, marginTop: 'auto' }}>
                        <Link href="/proyectos" style={{ fontSize: 12, fontWeight: 700, color: '#26855e', textDecoration: 'none' }}>
                            Ir a Proyectos Sociotecnológicos →
                        </Link>
                    </div>
                </section>

                {/* Panel de Alertas */}
                <section
                    style={{
                        borderRadius: 16,
                        border: '1px solid #e5ece8',
                        background: '#ffffff',
                        padding: '20px 24px',
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#19342b', margin: 0 }}>
                                Alertas y pendientes
                            </h3>
                            <p style={{ marginTop: 4, fontSize: 12, color: '#64748b' }}>Atención requerida</p>
                        </div>
                        <span
                            style={{
                                width: 28,
                                height: 28,
                                borderRadius: 8,
                                background: '#fff3e3',
                                color: '#d18a27',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 16,
                            }}
                        >
                            <AlertOutlined />
                        </span>
                    </div>

                    <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {alertasMostrar.map((a, i) => (
                            <AlertItem key={a.id || i} title={a.title} detail={a.detail} tone={a.tone} />
                        ))}
                    </div>

                    <Link href="/insumos" style={{ display: 'block', textDecoration: 'none' }}>
                        <button
                            style={{
                                marginTop: 20,
                                width: '100%',
                                borderRadius: 12,
                                background: '#f1f7f3',
                                border: 'none',
                                padding: '10px 0',
                                fontSize: 12,
                                fontWeight: 700,
                                color: '#26855e',
                                cursor: 'pointer',
                            }}
                        >
                            Ver centro de alertas
                        </button>
                    </Link>
                </section>
            </div>

            {/* ===== Actividad del programa ===== */}
            <section
                style={{
                    borderRadius: 16,
                    border: '1px solid #e5ece8',
                    background: '#ffffff',
                    padding: '20px 24px',
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                            style={{
                                width: 40,
                                height: 40,
                                borderRadius: 12,
                                background: '#e8f4ee',
                                color: '#0f6b4f',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 20,
                            }}
                        >
                            <ReadOutlined />
                        </div>
                        <div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#19342b', margin: 0 }}>
                                Actividad del programa
                            </h3>
                            <p style={{ marginTop: 4, fontSize: 12, color: '#64748b' }}>
                                Movimientos de inventario en los últimos 7 días
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12, color: '#64748b' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#2bb673', display: 'inline-block' }} /> Entradas
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f0ad4e', display: 'inline-block' }} /> Salidas
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#8cb7a3', display: 'inline-block' }} /> Devoluciones
                        </span>
                    </div>
                </div>
                <ActividadBarChart movimientos={ultimos_movimientos} />
            </section>

            {/* Modal de Transacción */}
            <ModalTransaccion
                open={openModalTransaccion}
                onCancel={() => setOpenModalTransaccion(false)}
                insumos={insumos_select}
                proyectos={proyectos_select}
            />

            {/* Modal de Proyecto Sociotecnológico */}
            <ModalFormProyecto
                open={openModalProyecto}
                onCancel={() => setOpenModalProyecto(false)}
            />
        </AppLayout>
    );
}
