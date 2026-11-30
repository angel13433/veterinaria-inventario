import React from 'react';
import { router } from '@inertiajs/react';
import { Button, Card, Checkbox, Form, Input, InputNumber, Select, Space, message } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import AppLayout from '@/Layouts/AppLayout';

const estados = {
    planificado: 'Planificado',
    activo: 'En ejecución',
    pausado: 'Pausado',
    completado: 'Completado',
    cancelado: 'Cancelado',
};

const opcionesColor = [
    { value: 'verde', label: 'Verde institucional' },
    { value: 'azul', label: 'Azul' },
    { value: 'morado', label: 'Morado' },
];

const opcionesFormatoFecha = [
    { value: 'DD/MM/YYYY', label: 'Día / mes / año' },
    { value: 'YYYY-MM-DD', label: 'Año-mes-día' },
];

const opcionesSeparador = [
    { value: ';', label: 'Punto y coma (;) — recomendado para Excel en español' },
    { value: ',', label: 'Coma (,)' },
    { value: '\t', label: 'Tabulación' },
];

export default function ConfiguracionIndex({ configuracion, formatosDisponibles = [], estadosProyecto = [] }) {
    const [form] = Form.useForm();

    const submit = (values) => {
        router.put('/configuracion', values, {
            onSuccess: () => message.success('La configuración se guardó correctamente.'),
            onError: (errors) => {
                const errorMessage = Object.values(errors).flat().join(' ') || 'No se pudo guardar la configuración.';
                message.error(errorMessage);
            },
        });
    };

    return (
        <AppLayout title="Configuración">
            <div style={{ marginBottom: 20 }}>
                <div style={{ color: 'var(--app-primary, #0f6b4f)', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Preferencias del sistema
                </div>
                <h2 style={{ margin: '7px 0 4px', color: '#19342b', fontSize: 25, fontWeight: 800 }}>
                    Configuración general
                </h2>
                <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>
                    Administra los datos institucionales y las opciones que utilizan proyectos, documentos y reportes.
                </p>
            </div>

            <Form
                form={form}
                layout="vertical"
                initialValues={configuracion}
                onFinish={submit}
                style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            >
                <Card title="Institución y contacto" bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0 16px' }}>
                        <Form.Item label="Nombre de la institución" name="institucion_nombre" rules={[{ required: true, whitespace: true, message: 'Indica el nombre de la institución.' }, { max: 180 }]}>
                            <Input maxLength={180} />
                        </Form.Item>
                        <Form.Item label="Programa académico" name="nombre_programa" rules={[{ required: true, whitespace: true, message: 'Indica el programa académico.' }, { max: 150 }]}>
                            <Input maxLength={150} />
                        </Form.Item>
                        <Form.Item label="Sede o ubicación" name="sede" rules={[{ required: true, whitespace: true, message: 'Indica la sede.' }, { max: 180 }]}>
                            <Input maxLength={180} />
                        </Form.Item>
                        <Form.Item label="Correo de contacto" name="correo_contacto" rules={[{ type: 'email', message: 'Escribe un correo válido.' }, { max: 255 }]}>
                            <Input type="email" maxLength={255} />
                        </Form.Item>
                        <Form.Item label="Teléfono de contacto" name="telefono_contacto" rules={[{ max: 40 }]}>
                            <Input maxLength={40} />
                        </Form.Item>
                    </div>
                </Card>

                <Card title="Configuración académica" bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0 16px' }}>
                        <Form.Item label="Periodo académico predeterminado" name="periodo_academico" rules={[{ required: true, whitespace: true, message: 'Indica el periodo académico.' }, { max: 30 }]}>
                            <Input maxLength={30} placeholder="Ej. 2026-II" />
                        </Form.Item>
                        <Form.Item label="Trayectos disponibles" name="trayectos" rules={[{ required: true, type: 'array', min: 1, message: 'Agrega al menos un trayecto.' }]}>
                            <Select
                                mode="tags"
                                tokenSeparators={[',']}
                                options={(configuracion.trayectos || []).map((value) => ({ value, label: value }))}
                                placeholder="Escribe y presiona Enter"
                            />
                        </Form.Item>
                        <Form.Item label="Secciones disponibles" name="secciones" rules={[{ required: true, type: 'array', min: 1, message: 'Agrega al menos una sección.' }]}>
                            <Select
                                mode="tags"
                                tokenSeparators={[',']}
                                options={(configuracion.secciones || []).map((value) => ({ value, label: value }))}
                                placeholder="Escribe y presiona Enter"
                            />
                        </Form.Item>
                    </div>
                </Card>

                <Card title="Registro de proyectos" bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0 16px' }}>
                        <Form.Item label="Prefijo para códigos automáticos" name="prefijo_codigo" rules={[{ required: true, min: 2, max: 12, pattern: /^[A-Za-z0-9_-]+$/, message: 'Usa de 2 a 12 letras, números, guiones o guiones bajos.' }]}>
                            <Input maxLength={12} />
                        </Form.Item>
                        <Form.Item label="Estado inicial predeterminado" name="estado_proyecto_predeterminado" rules={[{ required: true, message: 'Selecciona el estado inicial.' }]}>
                            <Select options={estadosProyecto.map((value) => ({ value, label: estados[value] || value }))} />
                        </Form.Item>
                    </div>
                </Card>

                <Card title="Documentos adjuntos" bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16 }}>
                    <Form.Item
                        label="Formatos permitidos"
                        name="formatos_documentos"
                        rules={[{ required: true, type: 'array', min: 1, message: 'Selecciona al menos un formato.' }]}
                    >
                        <Checkbox.Group
                            options={formatosDisponibles.map((formato) => ({
                                value: formato,
                                label: formato.toUpperCase(),
                            }))}
                        />
                    </Form.Item>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0 16px' }}>
                        <Form.Item label="Tamaño máximo por archivo (KB)" name="tamano_maximo_documento_kb" rules={[{ required: true, type: 'number', min: 128, max: 2048, message: 'El límite debe estar entre 128 y 2048 KB.' }]}>
                            <InputNumber min={128} max={2048} step={128} style={{ width: '100%' }} />
                        </Form.Item>
                        <Form.Item label="Documentos máximos por envío" name="cantidad_documentos_por_envio" rules={[{ required: true, type: 'number', min: 1, max: 3, message: 'El límite debe estar entre 1 y 3 documentos.' }]}>
                            <InputNumber min={1} max={3} style={{ width: '100%' }} />
                        </Form.Item>
                    </div>
                </Card>

                <Card title="Reportes" bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16 }}>
                    <Form.Item label="Separador para archivos CSV" name="separador_csv" rules={[{ required: true }]}>
                        <Select options={opcionesSeparador} />
                    </Form.Item>
                    <Form.Item name="incluir_cedulas_en_reportes" valuePropName="checked" style={{ marginBottom: 0 }}>
                        <Checkbox>Incluir cédulas de docentes y estudiantes en los reportes descargables</Checkbox>
                    </Form.Item>
                </Card>

                <Card title="Apariencia y fechas" bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0 16px' }}>
                        <Form.Item label="Color de acento" name="color_acento" rules={[{ required: true }]}>
                            <Select options={opcionesColor} />
                        </Form.Item>
                        <Form.Item label="Formato de fecha" name="formato_fecha" rules={[{ required: true }]}>
                            <Select options={opcionesFormatoFecha} />
                        </Form.Item>
                    </div>
                </Card>

                <Space style={{ justifyContent: 'flex-end', paddingBottom: 12 }}>
                    <Button type="primary" size="large" icon={<SaveOutlined />} onClick={() => form.submit()}>
                        Guardar configuración
                    </Button>
                </Space>
            </Form>
        </AppLayout>
    );
}
