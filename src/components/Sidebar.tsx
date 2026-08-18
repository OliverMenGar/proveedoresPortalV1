import React, { useState } from 'react';
import {
  LayoutGrid,
  FileText,
  Gavel,
  FileCheck,
  FolderDown,
  ShieldCheck,
  BarChart3,
  ClipboardList,
  Mail,
  Contact,
  ChevronDown,
  ChevronUp,
  UploadCloud,
  Clock,
  DollarSign,
  AlertCircle,
  Users,
  Megaphone,
  Building,
  Settings,
  X,
  CreditCard,
  PlusSquare,
  CheckSquare,
  Minus
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedWorkspace: string;
  setSelectedWorkspace: (ws: string) => void;
  userRole: 'admin' | 'proveedor' | 'super_usuario';
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  selectedWorkspace,
  setSelectedWorkspace,
  userRole,
  isMobileOpen,
  onCloseMobile
}) => {
  const [openMenus, setOpenMenus] = useState<{ [key: string]: boolean }>({
    comprobantes1: false,
    comprobantes2: false,
    reportes: false,
    aclaraciones: false,
    misComprobantes: false,
    pagosProveedor: false,
    aclaracionesProveedor: false,
    comprobantesSU: false,
    ordenesPagoSU: true,
    pagosSU: false,
    proveedoresSU: false,
    reportesSU: false,
    aclaracionesSU: false,
    configuracionesSU: false
  });

  const [showWorkspaceDropdown, setShowWorkspaceDropdown] = useState(false);

  const workspaces = [
    { id: 'alimentos', label: 'PDP - ALIMENTOS B..', full: 'PDP - ALIMENTOS BÁSICOS S.A. DE C.V.' },
    { id: 'servicios', label: 'PDP - SERVICIOS M..', full: 'PDP - SERVICIOS MÉDICOS DEL NORTE' },
    { id: 'tecnologia', label: 'PDP - TECNOLOGIA ..', full: 'PDP - TECNOLOGÍA GLOBAL S.A. DE C.V.' }
  ];

  const toggleMenu = (menu: string) => {
    setOpenMenus(prev => ({
      ...prev,
      [menu]: !prev[menu]
    }));
  };

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    onCloseMobile?.();
  };

  const handleSelectWorkspace = (wsId: string) => {
    setSelectedWorkspace(wsId);
    setShowWorkspaceDropdown(false);
    onCloseMobile?.();
  };

  const currentWorkspaceLabel = workspaces.find(w => w.id === selectedWorkspace)?.label || workspaces[0].label;

  if (userRole === 'proveedor') {
    return (
      <aside className={`main-sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        {/* Workspace Selector & Provider Info */}
        <div className="workspace-container" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="workspace-title" style={{ fontSize: '12px', color: '#6b7280', textTransform: 'none', fontWeight: 500 }}>Espacio de trabajo</span>
            {isMobileOpen && onCloseMobile && (
              <button 
                onClick={onCloseMobile}
                className="mobile-close-btn"
                aria-label="Cerrar menú"
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
              >
                <X size={18} />
              </button>
            )}
          </div>
          <div className="relative-container w-full" style={{ marginTop: '4px' }}>
            <button
              className="workspace-selector"
              onClick={() => setShowWorkspaceDropdown(!showWorkspaceDropdown)}
              style={{ border: 'none', background: 'transparent', padding: '4px 0', height: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', cursor: 'pointer' }}
            >
              <span className="workspace-name" style={{ fontSize: '15px', fontWeight: 600, color: '#1f2937' }}>{currentWorkspaceLabel}</span>
              <ChevronDown size={16} style={{ color: '#6b7280' }} />
            </button>

            {showWorkspaceDropdown && (
              <div className="workspace-dropdown" style={{ top: 'calc(100% + 8px)' }}>
                {workspaces.map(w => (
                  <button
                    key={w.id}
                    className={`workspace-item ${selectedWorkspace === w.id ? 'active' : ''}`}
                    onClick={() => handleSelectWorkspace(w.id)}
                    title={w.full}
                  >
                    <span className="ws-item-label">{w.label}</span>
                    <span className="ws-item-full">{w.full}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {/* Provider Label & Name */}
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '10px', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Proveedor</span>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#1f2937', lineHeight: '1.2' }}>MEGACABLE COMUNICACIONES DE MEXICO</span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          <ul className="nav-list">
            {/* Tablero */}
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'tablero' ? 'active' : ''}`}
                onClick={() => handleTabClick('tablero')}
              >
                <div className="nav-link-left">
                  <LayoutGrid size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Tablero</span>
                </div>
              </button>
            </li>

            {/* Mis comprobantes */}
            <li className="nav-item">
              <button
                className={`nav-link ${['por-enviar', 'cargas-masivas', 'en-proceso', 'archivo-comprobantes'].includes(activeTab) ? 'active-parent' : ''}`}
                onClick={() => toggleMenu('misComprobantes')}
              >
                <div className="nav-link-left">
                  <FileText size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Mis comprobantes</span>
                </div>
                {openMenus.misComprobantes ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {openMenus.misComprobantes && (
                <ul className="nav-sub-list" style={{ paddingLeft: '20px', listStyle: 'none' }}>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'por-enviar' ? 'active' : ''}`}
                      onClick={() => handleTabClick('por-enviar')}
                    >
                      <Gavel size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Por enviar</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'cargas-masivas' ? 'active' : ''}`}
                      onClick={() => handleTabClick('cargas-masivas')}
                    >
                      <UploadCloud size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Cargas masivas</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'en-proceso' ? 'active' : ''}`}
                      onClick={() => handleTabClick('en-proceso')}
                    >
                      <Clock size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>En proceso</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'archivo-comprobantes' ? 'active' : ''}`}
                      onClick={() => handleTabClick('archivo-comprobantes')}
                    >
                      <FolderDown size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Archivo</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>

            {/* Pagos */}
            <li className="nav-item">
              <button
                className={`nav-link ${['pendientes-complemento', 'complemento-por-revisar', 'aclaraciones-pagos', 'archivo-pagos', 'pagos-pendientes'].includes(activeTab) ? 'active-parent' : ''}`}
                onClick={() => toggleMenu('pagosProveedor')}
              >
                <div className="nav-link-left">
                  <DollarSign size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Pagos</span>
                </div>
                {openMenus.pagosProveedor ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {openMenus.pagosProveedor && (
                <ul className="nav-sub-list" style={{ paddingLeft: '20px', listStyle: 'none' }}>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${['pendientes-complemento', 'pagos-pendientes'].includes(activeTab) ? 'active' : ''}`}
                      onClick={() => handleTabClick('pendientes-complemento')}
                    >
                      <FileCheck size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Pendientes Complemento de pago</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'complemento-por-revisar' ? 'active' : ''}`}
                      onClick={() => handleTabClick('complemento-por-revisar')}
                    >
                      <FileText size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Complemento de pagos por revisar</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'aclaraciones-pagos' ? 'active' : ''}`}
                      onClick={() => handleTabClick('aclaraciones-pagos')}
                    >
                      <AlertCircle size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Aclaraciones de pagos</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'archivo-pagos' ? 'active' : ''}`}
                      onClick={() => handleTabClick('archivo-pagos')}
                    >
                      <FolderDown size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Archivo</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>

            {/* Expediente Digital */}
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'expediente-digital' ? 'active' : ''}`}
                onClick={() => handleTabClick('expediente-digital')}
              >
                <div className="nav-link-left">
                  <ClipboardList size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Expediente Digital</span>
                </div>
              </button>
            </li>

            {/* Usuarios */}
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'usuarios' ? 'active' : ''}`}
                onClick={() => handleTabClick('usuarios')}
              >
                <div className="nav-link-left">
                  <Users size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Usuarios</span>
                </div>
              </button>
            </li>

            {/* Anuncios */}
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'anuncios' ? 'active' : ''}`}
                onClick={() => handleTabClick('anuncios')}
              >
                <div className="nav-link-left">
                  <Megaphone size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Anuncios</span>
                </div>
              </button>
            </li>

            {/* Aclaraciones */}
            <li className="nav-item">
              <button
                className={`nav-link ${['aclaraciones', 'mensajes'].includes(activeTab) ? 'active-parent' : ''}`}
                onClick={() => toggleMenu('aclaracionesProveedor')}
              >
                <div className="nav-link-left">
                  <Mail size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Aclaraciones</span>
                </div>
                {openMenus.aclaracionesProveedor ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {openMenus.aclaracionesProveedor && (
                <ul className="nav-sub-list" style={{ paddingLeft: '20px', listStyle: 'none' }}>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${['aclaraciones', 'mensajes'].includes(activeTab) ? 'active' : ''}`}
                      onClick={() => handleTabClick('aclaraciones')}
                    >
                      <Contact size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Mensajes</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>
          </ul>
        </nav>
      </aside>
    );
  }

  if (userRole === 'admin') {
    return (
      <aside className={`main-sidebar animate-fade-in ${isMobileOpen ? 'mobile-open' : ''}`}>
        {/* Workspace Selector */}
        <div className="workspace-container" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="workspace-title" style={{ fontSize: '12px', color: '#6b7280', textTransform: 'none', fontWeight: 500 }}>Espacio de trabajo</span>
            {isMobileOpen && onCloseMobile && (
              <button 
                onClick={onCloseMobile}
                className="mobile-close-btn"
                aria-label="Cerrar menú"
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
              >
                <X size={18} />
              </button>
            )}
          </div>
          <div className="relative-container w-full" style={{ marginTop: '4px' }}>
            <button
              className="workspace-selector"
              onClick={() => setShowWorkspaceDropdown(!showWorkspaceDropdown)}
              style={{ border: 'none', background: 'transparent', padding: '4px 0', height: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', cursor: 'pointer' }}
            >
              <span className="workspace-name" style={{ fontSize: '15px', fontWeight: 600, color: '#1f2937' }}>{currentWorkspaceLabel}</span>
              <ChevronDown size={16} style={{ color: '#6b7280' }} />
            </button>

            {showWorkspaceDropdown && (
              <div className="workspace-dropdown" style={{ top: 'calc(100% + 8px)' }}>
                {workspaces.map(w => (
                  <button
                    key={w.id}
                    className={`workspace-item ${selectedWorkspace === w.id ? 'active' : ''}`}
                    onClick={() => handleSelectWorkspace(w.id)}
                    title={w.full}
                  >
                    <span className="ws-item-label">{w.label}</span>
                    <span className="ws-item-full">{w.full}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          <ul className="nav-list">
            {/* Tablero */}
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'tablero' ? 'active' : ''}`}
                onClick={() => handleTabClick('tablero')}
              >
                <div className="nav-link-left">
                  <LayoutGrid size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Tablero</span>
                </div>
              </button>
            </li>

            {/* Comprobantes 1 Menu */}
            <li className="nav-item">
              <button
                className={`nav-link ${['comprobantes', 'facturas', 'pagos', 'archivo'].includes(activeTab) ? 'active-parent' : ''}`}
                onClick={() => toggleMenu('comprobantes1')}
              >
                <div className="nav-link-left">
                  <FileText size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Comprobantes</span>
                </div>
                {openMenus.comprobantes1 ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {openMenus.comprobantes1 && (
                <ul className="nav-sub-list" style={{ paddingLeft: '20px', listStyle: 'none' }}>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${['comprobantes', 'facturas'].includes(activeTab) ? 'active' : ''}`}
                      onClick={() => handleTabClick('comprobantes')}
                    >
                      <Gavel size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Por autorizar</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'pagos' ? 'active' : ''}`}
                      onClick={() => handleTabClick('pagos')}
                    >
                      <FileCheck size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Pendientes de Pago</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'archivo' ? 'active' : ''}`}
                      onClick={() => handleTabClick('archivo')}
                    >
                      <FolderDown size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Archivo</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>

            {/* Comprobantes 2 Menu */}
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'pendientes-verificacion' ? 'active-parent' : ''}`}
                onClick={() => toggleMenu('comprobantes2')}
              >
                <div className="nav-link-left">
                  <FileText size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Comprobantes</span>
                </div>
                {openMenus.comprobantes2 ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {openMenus.comprobantes2 && (
                <ul className="nav-sub-list" style={{ paddingLeft: '20px', listStyle: 'none' }}>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'pendientes-verificacion' ? 'active' : ''}`}
                      onClick={() => handleTabClick('pendientes-verificacion')}
                    >
                      <ShieldCheck size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Pendientes de verificación</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>

            {/* Reportes */}
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'reporte-mensual' ? 'active-parent' : ''}`}
                onClick={() => toggleMenu('reportes')}
              >
                <div className="nav-link-left">
                  <BarChart3 size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Reportes</span>
                </div>
                {openMenus.reportes ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {openMenus.reportes && (
                <ul className="nav-sub-list" style={{ paddingLeft: '20px', listStyle: 'none' }}>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'reporte-mensual' ? 'active' : ''}`}
                      onClick={() => handleTabClick('reporte-mensual')}
                    >
                      <ClipboardList size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Bitácora de eventos</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>

            {/* Aclaraciones */}
            <li className="nav-item">
              <button
                className={`nav-link ${['aclaraciones', 'mensajes'].includes(activeTab) ? 'active-parent' : ''}`}
                onClick={() => toggleMenu('aclaraciones')}
              >
                <div className="nav-link-left">
                  <Mail size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Aclaraciones</span>
                </div>
                {openMenus.aclaraciones ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {openMenus.aclaraciones && (
                <ul className="nav-sub-list" style={{ paddingLeft: '20px', listStyle: 'none' }}>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${['aclaraciones', 'mensajes'].includes(activeTab) ? 'active' : ''}`}
                      onClick={() => handleTabClick('aclaraciones')}
                    >
                      <Contact size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Mensajes</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>
          </ul>
        </nav>
      </aside>
    );
  }

  // Super Usuario Sidebar
  if (userRole === 'super_usuario') {
    return (
      <aside className={`main-sidebar animate-fade-in ${isMobileOpen ? 'mobile-open' : ''}`}>
        {/* Workspace Selector */}
        <div className="workspace-container" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="workspace-title" style={{ fontSize: '12px', color: '#6b7280', textTransform: 'none', fontWeight: 500 }}>Espacio de trabajo</span>
            {isMobileOpen && onCloseMobile && (
              <button 
                onClick={onCloseMobile}
                className="mobile-close-btn"
                aria-label="Cerrar menú"
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
              >
                <X size={18} />
              </button>
            )}
          </div>
          <div className="relative-container w-full" style={{ marginTop: '4px' }}>
            <button
              className="workspace-selector"
              onClick={() => setShowWorkspaceDropdown(!showWorkspaceDropdown)}
              style={{ border: 'none', background: 'transparent', padding: '4px 0', height: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', cursor: 'pointer' }}
            >
              <span className="workspace-name" style={{ fontSize: '15px', fontWeight: 600, color: '#1f2937' }}>{currentWorkspaceLabel}</span>
              <ChevronDown size={16} style={{ color: '#6b7280' }} />
            </button>

            {showWorkspaceDropdown && (
              <div className="workspace-dropdown" style={{ top: 'calc(100% + 8px)' }}>
                {workspaces.map(w => (
                  <button
                    key={w.id}
                    className={`workspace-item ${selectedWorkspace === w.id ? 'active' : ''}`}
                    onClick={() => handleSelectWorkspace(w.id)}
                    title={w.full}
                  >
                    <span className="ws-item-label">{w.label}</span>
                    <span className="ws-item-full">{w.full}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          <ul className="nav-list">
            {/* Tablero */}
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'tablero' ? 'active' : ''}`}
                onClick={() => handleTabClick('tablero')}
              >
                <div className="nav-link-left">
                  <LayoutGrid size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Tablero</span>
                </div>
              </button>
            </li>

            {/* Comprobantes */}
            <li className="nav-item">
              <button
                className={`nav-link ${['comprobantes', 'facturas', 'por-autorizar', 'pendientes-verificacion', 'pagos', 'pendientes-pago', 'pospuestos', 'archivo', 'historial-su'].includes(activeTab) ? 'active-parent' : ''}`}
                onClick={() => toggleMenu('comprobantesSU')}
              >
                <div className="nav-link-left">
                  <FileText size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Comprobantes</span>
                </div>
                {openMenus.comprobantesSU ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openMenus.comprobantesSU && (
                <ul className="nav-sub-list" style={{ paddingLeft: '20px', listStyle: 'none' }}>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${['por-autorizar', 'comprobantes', 'facturas'].includes(activeTab) ? 'active' : ''}`}
                      onClick={() => handleTabClick('comprobantes')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Gavel size={16} />
                      <span>Por autorizar</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'pendientes-verificacion' ? 'active' : ''}`}
                      onClick={() => handleTabClick('pendientes-verificacion')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <ShieldCheck size={16} />
                      <span>Pendientes de verificación</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${['pagos', 'pendientes-pago'].includes(activeTab) ? 'active' : ''}`}
                      onClick={() => handleTabClick('pagos')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <FileCheck size={16} />
                      <span>Pendientes de Pago</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'pospuestos' ? 'active' : ''}`}
                      onClick={() => handleTabClick('pospuestos')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Clock size={16} />
                      <span>Pospuestos</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'archivo' ? 'active' : ''}`}
                      onClick={() => handleTabClick('archivo')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <FolderDown size={16} />
                      <span>Archivo</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>

            {/* Órdenes de pago */}
            <li className="nav-item">
              <button
                className={`nav-link ${['ordenes-pago-su', 'ordenes-pago-pendientes', 'ordenes-pago-ejecucion', 'ordenes-pago-archivo'].includes(activeTab) ? 'active-parent' : ''}`}
                onClick={() => toggleMenu('ordenesPagoSU')}
              >
                <div className="nav-link-left">
                  <CreditCard size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Órdenes de pago</span>
                </div>
                {openMenus.ordenesPagoSU ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {openMenus.ordenesPagoSU && (
                <ul className="nav-sub-list" style={{ paddingLeft: '20px', listStyle: 'none' }}>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${['ordenes-pago-pendientes', 'ordenes-pago-su'].includes(activeTab) ? 'active' : ''}`}
                      onClick={() => handleTabClick('ordenes-pago-pendientes')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <PlusSquare size={16} />
                      <span>Pendientes</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'ordenes-pago-ejecucion' ? 'active' : ''}`}
                      onClick={() => handleTabClick('ordenes-pago-ejecucion')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <CheckSquare size={16} />
                      <span>En ejecución</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'ordenes-pago-archivo' ? 'active' : ''}`}
                      onClick={() => handleTabClick('ordenes-pago-archivo')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <FolderDown size={16} />
                      <span>Archivo</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>

            {/* Pagos */}
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'pagos-su' ? 'active' : ''}`}
                onClick={() => { toggleMenu('pagosSU'); handleTabClick('pagos-su'); }}
              >
                <div className="nav-link-left">
                  <DollarSign size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Pagos</span>
                </div>
                {openMenus.pagosSU ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </li>

            {/* Proveedores */}
            <li className="nav-item">
              <button
                className={`nav-link ${['verificacion-efos', 'expedientes-digitales-su', 'control-recepcion', 'proveedores-administracion', 'anuncios-su'].includes(activeTab) ? 'active-parent' : ''}`}
                onClick={() => toggleMenu('proveedoresSU')}
              >
                <div className="nav-link-left">
                  <Building size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Proveedores</span>
                </div>
                {openMenus.proveedoresSU ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {openMenus.proveedoresSU && (
                <ul className="nav-sub-list" style={{ paddingLeft: '20px', listStyle: 'none' }}>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'verificacion-efos' ? 'active' : ''}`}
                      onClick={() => handleTabClick('verificacion-efos')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <ShieldCheck size={16} />
                      <span>Verificación EFOS</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'expedientes-digitales-su' ? 'active' : ''}`}
                      onClick={() => handleTabClick('expedientes-digitales-su')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <FolderDown size={16} />
                      <span>Expedientes digitales</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'control-recepcion' ? 'active' : ''}`}
                      onClick={() => handleTabClick('control-recepcion')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <ClipboardList size={16} />
                      <span>Control Recepción</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      className={`sub-nav-link-with-icon ${activeTab === 'proveedores-administracion' ? 'active' : ''}`}
                      onClick={() => handleTabClick('proveedores-administracion')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Settings size={16} />
                      <span>Administración</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'anuncios-su' ? 'active' : ''}`}
                      onClick={() => handleTabClick('anuncios-su')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Megaphone size={16} />
                      <span>Anuncios</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>

            {/* Reportes */}
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'reportes-su' ? 'active' : ''}`}
                onClick={() => { toggleMenu('reportesSU'); handleTabClick('reportes-su'); }}
              >
                <div className="nav-link-left">
                  <BarChart3 size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Reportes</span>
                </div>
                {openMenus.reportesSU ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </li>

            {/* Aclaraciones */}
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'aclaraciones-su' ? 'active' : ''}`}
                onClick={() => { toggleMenu('aclaracionesSU'); handleTabClick('aclaraciones-su'); }}
              >
                <div className="nav-link-left">
                  <Mail size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Aclaraciones</span>
                </div>
                {openMenus.aclaracionesSU ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </li>

            {/* Configuraciones */}
            <li className="nav-item">
              <button
                className={`nav-link ${['usuarios-su', 'grupos-usuarios-su', 'companias-su', 'cuentas-bancarias-su', 'campos-empresa-su', 'plantillas-campos-su', 'clasificaciones-su'].includes(activeTab) || activeTab === 'configuraciones-su' ? 'active-parent' : ''}`}
                onClick={() => toggleMenu('configuracionesSU')}
              >
                <div className="nav-link-left">
                  <Settings size={18} style={{ color: 'var(--color-blue-secondary)' }} />
                  <span className="nav-text">Configuraciones</span>
                </div>
                {openMenus.configuracionesSU ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              
              {openMenus.configuracionesSU && (
                <ul className="nav-sub-list" style={{ paddingLeft: '20px', listStyle: 'none' }}>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'usuarios-su' ? 'active' : ''}`}
                      onClick={() => handleTabClick('usuarios-su')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Contact size={16} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Usuarios</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'grupos-usuarios-su' ? 'active' : ''}`}
                      onClick={() => handleTabClick('grupos-usuarios-su')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Users size={16} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Grupos de usuarios</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'companias-su' ? 'active' : ''}`}
                      onClick={() => handleTabClick('companias-su')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Building size={16} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Compañías</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'cuentas-bancarias-su' ? 'active' : ''}`}
                      onClick={() => handleTabClick('cuentas-bancarias-su')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <ClipboardList size={16} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Cuentas bancarias</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'campos-empresa-su' ? 'active' : ''}`}
                      onClick={() => handleTabClick('campos-empresa-su')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <FileCheck size={16} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Campos de empresa</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'plantillas-campos-su' ? 'active' : ''}`}
                      onClick={() => handleTabClick('plantillas-campos-su')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <FileCheck size={16} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Plantillas de campos</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className={`sub-nav-link-with-icon ${activeTab === 'clasificaciones-su' ? 'active' : ''}`}
                      onClick={() => handleTabClick('clasificaciones-su')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Minus size={16} style={{ color: 'var(--color-blue-secondary)' }} />
                      <span>Clasificaciones de...</span>
                    </button>
                  </li>
                </ul>
              )}
            </li>
          </ul>
        </nav>
      </aside>
    );
  }

  // Default fallback (returns provider sidebar)
  return (
    <aside className={`main-sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
      {/* Workspace Selector */}
      <div className="workspace-container" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="workspace-title" style={{ fontSize: '12px', color: '#6b7280', textTransform: 'none', fontWeight: 500 }}>Espacio de trabajo</span>
          {isMobileOpen && onCloseMobile && (
            <button 
              onClick={onCloseMobile}
              className="mobile-close-btn"
              aria-label="Cerrar menú"
              style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
            >
              <X size={18} />
            </button>
          )}
        </div>
        <div className="relative-container w-full" style={{ marginTop: '4px' }}>
          <button
            className="workspace-selector"
            onClick={() => setShowWorkspaceDropdown(!showWorkspaceDropdown)}
            style={{ border: 'none', background: 'transparent', padding: '4px 0', height: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', cursor: 'pointer' }}
          >
            <span className="workspace-name" style={{ fontSize: '15px', fontWeight: 600, color: '#1f2937' }}>{currentWorkspaceLabel}</span>
            <ChevronDown size={16} style={{ color: '#6b7280' }} />
          </button>

          {showWorkspaceDropdown && (
            <div className="workspace-dropdown" style={{ top: 'calc(100% + 8px)' }}>
              {workspaces.map(w => (
                <button
                  key={w.id}
                  className={`workspace-item ${selectedWorkspace === w.id ? 'active' : ''}`}
                  onClick={() => handleSelectWorkspace(w.id)}
                  title={w.full}
                >
                  <span className="ws-item-label">{w.label}</span>
                  <span className="ws-item-full">{w.full}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
