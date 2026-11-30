import React, { useEffect, useRef, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Alert, Button, Card, DatePicker, Form, Input, Progress, Select, Space, message } from 'antd';
import { ArrowLeftOutlined, DeleteOutlined, PlusOutlined, SaveOutlined, TeamOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import AppLayout from '@/Layouts/AppLayout';

const estados = [
    { value: 'planificado', label: 'Planificado' },
    { value: 'activo', label: 'En ejecución' },
    { value: 'pausado', label: 'Pausado' },
    { value: 'completado', label: 'Completado' },
    { value: 'cancelado', label: 'Cancelado' },
];

const tiposDocumentos = [
    { value: 'acta_evaluacion', label: 'Acta de evaluación' },
    { value: 'informe_proyecto', label: 'Informe del proyecto' },
    { value: 'otro', label: 'Otro documento' },
];

const extensionesDocumentos = '.pdf,.doc,.docx,.odt,.xls,.xlsx,.ods';
const tamanoMaximoArchivo = 2 * 1024 * 1024;

export default function ProyectosIndex({ proyecto = null, docentes = [], configuracion = {}, appConfig = {} }) {
    const [form] = Form.useForm();
    const [saving, setSaving] = useState(false);
    const [documentosNuevos, setDocumentosNuevos] = useState([]);
    const [uploadProgress, setUploadProgress] = useState(0);
    const nextDocumentId = useRef(0);
    const estudiantesActuales = Form.useWatch('estudiantes', form) || [];
    const isEditing = Boolean(proyecto);
    const trayectos = configuracion.trayectos || [];
    const secciones = configuracion.secciones || [];
    const formatosDocumentos = configuracion.formatos_documentos || [];
    const maximoDocumentos = configuracion.cantidad_documentos_por_envio || 3;
    const maximoArchivoKb = configuracion.tamano_maximo_documento_kb || 2048;
    const maximoArchivoBytes = maximoArchivoKb * 1024;
    const extensionesDocumentos = formatosDocumentos.map((formato) => `.${formato}`).join(',');
    const formatoFecha = appConfig.formato_fecha || configuracion.formato_fecha || 'DD/MM/YYYY';

    useEffect(() => {
        const estudiantes = proyecto?.estudiantes || [];
        const liderIndex = estudiantes.findIndex((estudiante) => estudiante.es_lider);

        form.setFieldsValue(proyecto
            ? {
                  ...proyecto,
                  fecha_inicio: proyecto.fecha_inicio ? dayjs(proyecto.fecha_inicio) : null,
                  fecha_fin: proyecto.fecha_fin ? dayjs(proyecto.fecha_fin) : null,
                  estudiantes: estudiantes.length
                      ? estudiantes.map(({ nombre, cedula }) => ({ nombre, cedula }))
                      : [{ nombre: '', cedula: '' }],
                  lider_index: liderIndex >= 0 ? liderIndex : undefined,
              }
            : {
                  trayecto: trayectos[0],
                  estado: configuracion.estado_proyecto_predeterminado || 'planificado',
                  periodo_academico: configuracion.periodo_academico || `${new Date().getFullYear()}-II`,
                  fecha_inicio: dayjs(),
                  estudiantes: [{ nombre: '', cedula: '' }],
                  lider_index: 0,
              });
        setDocumentosNuevos([]);
        setUploadProgress(0);
    }, [form, proyecto, configuracion.estado_proyecto_predeterminado, configuracion.periodo_academico, trayectos]);

    const addDocument = () => {
        if (documentosNuevos.length >= maximoDocumentos) {
            message.warning(`Puedes cargar hasta ${maximoDocumentos} documentos por envío.`);
            return;
        }

        setDocumentosNuevos((current) => [
            ...current,
            { id: nextDocumentId.current++, tipo: 'acta_evaluacion', nombre: '', archivo: null },
        ]);
    };

    const updateDocument = (id, changes) => {
        setDocumentosNuevos((current) => current.map((documento) => (
            documento.id === id ? { ...documento, ...changes } : documento
        )));
    };

    const submit = (values) => {
        if (documentosNuevos.some((documento) => !documento.archivo)) {
            message.error('Selecciona el archivo de cada documento agregado.');
            return;
        }

        setSaving(true);
        const payload = {
            ...values,
            fecha_inicio: values.fecha_inicio?.format('YYYY-MM-DD'),
            fecha_fin: values.fecha_fin?.format('YYYY-MM-DD') || null,
            documentos: documentosNuevos.map(({ id, ...documento }) => documento),
        };
        const options = {
            forceFormData: true,
            onSuccess: () => message.success(isEditing ? 'Proyecto actualizado.' : 'Proyecto registrado.'),
            onError: (errors) => {
                const errorMessage = Object.values(errors).flat().join(' ') || 'No se pudo guardar el proyecto.';
                message.error(errorMessage);
            },
            onProgress: (progress) => setUploadProgress(progress?.percentage || 0),
            onFinish: () => {
                setSaving(false);
                setUploadProgress(0);
            },
        };

        if (isEditing) {
            router.post(`/proyectos/${proyecto.id}`, { ...payload, _method: 'put' }, options);
        } else {
            router.post('/proyectos', payload, options);
        }
    };

    return (
        <AppLayout title={isEditing ? 'Editar Proyecto' : 'Registro de Proyectos'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
                <div>
                    <div style={{ color: 'var(--app-primary, #0f6b4f)', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        Gestión de proyectos sociotecnológicos
                    </div>
                    <h2 style={{ margin: '7px 0 4px', color: '#19342b', fontSize: 25, fontWeight: 800 }}>
                        {isEditing ? 'Actualizar ficha del proyecto' : 'Registrar un nuevo proyecto'}
                    </h2>
                    <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>
                        Completa la información académica, comunitaria y del equipo de estudiantes.
                    </p>
                </div>
                <Link href="/historial" style={{ textDecoration: 'none' }}>
                    <Button icon={<ArrowLeftOutlined />}>Ir al historial</Button>
                </Link>
            </div>

            {docentes.length === 0 && (
                <Alert
                    showIcon
                    type="warning"
                    style={{ marginBottom: 18 }}
                    message="Primero registra un tutor"
                    description={(
                        <span>
                            El proyecto necesita un tutor registrado. <Link href="/docentes">Abrir registro de docentes</Link>.
                        </span>
                    )}
                />
            )}

            <Form
                key={proyecto?.id || 'nuevo'}
                form={form}
                layout="vertical"
                onFinish={submit}
                style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            >
                <Card title="Identificación del proyecto" bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16 }}>
                    <Alert
                        showIcon
                        type="info"
                        style={{ marginBottom: 18 }}
                        message="Puedes escribir un código manual. Si lo dejas vacío, se generará automáticamente."
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0 16px' }}>
                        <Form.Item
                            label="Código del proyecto"
                            name="codigo"
                            rules={[{ max: 50, message: 'El código no puede superar 50 caracteres.' }]}
                        >
                            <Input size="large" maxLength={50} placeholder={`Ej. ${configuracion.prefijo_codigo || 'PROY'}-VAC-2026-01`} />
                        </Form.Item>
                        <Form.Item
                            label="Título del proyecto"
                            name="nombre"
                            rules={[{ required: true, whitespace: true, message: 'Escribe el título del proyecto.' }, { max: 150, message: 'Máximo 150 caracteres.' }]}
                        >
                            <Input size="large" placeholder="Ej. Diagnóstico y manejo sanitario de rumiantes" />
                        </Form.Item>
                        <Form.Item
                            label="Periodo académico"
                            name="periodo_academico"
                            rules={[{ required: true, whitespace: true, message: 'Indica el periodo académico.' }, { max: 30 }]}
                        >
                            <Input size="large" placeholder="Ej. 2026-II" />
                        </Form.Item>
                    </div>
                    <Form.Item label="Objetivo general" name="objetivo">
                        <Input.TextArea rows={2} placeholder="¿Qué cambio o resultado busca alcanzar el proyecto?" />
                    </Form.Item>
                    <Form.Item label="Descripción y alcance" name="descripcion" style={{ marginBottom: 0 }}>
                        <Input.TextArea rows={3} placeholder="Describe las actividades, especies atendidas y alcance del proyecto." />
                    </Form.Item>
                </Card>

                <Card title="Información académica" bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0 16px' }}>
                        <Form.Item label="Trayecto" name="trayecto" rules={[{ required: true, message: 'Selecciona el trayecto.' }]}>
                            <Select
                                size="large"
                                options={trayectos.map((value) => ({ value, label: `Trayecto ${value}` }))}
                            />
                        </Form.Item>
                        <Form.Item
                            label="Sección"
                            name="seccion"
                            rules={[{ required: true, whitespace: true, message: 'Indica la sección.' }, { max: 50 }]}
                        >
                            <Select
                                size="large"
                                showSearch
                                options={secciones.map((value) => ({ value, label: value }))}
                                placeholder="Selecciona una sección"
                            />
                        </Form.Item>
                        <Form.Item
                            label="Tutor del proyecto"
                            name="docente_id"
                            rules={[{ required: true, message: 'Selecciona el tutor del proyecto.' }]}
                        >
                            <Select
                                size="large"
                                showSearch
                                optionFilterProp="label"
                                placeholder="Selecciona un tutor registrado"
                                options={docentes.map((docente) => ({
                                    value: docente.id,
                                    label: `${docente.nombre} ${docente.apellido} · ${docente.cedula}`,
                                }))}
                            />
                        </Form.Item>
                    </div>
                </Card>

                <Card
                    title={(
                        <Space>
                            <TeamOutlined />
                            <span>Estudiantes del grupo</span>
                        </Space>
                    )}
                    bordered={false}
                    style={{ border: '1px solid #e5ece8', borderRadius: 16 }}
                >
                    <Form.List
                        name="estudiantes"
                        rules={[{
                            validator: async (_, students) => {
                                if (!students?.length) {
                                    throw new Error('Agrega por lo menos un estudiante.');
                                }
                            },
                        }]}
                    >
                        {(fields, { add, remove }, { errors }) => (
                            <>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {fields.map((field, index) => (
                                        <div key={field.key} style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1.5fr) minmax(160px, 1fr) auto', gap: 12, alignItems: 'start' }}>
                                            <Form.Item
                                                {...field}
                                                label={index === 0 ? 'Nombre y apellido' : undefined}
                                                name={[field.name, 'nombre']}
                                                rules={[{ required: true, whitespace: true, message: 'Escribe el nombre del estudiante.' }, { max: 150 }]}
                                            >
                                                <Input placeholder={`Estudiante ${index + 1}`} />
                                            </Form.Item>
                                            <Form.Item
                                                label={index === 0 ? 'Cédula (opcional)' : undefined}
                                                name={[field.name, 'cedula']}
                                                rules={[{ max: 30, message: 'Máximo 30 caracteres.' }]}
                                            >
                                                <Input placeholder="V-00000000" />
                                            </Form.Item>
                                            <Button
                                                danger
                                                aria-label={`Quitar estudiante ${index + 1}`}
                                                icon={<DeleteOutlined />}
                                                disabled={fields.length === 1}
                                                onClick={() => {
                                                    const liderIndex = form.getFieldValue('lider_index');
                                                    remove(field.name);

                                                    if (liderIndex === field.name) {
                                                        form.setFieldValue('lider_index', undefined);
                                                    } else if (Number.isInteger(liderIndex) && liderIndex > field.name) {
                                                        form.setFieldValue('lider_index', liderIndex - 1);
                                                    }
                                                }}
                                                style={{ marginTop: index === 0 ? 30 : 0 }}
                                            />
                                        </div>
                                    ))}
                                </div>
                                <Form.ErrorList errors={errors} />
                                <Button icon={<PlusOutlined />} onClick={() => add({ nombre: '', cedula: '' })} style={{ marginTop: 10 }}>
                                    Agregar estudiante
                                </Button>
                            </>
                        )}
                    </Form.List>
                    <Form.Item
                        label="Líder del proyecto (estudiante)"
                        name="lider_index"
                        rules={[{ required: true, message: 'Selecciona al estudiante líder del proyecto.' }]}
                        style={{ marginTop: 16, marginBottom: 0 }}
                    >
                        <Select
                            size="large"
                            placeholder="Selecciona al estudiante líder"
                            options={estudiantesActuales.map((estudiante, index) => ({
                                value: index,
                                label: estudiante?.nombre?.trim()
                                    ? `${estudiante.nombre}${estudiante.cedula ? ` · ${estudiante.cedula}` : ''}`
                                    : `Estudiante ${index + 1}`,
                            }))}
                        />
                    </Form.Item>
                </Card>

                <Card title="Acta, informe y documentos" bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16 }}>
                    <p style={{ marginTop: 0, color: '#64748b', fontSize: 13 }}>
                        Formatos permitidos: {formatosDocumentos.map((formato) => formato.toUpperCase()).join(', ')}.
                        Tamaño máximo: {maximoArchivoKb} KB por archivo; puedes agregar hasta {maximoDocumentos} por envío.
                    </p>
                    {proyecto?.documentos?.length > 0 && (
                        <div style={{ marginBottom: 16 }}>
                            <strong>Documentos ya cargados</strong>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                                {proyecto.documentos.map((documento) => (
                                    <div key={documento.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                                        <span>{documento.nombre || documento.nombre_original}</span>
                                        <a href={`/proyectos/${proyecto.id}/documentos/${documento.id}`}>
                                            Descargar {documento.nombre_original}
                                        </a>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {documentosNuevos.map((documento, index) => (
                        <div
                            key={documento.id}
                            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0 12px', alignItems: 'start', padding: '12px 0', borderTop: '1px solid #edf2ef' }}
                        >
                            <Form.Item label={index === 0 ? 'Tipo de documento' : undefined}>
                                <Select
                                    value={documento.tipo}
                                    options={tiposDocumentos}
                                    onChange={(tipo) => updateDocument(documento.id, { tipo })}
                                />
                            </Form.Item>
                            {documento.tipo === 'otro' && (
                                <Form.Item label={index === 0 ? 'Nombre del documento' : undefined}>
                                    <Input
                                        value={documento.nombre}
                                        maxLength={150}
                                        placeholder="Ej. Carta de aprobación"
                                        onChange={(event) => updateDocument(documento.id, { nombre: event.target.value })}
                                    />
                                </Form.Item>
                            )}
                            <Form.Item label={index === 0 ? 'Archivo' : undefined}>
                                <input
                                    type="file"
                                    accept={extensionesDocumentos}
                                    aria-label={`Archivo del documento ${index + 1}`}
                                    onChange={(event) => {
                                        const archivo = event.target.files?.[0] || null;

                                        if (archivo && archivo.size > maximoArchivoBytes) {
                                            message.error(`Cada documento debe pesar como máximo ${maximoArchivoKb} KB.`);
                                            event.target.value = '';
                                            return;
                                        }

                                        updateDocument(documento.id, { archivo });
                                    }}
                                />
                                {documento.archivo && (
                                    <div style={{ marginTop: 5, color: '#64748b', fontSize: 12 }}>{documento.archivo.name}</div>
                                )}
                            </Form.Item>
                            <Button
                                danger
                                aria-label={`Quitar documento ${index + 1}`}
                                icon={<DeleteOutlined />}
                                onClick={() => setDocumentosNuevos((current) => current.filter(({ id }) => id !== documento.id))}
                            />
                        </div>
                    ))}
                    <Space direction="vertical" style={{ width: '100%' }}>
                        <Button icon={<PlusOutlined />} onClick={addDocument} disabled={documentosNuevos.length >= maximoDocumentos}>
                            Agregar documento
                        </Button>
                        {saving && uploadProgress > 0 && <Progress percent={uploadProgress} size="small" />}
                    </Space>
                </Card>

                <Card title="Comunidad y planificación" bordered={false} style={{ border: '1px solid #e5ece8', borderRadius: 16 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0 16px' }}>
                        <Form.Item
                            label="Comunidad beneficiada"
                            name="comunidad"
                            rules={[{ required: true, whitespace: true, message: 'Indica la comunidad.' }, { max: 200 }]}
                        >
                            <Input size="large" placeholder="Comunidad, sector o municipio" />
                        </Form.Item>
                        <Form.Item label="Estado del proyecto" name="estado" rules={[{ required: true }]}>
                            <Select size="large" options={estados} />
                        </Form.Item>
                        <Form.Item label="Fecha de inicio" name="fecha_inicio" rules={[{ required: true, message: 'Selecciona la fecha de inicio.' }]}>
                            <DatePicker size="large" format={formatoFecha} style={{ width: '100%' }} />
                        </Form.Item>
                        <Form.Item label="Fecha de cierre" name="fecha_fin">
                            <DatePicker size="large" format={formatoFecha} style={{ width: '100%' }} />
                        </Form.Item>
                    </div>
                </Card>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingBottom: 12 }}>
                    <Link href="/historial">
                        <Button size="large">Cancelar</Button>
                    </Link>
                    <Button
                        type="primary"
                        size="large"
                        htmlType="submit"
                        icon={<SaveOutlined />}
                        loading={saving}
                        disabled={docentes.length === 0}
                        style={{ fontWeight: 700 }}
                    >
                        {isEditing ? 'Guardar cambios' : 'Registrar proyecto'}
                    </Button>
                </div>
            </Form>
        </AppLayout>
    );
}
