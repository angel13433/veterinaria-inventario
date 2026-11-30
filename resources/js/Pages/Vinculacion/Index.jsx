import React from 'react';
import { Table, Tag } from 'antd';
import {
    EnvironmentOutlined,
    TeamOutlined,
    SafetyCertificateOutlined,
    SwapOutlined,
} from '@ant-design/icons';
import { Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

function StatCard({ label, value, change, icon, accent }) {
    const styles = {
        green: { bg: '#e8f4ee', color: '#229464' },
        teal: { bg: '#e6f3f4', color: '#278f91' },
        amber: { bg: '#fff3e3', color: '#d18a27' },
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
                        fontSize: 17,
                    }}
                >
                    {icon}
                </span>
            </div>
            <div style={{ marginTop: 18, fontSize: 30, fontWeight: 800, letterSpacing: '-0.04em', color: '#19342b' }}>
                {value}
            </div>
            <div style={{ marginTop: 4, fontSize: 11, fontWeight: 600, color: '#64748b' }}>{change}</div>
        </div>
    );
}

export default function VinculacionIndex({ proyectos = [], entregas = [], stats = {} }) {
    const columnsComunidades = [
        {
            title: 'Comunidad / Sector',
            dataIndex: 'ubicacion',
            key: 'ubicacion',
            width: 210,
            render: (ubicacion) => (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, color: '#1e293b', fontSize: 13 }}>
                    <EnvironmentOutlined style={{ color: '#22a06b', flexShrink: 0 }} />
                    <span style={{ wordBreak: 'break-word' }}>{ubicacion || 'Acarigua - Araure'}</span>
                </span>
            ),
        },
        {
            title: 'Brigada / Proyecto',
            dataIndex: 'nombre',
            key: 'nombre',
            width: 240,
            render: (nombre, record) => (
                <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', wordBreak: 'break-word' }}>{nombre}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'monospace' }}>{record.codigo}</div>
                </div>
            ),
        },
        {
            title: 'Responsable INSAI / UPTP',
            dataIndex: 'responsable',
            key: 'responsable',
            width: 180,
            render: (resp) => <span style={{ fontSize: 12, color: '#475569' }}>{resp || 'Coordinación'}</span>,
        },
        {
            title: 'Dotaciones en Campo',
            dataIndex: 'movimientos_count',
            key: 'movimientos_count',
            width: 150,
            render: (count) => (
                <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 999, background: '#eef6f3', color: '#0f6b4f', whiteSpace: 'nowrap' }}>
                    {count || 0} entregas
                </span>
            ),
        },
        {
            title: 'Estatus Sanitario',
            dataIndex: 'estado',
            key: 'estado',
            width: 140,
            render: (estado) => {
                const active = estado === 'activo';
                return (
                    <span
                        style={{
                            display: 'inline-flex',
                            borderRadius: 999,
                            padding: '4px 10px',
                            fontSize: 10,
                            fontWeight: 700,
                            background: active ? '#e8f4ee' : '#fff3e3',
                            color: active ? '#26855e' : '#b77921',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {active ? 'Vigilancia Activa' : 'Planificado'}
                    </span>
                );
            },
        },
    ];

    const columnsEntregas = [
        {
            title: 'Fecha',
            dataIndex: 'fecha_movimiento',
            key: 'fecha_movimiento',
            width: 130,
            render: (f) => (
                <span style={{ fontSize: 12, color: '#64748b' }}>
                    {f ? new Date(f).toLocaleDateString('es-VE') : '—'}
                </span>
            ),
        },
        {
            title: 'Insumo Despachado',
            key: 'insumo',
            width: 220,
            render: (_, r) => (
                <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', wordBreak: 'break-word' }}>{r.insumo?.nombre || '—'}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'monospace' }}>{r.insumo?.codigo_sku}</div>
                </div>
            ),
        },
        {
            title: 'Cantidad',
            key: 'cantidad',
            width: 120,
            render: (_, r) => (
                <span style={{ fontWeight: 700, fontSize: 12, color: '#0f6b4f', whiteSpace: 'nowrap' }}>
                    {r.cantidad} {r.insumo?.unidad_medida}
                </span>
            ),
        },
        {
            title: 'Comunidad Destino',
            key: 'comunidad',
            width: 220,
            render: (_, r) => (
                <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#1e293b', wordBreak: 'break-word' }}>{r.proyecto?.ubicacion || 'Sector Central'}</div>
                    <div style={{ fontSize: 11, color: '#64748b', wordBreak: 'break-word' }}>{r.proyecto?.nombre}</div>
                </div>
            ),
        },
        {
            title: 'Motivo / Observación',
            dataIndex: 'motivo',
            key: 'motivo',
            width: 220,
            render: (m) => <span style={{ fontSize: 12, color: '#475569', wordBreak: 'break-word' }}>{m}</span>,
        },
    ];

    return (
        <AppLayout title="Vinculación Comunitaria / INSAI">
            {/* Cabecera unificada */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    flexWrap: 'wrap',
                    gap: 16,
                    marginBottom: 28,
                }}
            >
                <div>
                    <p style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600, color: '#27a16a', margin: '0 0 8px' }}>
                        <span>⚡</span>
                        Coordinación territorial · Sanidad animal INSAI (Portuguesa)
                    </p>
                    <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', color: '#19342b', margin: 0 }}>
                        Vinculación Comunitaria / INSAI
                    </h2>
                    <p style={{ marginTop: 4, marginBottom: 0, fontSize: 14, color: '#64748b' }}>
                        Cobertura de sectores atendidos, brigadas activas y trazabilidad de entregas en campo.
                    </p>
                </div>
                <Link href="/proyectos" style={{ textDecoration: 'none' }}>
                    <button
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            borderRadius: 12,
                            background: '#0f6b4f',
                            color: '#fff',
                            padding: '12px 16px',
                            fontSize: 13,
                            fontWeight: 700,
                            border: 'none',
                            cursor: 'pointer',
                            boxShadow: '0 5px 14px rgba(15,107,79,0.2)',
                        }}
                    >
                        <SwapOutlined /> Gestionar brigadas
                    </button>
                </Link>
            </div>

            {/* KPIs */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 16,
                    marginBottom: 24,
                }}
            >
                <StatCard
                    label="Comunidades atendidas"
                    value={stats.comunidades_atendidas || 0}
                    change="Sectores bajo cobertura"
                    icon={<EnvironmentOutlined />}
                    accent="green"
                />
                <StatCard
                    label="Brigadas activas"
                    value={stats.brigadas_activas || 0}
                    change="En ejecución actualmente"
                    icon={<TeamOutlined />}
                    accent="teal"
                />
                <StatCard
                    label="Despachos a campo"
                    value={stats.despachos_campo || 0}
                    change="Entregas vinculadas a proyectos"
                    icon={<SafetyCertificateOutlined />}
                    accent="amber"
                />
            </div>

            {/* Tabla de Cobertura Territorial */}
            <div
                style={{
                    borderRadius: 16,
                    border: '1px solid #e5ece8',
                    background: '#ffffff',
                    overflow: 'hidden',
                    marginBottom: 24,
                }}
            >
                <div style={{ padding: '18px 24px', borderBottom: '1px solid #f0f4f2' }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#19342b', margin: 0 }}>
                        Cobertura por comunidad y brigada
                    </h3>
                    <p style={{ marginTop: 4, marginBottom: 0, fontSize: 12, color: '#64748b' }}>
                        Sectores priorizados y responsables asignados
                    </p>
                </div>
                {proyectos.length === 0 ? (
                    <div style={{ padding: '36px 24px', textAlign: 'center', fontSize: 13, color: '#64748b' }}>
                        Aún no hay comunidades o brigadas vinculadas. Registra un proyecto en <strong>Proyectos Sociotecnológicos</strong> para iniciar el seguimiento territorial.
                    </div>
                ) : (
                    <Table
                        columns={columnsComunidades}
                        dataSource={proyectos}
                        rowKey="id"
                        tableLayout="fixed"
                        pagination={false}
                        scroll={{ x: 920 }}
                    />
                )}
            </div>

            {/* Historial de entregas en campo */}
            <div
                style={{
                    borderRadius: 16,
                    border: '1px solid #e5ece8',
                    background: '#ffffff',
                    overflow: 'hidden',
                }}
            >
                <div style={{ padding: '18px 24px', borderBottom: '1px solid #f0f4f2', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#19342b', margin: 0 }}>
                            Últimas entregas a comunidades
                        </h3>
                        <p style={{ marginTop: 4, marginBottom: 0, fontSize: 12, color: '#64748b' }}>
                            Insumos despachados hacia jornadas comunitarias
                        </p>
                    </div>
                    <Tag style={{ borderRadius: 999, margin: 0, background: '#f8fafc', borderColor: '#e2e8f0', color: '#475569' }}>
                        {entregas.length} registros
                    </Tag>
                </div>
                {entregas.length === 0 ? (
                    <div style={{ padding: '36px 24px', textAlign: 'center', fontSize: 13, color: '#64748b' }}>
                        No se han registrado entregas de insumos a comunidades todavía.
                    </div>
                ) : (
                    <Table
                        columns={columnsEntregas}
                        dataSource={entregas}
                        rowKey="id"
                        tableLayout="fixed"
                        pagination={{ pageSize: 8, style: { padding: '14px 20px', margin: 0 } }}
                        scroll={{ x: 910 }}
                    />
                )}
            </div>
        </AppLayout>
    );
}

