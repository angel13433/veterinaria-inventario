import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Button, Card, Descriptions, Form, Input, Modal, Pagination, Select, Space, Table, Tag } from 'antd';
import { EyeOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import AppLayout from '@/Layouts/AppLayout';

const stateColors = {
    planificado: 'gold',
    activo: 'green',
    pausado: 'orange',
    completado: 'blue',
    cancelado: 'default',
};

const dateLabel = (value, format) => value ? dayjs(value).format(format) : '—';

export default function HistorialIndex({ proyectos, docentes = [], filters = {}, estados = {}, trayectos = [], secciones = [] }) {
    const [form] = Form.useForm();
    const [selectedProject, setSelectedProject] = useState(null);
    const { props } = usePage();
    const formatoFecha = props.appConfig?.formato_fecha || 'YYYY-MM-DD';

    const applyFilters = (values, page = 1) => {
        const query = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value !== undefined && value !== null && value !== '')
        );

        router.get('/historial', { ...query, page }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const columns = [
        {
            title: 'Proyecto',
            key: 'nombre',
            width: 290,
            render: (_, project) => (
                <div>
                    <div style={{ color: '#1e293b', fontWeight: 700, whiteSpace: 'normal' }}>{project.nombre}</div>
                    <div style={{ marginTop: 4, color: '#64748b', fontSize: 11, fontFamily: 'monospace' }}>{project.codigo}</div>
                </div>
            ),
        },
        {
            title: 'Trayecto / Sección',
            key: 'trayecto',
            width: 140,
            render: (_, project) => (
                <div style={{ color: '#334155', fontSize: 12 }}>
                    <div>{project.trayecto ? `Trayecto ${project.trayecto}` : 'Sin trayecto'}</div>
                    <div style={{ marginTop: 4, color: '#64748b' }}>Sección {project.seccion || '—'}</div>
                </div>
            ),
        },
        {
            title: 'Tutor del proyecto',
            key: 'docente',
            width: 180,
            render: (_, project) => {
                const teacher = project.docente
                    ? `${project.docente.nombre} ${project.docente.apellido}`
                    : project.responsable || 'Sin asignar';

                return <span style={{ color: '#475569', fontSize: 12 }}>{teacher}</span>;
            },
        },
        {
            title: 'Comunidad',
            dataIndex: 'comunidad',
            key: 'comunidad',
            width: 180,
            render: (value, project) => <span style={{ color: '#475569', fontSize: 12 }}>{value || project.ubicacion || '—'}</span>,
        },
        {
            title: 'Grupo',
            dataIndex: 'estudiantes_count',
            key: 'estudiantes_count',
            width: 90,
            align: 'center',
            render: (count) => <span style={{ fontWeight: 700, color: 'var(--app-primary, #0f6b4f)' }}>{count || 0}</span>,
        },
        {
            title: 'Estado',
            dataIndex: 'estado',
            key: 'estado',
            width: 130,
            render: (value) => <Tag color={stateColors[value] || 'default'}>{estados[value] || value}</Tag>,
        },
        {
            title: 'Acciones',
            key: 'actions',
            width: 140,
            align: 'right',
            render: (_, project) => (
                <Space size={6}>
                    <Button size="small" icon={<EyeOutlined />} onClick={() => setSelectedProject(project)} aria-label={`Ver ${project.nombre}`} />
                    <Link href={`/proyectos/${project.id}/editar`}>
                        <Button size="small">Editar</Button>
                    </Link>
                </Space>
            ),
        },
    ];

    return (
        <AppLayout title="Historial de Proyectos">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
                <div>
                    <div style={{ color: 'var(--app-primary, #0f6b4f)', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Consulta y seguimiento</div>
                    <h2 style={{ margin: '7px 0 4px', color: '#19342b', fontSize: 25, fontWeight: 800 }}>Historial de Proyectos</h2>
                    <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>Busca, filtra y consulta la ficha completa de cada proyecto registrado.</p>
                </div>
                <Link href="/proyectos">
                    <Button type="primary" icon={<PlusOutlined />}>Registrar proyecto</Button>
                </Link>
            </div>

            <Card bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16, marginBottom: 16 }}>
                <Form
                    form={form}
                    layout="vertical"
                    initialValues={{
                        ...filters,
                        docente_id: filters.docente_id ? Number(filters.docente_id) : undefined,
                    }}
                    onFinish={(values) => applyFilters(values)}
                >
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0 12px' }}>
                        <Form.Item label="Buscar" name="search">
                            <Input allowClear placeholder="Título, código, tutor o estudiante" />
                        </Form.Item>
                        <Form.Item label="Trayecto" name="trayecto">
                            <Select allowClear placeholder="Todos" options={trayectos.map((value) => ({ value, label: `Trayecto ${value}` }))} />
                        </Form.Item>
                        <Form.Item label="Sección" name="seccion">
                            <Select allowClear placeholder="Todas" options={secciones.map((value) => ({ value, label: value }))} />
                        </Form.Item>
                        <Form.Item label="Estado" name="estado">
                            <Select allowClear placeholder="Todos" options={Object.entries(estados).map(([value, label]) => ({ value, label }))} />
                        </Form.Item>
                        <Form.Item label="Tutor" name="docente_id">
                            <Select
                                allowClear
                                showSearch
                                optionFilterProp="label"
                                placeholder="Todos"
                                options={docentes.map((teacher) => ({
                                    value: teacher.id,
                                    label: `${teacher.nombre} ${teacher.apellido}`,
                                }))}
                            />
                        </Form.Item>
                        <Form.Item label="Periodo académico" name="periodo_academico">
                            <Input allowClear placeholder="Ej. 2026-II" />
                        </Form.Item>
                    </div>
                    <Space>
                        <Button type="primary" htmlType="submit">Aplicar filtros</Button>
                        <Button onClick={() => { form.resetFields(); router.get('/historial'); }}>Limpiar</Button>
                    </Space>
                </Form>
            </Card>

            <Card bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16, padding: 0, overflow: 'hidden' }}>
                <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={proyectos.data}
                    pagination={false}
                    scroll={{ x: 1100 }}
                    locale={{ emptyText: 'No se encontraron proyectos con esos filtros.' }}
                />
                {proyectos.total > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '14px 18px', borderTop: '1px solid #edf2ef', flexWrap: 'wrap' }}>
                        <span style={{ color: '#64748b', fontSize: 12 }}>
                            {proyectos.from}–{proyectos.to} de {proyectos.total} proyectos
                        </span>
                        <Pagination
                            current={proyectos.current_page}
                            pageSize={proyectos.per_page}
                            total={proyectos.total}
                            showSizeChanger={false}
                            onChange={(page) => applyFilters(filters, page)}
                        />
                    </div>
                )}
            </Card>

            <Modal
                title="Ficha del proyecto"
                open={Boolean(selectedProject)}
                onCancel={() => setSelectedProject(null)}
                footer={selectedProject && (
                    <Link href={`/proyectos/${selectedProject.id}/editar`}>
                        <Button type="primary">Editar proyecto</Button>
                    </Link>
                )}
                width={760}
            >
                {selectedProject && (
                    <div style={{ paddingTop: 12 }}>
                        <h3 style={{ margin: '0 0 14px', color: '#19342b', fontSize: 18 }}>{selectedProject.nombre}</h3>
                        <Descriptions bordered size="small" column={{ xs: 1, sm: 2 }}>
                            <Descriptions.Item label="Código">{selectedProject.codigo}</Descriptions.Item>
                            <Descriptions.Item label="Estado">{estados[selectedProject.estado] || selectedProject.estado}</Descriptions.Item>
                            <Descriptions.Item label="Trayecto / Sección">{selectedProject.trayecto ? `Trayecto ${selectedProject.trayecto}` : '—'} / {selectedProject.seccion || '—'}</Descriptions.Item>
                            <Descriptions.Item label="Periodo">{selectedProject.periodo_academico || '—'}</Descriptions.Item>
                            <Descriptions.Item label="Tutor">
                                {selectedProject.docente
                                    ? `${selectedProject.docente.nombre} ${selectedProject.docente.apellido}`
                                    : selectedProject.responsable || 'Sin asignar'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Comunidad">{selectedProject.comunidad || selectedProject.ubicacion || '—'}</Descriptions.Item>
                            <Descriptions.Item label="Inicio">{dateLabel(selectedProject.fecha_inicio, formatoFecha)}</Descriptions.Item>
                            <Descriptions.Item label="Cierre">{dateLabel(selectedProject.fecha_fin, formatoFecha)}</Descriptions.Item>
                            <Descriptions.Item label="Objetivo" span={2}>{selectedProject.objetivo || '—'}</Descriptions.Item>
                            <Descriptions.Item label="Descripción" span={2}>{selectedProject.descripcion || '—'}</Descriptions.Item>
                            <Descriptions.Item label="Estudiantes" span={2}>
                                {selectedProject.estudiantes?.length
                                    ? selectedProject.estudiantes
                                        .map((student) => `${student.nombre}${student.es_lider ? ' · Líder' : ''}${student.cedula ? ` (${student.cedula})` : ''}`)
                                        .join(', ')
                                    : 'Sin estudiantes registrados'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Documentos" span={2}>
                                {selectedProject.documentos?.length
                                    ? (
                                        <Space direction="vertical">
                                            {selectedProject.documentos.map((documento) => (
                                                <a
                                                    key={documento.id}
                                                    href={`/proyectos/${selectedProject.id}/documentos/${documento.id}`}
                                                >
                                                    {documento.nombre || documento.nombre_original} · Descargar
                                                </a>
                                            ))}
                                        </Space>
                                    )
                                    : 'Sin documentos cargados'}
                            </Descriptions.Item>
                        </Descriptions>
                    </div>
                )}
            </Modal>
        </AppLayout>
    );
}
