import React, { useState, useEffect } from 'react';
import { Modal, Form, Select, InputNumber, Input, DatePicker, message } from 'antd';
import { router } from '@inertiajs/react';

const { Option } = Select;
const { TextArea } = Input;

export default function ModalTransaccion({
    open,
    onCancel,
    insumos = [],
    proyectos = [],
    defaultInsumoId = null,
    defaultProyectoId = null,
}) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            form.setFieldsValue({
                insumo_id: defaultInsumoId || undefined,
                proyecto_coordinacion_id: defaultProyectoId || undefined,
                tipo: defaultProyectoId ? 'asignacion_proyecto' : 'salida',
                cantidad: 1,
                motivo: defaultProyectoId ? 'Asignación a proyecto / brigada' : 'Asignación a jornada / brigada',
            });
        }
    }, [open, defaultInsumoId, defaultProyectoId]);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            router.post('/movimientos', {
                insumo_id: values.insumo_id,
                proyecto_coordinacion_id: values.proyecto_coordinacion_id || null,
                tipo: values.tipo,
                cantidad: values.cantidad,
                motivo: values.motivo,
                comprobante_referencia: values.comprobante_referencia || null,
                lote: values.lote || null,
                fecha_vencimiento_lote: values.fecha_vencimiento_lote ? values.fecha_vencimiento_lote.format('YYYY-MM-DD') : null,
                observaciones: values.observaciones || null,
            }, {
                onSuccess: () => {
                    message.success('Transacción procesada y stock actualizado correctamente en Supabase.');
                    form.resetFields();
                    setLoading(false);
                    onCancel();
                },
                onError: (errors) => {
                    setLoading(false);
                    const errorMsg = Object.values(errors).flat().join(' ') || 'Error al procesar transacción';
                    message.error(errorMsg);
                },
            });
        } catch (e) {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={
                <div>
                    <span style={{ color: '#0f6b4f', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        Gestión de Inventario
                    </span>
                    <h3 style={{ margin: '4px 0 0', color: '#19342b', fontSize: 18, fontWeight: 700 }}>
                        Nueva Transacción de Inventario
                    </h3>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: '#637a70' }}>
                        Registra una entrada, salida o afectación de stock enlazada a un proyecto o brigada.
                    </p>
                </div>
            }
            open={open}
            onCancel={() => { form.resetFields(); onCancel(); }}
            onOk={handleSubmit}
            confirmLoading={loading}
            okText="Guardar y procesar transacción"
            cancelText="Cancelar"
            okButtonProps={{
                style: { backgroundColor: '#0f6b4f', borderColor: '#0f6b4f', height: 40, borderRadius: 8, fontWeight: 600 }
            }}
            cancelButtonProps={{ style: { height: 40, borderRadius: 8 } }}
            width={600}
            destroyOnClose
        >
            <Form
                form={form}
                layout="vertical"
                initialValues={{
                    insumo_id: defaultInsumoId,
                    tipo: 'salida',
                    cantidad: 1,
                    motivo: 'Asignación a jornada / brigada',
                }}
                style={{ marginTop: 20 }}
            >
                <Form.Item
                    label="Insumo o Equipo Médico"
                    name="insumo_id"
                    rules={[{ required: true, message: 'Selecciona el insumo' }]}
                >
                    <Select
                        placeholder="Buscar por nombre o SKU..."
                        showSearch
                        optionFilterProp="children"
                        size="large"
                    >
                        {insumos.map((item) => (
                            <Option key={item.id} value={item.id}>
                                {item.nombre} (Stock: {item.stock_actual} {item.unidad_medida}) - SKU: {item.codigo_sku}
                            </Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item
                    label="Proyecto Socio Integrado / Brigada Comunitaria"
                    name="proyecto_coordinacion_id"
                >
                    <Select
                        placeholder="Selecciona el proyecto (opcional para entradas generales)"
                        allowClear
                        showSearch
                        optionFilterProp="children"
                        size="large"
                    >
                        {proyectos.map((proy) => (
                            <Option key={proy.id} value={proy.id}>
                                [{proy.codigo}] {proy.nombre}
                            </Option>
                        ))}
                    </Select>
                </Form.Item>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Form.Item
                        label="Tipo de Movimiento"
                        name="tipo"
                        rules={[{ required: true, message: 'Selecciona el tipo' }]}
                    >
                        <Select size="large">
                            <Option value="salida">
                                <span style={{ color: '#cf1322' }}>🔻 Salida / Préstamo</span>
                            </Option>
                            <Option value="entrada">
                                <span style={{ color: '#389e0d' }}>🔺 Entrada / Compra</span>
                            </Option>
                            <Option value="asignacion_proyecto">
                                <span style={{ color: '#1677ff' }}>📋 Asignación a Brigada</span>
                            </Option>
                            <Option value="devolucion">
                                <span style={{ color: '#08979c' }}>🔄 Devolución</span>
                            </Option>
                            <Option value="ajuste_positivo">
                                <span style={{ color: '#52c41a' }}>➕ Ajuste Positivo</span>
                            </Option>
                            <Option value="ajuste_negativo">
                                <span style={{ color: '#d4380d' }}>➖ Ajuste Negativo / Merma</span>
                            </Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        label="Cantidad"
                        name="cantidad"
                        rules={[{ required: true, message: 'Ingresa la cantidad' }]}
                    >
                        <InputNumber min={0.01} step={1} style={{ width: '100%' }} size="large" />
                    </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Form.Item
                        label="Motivo del Movimiento"
                        name="motivo"
                        rules={[{ required: true, message: 'Indica el motivo' }]}
                    >
                        <Input placeholder="Ej. Jornada de vacunación canina" size="large" />
                    </Form.Item>

                    <Form.Item
                        label="Comprobante / Referencia"
                        name="comprobante_referencia"
                    >
                        <Input placeholder="Ej. Acta N° 042 / Factura 110" size="large" />
                    </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Form.Item label="Lote Afectado" name="lote">
                        <Input placeholder="Opcional si renueva lote" size="large" />
                    </Form.Item>

                    <Form.Item label="Fecha Vencimiento Lote" name="fecha_vencimiento_lote">
                        <DatePicker style={{ width: '100%' }} size="large" />
                    </Form.Item>
                </div>

                <Form.Item label="Observaciones Adicionales" name="observaciones">
                    <TextArea rows={2} placeholder="Añade notas sobre el estado del insumo o retorno..." />
                </Form.Item>
            </Form>
        </Modal>
    );
}
