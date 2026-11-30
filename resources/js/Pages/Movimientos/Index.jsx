import React, { useState } from 'react';
import {
    Table,
    Select,
    Tag,
    Typography,
    Row,
    Col,
    Tabs,
    Input,
    Tooltip,
} from 'antd';
import {
    PlusOutlined,
    ArrowUpOutlined,
    ArrowDownOutlined,
    SwapOutlined,
    SearchOutlined,
} from '@ant-design/icons';
import { router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import ModalTransaccion from '@/Components/ModalTransaccion';

const { Text } = Typography;
const { Option } = Select;

export default function MovimientosIndex({
    movimientos = {},
    bitacora = [],
    insumos = [],
    proyectos = [],
    filters = {},
}) {
    const [openModalTransaccion, setOpenModalTransaccion] = useState(false);
    const [activeTab, setActiveTab] = useState('movimientos');

    const [selectedInsumo, setSelectedInsumo] = useState(filters.insumo_id ? Number(filters.insumo_id) : null);
    const [selectedTipo, setSelectedTipo] = useState(filters.tipo || null);
    const [selectedProyecto, setSelectedProyecto] = useState(
        filters.proyecto_coordinacion_id ? Number(filters.proyecto_coordinacion_id) : null
    );
    const [moduloBitacora, setModuloBitacora] = useState(filters.modulo_bitacora || null);
    const [searchBitacora, setSearchBitacora] = useState(filters.search_bitacora || '');

    const handleFilter = (key, val) => {
        const nextFilters = {
            insumo_id: key === 'insumo_id' ? val : selectedInsumo,
            tipo: key === 'tipo' ? val : selectedTipo,
            proyecto_coordinacion_id: key === 'proyecto_coordinacion_id' ? val : selectedProyecto,
            modulo_bitacora: key === 'modulo_bitacora' ? val : moduloBitacora,
            search_bitacora: key === 'search_bitacora' ? val : searchBitacora,
        };
        Object.keys(nextFilters).forEach((k) => {
            if (!nextFilters[k]) delete nextFilters[k];
        });
        router.get('/movimientos', nextFilters, { preserveState: true, replace: true });
    };

    const tipoConfig = {
        entrada: { color: 'green', label: 'Entrada / Compra', icon: <ArrowDownOutlined /> },
        salida: { color: 'orange', label: 'Salida / Préstamo', icon: <ArrowUpOutlined /> },
        asignacion_proyecto: { color: 'blue', label: 'Asignación a Proyecto', icon: <SwapOutlined /> },
        devolucion: { color: 'cyan', label: 'Devolución', icon: <ArrowDownOutlined /> },
        ajuste_positivo: { color: 'lime', label: 'Ajuste (+)', icon: <ArrowDownOutlined /> },
        ajuste_negativo: { color: 'red', label: 'Ajuste (-) / Merma', icon: <ArrowUpOutlined /> },
    };

    const columnsMovimientos = [
        {
            title: 'Fecha y Hora',
            dataIndex: 'fecha_movimiento',
            key: 'fecha_movimiento',
            width: 150,
            render: (fecha) => (
                <span style={{ fontSize: 12, color: '#64748b' }}>
                    {fecha ? new Date(fecha).toLocaleString('es-VE', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                </span>
            ),
        },
        {
            title: 'Tipo',
            dataIndex: 'tipo',
            key: 'tipo',
            width: 175,
            render: (tipo) => {
                const cfg = tipoConfig[tipo] || { color: 'default', label: tipo, icon: null };
                return (
                    <Tag color={cfg.color} icon={cfg.icon} style={{ borderRadius: 999, fontWeight: 600, margin: 0, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {cfg.label}
                    </Tag>
                );
            },
        },
        {
            title: 'Insumo',
            key: 'insumo',
            width: 220,
            render: (_, record) => (
                <div style={{ minWidth: 0 }}>
                    <Text strong style={{ fontSize: 13, color: '#1e293b', display: 'block', lineHeight: 1.3 }}>
                        {record.insumo?.nombre || 'Insumo eliminado'}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 11, fontFamily: 'monospace' }}>
                        {record.insumo?.codigo_sku}
                    </Text>
                </div>
            ),
        },
        {
            title: 'Cantidad',
            key: 'cantidad',
            width: 120,
            render: (_, record) => {
                const esPositivo = ['entrada', 'devolucion', 'ajuste_positivo'].includes(record.tipo);
                return (
                    <Text strong style={{ color: esPositivo ? '#26855e' : '#d35b58', fontSize: 13, whiteSpace: 'nowrap' }}>
                        {esPositivo ? `+${record.cantidad}` : `-${record.cantidad}`} {record.insumo?.unidad_medida}
                    </Text>
                );
            },
        },
        {
            title: 'Stock (Antes → Después)',
            key: 'stock_transicion',
            width: 165,
            render: (_, record) => (
                <span style={{ fontSize: 12, color: '#475569', whiteSpace: 'nowrap' }}>
                    {record.stock_anterior} → <strong>{record.stock_posterior}</strong>
                </span>
            ),
        },
        {
            title: 'Motivo / Proyecto Destino',
            key: 'motivo_proyecto',
            width: 270,
            render: (_, record) => (
                <div style={{ minWidth: 0, overflow: 'hidden' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#1e293b', wordBreak: 'break-word', lineHeight: 1.35 }}>
                        {record.motivo}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4, alignItems: 'center' }}>
                        {record.proyecto && (
                            <Tooltip title={`Brigada: ${record.proyecto.nombre}`}>
                                <span
                                    style={{
                                        display: 'inline-block',
                                        maxWidth: '100%',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        fontSize: 11,
                                        padding: '2px 8px',
                                        borderRadius: 999,
                                        background: '#eef6f3',
                                        color: '#0f6b4f',
                                        fontWeight: 600,
                                    }}
                                >
                                    Brigada: {record.proyecto.nombre}
                                </span>
                            </Tooltip>
                        )}
                        {record.comprobante_referencia && (
                            <span style={{ fontSize: 11, color: '#94a3b8', wordBreak: 'break-all' }}>
                                Ref: {record.comprobante_referencia}
                            </span>
                        )}
                    </div>
                </div>
            ),
        },
        {
            title: 'Lote',
            dataIndex: 'lote',
            key: 'lote',
            width: 125,
            render: (lote) => (
                <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#475569', wordBreak: 'break-all', display: 'block' }}>
                    {lote || '—'}
                </span>
            ),
        },
    ];

    const moduloColor = {
        inventario: 'blue',
        movimientos: 'green',
        proyectos: 'purple',
        sistema: 'default',
        reportes: 'cyan',
    };

    const columnsBitacora = [
        {
            title: 'Fecha y Hora',
            dataIndex: 'created_at',
            key: 'created_at',
            width: 155,
            render: (f) => (
                <span style={{ fontSize: 12, color: '#64748b' }}>
                    {f ? new Date(f).toLocaleString('es-VE', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                </span>
            ),
        },
        {
            title: 'Módulo',
            dataIndex: 'modulo',
            key: 'modulo',
            width: 125,
            render: (m) => (
                <Tag color={moduloColor[m] || 'default'} style={{ borderRadius: 999, textTransform: 'capitalize', fontWeight: 600, margin: 0 }}>
                    {m}
                </Tag>
            ),
        },
        {
            title: 'Acción',
            dataIndex: 'accion',
            key: 'accion',
            width: 135,
            render: (a) => (
                <span style={{ fontSize: 11, fontWeight: 700, color: '#334155', background: '#f1f5f9', padding: '2px 8px', borderRadius: 6 }}>
                    {a}
                </span>
            ),
        },
        {
            title: 'Descripción del Evento',
            dataIndex: 'descripcion',
            key: 'descripcion',
            width: 420,
            render: (d) => (
                <span style={{ fontSize: 12, color: '#1e293b', lineHeight: 1.4, wordBreak: 'break-word', display: 'block' }}>
                    {d}
                </span>
            ),
        },
        {
            title: 'Usuario',
            dataIndex: 'usuario',
            key: 'usuario',
            width: 165,
            render: (u) => <span style={{ fontSize: 12, color: '#475569' }}>{u || 'Sistema'}</span>,
        },
    ];

    return (
        <AppLayout title="Movimientos y Bitácora">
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
                        Registro integral · Trazabilidad en tiempo real
                    </p>
                    <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', color: '#19342b', margin: 0 }}>
                        Movimientos y Bitácora
                    </h2>
                    <p style={{ marginTop: 4, marginBottom: 0, fontSize: 14, color: '#64748b' }}>
                        Historial auditable de entradas, salidas, cambios de inventario, proyectos y eventos del sistema.
                    </p>
                </div>
                <button
                    onClick={() => setOpenModalTransaccion(true)}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        borderRadius: 12,
                        background: '#0f6b4f',
                        color: '#fff',
                        padding: '12px 16px',
                        fontSize: 14,
                        fontWeight: 700,
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: '0 5px 14px rgba(15,107,79,0.2)',
                    }}
                >
                    <PlusOutlined /> Registrar movimiento
                </button>
            </div>

            {/* Tabs: Movimientos de Inventario vs Bitácora Integral */}
            <div
                style={{
                    borderRadius: 16,
                    border: '1px solid #e5ece8',
                    background: '#ffffff',
                    overflow: 'hidden',
                }}
            >
                <div style={{ padding: '12px 24px 0', borderBottom: '1px solid #f0f4f2' }}>
                    <Tabs
                        activeKey={activeTab}
                        onChange={setActiveTab}
                        style={{ marginBottom: 0 }}
                        items={[
                            { key: 'movimientos', label: 'Movimientos de Inventario' },
                            { key: 'bitacora', label: `Bitácora Integral del Sistema (${bitacora.length})` },
                        ]}
                    />
                </div>

                {activeTab === 'movimientos' ? (
                    <>
                        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f0f4f2', background: '#fcfdfd' }}>
                            <Row gutter={[16, 12]} align="middle">
                                <Col xs={24} md={8}>
                                    <Select
                                        placeholder="Filtrar por insumo..."
                                        style={{ width: '100%' }}
                                        size="large"
                                        allowClear
                                        showSearch
                                        optionFilterProp="children"
                                        value={selectedInsumo}
                                        onChange={(val) => {
                                            setSelectedInsumo(val);
                                            handleFilter('insumo_id', val);
                                        }}
                                    >
                                        {insumos.map((i) => (
                                            <Option key={i.id} value={i.id}>
                                                {i.nombre} ({i.codigo_sku})
                                            </Option>
                                        ))}
                                    </Select>
                                </Col>
                                <Col xs={24} sm={12} md={8}>
                                    <Select
                                        placeholder="Tipo de movimiento..."
                                        style={{ width: '100%' }}
                                        size="large"
                                        allowClear
                                        value={selectedTipo}
                                        onChange={(val) => {
                                            setSelectedTipo(val);
                                            handleFilter('tipo', val);
                                        }}
                                    >
                                        <Option value="entrada">Entradas / Compras</Option>
                                        <Option value="salida">Salidas / Préstamos</Option>
                                        <Option value="asignacion_proyecto">Asignación a Brigadas</Option>
                                        <Option value="devolucion">Devoluciones</Option>
                                        <Option value="ajuste_positivo">Ajustes Positivos</Option>
                                        <Option value="ajuste_negativo">Ajustes Negativos / Mermas</Option>
                                    </Select>
                                </Col>
                                <Col xs={24} sm={12} md={8}>
                                    <Select
                                        placeholder="Filtrar por proyecto/brigada..."
                                        style={{ width: '100%' }}
                                        size="large"
                                        allowClear
                                        value={selectedProyecto}
                                        onChange={(val) => {
                                            setSelectedProyecto(val);
                                            handleFilter('proyecto_coordinacion_id', val);
                                        }}
                                    >
                                        {proyectos.map((p) => (
                                            <Option key={p.id} value={p.id}>
                                                [{p.codigo}] {p.nombre}
                                            </Option>
                                        ))}
                                    </Select>
                                </Col>
                            </Row>
                        </div>
                        <Table
                            columns={columnsMovimientos}
                            dataSource={movimientos.data || []}
                            rowKey="id"
                            tableLayout="fixed"
                            pagination={{
                                current: movimientos.current_page || 1,
                                pageSize: movimientos.per_page || 15,
                                total: movimientos.total || (movimientos.data ? movimientos.data.length : 0),
                                onChange: (page) => router.get('/movimientos', { ...filters, page }),
                                showTotal: (total, range) => `${range[0]}-${range[1]} de ${total} transacciones`,
                                style: { padding: '16px 20px', margin: 0 },
                            }}
                            scroll={{ x: 1225 }}
                        />
                    </>
                ) : (
                    <>
                        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f0f4f2', background: '#fcfdfd' }}>
                            <Row gutter={[16, 12]} align="middle">
                                <Col xs={24} md={10}>
                                    <Input
                                        placeholder="Buscar evento, acción, insumo o proyecto..."
                                        prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
                                        value={searchBitacora}
                                        onChange={(e) => {
                                            setSearchBitacora(e.target.value);
                                            if (e.target.value === '') {
                                                handleFilter('search_bitacora', '');
                                            }
                                        }}
                                        onPressEnter={() => handleFilter('search_bitacora', searchBitacora)}
                                        allowClear
                                        size="large"
                                    />
                                </Col>
                                <Col xs={24} sm={12} md={8}>
                                    <Select
                                        placeholder="Filtrar por módulo del sistema..."
                                        style={{ width: '100%' }}
                                        size="large"
                                        allowClear
                                        value={moduloBitacora}
                                        onChange={(val) => {
                                            setModuloBitacora(val);
                                            handleFilter('modulo_bitacora', val);
                                        }}
                                    >
                                        <Option value="inventario">Inventario (Altas/Ediciones/Bajas)</Option>
                                        <Option value="movimientos">Movimientos de Stock</Option>
                                        <Option value="proyectos">Proyectos Sociotecnológicos</Option>
                                        <Option value="sistema">Sistema</Option>
                                    </Select>
                                </Col>
                            </Row>
                        </div>
                        <Table
                            columns={columnsBitacora}
                            dataSource={bitacora}
                            rowKey="id"
                            tableLayout="fixed"
                            pagination={{ pageSize: 15, style: { padding: '16px 20px', margin: 0 } }}
                            scroll={{ x: 1000 }}
                        />
                    </>
                )}
            </div>

            <ModalTransaccion
                open={openModalTransaccion}
                onCancel={() => setOpenModalTransaccion(false)}
                insumos={insumos}
                proyectos={proyectos}
            />
        </AppLayout>
    );
}
