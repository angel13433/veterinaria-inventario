import React, { useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Button, Card, Form, Input, Modal, Pagination, Select, Switch, Table, Tag, message } from 'antd';
import { EditOutlined, PlusOutlined, SearchOutlined, TeamOutlined } from '@ant-design/icons';
import AppLayout from '@/Layouts/AppLayout';

const cardStyle = { border: '1px solid #e5ece8', borderRadius: 14, background: '#ffffff', padding: 18 };

function Metric({ label, value, tone }) {
    return (
        <div style={{ ...cardStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
                <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>{label}</div>
                <div style={{ marginTop: 7, color: '#19342b', fontSize: 26, fontWeight: 800 }}>{value}</div>
            </div>
            <span style={{ width: 38, height: 38, borderRadius: 12, display: 'grid', placeItems: 'center', background: tone, color: 'var(--app-primary, #0f6b4f)' }}>
                <TeamOutlined />
            </span>
        </div>
    );
}

export default function DocentesIndex({ docentes, filters = {}, stats = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingDocente, setEditingDocente] = useState(null);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();

    useEffect(() => {
        setSearch(filters.search || '');
        setStatus(filters.status || '');
    }, [filters.search, filters.status]);

    useEffect(() => {
        if (!modalOpen) {
            form.resetFields();
            return;
        }

        form.setFieldsValue(editingDocente
            ? {
                  nombre: editingDocente.nombre,
                  apellido: editingDocente.apellido,
                  cedula: editingDocente.cedula,
                  email: editingDocente.email,
                  telefono: editingDocente.telefono,
                  titulo_academico: editingDocente.titulo_academico,
                  especialidad: editingDocente.especialidad,
                  activo: editingDocente.activo,
              }
            : { activo: true });
    }, [editingDocente, form, modalOpen]);

    const applyFilters = (page = 1) => {
        router.get('/docentes', { search, status, page }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const openCreate = () => {
        setEditingDocente(null);
        setModalOpen(true);
    };

    const openEdit = (docente) => {
        setEditingDocente(docente);
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditingDocente(null);
    };

    const submit = (values) => {
        setSaving(true);
        const options = {
            onSuccess: () => {
                message.success(editingDocente ? 'Datos del docente actualizados.' : 'Docente registrado.');
                closeModal();
            },
            onError: (errors) => {
                message.error(Object.values(errors).flat().join(' ') || 'No se pudo guardar el docente.');
            },
            onFinish: () => setSaving(false),
        };

        if (editingDocente) {
            router.put(`/docentes/${editingDocente.id}`, values, options);
        } else {
            router.post('/docentes', values, options);
        }
    };

    const columns = [
        {
            title: 'Docente',
            key: 'nombre',
            render: (_, docente) => (
                <div>
                    <div style={{ color: '#1e293b', fontWeight: 700 }}>{docente.nombre} {docente.apellido}</div>
                    <div style={{ marginTop: 3, color: '#64748b', fontSize: 11 }}>{docente.titulo_academico || 'Título no indicado'}</div>
                </div>
            ),
        },
        { title: 'Cédula', dataIndex: 'cedula', key: 'cedula', render: (value) => <span style={{ fontFamily: 'monospace', color: '#334155' }}>{value}</span> },
        {
            title: 'Contacto',
            key: 'contacto',
            render: (_, docente) => (
                <div style={{ fontSize: 12, color: '#475569' }}>
                    <div>{docente.email || 'Sin correo'}</div>
                    <div style={{ marginTop: 3, color: '#94a3b8' }}>{docente.telefono || 'Sin teléfono'}</div>
                </div>
            ),
        },
        { title: 'Especialidad', dataIndex: 'especialidad', key: 'especialidad', render: (value) => value || '—' },
        {
            title: 'Proyectos',
            dataIndex: 'proyectos_count',
            key: 'proyectos_count',
            align: 'center',
            render: (value) => <span style={{ fontWeight: 700, color: 'var(--app-primary, #0f6b4f)' }}>{value || 0}</span>,
        },
        {
            title: 'Estado',
            dataIndex: 'activo',
            key: 'activo',
            render: (activo) => <Tag color={activo ? 'green' : 'default'}>{activo ? 'Activo' : 'Inactivo'}</Tag>,
        },
        {
            title: 'Acciones',
            key: 'acciones',
            align: 'right',
            render: (_, docente) => (
                <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(docente)}>
                    Editar
                </Button>
            ),
        },
    ];

    return (
        <AppLayout title="Registro de Docentes">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
                <div>
                    <div style={{ color: 'var(--app-primary, #0f6b4f)', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Equipo académico</div>
                    <h2 style={{ margin: '7px 0 4px', color: '#19342b', fontSize: 25, fontWeight: 800 }}>Registro de Docentes</h2>
                    <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>Administra la información de los docentes encargados de los proyectos.</p>
                </div>
                <Button type="primary" size="large" icon={<PlusOutlined />} onClick={openCreate}>
                    Registrar docente
                </Button>
            </div>

            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 18 }}>
                <Metric label="Total registrados" value={stats.total ?? 0} tone="#e8f4ee" />
                <Metric label="Activos" value={stats.activos ?? 0} tone="#e7f2fb" />
                <Metric label="Inactivos" value={stats.inactivos ?? 0} tone="#fff3e3" />
            </section>

            <Card bordered={false} style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
                <div style={{ display: 'flex', gap: 10, padding: 16, flexWrap: 'wrap', borderBottom: '1px solid #edf2ef' }}>
                    <Input.Search
                        allowClear
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        onSearch={() => applyFilters()}
                        placeholder="Buscar por nombre, cédula o correo"
                        style={{ width: 330, maxWidth: '100%' }}
                        enterButton={<SearchOutlined />}
                    />
                    <Select
                        value={status || undefined}
                        allowClear
                        placeholder="Todos los estados"
                        onChange={(value) => setStatus(value || '')}
                        options={[
                            { value: 'activo', label: 'Activos' },
                            { value: 'inactivo', label: 'Inactivos' },
                        ]}
                        style={{ width: 180 }}
                    />
                    <Button onClick={() => applyFilters()}>Filtrar</Button>
                    <Button onClick={() => { setSearch(''); setStatus(''); router.get('/docentes'); }}>Limpiar</Button>
                </div>

                <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={docentes.data}
                    pagination={false}
                    scroll={{ x: 850 }}
                    locale={{ emptyText: 'No hay docentes que coincidan con la búsqueda.' }}
                />
                {docentes.total > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '14px 18px', borderTop: '1px solid #edf2ef', flexWrap: 'wrap' }}>
                        <span style={{ color: '#64748b', fontSize: 12 }}>
                            {docentes.from}–{docentes.to} de {docentes.total} docentes
                        </span>
                        <Pagination
                            current={docentes.current_page}
                            pageSize={docentes.per_page}
                            total={docentes.total}
                            showSizeChanger={false}
                            onChange={applyFilters}
                        />
                    </div>
                )}
            </Card>

            <Modal
                title={editingDocente ? 'Editar docente' : 'Registrar docente'}
                open={modalOpen}
                onCancel={closeModal}
                onOk={() => form.submit()}
                confirmLoading={saving}
                okText={editingDocente ? 'Guardar cambios' : 'Registrar'}
                cancelText="Cancelar"
                destroyOnHidden
            >
                <Form form={form} layout="vertical" onFinish={submit} style={{ marginTop: 20 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
                        <Form.Item label="Nombres" name="nombre" rules={[{ required: true, whitespace: true, message: 'Ingresa los nombres.' }, { max: 100 }]}>
                            <Input placeholder="Nombres" />
                        </Form.Item>
                        <Form.Item label="Apellidos" name="apellido" rules={[{ required: true, whitespace: true, message: 'Ingresa los apellidos.' }, { max: 100 }]}>
                            <Input placeholder="Apellidos" />
                        </Form.Item>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
                        <Form.Item label="Cédula" name="cedula" rules={[{ required: true, whitespace: true, message: 'Ingresa la cédula.' }, { max: 30 }]}>
                            <Input placeholder="V-00000000" />
                        </Form.Item>
                        <Form.Item label="Teléfono" name="telefono" rules={[{ max: 40 }]}>
                            <Input placeholder="+58 000-0000000" />
                        </Form.Item>
                    </div>
                    <Form.Item label="Correo electrónico" name="email" rules={[{ type: 'email', message: 'Ingresa un correo válido.' }, { max: 255 }]}>
                        <Input placeholder="docente@universidad.edu" />
                    </Form.Item>
                    <Form.Item label="Título académico" name="titulo_academico" rules={[{ max: 150 }]}>
                        <Input placeholder="Ej. Médico Veterinario" />
                    </Form.Item>
                    <Form.Item label="Especialidad" name="especialidad" rules={[{ max: 150 }]}>
                        <Input placeholder="Área de experiencia" />
                    </Form.Item>
                    {editingDocente && (
                        <Form.Item label="Estado del registro" name="activo" valuePropName="checked">
                            <Switch checkedChildren="Activo" unCheckedChildren="Inactivo" />
                        </Form.Item>
                    )}
                </Form>
            </Modal>
        </AppLayout>
    );
}
