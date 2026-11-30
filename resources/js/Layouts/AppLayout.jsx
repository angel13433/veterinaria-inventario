import React from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { ConfigProvider, Dropdown } from 'antd';
import {
    BarChartOutlined,
    DashboardOutlined,
    DownOutlined,
    HistoryOutlined,
    ProjectOutlined,
    SafetyCertificateOutlined,
    SettingOutlined,
    TeamOutlined,
} from '@ant-design/icons';
import LogoUPTP from '@/Components/LogoUPTP';

const navigation = [
    { key: 'dashboard', label: 'Dashboard General', icon: DashboardOutlined, href: '/dashboard' },
    { key: 'proyectos', label: 'Registro de Proyectos', icon: ProjectOutlined, href: '/proyectos' },
    { key: 'docentes', label: 'Registro de Docentes', icon: TeamOutlined, href: '/docentes' },
    { key: 'historial', label: 'Historial de Proyectos', icon: HistoryOutlined, href: '/historial' },
    { key: 'reportes', label: 'Reportes', icon: BarChartOutlined, href: '/reportes' },
    { key: 'configuracion', label: 'Configuración', icon: SettingOutlined, href: '/configuracion' },
];

export default function AppLayout({ children, title = 'Dashboard General' }) {
    const { url, props } = usePage();
    const appConfig = props.appConfig || {};
    const palette = {
        verde: { primary: '#0f6b4f', soft: '#e8f4ee' },
        azul: { primary: '#1d4ed8', soft: '#eff6ff' },
        morado: { primary: '#7e22ce', soft: '#faf5ff' },
    };
    const colors = palette[appConfig.color_acento] || palette.verde;
    const institutionName = appConfig.institucion_nombre || 'UPTP "Juan de Jesús Montilla"';
    const programName = appConfig.nombre_programa || 'PNF Medicina Veterinaria';
    const campus = appConfig.sede || 'Acarigua - Araure, Portuguesa';
    const selectedKey = url === '/' || url.startsWith('/dashboard')
        ? 'dashboard'
        : navigation.find((item) => item.key !== 'dashboard' && url.startsWith(item.href))?.key || 'dashboard';

    const userMenu = {
        items: [
            {
                key: 'role',
                disabled: true,
                label: (
                    <div style={{ padding: '4px 0' }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>Coordinación Académica</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{programName} · {institutionName}</div>
                    </div>
                ),
            },
            { type: 'divider' },
            ...navigation.map((item) => ({
                key: item.key,
                label: item.label,
                icon: <item.icon />,
                onClick: () => router.visit(item.href),
            })),
        ],
    };

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: colors.primary,
                    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                    borderRadius: 10,
                    colorBgContainer: '#ffffff',
                    colorBorderSecondary: '#e5ece8',
                },
            }}
        >
            <div style={{ minHeight: '100vh', background: '#f8faf9', color: '#19342b', display: 'flex', '--app-primary': colors.primary }}>
                <aside
                    style={{
                        width: 264,
                        minWidth: 264,
                        background: '#ffffff',
                        borderRight: '1px solid #e5ece8',
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'sticky',
                        top: 0,
                        height: '100vh',
                        overflowY: 'auto',
                        zIndex: 20,
                    }}
                >
                    <div style={{ minHeight: 88, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', borderBottom: '1px solid #f0f4f2' }}>
                        <LogoUPTP size={42} />
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', color: colors.primary, lineHeight: 1.2 }}>
                                {institutionName}
                            </div>
                            <div style={{ fontSize: 11, color: '#475569', fontWeight: 600, lineHeight: 1.3, marginTop: 2 }}>
                                {programName}
                            </div>
                            <div style={{ fontSize: 10, color: '#94a3b8', lineHeight: 1.2, marginTop: 1 }}>
                                {campus}
                            </div>
                        </div>
                    </div>

                    <div style={{ padding: '22px 16px 16px' }}>
                        <div style={{ padding: '0 12px 10px', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#94a3b8' }}>
                            Gestión académica
                        </div>
                        <nav aria-label="Módulos principales" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {navigation.map((item) => {
                                const Icon = item.icon;
                                const isActive = selectedKey === item.key;

                                return (
                                    <Link key={item.key} href={item.href} prefetch style={{ textDecoration: 'none', color: 'inherit' }}>
                                        <div
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 12,
                                                borderRadius: 12,
                                                padding: '11px 12px',
                                                fontSize: 13,
                                                fontWeight: isActive ? 600 : 500,
                                                background: isActive ? colors.soft : 'transparent',
                                                color: isActive ? colors.primary : '#475569',
                                                transition: 'background 0.15s, color 0.15s',
                                            }}
                                        >
                                            <Icon style={{ fontSize: 17, flexShrink: 0 }} />
                                            <span style={{ lineHeight: 1.3 }}>{item.label}</span>
                                            {isActive && <span style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: colors.primary, flexShrink: 0 }} />}
                                        </div>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div style={{ marginTop: 'auto', padding: '0 16px 20px' }}>
                        <div style={{ borderRadius: 14, background: '#f8faf9', border: '1px solid #e5ece8', padding: 14 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: colors.primary, marginBottom: 8 }}>
                                <SafetyCertificateOutlined style={{ fontSize: 15 }} />
                                <span style={{ fontSize: 12, fontWeight: 700 }}>Sistema académico</span>
                            </div>
                            <p style={{ fontSize: 11, lineHeight: 1.5, color: '#64748b', margin: 0 }}>
                                Registro y seguimiento de proyectos socio integrados.
                            </p>
                        </div>
                        <p style={{ marginTop: 14, padding: '0 4px', fontSize: 10, color: '#94a3b8' }}>
                            {institutionName}
                        </p>
                        {appConfig.correo_contacto && (
                            <p style={{ margin: '6px 4px 0', fontSize: 10, color: '#94a3b8', overflowWrap: 'anywhere' }}>
                                {appConfig.correo_contacto}
                            </p>
                        )}
                        {appConfig.telefono_contacto && (
                            <p style={{ margin: '4px 4px 0', fontSize: 10, color: '#94a3b8' }}>
                                {appConfig.telefono_contacto}
                            </p>
                        )}
                    </div>
                </aside>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <header
                        style={{
                            minHeight: 88,
                            padding: '14px 36px',
                            background: '#ffffff',
                            borderBottom: '1px solid #e5ece8',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 18,
                            position: 'sticky',
                            top: 0,
                            zIndex: 10,
                        }}
                    >
                        <div>
                            <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#94a3b8', margin: 0 }}>
                                {institutionName} · {campus}
                            </p>
                            <h1 style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 800, color: '#19342b', letterSpacing: '-0.02em' }}>
                                {title}
                            </h1>
                        </div>

                        <Dropdown menu={userMenu} trigger={['click']} placement="bottomRight">
                            <button
                                type="button"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 10,
                                    cursor: 'pointer',
                                    padding: '6px 10px',
                                    borderRadius: 10,
                                    border: '1px solid #e5ece8',
                                    background: '#ffffff',
                                }}
                            >
                                <span style={{ width: 36, height: 36, borderRadius: '50%', background: colors.soft, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: colors.primary }}>
                                    CA
                                </span>
                                <span style={{ textAlign: 'left' }}>
                                    <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#1e293b' }}>Coordinación</span>
                                    <span style={{ display: 'block', fontSize: 10, color: '#64748b', marginTop: 2 }}>Sesión activa</span>
                                </span>
                                <DownOutlined style={{ fontSize: 11, color: '#94a3b8' }} />
                            </button>
                        </Dropdown>
                    </header>

                    <main style={{ flex: 1, padding: '28px 36px', maxWidth: 1480, margin: '0 auto', width: '100%' }}>
                        {children}
                    </main>
                </div>
            </div>
        </ConfigProvider>
    );
}
