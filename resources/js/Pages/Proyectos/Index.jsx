import React, { useState } from 'react';
import { Table, Tag, Button, Tabs, Space, Tooltip } from 'antd';
import {
    EnvironmentOutlined,
    CalendarOutlined,
    SwapOutlined,
    PlusOutlined,
    EditOutlined,
    ProjectOutlined,
    TeamOutlined,
} from '@ant-design/icons';
import AppLayout from '@/Layouts/AppLayout';
import ModalTransaccion from '@/Components/ModalTransaccion';
import ModalFormProyecto from '@/Components/ModalFormProyecto';

export default function ProyectosIndex({ proyectos = [], insumos = [] }) {
    const [modalTransaccionOpen, setModalTransaccionOpen] = useState(false);
    const [selectedProyectoId, setSelectedProyectoId] = useState(null);

    const [modalProyectoOpen, setModalProyectoOpen] = useState(false);
    const [editingProyecto, setEditingProyecto] = useState(null);

    const proyectosEnEjecucion = proyectos.filter((p) => p.estado === 'activo');
    const proyectosOtros = proyectos.filter((p) => p.estado !== 'activo');

    const handleAsignarInsumo = (proyectoId) => {
        setSelectedProyectoId(proyectoId);
        setModalTransaccionOpen(true);
    };

    const handleNuevoProyecto = () => {
        setEditingProyecto(null);
        setModalProyectoOpen(true);
    };

    const handleEditarProyecto = (proyecto) => {
        setEditingProyecto(proyecto);
        setModalProyectoOpen(true);
    };

    const estadoMap = {
        activo:      { bg: '#e8f4ee', color: '#26855e', text: 'En ejecución' },
        planificado: { bg: '#fff3e3', color: '#b77921', text: 'Planificado' },
        pausado:     { bg: '#fff3e3', color: '#b77921', text: 'Pausado' },
        completado:  { bg: '#eaf1fb', color: '#3975ae', text: 'Completado' },
        cancelado:   { bg: '#f1f5f9', color: '#64748b', text: 'Cancelado' },
    };

    const columns = [
        {
            title: 'Código',
            dataIndex: 'codigo',
            key: 'codigo',
            width: 130,
            render: (code) => (
                <Tag style={{ fontFamily: 'monospace', fontWeight: 700, borderRadius: 6, background: '#f1f5f9', borderColor: '#e2e8f0', color: '#334155', margin: 0 }}>
                    {code}
                </Tag>
            ),
        },
        {
            title: 'Proyecto Sociotecnológico',
            dataIndex: 'nombre',
            key: 'nombre',
            width: 240,
            render: (nombre) => (
                <span style={{ fontWeight: 600, fontSize: 13, color: '#1e293b', wordBreak: 'break-word' }}>{nombre}</span>
            ),
        },
        {
            title: 'Líder / Docente',
            dataIndex: 'responsable',
            key: 'responsable',
            width: 170,
            render: (resp) => <span style={{ fontSize: 12, color: '#475569' }}>{resp || 'Coordinación'}</span>,
        },
        {
            title: 'Comunidad / Brigada',
            dataIndex: 'ubicacion',
            key: 'ubicacion',
            width: 200,
            render: (ubicacion) => (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569' }}>
                    <EnvironmentOutlined style={{ color: '#94a3b8', flexShrink: 0 }} />
                    <span style={{ wordBreak: 'break-word' }}>{ubicacion || 'Acarigua - Araure'}</span>
                </span>
            ),
        },
        {
            title: 'Insumos Asignados',
            dataIndex: 'movimientos_count',
            key: 'movimientos_count',
            width: 140,
            render: (count) => (
                <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 999, background: '#eef6f3', color: '#0f6b4f', whiteSpace: 'nowrap' }}>
                    {count || 0} entregas
                </span>
            ),
        },
        {
            title: 'Estado',
            dataIndex: 'estado',
            key: 'estado',
            width: 125,
            render: (estado) => {
                const st = estadoMap[estado] || { bg: '#f1f5f9', color: '#475569', text: estado };
                return (
                    <span style={{ display: 'inline-flex', borderRadius: 999, padding: '4px 10px', fontSize: 10, fontWeight: 700, background: st.bg, color: st.color }}>
                        {st.text}
                    </span>
                );
            },
        },
        {
            title: 'Acciones',
            key: 'accion',
            width: 195,
            render: (_, record) => (
                <Space size={6}>
                    <Tooltip title="Vincular / asignar insumo a esta brigada">
                        <Button
                            size="small"
                            icon={<SwapOutlined />}
                            onClick={() => handleAsignarInsumo(record.id)}
                            style={{ color: '#0f6b4f', borderColor: '#cfe4da', fontWeight: 600, borderRadius: 8 }}
                        >
                            Insumos
                        </Button>
                    </Tooltip>
                    <Tooltip title="Editar proyecto o cambiar estado">
                        <Button size="small" icon={<EditOutlined />} onClick={() => handleEditarProyecto(record)} style={{ borderRadius: 8 }}>
                            Editar
                        </Button>
                    </Tooltip>
                </Space>
            ),
        },
    ];

    return (
        <AppLayout title="Proyectos Sociotecnológicos">
            {/* Cabecera unificada */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    flexWrap: 'wrap',
                    gap: 16,
                    marginBottom: 24,
                }}
            >
                <div>
                    <p style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600, color: '#27a16a', margin: '0 0 8px' }}>
                        <span>⚡</span>
                        UPTP "Juan de Jesús Montilla" · Brigadas y Vinculación
                    </p>
                    <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', color: '#19342b', margin: 0 }}>
                        Proyectos Sociotecnológicos
                    </h2>
                    <p style={{ marginTop: 4, marginBottom: 0, fontSize: 14, color: '#64748b' }}>
                        Gestión de proyectos en ejecución, vinculación de brigadas comunitarias y asignación de insumos.
                    </p>
                </div>
                <button
                    onClick={handleNuevoProyecto}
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
                    <PlusOutlined /> Agregar proyecto sociotecnológico
                </button>
            </div>

            {/* Flujo de trabajo: 3 pasos */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 14,
                    marginBottom: 24,
                }}
            >
                {[
                    { step: '1', title: 'Registrar Proyecto', desc: 'Define título, código, docente/estudiante líder y sector en Portuguesa.' },
                    { step: '2', title: 'Vincular Brigada', desc: 'Asocia la comunidad beneficiada y activa la vigilancia sanitaria.' },
                    { step: '3', title: 'Asignar Insumos', desc: 'Despacha medicamentos o equipos desde inventario con trazabilidad.' },
                ].map((item) => (
                    <div
                        key={item.step}
                        style={{
                            borderRadius: 14,
                            border: '1px solid #e5ece8',
                            background: '#ffffff',
                            padding: '16px 18px',
                            display: 'flex',
                            gap: 12,
                            alignItems: 'flex-start',
                        }}
                    >
                        <span
                            style={{
                                width: 26,
                                height: 26,
                                borderRadius: 8,
                                background: '#e8f4ee',
                                color: '#0f6b4f',
                                fontWeight: 800,
                                fontSize: 12,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}
                        >
                            {item.step}
                        </span>
                        <div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>{item.title}</div>
                            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2, lineHeight: 1.4 }}>{item.desc}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Sección principal: Proyectos en ejecución */}
            <div
                style={{
                    borderRadius: 16,
                    border: '1px solid #e5ece8',
                    background: '#ffffff',
                    overflow: 'hidden',
                    marginBottom: 24,
                }}
            >
                <div style={{ padding: '18px 24px', borderBottom: '1px solid #f0f4f2', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#19342b', margin: 0 }}>
                            Proyectos en ejecución ({proyectosEnEjecucion.length})
                        </h3>
                        <p style={{ marginTop: 4, marginBottom: 0, fontSize: 12, color: '#64748b' }}>
                            Brigadas actualmente activas en comunidades
                        </p>
                    </div>
                </div>

                {proyectosEnEjecucion.length === 0 ? (
                    <div style={{ padding: '48px 24px', textAlign: 'center' }}>
                        <div
                            style={{
                                width: 52,
                                height: 52,
                                borderRadius: 14,
                                background: '#f1f7f3',
                                color: '#0f6b4f',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 24,
                                marginBottom: 14,
                            }}
                        >
                            <ProjectOutlined />
                        </div>
                        <h4 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', margin: '0 0 6px' }}>
                            No hay proyectos sociotecnológicos en ejecución
                        </h4>
                        <p style={{ fontSize: 13, color: '#64748b', maxWidth: 460, margin: '0 auto 20px', lineHeight: 1.5 }}>
                            Cuando inicie un nuevo proyecto sociotecnológico, regístralo aquí para vincular su brigada comunitaria y asignar insumos de inventario.
                        </p>
                        <button
                            onClick={handleNuevoProyecto}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 8,
                                borderRadius: 10,
                                background: '#0f6b4f',
                                color: '#fff',
                                padding: '10px 18px',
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
                    <div style={{ padding: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 16 }}>
                        {proyectosEnEjecucion.map((p) => (
                            <div
                                key={p.id}
                                style={{
                                    borderRadius: 14,
                                    border: '1px solid #e5ece8',
                                    background: '#fcfdfd',
                                    padding: 18,
                                    display: 'flex',
                                    flexDirection: 'column',
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                    <Tag style={{ fontFamily: 'monospace', fontWeight: 700, margin: 0, borderRadius: 6, background: '#f1f5f9', borderColor: '#e2e8f0', color: '#334155' }}>
                                        {p.codigo}
                                    </Tag>
                                    <span style={{ borderRadius: 999, padding: '3px 10px', fontSize: 10, fontWeight: 700, background: '#e8f4ee', color: '#26855e' }}>
                                        En ejecución
                                    </span>
                                </div>
                                <h4 style={{ fontSize: 15, fontWeight: 700, color: '#19342b', margin: '0 0 6px' }}>{p.nombre}</h4>
                                <p style={{ fontSize: 12, color: '#64748b', margin: '0 0 12px', flex: 1 }}>
                                    {p.descripcion || 'Proyecto sociotecnológico activo.'}
                                </p>
                                <div style={{ fontSize: 12, color: '#475569', display: 'flex', flexDirection: 'column', gap: 5, borderTop: '1px solid #f0f4f2', paddingTop: 10 }}>
                                    <div><TeamOutlined style={{ color: '#94a3b8', marginRight: 6 }} /><strong>Líder:</strong> {p.responsable}</div>
                                    <div><EnvironmentOutlined style={{ color: '#94a3b8', marginRight: 6 }} />{p.ubicacion}</div>
                                    <div><CalendarOutlined style={{ color: '#94a3b8', marginRight: 6 }} />Inicio: {p.fecha_inicio || 'N/D'}</div>
                                </div>
                                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                                    <Button block icon={<SwapOutlined />} onClick={() => handleAsignarInsumo(p.id)} style={{ color: '#0f6b4f', borderColor: '#cfe4da', fontWeight: 600 }}>
                                        Asignar insumo
                                    </Button>
                                    <Button icon={<EditOutlined />} onClick={() => handleEditarProyecto(p)} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Histórico / Planificados */}
            {proyectosOtros.length > 0 && (
                <div
                    style={{
                        borderRadius: 16,
                        border: '1px solid #e5ece8',
                        background: '#ffffff',
                        overflow: 'hidden',
                    }}
                >
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f4f2' }}>
                        <h3 style={{ fontSize: 15, fontWeight: 700, color: '#19342b', margin: 0 }}>
                            Proyectos planificados e histórico ({proyectosOtros.length})
                        </h3>
                    </div>
                    <Table
                        columns={columns}
                        dataSource={proyectosOtros}
                        rowKey="id"
                        tableLayout="fixed"
                        pagination={false}
                        scroll={{ x: 1195 }}
                    />
                </div>
            )}

            <ModalTransaccion
                open={modalTransaccionOpen}
                onCancel={() => {
                    setModalTransaccionOpen(false);
                    setSelectedProyectoId(null);
                }}
                insumos={insumos}
                proyectos={proyectos}
                defaultProyectoId={selectedProyectoId}
            />

            <ModalFormProyecto
                open={modalProyectoOpen}
                onCancel={() => {
                    setModalProyectoOpen(false);
                    setEditingProyecto(null);
                }}
                proyecto={editingProyecto}
            />
        </AppLayout>
    );
}
