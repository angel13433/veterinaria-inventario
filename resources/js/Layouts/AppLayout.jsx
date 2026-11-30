import React from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { ConfigProvider, Dropdown } from 'antd';
import {
    DashboardOutlined,
    MedicineBoxOutlined,
    HistoryOutlined,
    TeamOutlined,
    UsergroupAddOutlined,
    BarChartOutlined,
    BellOutlined,
    SafetyCertificateOutlined,
    DownOutlined,
    AlertOutlined,
    CheckCircleOutlined,
} from '@ant-design/icons';
import LogoUPTP from '@/Components/LogoUPTP';

export default function AppLayout({ children, title = 'Dashboard General' }) {
    const { url, props } = usePage();
    const headerAlerts = props?.headerAlerts || [];

    const getSelectedKey = () => {
        if (url === '/' || url.startsWith('/dashboard')) return 'dashboard';
        if (url.startsWith('/insumos')) return 'insumos';
        if (url.startsWith('/movimientos')) return 'movimientos';
        if (url.startsWith('/proyectos')) return 'proyectos';
        if (url.startsWith('/vinculacion')) return 'vinculacion';
        if (url.startsWith('/reportes')) return 'reportes';
        return 'dashboard';
    };

    const selectedKey = getSelectedKey();

    const navItems = [
        { key: 'dashboard', label: 'Dashboard General', icon: DashboardOutlined, href: '/dashboard' },
        { key: 'insumos', label: 'Inventario de Insumos y Equipos', icon: MedicineBoxOutlined, href: '/insumos' },
        { key: 'movimientos', label: 'Movimientos y Bitácora', icon: HistoryOutlined, href: '/movimientos' },
        { key: 'proyectos', label: 'Proyectos Sociotecnológicos', icon: TeamOutlined, href: '/proyectos' },
        { key: 'vinculacion', label: 'Vinculación Comunitaria / INSAI', icon: UsergroupAddOutlined, href: '/vinculacion' },
        { key: 'reportes', label: 'Reportes y Bitácoras', icon: BarChartOutlined, href: '/reportes' },
    ];

    const notificationsMenu = {
        items: [
            {
                key: 'notif-header',
                type: 'group',
                label: (
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        Centro de Alertas ({headerAlerts.length})
                    </span>
                ),
            },
            ...(headerAlerts.length > 0
                ? headerAlerts.map((alert) => ({
                      key: alert.id,
                      label: (
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '4px 0', maxWidth: 260 }}>
                              <AlertOutlined
                                  style={{
                                      color: alert.tone === 'red' ? '#d35b58' : '#d18a27',
                                      marginTop: 3,
                                      fontSize: 14,
                                  }}
                              />
                              <div>
                                  <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>{alert.title}</div>
                                  <div style={{ fontSize: 11, color: '#64748b' }}>{alert.detail}</div>
                              </div>
                          </div>
                      ),
                      onClick: () => router.visit(alert.href || '/insumos'),
                  }))
                : [
                      {
                          key: 'no-alerts',
                          disabled: true,
                          label: (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', color: '#64748b', fontSize: 12 }}>
                                  <CheckCircleOutlined style={{ color: '#22a06b' }} />
                                  Sin alertas críticas pendientes
                              </div>
                          ),
                      },
                  ]),
            { type: 'divider' },
            {
                key: 'ver-inventario',
                label: (
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#0f6b4f' }}>
                        Ir al Inventario de Insumos →
                    </span>
                ),
                onClick: () => router.visit('/insumos'),
            },
        ],
    };

    const userMenu = {
        items: [
            {
                key: 'role-info',
                disabled: true,
                label: (
                    <div style={{ padding: '2px 0' }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>Coordinador Académico</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>PNF Medicina Veterinaria · UPTP "J.J. Montilla"</div>
                        <div style={{ fontSize: 10, color: '#94a3b8' }}>Acarigua - Araure, Edo. Portuguesa</div>
                    </div>
                ),
            },
            { type: 'divider' },
            {
                key: 'go-dashboard',
                label: 'Dashboard General',
                icon: <DashboardOutlined />,
                onClick: () => router.visit('/dashboard'),
            },
            {
                key: 'go-movimientos',
                label: 'Movimientos y Bitácora',
                icon: <HistoryOutlined />,
                onClick: () => router.visit('/movimientos'),
            },
            {
                key: 'go-reportes',
                label: 'Reportes y Bitácoras',
                icon: <BarChartOutlined />,
                onClick: () => router.visit('/reportes'),
            },
        ],
    };

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#0f6b4f',
                    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                    borderRadius: 10,
                    colorBgContainer: '#ffffff',
                    colorBorderSecondary: '#e5ece8',
                },
            }}
        >
            <div style={{ minHeight: '100vh', background: '#f8faf9', color: '#19342b', display: 'flex' }}>
                {/* ===== SIDEBAR FIJO 276px ===== */}
                <aside
                    style={{
                        width: 276,
                        minWidth: 276,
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
                    {/* Identidad institucional UPTP "Juan de Jesús Montilla" */}
                    <div
                        style={{
                            minHeight: 88,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: '14px 22px',
                            borderBottom: '1px solid #f0f4f2',
                        }}
                    >
                        <LogoUPTP size={42} />
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', color: '#0f6b4f', lineHeight: 1.2 }}>
                                UPTP "J.J. MONTILLA"
                            </div>
                            <div style={{ fontSize: 11, color: '#475569', fontWeight: 600, lineHeight: 1.3, marginTop: 2 }}>
                                Medicina Veterinaria
                            </div>
                            <div style={{ fontSize: 10, color: '#94a3b8', lineHeight: 1.2, marginTop: 1 }}>
                                Acarigua - Araure, Portuguesa
                            </div>
                        </div>
                    </div>

                    {/* Nav Items (6 módulos activos con prefetch) */}
                    <div style={{ padding: '22px 18px 16px' }}>
                        <div style={{ padding: '0 12px 10px', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#94a3b8' }}>
                            Módulos principales
                        </div>
                        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = selectedKey === item.key;
                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        prefetch
                                        style={{ textDecoration: 'none', color: 'inherit' }}
                                    >
                                        <div
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 12,
                                                borderRadius: 12,
                                                padding: '11px 12px',
                                                fontSize: 13,
                                                fontWeight: isActive ? 600 : 500,
                                                cursor: 'pointer',
                                                background: isActive ? '#e8f4ee' : 'transparent',
                                                color: isActive ? '#0f6b4f' : '#475569',
                                                transition: 'background 0.15s, color 0.15s',
                                            }}
                                            onMouseEnter={(e) => {
                                                if (!isActive) e.currentTarget.style.background = '#f4f7f5';
                                            }}
                                            onMouseLeave={(e) => {
                                                if (!isActive) e.currentTarget.style.background = 'transparent';
                                            }}
                                        >
                                            <Icon style={{ fontSize: 17, flexShrink: 0 }} />
                                            <span style={{ lineHeight: 1.3 }}>{item.label}</span>
                                            {isActive && (
                                                <span
                                                    style={{
                                                        marginLeft: 'auto',
                                                        width: 6,
                                                        height: 6,
                                                        borderRadius: '50%',
                                                        background: '#22a06b',
                                                        flexShrink: 0,
                                                    }}
                                                />
                                            )}
                                        </div>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Estado del sistema */}
                    <div style={{ marginTop: 'auto', padding: '0 18px 20px' }}>
                        <div
                            style={{
                                borderRadius: 14,
                                background: '#f8faf9',
                                border: '1px solid #e5ece8',
                                padding: 14,
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0f6b4f', marginBottom: 8 }}>
                                <SafetyCertificateOutlined style={{ fontSize: 15 }} />
                                <span style={{ fontSize: 12, fontWeight: 700 }}>Estado del sistema</span>
                            </div>
                            <p style={{ fontSize: 11, lineHeight: 1.5, color: '#64748b', margin: 0 }}>
                                Todos los servicios operativos y sincronizados.
                            </p>
                            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, fontWeight: 600, color: '#26855e' }}>
                                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#2bb673', flexShrink: 0 }} />
                                Conectado a Supabase
                            </div>
                        </div>
                        <p style={{ marginTop: 14, padding: '0 4px', fontSize: 10, color: '#94a3b8' }}>
                            UPTP "Juan de Jesús Montilla" · v2.4.0
                        </p>
                    </div>
                </aside>

                {/* ===== MAIN AREA ===== */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    {/* Header limpio y funcional */}
                    <header
                        style={{
                            height: 88,
                            padding: '0 36px',
                            background: '#ffffff',
                            borderBottom: '1px solid #e5ece8',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            position: 'sticky',
                            top: 0,
                            zIndex: 10,
                        }}
                    >
                        <div>
                            <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#94a3b8', margin: 0 }}>
                                UPTP "Juan de Jesús Montilla" · Acarigua - Araure
                            </p>
                            <h1 style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 800, color: '#19342b', letterSpacing: '-0.02em' }}>
                                {title}
                            </h1>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                            {/* Notificaciones reales */}
                            <Dropdown menu={notificationsMenu} trigger={['click']} placement="bottomRight">
                                <button
                                    title="Ver notificaciones y alertas"
                                    style={{
                                        position: 'relative',
                                        borderRadius: 10,
                                        padding: 8,
                                        color: '#64748b',
                                        background: '#f8faf9',
                                        border: '1px solid #e5ece8',
                                        cursor: 'pointer',
                                        fontSize: 17,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <BellOutlined />
                                    {headerAlerts.length > 0 && (
                                        <span
                                            style={{
                                                position: 'absolute',
                                                right: 6,
                                                top: 6,
                                                width: 8,
                                                height: 8,
                                                borderRadius: '50%',
                                                background: '#e05b55',
                                                border: '2px solid #fff',
                                            }}
                                        />
                                    )}
                                </button>
                            </Dropdown>

                            {/* Divider */}
                            <div style={{ width: 1, height: 30, background: '#e5ece8' }} />

                            {/* Coordinador Académico (Dropdown funcional) */}
                            <Dropdown menu={userMenu} trigger={['click']} placement="bottomRight">
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 10,
                                        cursor: 'pointer',
                                        padding: '4px 8px',
                                        borderRadius: 10,
                                    }}
                                >
                                    <div
                                        style={{
                                            width: 36,
                                            height: 36,
                                            borderRadius: '50%',
                                            background: '#e8f4ee',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: 12,
                                            fontWeight: 700,
                                            color: '#0f6b4f',
                                        }}
                                    >
                                        CA
                                    </div>
                                    <div>
                                        <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', lineHeight: 1.2 }}>
                                            Coordinador Académico
                                        </div>
                                        <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>
                                            Sesión activa
                                        </div>
                                    </div>
                                    <DownOutlined style={{ fontSize: 11, color: '#94a3b8' }} />
                                </div>
                            </Dropdown>
                        </div>
                    </header>

                    {/* Content */}
                    <main style={{ flex: 1, padding: '28px 36px', maxWidth: 1420, margin: '0 auto', width: '100%' }}>
                        {children}
                    </main>
                </div>
            </div>
        </ConfigProvider>
    );
}
