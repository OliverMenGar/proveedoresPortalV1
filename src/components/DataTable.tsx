import React, { useState } from 'react';
import { Search, Download, Eye, Filter, CheckCircle2, AlertTriangle, Clock, RefreshCw, Plus, RotateCw, XCircle, MoreVertical, ArrowUp, ShieldCheck, FileCheck, CreditCard, Calendar, Pencil, Trash2, X, ChevronDown } from 'lucide-react';

interface DataTableProps {
  type: 'facturas' | 'pagos' | 'aclaraciones';
  workspace: string;
}

export const DataTable: React.FC<DataTableProps> = ({ type, workspace }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [selectedPaymentIds, setSelectedPaymentIds] = useState<string[]>(['2']);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalFechaProg, setModalFechaProg] = useState('16/07/2026');
  const [modalComentarios, setModalComentarios] = useState('');
  const [isInfoPagoModalOpen, setIsInfoPagoModalOpen] = useState(false);
  const [editingPaymentItem, setEditingPaymentItem] = useState<any>(null);
  const [modalMontoAutorizado, setModalMontoAutorizado] = useState<number>(9088207);
  const [modalMonedaSeleccionada, setModalMonedaSeleccionada] = useState('MXN - Peso Mexicano');
  const [montoAutorizadoOverrides, setMontoAutorizadoOverrides] = useState<{ [key: string]: number }>({});

  // Sample data scoped by workspace to make it dynamic
  const data = {
    alimentos: {
      facturas: [
        { id: '1', folio: 'FAC-2026-001', fecha: '2026-07-01', emisor: 'Alimentos Básicos S.A.', monto: 45000.00, estado: 'Autorizada', xml: true, pdf: true },
        { id: '2', folio: 'FAC-2026-002', fecha: '2026-07-03', emisor: 'Alimentos Básicos S.A.', monto: 12500.50, estado: 'Pendiente de Pago', xml: true, pdf: true },
        { id: '3', folio: 'FAC-2026-003', fecha: '2026-07-05', emisor: 'Alimentos Básicos S.A.', monto: 8900.00, estado: 'En Revisión', xml: true, pdf: false },
        { id: '4', folio: 'FAC-2026-004', fecha: '2026-06-28', emisor: 'Alimentos Básicos S.A.', monto: 32000.00, estado: 'Pagada', xml: true, pdf: true },
        { id: '5', folio: 'FAC-2026-005', fecha: '2026-06-25', emisor: 'Alimentos Básicos S.A.', monto: 1540.00, estado: 'Rechazada', xml: true, pdf: true }
      ],
      pagos: [
        { id: '1', folioPago: 'PAG-10023', factura: 'FAC-2026-004', fechaProg: '2026-07-15', monto: 32000.00, estado: 'Pendiente Complemento' },
        { id: '2', folioPago: 'PAG-10024', factura: 'FAC-2026-001', fechaProg: '2026-07-30', monto: 45000.00, estado: 'Programado' },
        { id: '3', folioPago: 'PAG-10012', factura: 'FAC-2026-005', fechaProg: '2026-06-30', monto: 1540.00, estado: 'Completado' }
      ],
      aclaraciones: [
        { id: '1', folioAcl: 'ACL-2026-08', relacionado: 'FAC-2026-005', fecha: '2026-06-26', motivo: 'Monto de IVA incorrecto', estado: 'Pendiente por resolver' },
        { id: '2', folioAcl: 'ACL-2026-02', relacionado: 'PAG-10012', fecha: '2026-06-15', motivo: 'Retención de garantía', estado: 'Resuelta' }
      ]
    },
    servicios: {
      facturas: [
        { id: '1', folio: 'SERV-99201', fecha: '2026-07-02', emisor: 'Servicios Médicos del Norte', monto: 120000.00, estado: 'Autorizada', xml: true, pdf: true },
        { id: '2', folio: 'SERV-99202', fecha: '2026-07-04', emisor: 'Servicios Médicos del Norte', monto: 15000.00, estado: 'En Revisión', xml: true, pdf: true }
      ],
      pagos: [
        { id: '1', folioPago: 'PAG-20101', factura: 'SERV-99201', fechaProg: '2026-07-20', monto: 120000.00, estado: 'Pendiente Complemento' }
      ],
      aclaraciones: [
        { id: '1', folioAcl: 'ACL-2026-10', relacionado: 'SERV-99202', fecha: '2026-07-05', motivo: 'Error en desglose de retenciones', estado: 'En Proceso' }
      ]
    },
    tecnologia: {
      facturas: [
        { id: '1', folio: 'TEC-77123', fecha: '2026-07-02', emisor: 'Tecnología e Innovación', monto: 3500.00, estado: 'Pagada', xml: true, pdf: true },
        { id: '2', folio: 'TEC-77124', fecha: '2026-07-05', emisor: 'Tecnología e Innovación', monto: 98000.00, estado: 'Pendiente de Pago', xml: true, pdf: true }
      ],
      pagos: [
        { id: '1', folioPago: 'PAG-30040', factura: 'TEC-77123', fechaProg: '2026-07-07', monto: 3500.00, estado: 'Completado' },
        { id: '2', folioPago: 'PAG-30041', factura: 'TEC-77124', fechaProg: '2026-07-25', monto: 98000.00, estado: 'Pendiente Complemento' }
      ],
      aclaraciones: []
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pagada':
      case 'completado':
      case 'resuelta':
        return 'status-badge success';
      case 'autorizada':
      case 'programado':
        return 'status-badge primary';
      case 'pendiente de pago':
      case 'pendiente complemento':
      case 'pendiente por resolver':
        return 'status-badge warning';
      case 'en revisión':
      case 'en proceso':
        return 'status-badge info';
      case 'rechazada':
        return 'status-badge danger';
      default:
        return 'status-badge';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pagada':
      case 'completado':
      case 'resuelta':
        return <CheckCircle2 size={14} />;
      case 'autorizada':
      case 'programado':
        return <Clock size={14} />;
      case 'pendiente de pago':
      case 'pendiente complemento':
      case 'pendiente por resolver':
        return <AlertTriangle size={14} />;
      case 'en revisión':
      case 'en proceso':
        return <RefreshCw size={14} className="animate-spin-slow" />;
      default:
        return <Clock size={14} />;
    }
  };

  const workspaceData = data[workspace as keyof typeof data] || data.alimentos;

  // Formatting currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(val);
  };

  if (type === 'facturas') {
    const list = workspaceData.facturas;
    const filtered = list.filter(item => {
      const matchesSearch = item.folio.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.emisor.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = statusFilter === 'todos' || item.estado.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesFilter;
    });

    return (
      <div className="table-wrapper">
        <div className="table-actions-header">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Buscar por folio o emisor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-controls">
            <div className="filter-select-wrapper">
              <Filter size={16} className="filter-icon" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="todos">Todos los estatus</option>
                <option value="pagada">Pagada</option>
                <option value="autorizada">Autorizada</option>
                <option value="pendiente de pago">Pendiente de Pago</option>
                <option value="en revisión">En Revisión</option>
                <option value="rechazada">Rechazada</option>
              </select>
            </div>
            <button className="btn-primary">
              <Plus size={16} />
              <span>Cargar Factura</span>
            </button>
          </div>
        </div>

        <div className="responsive-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Folio</th>
                <th>Emisor</th>
                <th>Fecha de Emisión</th>
                <th>Monto (MXN)</th>
                <th>Estatus</th>
                <th>Archivos</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map(item => (
                  <tr key={item.id}>
                    <td className="font-semibold">{item.folio}</td>
                    <td>{item.emisor}</td>
                    <td>{item.fecha}</td>
                    <td className="font-semibold text-right">{formatCurrency(item.monto)}</td>
                    <td>
                      <span className={getStatusBadgeClass(item.estado)}>
                        {getStatusIcon(item.estado)}
                        <span>{item.estado}</span>
                      </span>
                    </td>
                    <td>
                      <div className="file-indicators">
                        <span className={`file-badge ${item.xml ? 'active' : ''}`} title="XML">XML</span>
                        <span className={`file-badge ${item.pdf ? 'active' : ''}`} title="PDF">PDF</span>
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="icon-btn-action" title="Ver Detalle"><Eye size={16} /></button>
                        <button className="icon-btn-action" title="Descargar Archivos"><Download size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="no-data-cell">No se encontraron facturas con los filtros seleccionados.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (type === 'pagos') {
    const list = [
      {
        id: '1',
        folio: 'A 249',
        compania: 'ALIMENTOS BALANCEADOS PENJAMO',
        proveedor: 'NAVARRETE ZARATE ROBERTO',
        rfc: 'NAZR800101XYZ',
        descripcion: 'INSTALACIÓN DE TUBERÍA DE 2" DE...',
        saldo: 115710.00,
        moneda: 'MXN',
        emitido: '29/06/2026',
        recibido: '29/06/2026',
        verificado: true
      },
      {
        id: '2',
        folio: 'F 1952',
        compania: 'ALIMENTOS BALANCEADOS PENJAMO',
        proveedor: 'COMERCIALIZADORA SABA',
        rfc: 'CSA951110UU4',
        descripcion: 'TRIGO',
        saldo: 9088207.00,
        moneda: 'MXN',
        emitido: '01/06/2026',
        recibido: '05/06/2026',
        verificado: true
      }
    ];

    const toggleSelectPayment = (id: string) => {
      setSelectedPaymentIds(prev =>
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      );
    };

    const toggleSelectAll = () => {
      if (selectedPaymentIds.length === list.length) {
        setSelectedPaymentIds([]);
      } else {
        setSelectedPaymentIds(list.map(i => i.id));
      }
    };

    const filtered = list.filter(item => {
      const term = searchTerm.toLowerCase();
      return (
        item.folio.toLowerCase().includes(term) ||
        item.compania.toLowerCase().includes(term) ||
        item.proveedor.toLowerCase().includes(term) ||
        item.descripcion.toLowerCase().includes(term)
      );
    });

    const modalItems = list.filter(i => selectedPaymentIds.includes(i.id));
    const activeModalItems = modalItems.length > 0 ? modalItems : [list[1]];
    const totalAutorizado = activeModalItems.reduce((acc, curr) => acc + (montoAutorizadoOverrides[curr.id] ?? curr.saldo), 0);

    return (
      <div className="table-wrapper animate-fade-in" style={{ backgroundColor: 'var(--bg-primary)', borderRadius: '12px', padding: '20px', border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
        
        {/* Top Header Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ backgroundColor: 'var(--color-blue-secondary)', padding: '8px 10px', borderRadius: '8px', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileCheck size={22} />
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Pendientes de Pago</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => {
                if (selectedPaymentIds.length === 0) setSelectedPaymentIds(['2']);
                setIsModalOpen(true);
              }}
              title="Agregar Orden de Pago"
              style={{ backgroundColor: '#0284c7', color: '#ffffff', border: 'none', borderRadius: '50%', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.15s ease', boxShadow: '0 2px 6px rgba(2, 132, 199, 0.3)' }}
            >
              <Plus size={20} />
            </button>
            <button title="Exportar / Subir" style={{ backgroundColor: '#ff7a00', color: '#ffffff', border: 'none', borderRadius: '50%', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 6px rgba(255, 122, 0, 0.3)' }}>
              <ArrowUp size={20} />
            </button>
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setIsHeaderMenuOpen(!isHeaderMenuOpen)}
                title="Acciones de tabla"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                  transition: 'all 0.2s ease',
                  height: '38px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--bg-secondary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--bg-card)';
                }}
              >
                <span>Acciones</span>
                <ChevronDown size={14} style={{ transform: isHeaderMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease', color: 'var(--text-secondary)' }} />
              </button>

              {isHeaderMenuOpen && (
                <div className="animate-fade-in" style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  right: 0,
                  backgroundColor: 'var(--bg-card)',
                  borderRadius: '8px',
                  boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--border-color)',
                  width: '200px',
                  zIndex: 100,
                  overflow: 'hidden',
                  padding: '6px 0'
                }}>
                  <button
                    onClick={() => { alert('Exportando a Excel...'); setIsHeaderMenuOpen(false); }}
                    className="dropdown-menu-item"
                    style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', display: 'block', padding: '10px 16px', fontSize: '13.5px', color: 'var(--text-primary)' }}
                  >
                    Exportar a Excel
                  </button>
                  <button
                    onClick={() => { alert('Exportando a PDF...'); setIsHeaderMenuOpen(false); }}
                    className="dropdown-menu-item"
                    style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', display: 'block', padding: '10px 16px', fontSize: '13.5px', color: 'var(--text-primary)' }}
                  >
                    Exportar a PDF
                  </button>
                  <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '4px 0' }}></div>
                  <button
                    onClick={() => { alert('Cargando CFDI...'); setIsHeaderMenuOpen(false); }}
                    className="dropdown-menu-item"
                    style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', display: 'block', padding: '10px 16px', fontSize: '13.5px', color: 'var(--text-primary)' }}
                  >
                    Cargar XML masivo
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Search & Action Buttons Bar */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
            <input
              type="text"
              placeholder="Buscar CFDIs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 16px',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                fontSize: '14px',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                outline: 'none'
              }}
            />
          </div>
          <button style={{ backgroundColor: 'var(--bg-primary)', border: '1.5px solid #ff7a00', color: '#ff7a00', borderRadius: '8px', padding: '9px 24px', fontWeight: 600, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s ease' }}>
            Buscar
          </button>
          <button style={{ backgroundColor: 'var(--bg-primary)', border: '1.5px solid #0284c7', color: '#0284c7', borderRadius: '8px', padding: '9px 24px', fontWeight: 600, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s ease' }}>
            Filtrar
          </button>
          <button onClick={() => setSearchTerm('')} title="Recargar" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0284c7', padding: '6px', display: 'flex', alignItems: 'center' }}>
            <RotateCw size={20} />
          </button>
          <button onClick={() => setSearchTerm('')} title="Limpiar" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '6px', display: 'flex', alignItems: 'center' }}>
            <XCircle size={20} />
          </button>
        </div>

        {/* Main Data Table */}
        <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
            <thead>
              {/* Main Column Header Row */}
              <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
                <th style={{ padding: '12px 14px', width: '40px' }}>
                  <input
                    type="checkbox"
                    checked={selectedPaymentIds.length === list.length}
                    onChange={toggleSelectAll}
                    style={{ cursor: 'pointer' }}
                  />
                </th>
                <th style={{ padding: '12px 14px', color: 'var(--text-primary)', fontWeight: 700, fontSize: '12.5px' }}>Serie / Folio</th>
                <th style={{ padding: '12px 14px', color: 'var(--text-primary)', fontWeight: 700, fontSize: '12.5px' }}>Compañía</th>
                <th style={{ padding: '12px 14px', color: 'var(--text-primary)', fontWeight: 700, fontSize: '12.5px' }}>Proveedor</th>
                <th style={{ padding: '12px 14px', color: 'var(--text-primary)', fontWeight: 700, fontSize: '12.5px' }}>Descripción</th>
                <th style={{ padding: '12px 14px', color: 'var(--text-primary)', fontWeight: 700, fontSize: '12.5px', textAlign: 'right' }}>Saldo</th>
                <th style={{ padding: '12px 14px', color: 'var(--text-primary)', fontWeight: 700, fontSize: '12.5px' }}>Mon.</th>
                <th style={{ padding: '12px 14px', color: 'var(--text-primary)', fontWeight: 700, fontSize: '12.5px' }}>Emitido</th>
                <th style={{ padding: '12px 14px', color: 'var(--text-primary)', fontWeight: 700, fontSize: '12.5px' }}>Recibido</th>
                <th style={{ padding: '12px 14px', width: '40px' }}></th>
              </tr>

              {/* Sub-filter Inputs Row */}
              <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)' }}>
                <th style={{ padding: '8px 14px' }}></th>
                <th style={{ padding: '8px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '2px' }}>
                    <input type="text" placeholder="Filtrar" style={{ border: 'none', background: 'transparent', fontSize: '12px', color: 'var(--text-muted)', width: '100%', outline: 'none' }} />
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>→</span>
                  </div>
                </th>
                <th style={{ padding: '8px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '2px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Filtrar</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>▼</span>
                  </div>
                </th>
                <th style={{ padding: '8px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '2px' }}>
                    <input type="text" placeholder="Filtrar" style={{ border: 'none', background: 'transparent', fontSize: '12px', color: 'var(--text-muted)', width: '100%', outline: 'none' }} />
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>→</span>
                  </div>
                </th>
                <th style={{ padding: '8px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '2px' }}>
                    <input type="text" placeholder="Filtrar" style={{ border: 'none', background: 'transparent', fontSize: '12px', color: 'var(--text-muted)', width: '100%', outline: 'none' }} />
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>→</span>
                  </div>
                </th>
                <th style={{ padding: '8px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '2px' }}>
                    <input type="text" placeholder="Filtrar" style={{ border: 'none', background: 'transparent', fontSize: '12px', color: 'var(--text-muted)', width: '100%', outline: 'none', textAlign: 'right' }} />
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '4px' }}>→</span>
                  </div>
                </th>
                <th style={{ padding: '8px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '2px' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>▼</span>
                  </div>
                </th>
                <th style={{ padding: '8px 14px' }}>
                  <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '2px' }}>
                    <input type="text" placeholder="Filtrar" style={{ border: 'none', background: 'transparent', fontSize: '12px', color: 'var(--text-muted)', width: '100%', outline: 'none' }} />
                  </div>
                </th>
                <th style={{ padding: '8px 14px' }}>
                  <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '2px' }}>
                    <input type="text" placeholder="Filtrar" style={{ border: 'none', background: 'transparent', fontSize: '12px', color: 'var(--text-muted)', width: '100%', outline: 'none' }} />
                  </div>
                </th>
                <th style={{ padding: '8px 14px' }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map(item => {
                  const isSelected = selectedPaymentIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: '1px solid var(--border-color)',
                        backgroundColor: isSelected ? 'rgba(2, 132, 199, 0.05)' : 'transparent',
                        transition: 'background-color 0.15s ease'
                      }}
                    >
                      <td style={{ padding: '12px 14px' }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectPayment(item.id)}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>
                      <td style={{ padding: '12px 14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', borderRadius: '4px', padding: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ShieldCheck size={16} style={{ color: '#10b981' }} />
                          </div>
                          <span>{item.folio}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', color: 'var(--text-secondary)', fontSize: '12px', fontWeight: 600 }}>{item.compania}</td>
                      <td style={{ padding: '12px 14px', color: '#2563eb', fontWeight: 700, fontSize: '12.5px' }}>{item.proveedor}</td>
                      <td style={{ padding: '12px 14px', color: 'var(--text-primary)', fontSize: '12px' }}>{item.descripcion}</td>
                      <td style={{ padding: '12px 14px', fontWeight: 700, color: '#0284c7', textAlign: 'right' }}>
                        ${item.saldo.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '12px 14px', color: 'var(--text-secondary)', fontWeight: 600 }}>{item.moneda}</td>
                      <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>{item.emitido}</td>
                      <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>{item.recibido}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                        <button
                          onClick={() => {
                            if (!isSelected) toggleSelectPayment(item.id);
                            setIsModalOpen(true);
                          }}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                          title="Crear orden con esta factura"
                        >
                          <MoreVertical size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={10} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No se encontraron coincidencias para la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '20px', marginTop: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Registros por página:</span>
            <select style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '13px', cursor: 'pointer' }}>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>

          <span>1 - {filtered.length} de {filtered.length}</span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button disabled style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'not-allowed', padding: '4px' }}>&lt;</button>
            <span style={{ fontWeight: 700, color: 'var(--text-primary)', padding: '0 4px' }}>1</span>
            <button disabled style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'not-allowed', padding: '4px' }}>&gt;</button>
          </div>
        </div>

        {/* Modal: Crear orden de pago */}
        {isModalOpen && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            backdropFilter: 'blur(3px)'
          }}>
            <div className="animate-scale-up" style={{
              backgroundColor: 'var(--bg-primary)',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '960px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              border: '1px solid var(--border-color)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '92vh'
            }}>
              
              {/* Modal Header Bar */}
              <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ backgroundColor: '#0284c7', padding: '9px 11px', borderRadius: '8px', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CreditCard size={22} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: 0, lineHeight: 1.2 }}>Crear orden de pago</h3>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.5px' }}>FECHA PROGRAMADA: 16/07/2026</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button title="Agregar ítem" style={{ backgroundColor: '#0284c7', color: '#ffffff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 6px rgba(2, 132, 199, 0.3)' }}>
                    <Plus size={18} />
                  </button>
                  <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '20px', padding: '4px' }}>
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div style={{ padding: '24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '22px' }}>
                
                {/* Form Fields: Título and Fecha programada */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div style={{ position: 'relative' }}>
                    <fieldset style={{ border: '1.5px solid #0284c7', borderRadius: '8px', padding: '4px 12px 8px 12px', margin: 0 }}>
                      <legend style={{ fontSize: '11px', fontWeight: 700, color: '#0284c7', padding: '0 4px' }}>Título *</legend>
                      <input
                        type="text"
                        value={modalTitle}
                        onChange={(e) => setModalTitle(e.target.value)}
                        placeholder="Completa este campo"
                        style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', fontSize: '14px', color: 'var(--text-primary)' }}
                      />
                    </fieldset>
                  </div>

                  <div style={{ position: 'relative' }}>
                    <fieldset style={{ border: '1px solid var(--border-color)', borderRadius: '8px', padding: '4px 12px 8px 12px', margin: 0 }}>
                      <legend style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', padding: '0 4px' }}>Fecha programada *</legend>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <input
                          type="text"
                          value={modalFechaProg}
                          onChange={(e) => setModalFechaProg(e.target.value)}
                          style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', fontSize: '14px', color: 'var(--text-primary)' }}
                        />
                        <Calendar size={18} style={{ color: 'var(--text-muted)' }} />
                      </div>
                    </fieldset>
                  </div>
                </div>

                {/* Selected Items Table */}
                <div style={{ border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                        <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', fontSize: '12.5px' }}>Comprobante</th>
                        <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', fontSize: '12.5px' }}>Proveedor</th>
                        <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'right', fontSize: '12.5px' }}>Importes</th>
                        <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'right', fontSize: '12.5px' }}>Monto autorizado</th>
                        <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'right', fontSize: '12.5px' }}>Monto en moneda de pago</th>
                        <th style={{ padding: '12px 16px', width: '60px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeModalItems.map((item) => (
                        <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '16px' }}>
                            <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '14px' }}>{item.folio}</div>
                            <div style={{ color: '#db2777', fontWeight: 600, fontSize: '12px', marginTop: '2px' }}>{item.descripcion}</div>
                            <div style={{ color: '#3b82f6', fontSize: '10.5px', marginTop: '2px', fontFamily: 'monospace' }}>F379B34D-E3FA-43FF-9533-86CE775ACE22</div>
                          </td>
                          <td style={{ padding: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                              <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', borderRadius: '4px', padding: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <ShieldCheck size={16} style={{ color: '#10b981' }} />
                              </div>
                            </div>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '12.5px', width: '180px', lineHeight: 1.3 }}>{item.proveedor}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{item.rfc}</div>
                          </td>
                          <td style={{ padding: '16px', textAlign: 'right' }}>
                            <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '14px' }}>
                              ${item.saldo.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                            </div>
                            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                              S - ${item.saldo.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                            </div>
                            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                              P - $ 0.00 MXN
                            </div>
                          </td>
                          <td style={{ padding: '16px', textAlign: 'right', fontWeight: 800, color: '#b45309', fontSize: '14px' }}>
                            ${(montoAutorizadoOverrides[item.id] ?? item.saldo).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                          </td>
                          <td style={{ padding: '16px', textAlign: 'right', fontWeight: 800, color: '#b45309', fontSize: '14px' }}>
                            ${(montoAutorizadoOverrides[item.id] ?? item.saldo).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                          </td>
                          <td style={{ padding: '16px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
                              <button
                                onClick={() => {
                                  setEditingPaymentItem(item);
                                  setModalMontoAutorizado(montoAutorizadoOverrides[item.id] ?? item.saldo);
                                  setIsInfoPagoModalOpen(true);
                                }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                                title="Editar"
                              >
                                <Pencil size={16} />
                              </button>
                              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} title="Eliminar">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Bottom Section: Comentarios & Total autorizado */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', flexWrap: 'wrap', gap: '16px' }}>
                  <div style={{ flex: 1, minWidth: '280px', maxWidth: '440px' }}>
                    <textarea
                      placeholder="Comentarios"
                      value={modalComentarios}
                      onChange={(e) => setModalComentarios(e.target.value)}
                      rows={3}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: 'var(--bg-primary)',
                        color: 'var(--text-primary)',
                        outline: 'none',
                        resize: 'vertical'
                      }}
                    ></textarea>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontSize: '15px', color: 'var(--text-primary)', fontWeight: 600 }}>
                      Total autorizado (MXN)
                    </span>
                    <span style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)' }}>
                      ${totalAutorizado.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

              </div>

              {/* Modal Footer Actions */}
              <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px', backgroundColor: 'var(--bg-secondary)' }}>
                <button
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#0284c7',
                    fontWeight: 600,
                    fontSize: '14px',
                    cursor: 'pointer',
                    padding: '8px 16px'
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    alert('Orden de pago registrada con éxito.');
                  }}
                  style={{
                    backgroundColor: '#0284c7',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px 26px',
                    fontWeight: 700,
                    fontSize: '14px',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(2, 132, 199, 0.3)'
                  }}
                >
                  Registrar
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Modal: Información de pago (Nested/Inner modal) */}
        {isInfoPagoModalOpen && editingPaymentItem && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1100,
            padding: '20px',
            backdropFilter: 'blur(2px)'
          }}>
            <div className="animate-scale-up" style={{
              backgroundColor: 'var(--bg-primary)',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '520px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--border-color)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}>
              {/* Header */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Información de pago</h4>
              </div>

              {/* Body */}
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Saldo and Total en comprobante */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>Saldo</span>
                    <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                      ${editingPaymentItem.saldo.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>Total en comprobante</span>
                    <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                      ${editingPaymentItem.saldo.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                    </span>
                  </div>
                </div>

                {/* Monto autorizado input */}
                <div style={{ position: 'relative' }}>
                  <fieldset style={{ border: '1.5px solid #0284c7', borderRadius: '8px', padding: '4px 12px 8px 12px', margin: 0 }}>
                    <legend style={{ fontSize: '11px', fontWeight: 700, color: '#0284c7', padding: '0 4px' }}>Monto autorizado MXN *</legend>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <input
                        type="number"
                        value={modalMontoAutorizado}
                        onChange={(e) => setModalMontoAutorizado(Number(e.target.value))}
                        style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', fontSize: '14px', color: 'var(--text-primary)', fontWeight: 600 }}
                      />
                      <div style={{ display: 'flex', flexDirection: 'column', color: 'var(--text-muted)', fontSize: '8px', lineHeight: 1.1, cursor: 'pointer', userSelect: 'none' }}>
                        <span onClick={() => setModalMontoAutorizado(prev => prev + 1)}>▲</span>
                        <span onClick={() => setModalMontoAutorizado(prev => Math.max(0, prev - 1))}>▼</span>
                      </div>
                    </div>
                  </fieldset>
                </div>

                {/* Seleccione una moneda select */}
                <div style={{ position: 'relative' }}>
                  <fieldset style={{ border: '1px solid var(--border-color)', borderRadius: '8px', padding: '4px 12px 8px 12px', margin: 0 }}>
                    <legend style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', padding: '0 4px' }}>Seleccione una moneda</legend>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <select
                        value={modalMonedaSeleccionada}
                        onChange={(e) => setModalMonedaSeleccionada(e.target.value)}
                        style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', fontSize: '14px', color: 'var(--text-primary)', appearance: 'none', cursor: 'pointer' }}
                      >
                        <option value="MXN - Peso Mexicano">MXN - Peso Mexicano</option>
                        <option value="USD - Dólar Americano">USD - Dólar Americano</option>
                        <option value="EUR - Euro">EUR - Euro</option>
                      </select>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', pointerEvents: 'none' }}>▼</span>
                    </div>
                  </fieldset>
                </div>
              </div>

              {/* Footer */}
              <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-secondary)' }}>
                <button
                  onClick={() => setIsInfoPagoModalOpen(false)}
                  style={{
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    color: 'var(--text-secondary)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '8px 20px',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                  }}
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    setMontoAutorizadoOverrides(prev => ({
                      ...prev,
                      [editingPaymentItem.id]: modalMontoAutorizado
                    }));
                    setIsInfoPagoModalOpen(false);
                  }}
                  style={{
                    backgroundColor: '#0284c7',
                    border: 'none',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: '8px 24px',
                    boxShadow: '0 2px 4px rgba(2, 132, 199, 0.2)'
                  }}
                >
                  Aceptar
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  // Aclaraciones Table
  const list = workspaceData.aclaraciones;
  const filtered = list.filter(item => {
    const matchesSearch = item.folioAcl.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.relacionado.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.motivo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'todos' || item.estado.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="table-wrapper">
      <div className="table-actions-header">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Buscar por folio, factura o motivo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-controls">
          <div className="filter-select-wrapper">
            <Filter size={16} className="filter-icon" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="todos">Todos los estatus</option>
              <option value="pendiente por resolver">Pendientes</option>
              <option value="en proceso">En Proceso</option>
              <option value="resuelta">Resuelta</option>
            </select>
          </div>
          <button className="btn-primary">
            <Plus size={16} />
            <span>Nueva Aclaración</span>
          </button>
        </div>
      </div>

      <div className="responsive-table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Folio Aclaración</th>
              <th>Relacionado Con</th>
              <th>Fecha de Solicitud</th>
              <th>Motivo / Descripción</th>
              <th>Estatus</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? (
              filtered.map(item => (
                <tr key={item.id}>
                  <td className="font-semibold">{item.folioAcl}</td>
                  <td>{item.relacionado}</td>
                  <td>{item.fecha}</td>
                  <td>{item.motivo}</td>
                  <td>
                    <span className={getStatusBadgeClass(item.estado)}>
                      {getStatusIcon(item.estado)}
                      <span>{item.estado}</span>
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-accent-sm-outline">Responder</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="no-data-cell">No se encontraron aclaraciones registradas.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
