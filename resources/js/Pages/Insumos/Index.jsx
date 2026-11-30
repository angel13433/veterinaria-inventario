import React, { useState, useMemo } from 'react';
import {
    Table,
    Input,
    Select,
    Tag,
    Space,
    Typography,
    Row,
    Col,
    Button,
    Badge,
    Progress,
    Popconfirm,
    message,
} from 'antd';
import {
    SearchOutlined,
    MedicineBoxOutlined,
    AlertOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    SwapOutlined,
} from '@ant-design/icons';
import { router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import ModalFormInsumo from '@/Components/ModalFormInsumo';
import ModalTransaccion from '@/Components/ModalTransaccion';

const { Text } = Typography;
const { Option } = Select;

function StatCard({ label, value, change, icon, accent, active, onClick }) {
    const styles = {
        green: { bg: '#e8f4ee', color: '#229464' },
        red: { bg: '#fbeceb', color: '#d35b58' },
        blue: { bg: '#eaf1fb', color: '#3975ae' },
    };
    const st = styles[accent] || styles.green;

    return (
        <div
            onClick={onClick}
            style={{
                borderRadius: 16,
                border: active ? `1.5px solid ${st.color}` : '1px solid #e5ece8',
                background: '#ffffff',
                padding: 20,
                cursor: onClick ? 'pointer' : 'default',
                transition: 'border-color 0.15s',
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
            <div style={{ marginTop: 4, fontSize: 11, fontWeight: 600, color: active ? st.color : '#64748b' }}>
                {change}
            </div>
        </div>
    );
}

export default function InsumosIndex({ insumos = [], categorias = [], proyectos = [], stats = {} }) {
    const [searchText, setSearchText] = useState('');
    const [selectedCategoria, setSelectedCategoria] = useState(null);
    const [selectedEstado, setSelectedEstado] = useState(null);
    const [soloBajoStock, setSoloBajoStock] = useState(false);
    const [soloCadenaFrio, setSoloCadenaFrio] = useState(false);

    const [modalInsumoOpen, setModalInsumoOpen] = useState(false);
    const [editingInsumo, setEditingInsumo] = useState(null);

    const [modalTransaccionOpen, setModalTransaccionOpen] = useState(false);
    const [selectedInsumoForTransaccion, setSelectedInsumoForTransaccion] = useState(null);

    const handleOpenCreate = () => {
        setEditingInsumo(null);
        setModalInsumoOpen(true);
    };

    const handleOpenEdit = (record) => {
        setEditingInsumo(record);
        setModalInsumoOpen(true);
    };

    const handleOpenTransaccion = (record) => {
        setSelectedInsumoForTransaccion(record.id);
        setModalTransaccionOpen(true);
    };

    const handleDelete = (id) => {
        router.delete(`/insumos/${id}`, {
            onSuccess: () => message.success('Insumo eliminado correctamente.'),
            onError: () => message.error('No se pudo eliminar el insumo.'),
        });
    };

    const filteredData = useMemo(() => {
        return insumos.filter((item) => {
            const matchesSearch =
                !searchText ||
                item.nombre?.toLowerCase().includes(searchText.toLowerCase()) ||
                item.codigo_sku?.toLowerCase().includes(searchText.toLowerCase()) ||
                item.principio_activo?.toLowerCase().includes(searchText.toLowerCase()) ||
                item.lote_actual?.toLowerCase().includes(searchText.toLowerCase());

            const matchesCategoria = !selectedCategoria || item.categoria?.id === selectedCategoria;
            const matchesEstado = !selectedEstado || item.estado === selectedEstado;
            const matchesBajoStock = !soloBajoStock || item.es_stock_bajo;
            const matchesCadenaFrio = !soloCadenaFrio || item.requiere_refrigeracion;

            return matchesSearch && matchesCategoria && matchesEstado && matchesBajoStock && matchesCadenaFrio;
        });
    }, [insumos, searchText, selectedCategoria, selectedEstado, soloBajoStock, soloCadenaFrio]);

    const columns = [
        {
            title: 'Código / SKU',
            dataIndex: 'codigo_sku',
            key: 'codigo_sku',
            width: 125,
            render: (text) => (
                <Tag
                    style={{
                        fontFamily: 'monospace',
                        fontWeight: 700,
                        borderRadius: 6,
                        background: '#f1f5f9',
                        borderColor: '#e2e8f0',
                        color: '#334155',
                        margin: 0,
                        maxWidth: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                    }}
                >
                    {text}
                </Tag>
            ),
        },
        {
            title: 'Insumo',
            dataIndex: 'nombre',
            key: 'nombre',
            width: 245,
            render: (nombre, record) => (
                <div style={{ minWidth: 0 }}>
                    <Text strong style={{ fontSize: 13, color: '#1e293b', display: 'block', lineHeight: 1.35, wordBreak: 'break-word' }}>
                        {nombre}
                    </Text>
                    {(record.principio_activo || record.presentacion) && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4, alignItems: 'center' }}>
                            {record.principio_activo && (
                                <span style={{ fontSize: 11, color: '#64748b' }}>
                                    {record.principio_activo}
                                </span>
                            )}
                            {record.presentacion && (
                                <span
                                    style={{
                                        fontSize: 10,
                                        padding: '1px 6px',
                                        borderRadius: 4,
                                        background: '#f8fafc',
                                        border: '1px solid #e2e8f0',
                                        color: '#475569',
                                    }}
                                >
                                    {record.presentacion}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            ),
        },
        {
            title: 'Categoría',
            dataIndex: ['categoria', 'nombre'],
            key: 'categoria',
            width: 185,
            render: (cat) => (
                <span
                    style={{
                        display: 'inline-block',
                        maxWidth: '100%',
                        padding: '4px 10px',
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 600,
                        background: '#eef6f3',
                        color: '#0f6b4f',
                        lineHeight: 1.3,
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                    }}
                >
                    {cat || 'General'}
                </span>
            ),
        },
        {
            title: 'Stock Actual',
            key: 'stock',
            width: 180,
            sorter: (a, b) => a.stock_actual - b.stock_actual,
            render: (_, record) => {
                const percent = Math.min(
                    100,
                    Math.round((record.stock_actual / (record.stock_minimo * 2 || 1)) * 100)
                );
                const isLow = record.stock_actual <= record.stock_minimo;

                return (
                    <div style={{ width: '100%', paddingRight: 4 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, gap: 8 }}>
                            <span style={{ color: isLow ? '#d35b58' : '#26855e', fontWeight: 700, fontSize: 12, whiteSpace: 'nowrap' }}>
                                {record.stock_actual} {record.unidad_medida}
                            </span>
                            <span style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                                Min: {record.stock_minimo}
                            </span>
                        </div>
                        <Progress
                            percent={percent}
                            size="small"
                            status={isLow ? 'exception' : 'normal'}
                            strokeColor={isLow ? '#d35b58' : '#2bb673'}
                            showInfo={false}
                            style={{ margin: 0 }}
                        />
                    </div>
                );
            },
        },
        {
            title: 'Lote y Vencimiento',
            key: 'lote_vencimiento',
            width: 165,
            render: (_, record) => (
                <div style={{ lineHeight: 1.4 }}>
                    <div style={{ fontSize: 12, color: '#334155', wordBreak: 'break-all' }}>
                        Lote: <strong style={{ fontFamily: 'monospace' }}>{record.lote_actual || 'S/L'}</strong>
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                        {record.fecha_vencimiento ? `Vence: ${record.fecha_vencimiento}` : 'No perecedero'}
                    </div>
                </div>
            ),
        },
        {
            title: 'Cadena de Frío',
            dataIndex: 'requiere_refrigeracion',
            key: 'requiere_refrigeracion',
            width: 135,
            render: (refrig, record) =>
                refrig ? (
                    <Tag color="blue" style={{ borderRadius: 999, margin: 0, fontSize: 11, fontWeight: 600 }}>
                        ❄️ {record.temperatura_almacenamiento || '2-8°C'}
                    </Tag>
                ) : (
                    <span style={{ fontSize: 11, color: '#64748b', background: '#f8fafc', padding: '3px 10px', borderRadius: 999, border: '1px solid #e2e8f0', display: 'inline-block' }}>
                        Ambiente
                    </span>
                ),
        },
        {
            title: 'Estado',
            dataIndex: 'estado',
            key: 'estado',
            width: 120,
            render: (estado) => {
                const map = {
                    disponible: { status: 'success', text: 'Disponible' },
                    por_agotar: { status: 'warning', text: 'Por Agotar' },
                    agotado: { status: 'error', text: 'Agotado' },
                    vencido: { status: 'error', text: 'Vencido' },
                    inactivo: { status: 'default', text: 'Inactivo' },
                };
                const val = map[estado] || { status: 'default', text: estado };
                return <Badge status={val.status} text={<span style={{ fontSize: 12, color: '#334155' }}>{val.text}</span>} />;
            },
        },
        {
            title: 'Acciones',
            key: 'acciones',
            width: 125,
            render: (_, record) => (
                <Space size={6}>
                    <Button
                        size="small"
                        title="Registrar movimiento de inventario"
                        icon={<SwapOutlined />}
                        onClick={() => handleOpenTransaccion(record)}
                        style={{ color: '#0f6b4f', borderColor: '#cfe4da' }}
                    />
                    <Button
                        size="small"
                        title="Editar insumo"
                        icon={<EditOutlined />}
                        onClick={() => handleOpenEdit(record)}
                    />
                    <Popconfirm
                        title="¿Eliminar este insumo?"
                        description="Se dará de baja del catálogo activo."
                        onConfirm={() => handleDelete(record.id)}
                        okText="Sí, eliminar"
                        cancelText="No"
                        okButtonProps={{ danger: true }}
                    >
                        <Button size="small" danger title="Eliminar insumo" icon={<DeleteOutlined />} />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <AppLayout title="Inventario de Insumos y Equipos">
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
                        Catálogo institucional · PNF Medicina Veterinaria
                    </p>
                    <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', color: '#19342b', margin: 0 }}>
                        Inventario de Insumos y Equipos
                    </h2>
                    <p style={{ marginTop: 4, marginBottom: 0, fontSize: 14, color: '#64748b' }}>
                        Control de medicamentos, reactivos, lotes y materiales quirúrgicos en almacén.
                    </p>
                </div>
                <button
                    onClick={handleOpenCreate}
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
                    <PlusOutlined /> Nuevo insumo
                </button>
            </div>

            {/* Tarjetas KPI con tipografía unificada */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 16,
                    marginBottom: 20,
                }}
            >
                <StatCard
                    label="Total de Insumos"
                    value={stats.total_insumos ?? insumos.length}
                    change={`${categorias.length} categorías disponibles`}
                    icon={<MedicineBoxOutlined />}
                    accent="green"
                />
                <StatCard
                    label="Stock Crítico"
                    value={stats.stock_critico ?? 0}
                    change={soloBajoStock ? 'Mostrando bajo mínimo (clic para quitar)' : 'Bajo mínimo o agotado'}
                    icon={<AlertOutlined />}
                    accent="red"
                    active={soloBajoStock}
                    onClick={() => setSoloBajoStock(!soloBajoStock)}
                />
                <StatCard
                    label="Cadena de Frío"
                    value={stats.cadena_frio ?? 0}
                    change={soloCadenaFrio ? 'Mostrando refrigerados (clic para quitar)' : 'Insumos refrigerados'}
                    icon={<span>❄️</span>}
                    accent="blue"
                    active={soloCadenaFrio}
                    onClick={() => setSoloCadenaFrio(!soloCadenaFrio)}
                />
            </div>

            {/* Barra de Filtros */}
            <div
                style={{
                    marginBottom: 20,
                    borderRadius: 16,
                    border: '1px solid #e5ece8',
                    background: '#ffffff',
                    padding: '16px 20px',
                }}
            >
                <Row gutter={[16, 12]} align="middle">
                    <Col xs={24} md={8}>
                        <Input
                            placeholder="Buscar por insumo, SKU, principio activo o lote..."
                            prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            allowClear
                            size="large"
                            style={{ borderRadius: 10 }}
                        />
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Select
                            placeholder="Todas las categorías"
                            style={{ width: '100%' }}
                            size="large"
                            allowClear
                            value={selectedCategoria}
                            onChange={(val) => setSelectedCategoria(val)}
                        >
                            {categorias.map((cat) => (
                                <Option key={cat.id} value={cat.id}>
                                    {cat.nombre}
                                </Option>
                            ))}
                        </Select>
                    </Col>
                    <Col xs={24} sm={12} md={5}>
                        <Select
                            placeholder="Todos los estados"
                            style={{ width: '100%' }}
                            size="large"
                            allowClear
                            value={selectedEstado}
                            onChange={(val) => setSelectedEstado(val)}
                        >
                            <Option value="disponible">Disponible</Option>
                            <Option value="por_agotar">Por Agotar</Option>
                            <Option value="agotado">Agotado</Option>
                            <Option value="vencido">Vencido</Option>
                        </Select>
                    </Col>
                    <Col xs={24} md={5} style={{ textAlign: 'right' }}>
                        <Space>
                            {(searchText || selectedCategoria || selectedEstado || soloBajoStock || soloCadenaFrio) && (
                                <Button
                                    onClick={() => {
                                        setSearchText('');
                                        setSelectedCategoria(null);
                                        setSelectedEstado(null);
                                        setSoloBajoStock(false);
                                        setSoloCadenaFrio(false);
                                    }}
                                >
                                    Limpiar
                                </Button>
                            )}
                            <span style={{ fontSize: 13, color: '#64748b' }}>
                                <strong>{filteredData.length}</strong> de {insumos.length}
                            </span>
                        </Space>
                    </Col>
                </Row>
            </div>

            {/* Tabla o Estado Vacío */}
            <div
                style={{
                    borderRadius: 16,
                    border: '1px solid #e5ece8',
                    background: '#ffffff',
                    overflow: 'hidden',
                }}
            >
                {insumos.length === 0 ? (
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
                            <MedicineBoxOutlined />
                        </div>
                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', margin: '0 0 6px' }}>
                            El inventario está vacío
                        </h3>
                        <p style={{ fontSize: 13, color: '#64748b', maxWidth: 440, margin: '0 auto 20px', lineHeight: 1.5 }}>
                            No hay insumos cargados todavía. Agrega tu primer medicamento, reactivo o equipo médico para comenzar el control.
                        </p>
                        <button
                            onClick={handleOpenCreate}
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
                            <PlusOutlined /> Agregar nuevo insumo
                        </button>
                    </div>
                ) : (
                    <Table
                        columns={columns}
                        dataSource={filteredData}
                        rowKey="id"
                        tableLayout="fixed"
                        pagination={{
                            pageSize: 10,
                            showSizeChanger: true,
                            pageSizeOptions: ['10', '25', '50'],
                            showTotal: (total, range) => `${range[0]}-${range[1]} de ${total} insumos`,
                            style: { padding: '16px 20px', margin: 0 },
                        }}
                        scroll={{ x: 1280 }}
                    />
                )}
            </div>

            <ModalFormInsumo
                open={modalInsumoOpen}
                onCancel={() => setModalInsumoOpen(false)}
                categorias={categorias}
                insumo={editingInsumo}
            />

            <ModalTransaccion
                open={modalTransaccionOpen}
                onCancel={() => {
                    setModalTransaccionOpen(false);
                    setSelectedInsumoForTransaccion(null);
                }}
                insumos={insumos}
                proyectos={proyectos}
                defaultInsumoId={selectedInsumoForTransaccion}
            />
        </AppLayout>
    );
}
