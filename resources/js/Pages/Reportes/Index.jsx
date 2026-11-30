import React, { useState, useMemo } from 'react';
import { Table, Tag, Tabs, Input, Select, Button } from 'antd';
import {
    DownloadOutlined,
    BarChartOutlined,
    AlertOutlined,
    MedicineBoxOutlined,
    HistoryOutlined,
    PrinterOutlined,
    SearchOutlined,
} from '@ant-design/icons';
import AppLayout from '@/Layouts/AppLayout';

const { Option } = Select;

function StatCard({ label, value, change, icon, accent }) {
    const styles = {
        green: { bg: '#e8f4ee', color: '#229464' },
        teal: { bg: '#e6f3f4', color: '#278f91' },
        red: { bg: '#fbeceb', color: '#d35b58' },
        amber: { bg: '#fff3e3', color: '#d18a27' },
    };
    const st = styles[accent] || styles.green;

    return (
        <div
            style={{
                borderRadius: 16,
                border: '1px solid #e5ece8',
                background: '#ffffff',
                padding: 20,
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
            <div style={{ marginTop: 4, fontSize: 11, fontWeight: 600, color: '#64748b' }}>{change}</div>
        </div>
    );
}

export default function ReportesIndex({
    insumos = [],
    movimientos = [],
    bitacora = [],
    resumen_movimientos = [],
    stats = {},
}) {
    const [activeTab, setActiveTab] = useState('inventario');
    const [moduloFiltro, setModuloFiltro] = useState(null);
    const [searchBitacora, setSearchBitacora] = useState('');

    const bitacoraFiltrada = useMemo(() => {
        return bitacora.filter((b) => {
            const matchMod = !moduloFiltro || b.modulo === moduloFiltro;
            const matchSearch =
                !searchBitacora ||
                (b.descripcion || '').toLowerCase().includes(searchBitacora.toLowerCase()) ||
                (b.accion || '').toLowerCase().includes(searchBitacora.toLowerCase());
            return matchMod && matchSearch;
        });
    }, [bitacora, moduloFiltro, searchBitacora]);

    const descargarCSV = (filename, headers, rows) => {
        const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const exportarInventarioCSV = () => {
        const headers = ['SKU', 'Nombre', 'Categoria', 'Stock Actual', 'Stock Minimo', 'Unidad', 'Valor Estimado', 'Vencimiento', 'Estado'];
        const rows = insumos.map((i) => [
            i.codigo_sku,
            `"${(i.nombre || '').replace(/"/g, '""')}"`,
            `"${(i.categoria || '').replace(/"/g, '""')}"`,
            i.stock_actual,
            i.stock_minimo,
            i.unidad_medida,
            i.valor_total,
            i.fecha_vencimiento || 'N/A',
            i.estado,
        ]);
        descargarCSV(`reporte-inventario-uptp-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    };

    const exportarBitacoraCSV = () => {
        const headers = ['Fecha', 'Modulo', 'Accion', 'Descripcion', 'Usuario'];
        const rows = bitacoraFiltrada.map((b) => [
            b.created_at ? new Date(b.created_at).toLocaleString('es-VE') : '',
            b.modulo,
            b.accion,
            `"${(b.descripcion || '').replace(/"/g, '""')}"`,
            `"${(b.usuario || '').replace(/"/g, '""')}"`,
        ]);
        descargarCSV(`bitacora-sistema-uptp-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    };

    const columnsInventario = [
        {
            title: 'SKU',
            dataIndex: 'codigo_sku',
            key: 'codigo_sku',
            width: 115,
            render: (sku) => <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 12, color: '#334155' }}>{sku}</span>,
        },
        {
            title: 'Insumo',
            dataIndex: 'nombre',
            key: 'nombre',
            width: 240,
            render: (nombre, r) => (
                <div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: '#1e293b' }}>{nombre}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>{r.categoria}</div>
                </div>
            ),
        },
        {
            title: 'Stock Actual',
            key: 'stock',
            width: 140,
            render: (_, r) => {
                const isLow = r.stock_actual <= r.stock_minimo;
                return (
                    <span style={{ fontWeight: 700, fontSize: 12, color: isLow ? '#d35b58' : '#26855e' }}>
                        {r.stock_actual} {r.unidad_medida}
                    </span>
                );
            },
        },
        {
            title: 'Valor Total Est.',
            dataIndex: 'valor_total',
            key: 'valor_total',
            width: 130,
            render: (val) => <span style={{ fontWeight: 600, fontSize: 12, color: '#1e293b' }}>${Number(val || 0).toFixed(2)}</span>,
        },
        {
            title: 'Vencimiento',
            dataIndex: 'fecha_vencimiento',
            key: 'fecha_vencimiento',
            width: 130,
            render: (f) => <span style={{ fontSize: 12, color: '#64748b' }}>{f || 'No perecedero'}</span>,
        },
        {
            title: 'Estado',
            dataIndex: 'estado',
            key: 'estado',
            width: 120,
            render: (estado) => (
                <Tag color={estado === 'disponible' ? 'green' : estado === 'por_agotar' ? 'orange' : 'red'} style={{ borderRadius: 999, margin: 0 }}>
                    {estado}
                </Tag>
            ),
        },
    ];

    const columnsMovimientos = [
        {
            title: 'Fecha',
            dataIndex: 'fecha_movimiento',
            key: 'fecha',
            width: 145,
            render: (f) => (
                <span style={{ fontSize: 12, color: '#64748b' }}>
                    {f ? new Date(f).toLocaleString('es-VE', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                </span>
            ),
        },
        {
            title: 'Tipo',
            dataIndex: 'tipo',
            key: 'tipo',
            width: 150,
            render: (t) => <Tag style={{ borderRadius: 999, margin: 0 }}>{t}</Tag>,
        },
        {
            title: 'Insumo',
            key: 'insumo',
            width: 220,
            render: (_, r) => <span style={{ fontWeight: 600, fontSize: 12, color: '#1e293b' }}>{r.insumo?.nombre || '—'}</span>,
        },
        {
            title: 'Cantidad',
            key: 'cantidad',
            width: 120,
            render: (_, r) => (
                <span style={{ fontWeight: 700, fontSize: 12, color: '#0f6b4f' }}>
                    {r.cantidad} {r.insumo?.unidad_medida}
                </span>
            ),
        },
        {
            title: 'Motivo',
            dataIndex: 'motivo',
            key: 'motivo',
            width: 260,
            render: (m) => <span style={{ fontSize: 12, color: '#475569', wordBreak: 'break-word' }}>{m}</span>,
        },
    ];

    const columnsBitacora = [
        {
            title: 'Fecha y Hora',
            dataIndex: 'created_at',
            key: 'created_at',
            width: 150,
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
            width: 120,
            render: (m) => <Tag color="geekblue" style={{ borderRadius: 999, margin: 0, textTransform: 'capitalize' }}>{m}</Tag>,
        },
        {
            title: 'Acción',
            dataIndex: 'accion',
            key: 'accion',
            width: 125,
            render: (a) => <span style={{ fontSize: 11, fontWeight: 700, color: '#334155', background: '#f1f5f9', padding: '2px 8px', borderRadius: 6 }}>{a}</span>,
        },
        {
            title: 'Detalle del Evento',
            dataIndex: 'descripcion',
            key: 'descripcion',
            width: 390,
            render: (d) => <span style={{ fontSize: 12, color: '#1e293b', wordBreak: 'break-word', display: 'block' }}>{d}</span>,
        },
        {
            title: 'Responsable',
            dataIndex: 'usuario',
            key: 'usuario',
            width: 155,
            render: (u) => <span style={{ fontSize: 12, color: '#475569' }}>{u || 'Sistema'}</span>,
        },
    ];

    return (
        <AppLayout title="Reportes y Bitácoras">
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
                        UPTP "Juan de Jesús Montilla" · Auditoría y consolidados
                    </p>
                    <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', color: '#19342b', margin: 0 }}>
                        Reportes y Bitácoras
                    </h2>
                    <p style={{ marginTop: 4, marginBottom: 0, fontSize: 14, color: '#64748b' }}>
                        Valorización de existencias, historial de transacciones, bitácora integral y exportación limpia.
                    </p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Button
                        icon={<PrinterOutlined />}
                        onClick={() => window.print()}
                        style={{ height: 42, borderRadius: 10, fontWeight: 600 }}
                    >
                        Imprimir / PDF
                    </Button>
                    <button
                        onClick={activeTab === 'bitacora' ? exportarBitacoraCSV : exportarInventarioCSV}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            borderRadius: 12,
                            background: '#0f6b4f',
                            color: '#fff',
                            padding: '10px 16px',
                            height: 42,
                            fontSize: 13,
                            fontWeight: 700,
                            border: 'none',
                            cursor: 'pointer',
                            boxShadow: '0 5px 14px rgba(15,107,79,0.2)',
                        }}
                    >
                        <DownloadOutlined /> {activeTab === 'bitacora' ? 'Exportar bitácora CSV' : 'Exportar inventario CSV'}
                    </button>
                </div>
            </div>

            {/* KPIs */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 16,
                    marginBottom: 24,
                }}
            >
                <StatCard
                    label="Valor total en inventario"
                    value={`$${Number(stats.valor_inventario || 0).toFixed(2)}`}
                    change="Estimado en existencias"
                    icon={<BarChartOutlined />}
                    accent="green"
                />
                <StatCard
                    label="Ítems auditados"
                    value={stats.total_insumos || 0}
                    change="Productos activos en catálogo"
                    icon={<MedicineBoxOutlined />}
                    accent="teal"
                />
                <StatCard
                    label="Alertas de stock crítico"
                    value={stats.stock_critico || 0}
                    change="Requieren reposición"
                    icon={<AlertOutlined />}
                    accent="red"
                />
                <StatCard
                    label="Eventos en bitácora"
                    value={bitacora.length}
                    change={`${stats.total_movimientos || 0} mov. · ${resumen_movimientos.length} tipos`}
                    icon={<HistoryOutlined />}
                    accent="amber"
                />
            </div>

            {/* Contenedor con Tabs */}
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
                            { key: 'inventario', label: 'Reporte Valorizado de Inventario' },
                            { key: 'movimientos', label: 'Movimientos Recientes' },
                            { key: 'bitacora', label: `Bitácora Integral del Sistema (${bitacora.length})` },
                        ]}
                    />
                </div>

                {activeTab === 'inventario' && (
                    <Table
                        columns={columnsInventario}
                        dataSource={insumos}
                        rowKey="id"
                        tableLayout="fixed"
                        pagination={{ pageSize: 10, style: { padding: '14px 20px', margin: 0 } }}
                        scroll={{ x: 875 }}
                    />
                )}

                {activeTab === 'movimientos' && (
                    <Table
                        columns={columnsMovimientos}
                        dataSource={movimientos}
                        rowKey="id"
                        tableLayout="fixed"
                        pagination={{ pageSize: 10, style: { padding: '14px 20px', margin: 0 } }}
                        scroll={{ x: 895 }}
                    />
                )}

                {activeTab === 'bitacora' && (
                    <>
                        <div style={{ padding: '14px 20px', borderBottom: '1px solid #f0f4f2', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                            <Input
                                placeholder="Buscar en bitácora..."
                                prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
                                value={searchBitacora}
                                onChange={(e) => setSearchBitacora(e.target.value)}
                                allowClear
                                style={{ maxWidth: 300 }}
                            />
                            <Select
                                placeholder="Todos los módulos"
                                value={moduloFiltro}
                                onChange={setModuloFiltro}
                                allowClear
                                style={{ width: 210 }}
                            >
                                <Option value="inventario">Inventario</Option>
                                <Option value="movimientos">Movimientos</Option>
                                <Option value="proyectos">Proyectos</Option>
                                <Option value="sistema">Sistema</Option>
                            </Select>
                        </div>
                        <Table
                            columns={columnsBitacora}
                            dataSource={bitacoraFiltrada}
                            rowKey="id"
                            tableLayout="fixed"
                            pagination={{ pageSize: 12, style: { padding: '14px 20px', margin: 0 } }}
                            scroll={{ x: 940 }}
                        />
                    </>
                )}
            </div>
        </AppLayout>
    );
}

