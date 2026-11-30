import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, InputNumber, Select, Switch, DatePicker, message } from 'antd';
import { router } from '@inertiajs/react';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

export default function ModalFormInsumo({ open, onCancel, categorias = [], insumo = null }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const isEditing = !!insumo;

    useEffect(() => {
        if (open) {
            if (insumo) {
                form.setFieldsValue({
                    ...insumo,
                    categoria_id: insumo.categoria_id || insumo.categoria?.id,
                    fecha_vencimiento: insumo.fecha_vencimiento ? dayjs(insumo.fecha_vencimiento) : null,
                });
            } else {
                form.resetFields();
                form.setFieldsValue({
                    unidad_medida: 'unidad',
                    stock_actual: 0,
                    stock_minimo: 5,
                    estado: 'disponible',
                    requiere_refrigeracion: false,
                });
            }
        }
    }, [open, insumo]);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            const payload = {
                ...values,
                fecha_vencimiento: values.fecha_vencimiento ? values.fecha_vencimiento.format('YYYY-MM-DD') : null,
                requiere_refrigeracion: !!values.requiere_refrigeracion,
            };

            if (isEditing) {
                router.put(`/insumos/${insumo.id}`, payload, {
                    onSuccess: () => {
                        message.success('Insumo actualizado exitosamente.');
                        setLoading(false);
                        onCancel();
                    },
                    onError: (errors) => {
                        setLoading(false);
                        message.error(Object.values(errors).flat().join(' '));
                    },
                });
            } else {
                router.post('/insumos', payload, {
                    onSuccess: () => {
                        message.success('Insumo registrado correctamente en Supabase.');
                        setLoading(false);
                        onCancel();
                    },
                    onError: (errors) => {
                        setLoading(false);
                        message.error(Object.values(errors).flat().join(' '));
                    },
                });
            }
        } catch (e) {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={
                <div>
                    <span style={{ color: '#0f6b4f', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        {isEditing ? 'Actualización de Catálogo' : 'Nuevo Registro'}
                    </span>
                    <h3 style={{ margin: '4px 0 0', color: '#19342b', fontSize: 18, fontWeight: 700 }}>
                        {isEditing ? `Editar Insumo: ${insumo.nombre}` : 'Registrar Nuevo Insumo / Fármaco'}
                    </h3>
                </div>
            }
            open={open}
            onCancel={() => { form.resetFields(); onCancel(); }}
            onOk={handleSubmit}
            confirmLoading={loading}
            okText={isEditing ? 'Guardar Cambios' : 'Registrar en Inventario'}
            cancelText="Cancelar"
            okButtonProps={{
                style: { backgroundColor: '#0f6b4f', borderColor: '#0f6b4f', height: 40, borderRadius: 8, fontWeight: 600 }
            }}
            cancelButtonProps={{ style: { height: 40, borderRadius: 8 } }}
            width={720}
            destroyOnClose
        >
            <Form form={form} layout="vertical" style={{ marginTop: 20 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
                    <Form.Item
                        label="Nombre Comercial / Descripción Corta"
                        name="nombre"
                        rules={[{ required: true, message: 'Ingresa el nombre del insumo' }]}
                    >
                        <Input placeholder="Ej. Ivermectina 1% Bovinos / Cánulas 20G" size="large" />
                    </Form.Item>

                    <Form.Item
                        label="Código SKU / Barra"
                        name="codigo_sku"
                        rules={[{ required: true, message: 'Ingresa el SKU' }]}
                    >
                        <Input placeholder="Ej. FAR-001" size="large" />
                    </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Form.Item
                        label="Categoría"
                        name="categoria_id"
                        rules={[{ required: true, message: 'Selecciona la categoría' }]}
                    >
                        <Select placeholder="Seleccionar categoría" size="large">
                            {categorias.map((cat) => (
                                <Option key={cat.id} value={cat.id}>
                                    {cat.nombre}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item label="Principio Activo" name="principio_activo">
                        <Input placeholder="Ej. Ivermectina / Amoxicilina" size="large" />
                    </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                    <Form.Item label="Presentación" name="presentacion">
                        <Input placeholder="Ej. Frasco 500ml / Caja 100u" size="large" />
                    </Form.Item>

                    <Form.Item
                        label="Unidad de Medida"
                        name="unidad_medida"
                        rules={[{ required: true, message: 'Requerido' }]}
                    >
                        <Select size="large">
                            <Option value="unidad">Unidad</Option>
                            <Option value="frasco">Frasco</Option>
                            <Option value="ampolla">Ampolla</Option>
                            <Option value="ml">Mililitros (ml)</Option>
                            <Option value="l">Litros (l)</Option>
                            <Option value="mg">Miligramos (mg)</Option>
                            <Option value="g">Gramos (g)</Option>
                            <Option value="kg">Kilogramos (kg)</Option>
                            <Option value="dosis">Dosis</Option>
                            <Option value="caja">Caja</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        label="Precio Est. (USD)"
                        name="precio_unitario_estimado"
                    >
                        <InputNumber min={0} step={0.5} style={{ width: '100%' }} size="large" />
                    </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                    {!isEditing && (
                        <Form.Item
                            label="Stock Inicial"
                            name="stock_actual"
                            rules={[{ required: true, message: 'Requerido' }]}
                        >
                            <InputNumber min={0} style={{ width: '100%' }} size="large" />
                        </Form.Item>
                    )}

                    <Form.Item
                        label="Stock Mínimo Alerta"
                        name="stock_minimo"
                        rules={[{ required: true, message: 'Requerido' }]}
                    >
                        <InputNumber min={0} style={{ width: '100%' }} size="large" />
                    </Form.Item>

                    <Form.Item
                        label="Estado"
                        name="estado"
                        rules={[{ required: true, message: 'Requerido' }]}
                    >
                        <Select size="large">
                            <Option value="disponible">Disponible</Option>
                            <Option value="por_agotar">Por Agotar</Option>
                            <Option value="agotado">Agotado</Option>
                            <Option value="vencido">Vencido</Option>
                            <Option value="inactivo">Inactivo</Option>
                        </Select>
                    </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Form.Item label="Lote Actual" name="lote_actual">
                        <Input placeholder="Ej. LT-2026-X" size="large" />
                    </Form.Item>

                    <Form.Item label="Fecha de Vencimiento" name="fecha_vencimiento">
                        <DatePicker style={{ width: '100%' }} size="large" />
                    </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, alignItems: 'center' }}>
                    <Form.Item label="¿Requiere Cadena de Frío?" name="requiere_refrigeracion" valuePropName="checked">
                        <Switch checkedChildren="❄️ Sí" unCheckedChildren="No" />
                    </Form.Item>

                    <Form.Item label="Temperatura de Almacenamiento" name="temperatura_almacenamiento">
                        <Input placeholder="Ej. 2°C a 8°C / No congelar" size="large" />
                    </Form.Item>
                </div>

                <Form.Item label="Observaciones o Indicaciones de Uso" name="observaciones">
                    <TextArea rows={2} placeholder="Añade instrucciones de almacenamiento, dilución o precauciones..." />
                </Form.Item>
            </Form>
        </Modal>
    );
}
