import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, DatePicker, message } from 'antd';
import { router } from '@inertiajs/react';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

export default function ModalFormProyecto({ open, onCancel, proyecto = null }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const isEditing = !!proyecto;

    useEffect(() => {
        if (open) {
            if (proyecto) {
                form.setFieldsValue({
                    codigo: proyecto.codigo,
                    nombre: proyecto.nombre,
                    descripcion: proyecto.descripcion,
                    responsable: proyecto.responsable,
                    ubicacion: proyecto.ubicacion,
                    estado: proyecto.estado || 'activo',
                    fecha_inicio: proyecto.fecha_inicio ? dayjs(proyecto.fecha_inicio) : null,
                });
            } else {
                form.resetFields();
                form.setFieldsValue({
                    estado: 'activo',
                    fecha_inicio: dayjs(),
                });
            }
        }
    }, [open, proyecto]);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            const payload = {
                ...values,
                fecha_inicio: values.fecha_inicio ? values.fecha_inicio.format('YYYY-MM-DD') : null,
            };

            const options = {
                onSuccess: () => {
                    message.success(
                        isEditing
                            ? 'Proyecto sociotecnológico actualizado correctamente.'
                            : 'Proyecto sociotecnológico registrado correctamente.'
                    );
                    form.resetFields();
                    setLoading(false);
                    onCancel();
                },
                onError: (errors) => {
                    setLoading(false);
                    const msg = Object.values(errors).flat().join(' ') || 'Error al guardar el proyecto';
                    message.error(msg);
                },
            };

            if (isEditing) {
                router.put(`/proyectos/${proyecto.id}`, payload, options);
            } else {
                router.post('/proyectos', payload, options);
            }
        } catch {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={
                <div>
                    <span style={{ color: '#0f6b4f', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        Proyectos Sociotecnológicos · UPTP "J.J. Montilla"
                    </span>
                    <h3 style={{ margin: '4px 0 0', color: '#19342b', fontSize: 18, fontWeight: 700 }}>
                        {isEditing ? 'Editar Proyecto Sociotecnológico' : 'Nuevo Proyecto Sociotecnológico'}
                    </h3>
                </div>
            }
            open={open}
            onCancel={() => {
                form.resetFields();
                onCancel();
            }}
            onOk={handleSubmit}
            confirmLoading={loading}
            okText={isEditing ? 'Guardar cambios' : 'Registrar proyecto'}
            cancelText="Cancelar"
            okButtonProps={{
                style: { backgroundColor: '#0f6b4f', borderColor: '#0f6b4f', height: 40, borderRadius: 8, fontWeight: 600 },
            }}
            cancelButtonProps={{ style: { height: 40, borderRadius: 8 } }}
            width={620}
            destroyOnClose
        >
            <Form form={form} layout="vertical" style={{ marginTop: 18 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 14 }}>
                    <Form.Item
                        label="Código"
                        name="codigo"
                        rules={[{ required: true, message: 'Ej. PST-VET-2026-01' }]}
                    >
                        <Input placeholder="PST-VET-2026-01" size="large" />
                    </Form.Item>

                    <Form.Item
                        label="Nombre del Proyecto Sociotecnológico"
                        name="nombre"
                        rules={[{ required: true, message: 'Ingresa el título del proyecto' }]}
                    >
                        <Input placeholder="Ej. Plan de Atención Sanitaria Caprina..." size="large" />
                    </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <Form.Item
                        label="Estudiante Líder / Docente Responsable"
                        name="responsable"
                        rules={[{ required: true, message: 'Indica el responsable' }]}
                    >
                        <Input placeholder="Nombre y apellido" size="large" />
                    </Form.Item>

                    <Form.Item
                        label="Comunidad / Sector Beneficiado (Portuguesa)"
                        name="ubicacion"
                        rules={[{ required: true, message: 'Indica la comunidad o sector' }]}
                    >
                        <Input placeholder="Ej. Acarigua / Araure - Sector..." size="large" />
                    </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <Form.Item
                        label="Estado del Proyecto"
                        name="estado"
                        rules={[{ required: true, message: 'Selecciona el estado' }]}
                    >
                        <Select size="large">
                            <Option value="activo">En ejecución</Option>
                            <Option value="planificado">Por iniciar / Planificado</Option>
                            <Option value="pausado">Pausado</Option>
                            <Option value="completado">Completado</Option>
                            <Option value="cancelado">Cancelado</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item label="Fecha de Inicio" name="fecha_inicio">
                        <DatePicker style={{ width: '100%' }} size="large" format="YYYY-MM-DD" />
                    </Form.Item>
                </div>

                <Form.Item label="Descripción y Alcance de la Brigada" name="descripcion">
                    <TextArea rows={3} placeholder="Objetivos sanitarios, especies atendidas y requerimientos..." />
                </Form.Item>
            </Form>
        </Modal>
    );
}
