import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRightOutlined, BookOutlined, CheckCircleOutlined, PlusOutlined, ProjectOutlined, TeamOutlined } from '@ant-design/icons';
import { Button, Tag } from 'antd';
import AppLayout from '@/Layouts/AppLayout';

const cardStyle = {
    borderRadius: 16,
    border: '1px solid #e5ece8',
    background: '#ffffff',
    padding: 20,
};

const statusLabels = {
    planificado: 'Planificado',
    activo: 'En ejecución',
    pausado: 'Pausado',
    completado: 'Completado',
    cancelado: 'Cancelado',
};

function MetricCard({ label, value, note, icon: Icon, tone }) {
    return (
        <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>{label}</div>
                    <div style={{ marginTop: 16, fontSize: 32, fontWeight: 800, letterSpacing: '-0.04em', color: '#19342b' }}>{value}</div>
                    <div style={{ marginTop: 5, fontSize: 11, color: '#64748b' }}>{note}</div>
                </div>
                <span style={{ width: 40, height: 40, borderRadius: 13, background: tone, color: 'var(--app-primary, #0f6b4f)', display: 'grid', placeItems: 'center', fontSize: 18 }}>
                    <Icon />
                </span>
            </div>
        </div>
    );
}

export default function DashboardIndex({ metrics = {}, proyectos_por_trayecto = [], proyectos_recientes = [], appConfig = {} }) {
    const maxTrayecto = Math.max(1, ...proyectos_por_trayecto.map((item) => Number(item.total)));
    const institutionName = appConfig.institucion_nombre || 'UPTP "Juan de Jesús Montilla"';
    const programName = appConfig.nombre_programa || 'PNF Medicina Veterinaria';

    return (
        <AppLayout title="Dashboard General">
            <section style={{ ...cardStyle, background: 'linear-gradient(120deg, var(--app-primary, #0f6b4f), #164f43)', color: '#ffffff', padding: '28px 30px', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
                    <div>
                        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#b8e3d0' }}>
                            {programName} · {institutionName}
                        </div>
                        <h2 style={{ margin: '9px 0 5px', color: '#ffffff', fontSize: 25, fontWeight: 800 }}>
                            Panel de gestión académica
                        </h2>
                        <p style={{ margin: 0, color: '#d3e9df', fontSize: 13 }}>
                            Proyectos, trayectos y equipos docentes en un solo lugar.
                        </p>
                    </div>
                    <Link href="/proyectos" style={{ textDecoration: 'none' }}>
                        <Button type="primary" icon={<PlusOutlined />} size="large" style={{ background: '#ffffff', color: 'var(--app-primary, #0f6b4f)', borderColor: '#ffffff', fontWeight: 700 }}>
                            Registrar proyecto
                        </Button>
                    </Link>
                </div>
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14, marginBottom: 20 }}>
                <MetricCard label="Proyectos registrados" value={metrics.total_proyectos ?? 0} note="En todos los trayectos" icon={ProjectOutlined} tone="#e8f4ee" />
                <MetricCard label="En ejecución" value={metrics.proyectos_activos ?? 0} note="Proyectos activos" icon={CheckCircleOutlined} tone="#e7f2fb" />
                <MetricCard label="Docentes activos" value={metrics.docentes_activos ?? 0} note="Disponibles para asignación" icon={TeamOutlined} tone="#fff3e3" />
                <MetricCard label="Estudiantes vinculados" value={metrics.estudiantes_registrados ?? 0} note="Integrantes de proyectos" icon={BookOutlined} tone="#f2edfc" />
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(280px, 0.75fr)', gap: 16, marginBottom: 20 }}>
                <div style={cardStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 18 }}>
                        <div>
                            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 750, color: '#19342b' }}>Proyectos por trayecto</h3>
                            <p style={{ margin: '5px 0 0', fontSize: 12, color: '#64748b' }}>Distribución académica de los registros</p>
                        </div>
                        <BookOutlined style={{ color: 'var(--app-primary, #0f6b4f)', fontSize: 20 }} />
                    </div>
                    {proyectos_por_trayecto.length === 0 ? (
                        <div style={{ padding: '30px 10px', textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                            Aún no hay proyectos con trayecto asignado.
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
                            {proyectos_por_trayecto.map((item) => {
                                const total = Number(item.total);

                                return (
                                    <div key={item.trayecto}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12 }}>
                                            <span style={{ color: '#334155', fontWeight: 600 }}>Trayecto {item.trayecto}</span>
                                            <span style={{ color: '#64748b' }}>{total} {total === 1 ? 'proyecto' : 'proyectos'}</span>
                                        </div>
                                        <div style={{ height: 9, background: '#edf3ef', borderRadius: 99, overflow: 'hidden' }}>
                                            <div style={{ height: '100%', width: `${Math.max(8, (total / maxTrayecto) * 100)}%`, background: 'linear-gradient(90deg, var(--app-primary, #0f6b4f), #46a77e)', borderRadius: 99 }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div style={{ ...cardStyle, background: '#f1f7f3' }}>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 750, color: '#19342b' }}>Accesos rápidos</h3>
                    <p style={{ margin: '5px 0 16px', fontSize: 12, color: '#64748b' }}>Continúa con la gestión del período</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                        {[
                            { href: '/proyectos', label: 'Registrar un proyecto', icon: PlusOutlined },
                            { href: '/docentes', label: 'Agregar un docente', icon: TeamOutlined },
                            { href: '/historial', label: 'Consultar historial', icon: ArrowRightOutlined },
                        ].map((item) => {
                            const Icon = item.icon;

                            return (
                                <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 13px', border: '1px solid #e1ece5', background: '#ffffff', borderRadius: 11, color: '#1e4f3d', fontSize: 12, fontWeight: 650 }}>
                                        <Icon />
                                        <span>{item.label}</span>
                                        <ArrowRightOutlined style={{ marginLeft: 'auto', fontSize: 10, color: '#94a3b8' }} />
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section style={cardStyle}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 15 }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 750, color: '#19342b' }}>Proyectos recientes</h3>
                        <p style={{ margin: '5px 0 0', fontSize: 12, color: '#64748b' }}>Últimos proyectos registrados en el sistema</p>
                    </div>
                    <Link href="/historial" style={{ color: 'var(--app-primary, #0f6b4f)', fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>
                        Ver historial <ArrowRightOutlined />
                    </Link>
                </div>

                {proyectos_recientes.length === 0 ? (
                    <div style={{ padding: '36px 12px', textAlign: 'center', color: '#64748b', fontSize: 13 }}>
                        No hay proyectos registrados todavía. <Link href="/proyectos">Registra el primero</Link>.
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {proyectos_recientes.map((proyecto) => (
                            <div key={proyecto.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 14, alignItems: 'center', padding: '14px 0', borderTop: '1px solid #f0f4f2' }}>
                                <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', overflowWrap: 'anywhere' }}>{proyecto.nombre}</div>
                                    <div style={{ marginTop: 5, fontSize: 11, color: '#64748b' }}>
                                        {proyecto.codigo} · Trayecto {proyecto.trayecto || '—'} · {proyecto.comunidad || proyecto.ubicacion || 'Comunidad no indicada'}
                                    </div>
                                    <div style={{ marginTop: 3, fontSize: 11, color: '#64748b' }}>
                                        Docente: {proyecto.docente ? `${proyecto.docente.nombre} ${proyecto.docente.apellido}` : proyecto.responsable || 'Sin asignar'}
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <Tag color={proyecto.estado === 'activo' ? 'green' : proyecto.estado === 'completado' ? 'blue' : 'default'}>
                                        {statusLabels[proyecto.estado] || proyecto.estado}
                                    </Tag>
                                    <div style={{ marginTop: 3, fontSize: 10, color: '#94a3b8' }}>{proyecto.estudiantes_count} estudiantes</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </AppLayout>
    );
}
