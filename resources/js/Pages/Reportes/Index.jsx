import React from 'react';
import { Link } from '@inertiajs/react';
import { Button, Card, Tag } from 'antd';
import {
    BarChartOutlined,
    CheckCircleOutlined,
    DownloadOutlined,
    FileExcelOutlined,
    ProjectOutlined,
    TeamOutlined,
    UsergroupAddOutlined,
} from '@ant-design/icons';
import AppLayout from '@/Layouts/AppLayout';

const cardStyle = { border: '1px solid #e5ece8', borderRadius: 16, background: '#ffffff' };

const stateLabels = {
    planificado: 'Planificado',
    activo: 'En ejecución',
    pausado: 'Pausado',
    completado: 'Completado',
    cancelado: 'Cancelado',
};

function MetricCard({ label, value, icon: Icon, color }) {
    return (
        <Card bordered={false} style={cardStyle} styles={{ body: { padding: 18 } }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <div>
                    <div style={{ color: '#64748b', fontSize: 11, fontWeight: 600 }}>{label}</div>
                    <div style={{ marginTop: 8, color: '#19342b', fontSize: 28, fontWeight: 800 }}>{value}</div>
                </div>
                <span style={{ width: 38, height: 38, borderRadius: 12, display: 'grid', placeItems: 'center', background: color, color: 'var(--app-primary, #0f6b4f)' }}>
                    <Icon />
                </span>
            </div>
        </Card>
    );
}

function BarList({ items, label, value, color = '#2c936b', emptyText }) {
    const max = Math.max(1, ...items.map((item) => Number(item[value])));

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            {items.length === 0 ? (
                <div style={{ padding: '25px 8px', textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>{emptyText}</div>
            ) : items.map((item, index) => {
                const total = Number(item[value]);

                return (
                    <div key={`${item[label] || 'sin-etiqueta'}-${index}`}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 6, fontSize: 12 }}>
                            <span style={{ color: '#334155', fontWeight: 600, overflowWrap: 'anywhere' }}>{item[label]}</span>
                            <span style={{ color: '#64748b', flexShrink: 0 }}>{total}</span>
                        </div>
                        <div style={{ height: 9, background: '#edf3ef', borderRadius: 99, overflow: 'hidden' }}>
                            <div style={{ width: `${Math.max(7, (total / max) * 100)}%`, height: '100%', background: color, borderRadius: 99 }} />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function ReportCard({ title, description, href, icon: Icon }) {
    return (
        <div style={{ ...cardStyle, padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ width: 40, height: 40, borderRadius: 13, display: 'grid', placeItems: 'center', background: '#e8f4ee', color: 'var(--app-primary, #0f6b4f)', fontSize: 18 }}>
                <Icon />
            </span>
            <div>
                <h3 style={{ margin: 0, color: '#19342b', fontSize: 14, fontWeight: 750 }}>{title}</h3>
                <p style={{ margin: '5px 0 0', color: '#64748b', fontSize: 11, lineHeight: 1.5 }}>{description}</p>
            </div>
            <a href={href} download style={{ textDecoration: 'none', marginTop: 'auto' }}>
                <Button icon={<DownloadOutlined />} block>Descargar CSV</Button>
            </a>
        </div>
    );
}

export default function ReportesIndex({
    metrics = {},
    por_estado = [],
    por_trayecto = [],
    por_comunidad = [],
    por_periodo = [],
    docentes_con_proyectos = [],
}) {
    const docentesData = docentes_con_proyectos.map((docente) => ({
        nombre: `${docente.nombre} ${docente.apellido}`,
        total: Number(docente.proyectos_count),
    }));

    return (
        <AppLayout title="Reportes">
            <div style={{ marginBottom: 20 }}>
                <div style={{ color: 'var(--app-primary, #0f6b4f)', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Indicadores académicos</div>
                <h2 style={{ margin: '7px 0 4px', color: '#19342b', fontSize: 25, fontWeight: 800 }}>Reportes y análisis</h2>
                <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>Explora la actividad por trayecto, periodo, estado y comunidad; descarga los registros cuando los necesites.</p>
            </div>

            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 18 }}>
                <MetricCard label="Proyectos" value={metrics.total_proyectos ?? 0} icon={ProjectOutlined} color="#e8f4ee" />
                <MetricCard label="En ejecución" value={metrics.proyectos_activos ?? 0} icon={CheckCircleOutlined} color="#e7f2fb" />
                <MetricCard label="Completados" value={metrics.proyectos_completados ?? 0} icon={BarChartOutlined} color="#f2edfc" />
                <MetricCard label="Docentes activos" value={metrics.docentes_activos ?? 0} icon={TeamOutlined} color="#fff3e3" />
                <MetricCard label="Estudiantes" value={metrics.estudiantes_registrados ?? 0} icon={UsergroupAddOutlined} color="#e6f3f4" />
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 14, marginBottom: 18 }}>
                <Card bordered={false} style={cardStyle} title="Estado de los proyectos">
                    <BarList
                        items={por_estado.map((item) => ({ ...item, estado_label: stateLabels[item.estado] || item.estado }))}
                        label="estado_label"
                        value="total"
                        color="#4387a9"
                        emptyText="No hay proyectos para mostrar."
                    />
                </Card>
                <Card bordered={false} style={cardStyle} title="Proyectos por trayecto">
                    <BarList
                        items={por_trayecto.map((item) => ({ ...item, trayecto_label: `Trayecto ${item.trayecto}` }))}
                        label="trayecto_label"
                        value="total"
                        emptyText="No hay proyectos con trayecto asignado."
                    />
                </Card>
                <Card bordered={false} style={cardStyle} title="Actividad por periodo">
                    <BarList
                        items={por_periodo.map((item) => ({ ...item, periodo_label: item.periodo_academico }))}
                        label="periodo_label"
                        value="total"
                        color="#a57aca"
                        emptyText="Los periodos aparecerán cuando haya proyectos registrados."
                    />
                </Card>
                <Card bordered={false} style={cardStyle} title="Comunidades con más proyectos">
                    <BarList
                        items={por_comunidad}
                        label="comunidad"
                        value="total"
                        color="#d39a45"
                        emptyText="No hay comunidades registradas."
                    />
                </Card>
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(280px, 0.8fr)', gap: 14, marginBottom: 18 }}>
                <Card bordered={false} style={cardStyle} title="Docentes con proyectos asignados">
                    {docentesData.length === 0 ? (
                        <div style={{ padding: '20px 8px', textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>
                            Aún no hay asignaciones docentes que reportar.
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {docentesData.map((item, index) => (
                                <div key={`${item.nombre}-${index}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingBottom: 10, borderBottom: '1px solid #f0f4f2' }}>
                                    <span style={{ color: '#334155', fontSize: 12, fontWeight: 600 }}>{item.nombre}</span>
                                    <Tag color={item.total > 0 ? 'green' : 'default'}>{item.total} {item.total === 1 ? 'proyecto' : 'proyectos'}</Tag>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
                <div style={{ ...cardStyle, padding: 20, background: 'linear-gradient(145deg, #f3f8f5, #e8f4ee)' }}>
                    <div style={{ width: 42, height: 42, borderRadius: 13, display: 'grid', placeItems: 'center', background: '#ffffff', color: 'var(--app-primary, #0f6b4f)', fontSize: 19 }}>
                        <FileExcelOutlined />
                    </div>
                    <h3 style={{ margin: '14px 0 5px', color: '#19342b', fontSize: 16 }}>Descarga tus reportes</h3>
                    <p style={{ margin: 0, color: '#64748b', fontSize: 12, lineHeight: 1.55 }}>
                        Exporta proyectos y docentes a CSV compatible con hojas de cálculo. Los archivos incluyen la información académica y los integrantes registrados.
                    </p>
                    <Link href="/historial" style={{ display: 'inline-block', marginTop: 14, color: 'var(--app-primary, #0f6b4f)', fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>
                        Revisar historial de proyectos →
                    </Link>
                </div>
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14, marginBottom: 14 }}>
                <ReportCard
                    title="Registro de proyectos"
                    description="Código, título, trayecto, docente, comunidad, estado y estudiantes."
                    href="/reportes/proyectos.csv"
                    icon={ProjectOutlined}
                />
                <ReportCard
                    title="Directorio de docentes"
                    description="Datos de contacto, estado y cantidad de proyectos asignados."
                    href="/reportes/docentes.csv"
                    icon={TeamOutlined}
                />
            </section>
        </AppLayout>
    );
}
