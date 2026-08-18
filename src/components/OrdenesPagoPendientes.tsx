import React, { useState } from 'react';
import { PlusSquare, MoreVertical, RotateCw, ChevronLeft, ChevronRight, ArrowRight, ArrowLeft, Send, ShieldCheck, ExternalLink, Pencil, Landmark, CreditCard, ThumbsDown, Calendar, Paperclip, ChevronDown, Plus, Download } from 'lucide-react';

interface OrdenPagoItem {
  id: string;
  noOrden: string;
  compania: string;
  titulo: string;
  fechaProgramada?: string;
  ejecutor?: string;
  estatus?: string;
}

interface ComprobanteOrden {
  id: string;
  folio: string;
  descripcion: string;
  codigoExt?: string;
  uuid?: string;
  proveedor: string;
  rfcProveedor: string;
  verificado: boolean;
  montoTotal: string;
  saldo: string;
  pagado: string;
  montoAutorizado: string;
  montoMonedaPago: string;
}

interface OrdenesPagoPendientesProps {
  workspace?: string;
}

export const OrdenesPagoPendientes: React.FC<OrdenesPagoPendientesProps> = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [estatusFilter, setEstatusFilter] = useState('');
  const [filterNoOrden, setFilterNoOrden] = useState('');
  const [filterCompania, setFilterCompania] = useState('');
  const [filterTitulo, setFilterTitulo] = useState('');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(20);

  // Selected Order for Detail View
  const [selectedOrder, setSelectedOrder] = useState<OrdenPagoItem | null>(null);
  const [activeDetailTab, setActiveDetailTab] = useState<'detalles' | 'pagos' | 'bitacora'>('detalles');
  const [isSendModalOpen, setIsSendModalOpen] = useState<boolean>(false);
  const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState<boolean>(false);
  const [isLeftHeaderMenuOpen, setIsLeftHeaderMenuOpen] = useState<boolean>(false);
  const [comentariosText, setComentariosText] = useState<string>('');

  // Modal: Pagar todos los comprobantes pendientes
  const [isPagarPendientesModalOpen, setIsPagarPendientesModalOpen] = useState<boolean>(false);
  const [formPagar, setFormPagar] = useState({
    cuentaOrigen: '',
    fechaEjecucion: '16/07/2026',
    tipoOperacion: '',
    numeroReferencia: '',
    comprobanteBancario: '',
    comentarios: ''
  });

  const initialData: OrdenPagoItem[] = [
    {
      id: '1',
      noOrden: '783',
      compania: 'ALIMENTOS BALANCEADOS PENJAMO',
      titulo: 'PAGOS DEL 16.07.26 USD',
      fechaProgramada: '16/07/2026',
      ejecutor: 'Diana Estefanía Hernández Solis',
      estatus: 'Por enviar a ejecución'
    },
    {
      id: '2',
      noOrden: '784',
      compania: 'ALIMENTOS BALANCEADOS PENJAMO',
      titulo: 'PAGOS DEL 16.07.26 - MXN',
      fechaProgramada: '16/07/2026',
      ejecutor: 'Diana Estefanía Hernández Solis',
      estatus: 'Por enviar a ejecución'
    },
    {
      id: '3',
      noOrden: '785',
      compania: 'ALIMENTOS BALANCEADOS PENJAMO',
      titulo: 'PAGO COMERCIALIZADORA SABA 16.07.26 ejemplo de pago',
      fechaProgramada: '16/07/2026',
      ejecutor: 'Diana Estefanía Hernández Solis',
      estatus: 'Por enviar a ejecución'
    }
  ];

  // Mock Comprobantes data for the detail view
  const sampleComprobantes: ComprobanteOrden[] = [
    {
      id: '1',
      folio: 'A 89434',
      descripcion: 'LUCTAROM EQUINO MANZ.VERDE',
      codigoExt: '62374Z',
      uuid: '19577177-3754-4663-8077-AB3BABB11731',
      proveedor: 'LUCTA MEXICANA',
      rfcProveedor: 'LME650630V75',
      verificado: true,
      montoTotal: '$ 1,044.00 USD',
      saldo: 'S - $ 1,044.00 USD',
      pagado: 'P - $ 0.00 USD',
      montoAutorizado: '$ 1,044.00 USD',
      montoMonedaPago: '$ 1,044.00 USD'
    },
    {
      id: '2',
      folio: '37083',
      descripcion: '-',
      codigoExt: '',
      uuid: '',
      proveedor: 'COMMODITY & INGREDIENT HEDGING LLC',
      rfcProveedor: 'XEXX010101000',
      verificado: true,
      montoTotal: '$ 1,000.00 USD',
      saldo: 'S - $ 1,000.00 USD',
      pagado: 'P - $ 0.00 USD',
      montoAutorizado: '$ 1,000.00 USD',
      montoMonedaPago: '$ 1,000.00 USD'
    },
    {
      id: '3',
      folio: '3091897772',
      descripcion: 'PASTA DE SOYA',
      codigoExt: '',
      uuid: '84920194-9102-4821-9921-CC104920491A',
      proveedor: 'PROTEINAS Y OLEICOS',
      rfcProveedor: 'POL911024K7A',
      verificado: true,
      montoTotal: '$ 16,723.54 USD',
      saldo: 'S - $ 16,723.54 USD',
      pagado: 'P - $ 0.00 USD',
      montoAutorizado: '$ 16,723.54 USD',
      montoMonedaPago: '$ 16,723.54 USD'
    }
  ];

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedItems(initialData.map(item => item.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (id: string) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter(item => item !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  const filteredData = initialData.filter(item => {
    const matchesSearch = searchTerm === '' ||
      item.noOrden.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.compania.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.titulo.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesNoOrden = filterNoOrden === '' || item.noOrden.toLowerCase().includes(filterNoOrden.toLowerCase());
    const matchesCompania = filterCompania === '' || item.compania.toLowerCase().includes(filterCompania.toLowerCase());
    const matchesTitulo = filterTitulo === '' || item.titulo.toLowerCase().includes(filterTitulo.toLowerCase());

    return matchesSearch && matchesNoOrden && matchesCompania && matchesTitulo;
  });

  // DETAIL VIEW WHEN AN ORDER IS SELECTED
  if (selectedOrder) {
    return (
      <div className="calendar-card animate-fade-in" style={{ padding: '24px', borderRadius: '12px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
        {/* Top Navigation & Order Title Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
            <button
              onClick={() => setSelectedOrder(null)}
              title="Volver a órdenes de pago pendientes"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-primary)',
                padding: '4px',
                marginTop: '2px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ArrowLeft size={22} />
            </button>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                {selectedOrder.titulo}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  FECHA PROGRAMADA: <strong style={{ color: 'var(--color-blue-secondary)' }}>{selectedOrder.fechaProgramada || '16/07/2026'}</strong>
                </span>
                <span style={{
                  fontSize: '12px',
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-muted)',
                  padding: '3px 12px',
                  borderRadius: '16px',
                  border: '1px solid var(--border-color)',
                  fontWeight: 500
                }}>
                  {selectedOrder.estatus || 'Por enviar a ejecución'}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Paperplane / Send Button */}
            <button
              onClick={() => setIsSendModalOpen(true)}
              title="Enviar a ejecución"
              style={{
                backgroundColor: '#1e56a0',
                color: '#ffffff',
                border: 'none',
                borderRadius: '50%',
                width: '42px',
                height: '42px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 4px 10px rgba(30, 86, 160, 0.3)',
                transition: 'all 0.2s ease'
              }}
            >
              <Send size={18} style={{ transform: 'translateX(-1px)' }} />
            </button>
            {/* Actions Dropdown Menu */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setIsHeaderMenuOpen(!isHeaderMenuOpen)}
                title="Acciones de orden de pago"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                  transition: 'all 0.2s ease',
                  height: '42px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--bg-secondary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--bg-card)';
                }}
              >
                <span>Acciones</span>
                <ChevronDown size={16} style={{ transform: isHeaderMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease', color: 'var(--text-secondary)' }} />
              </button>

              {/* Context Menu Dropdown */}
              {isHeaderMenuOpen && (
                <div className="animate-fade-in" style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  right: 0,
                  backgroundColor: 'var(--bg-card)',
                  borderRadius: '8px',
                  boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--border-color)',
                  width: '240px',
                  zIndex: 100,
                  overflow: 'hidden',
                  padding: '6px 0'
                }}>
                  <button
                    onClick={() => { alert('Editar orden de pago'); setIsHeaderMenuOpen(false); }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      width: '100%',
                      padding: '10px 16px',
                      border: 'none',
                      background: 'none',
                      color: 'var(--text-primary)',
                      fontSize: '13.5px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Pencil size={16} style={{ color: '#0284c7' }} />
                    <span>Editar orden de pago</span>
                  </button>

                  <button
                    onClick={() => { alert('Generando archivo de pago...'); setIsHeaderMenuOpen(false); }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      width: '100%',
                      padding: '10px 16px',
                      border: 'none',
                      background: 'none',
                      color: 'var(--text-primary)',
                      fontSize: '13.5px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Landmark size={16} style={{ color: '#10b981' }} />
                    <span>Generar archivo de pago</span>
                  </button>

                  <button
                    onClick={() => { setIsPagarPendientesModalOpen(true); setIsHeaderMenuOpen(false); }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      width: '100%',
                      padding: '10px 16px',
                      border: 'none',
                      background: 'none',
                      color: 'var(--text-primary)',
                      fontSize: '13.5px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <CreditCard size={16} style={{ color: '#f59e0b' }} />
                    <span>Pagar todos los pendientes</span>
                  </button>

                  <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '4px 0' }}></div>

                  <button
                    onClick={() => { alert('Orden de pago rechazada.'); setIsHeaderMenuOpen(false); }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      width: '100%',
                      padding: '10px 16px',
                      border: 'none',
                      background: 'none',
                      color: 'var(--color-red-dot)',
                      fontSize: '13.5px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-red-light)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <ThumbsDown size={16} style={{ color: 'var(--color-red-dot)' }} />
                    <span>Rechazar orden de pago</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tab Navigation: DETALLES | PAGOS | BITÁCORA */}
        <div style={{ display: 'flex', gap: '32px', borderBottom: '1px solid var(--border-color)', marginBottom: '24px' }}>
          <button
            onClick={() => setActiveDetailTab('detalles')}
            style={{
              padding: '12px 0',
              background: 'none',
              border: 'none',
              borderBottom: activeDetailTab === 'detalles' ? '3px solid #3b82f6' : '3px solid transparent',
              color: activeDetailTab === 'detalles' ? '#3b82f6' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            DETALLES
          </button>
          <button
            onClick={() => setActiveDetailTab('pagos')}
            style={{
              padding: '12px 0',
              background: 'none',
              border: 'none',
              borderBottom: activeDetailTab === 'pagos' ? '3px solid #3b82f6' : '3px solid transparent',
              color: activeDetailTab === 'pagos' ? '#3b82f6' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            PAGOS
          </button>
          <button
            onClick={() => setActiveDetailTab('bitacora')}
            style={{
              padding: '12px 0',
              background: 'none',
              border: 'none',
              borderBottom: activeDetailTab === 'bitacora' ? '3px solid #3b82f6' : '3px solid transparent',
              color: activeDetailTab === 'bitacora' ? '#3b82f6' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            BITÁCORA
          </button>
        </div>

        {activeDetailTab === 'detalles' && (
          <div>
            {/* Banner Notice Box (Yellowish light card) */}
            <div style={{
              backgroundColor: '#fffbeb',
              border: '1px solid #fef3c7',
              borderRadius: '12px',
              padding: '18px 22px',
              marginBottom: '28px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)'
            }}>
              <div style={{ fontSize: '13px', color: '#92400e', fontWeight: 600, marginBottom: '4px' }}>
                Ejecución de orden de pago
              </div>
              <div style={{ fontSize: '14px', color: '#451a03', fontWeight: 700 }}>
                {selectedOrder.ejecutor || 'Diana Estefanía Hernández Solis'} <span style={{ fontWeight: 500, marginLeft: '8px' }}>{selectedOrder.fechaProgramada || '16/07/2026'}</span>
              </div>
            </div>

            {/* Section Header */}
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' }}>
              Comprobantes para la orden de pago
            </h3>

            {/* Comprobantes Table */}
            <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', width: '260px' }}>
                      Comprobante
                    </th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', width: '260px' }}>
                      Proveedor
                    </th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'right', width: '180px' }}>
                      Importes
                    </th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'right', width: '160px' }}>
                      Monto autorizado
                    </th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'right', width: '180px' }}>
                      Monto en moneda de pago
                    </th>
                    <th style={{ padding: '12px 16px', width: '40px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {sampleComprobantes.map((comp) => (
                    <tr key={comp.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      {/* Comprobante Column */}
                      <td style={{ padding: '16px', verticalAlign: 'top' }}>
                        <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '14px', marginBottom: '4px' }}>
                          {comp.folio}
                        </div>
                        {comp.descripcion && comp.descripcion !== '-' && (
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '2px' }}>
                            {comp.descripcion}
                          </div>
                        )}
                        {comp.codigoExt && (
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>
                            {comp.codigoExt}
                          </div>
                        )}
                        {comp.uuid && (
                          <div style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                            {comp.uuid}
                          </div>
                        )}
                      </td>

                      {/* Proveedor Column */}
                      <td style={{ padding: '16px', verticalAlign: 'top' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                          <div style={{ color: '#10b981', marginTop: '2px' }}>
                            <ShieldCheck size={18} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 800, color: '#2563eb', fontSize: '13px', lineHeight: 1.3 }}>
                              {comp.proveedor}
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, marginTop: '2px' }}>
                              {comp.rfcProveedor}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Importes Column */}
                      <td style={{ padding: '16px', textAlign: 'right', verticalAlign: 'top' }}>
                        <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '14px', marginBottom: '4px' }}>
                          {comp.montoTotal}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
                          {comp.saldo}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
                          {comp.pagado}
                        </div>
                      </td>

                      {/* Monto Autorizado Column */}
                      <td style={{ padding: '16px', textAlign: 'right', verticalAlign: 'top', fontWeight: 700, color: '#1e56a0', fontSize: '14px' }}>
                        {comp.montoAutorizado}
                      </td>

                      {/* Monto en Moneda de Pago Column */}
                      <td style={{ padding: '16px', textAlign: 'right', verticalAlign: 'top', fontWeight: 700, color: '#1e56a0', fontSize: '14px' }}>
                        {comp.montoMonedaPago}
                      </td>

                      {/* Actions Column */}
                      <td style={{ padding: '16px', textAlign: 'center', verticalAlign: 'top' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                          <button
                            title="Ver pago"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0284c7', padding: '2px' }}
                          >
                            <CreditCard size={18} />
                          </button>
                          <button
                            title="Más opciones"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}
                          >
                            <MoreVertical size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Row: Comentarios & Total Autorizado */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '24px', flexWrap: 'wrap', gap: '20px' }}>
              <div style={{ flex: '1 1 300px', maxWidth: '450px' }}>
                <input
                  type="text"
                  placeholder="Comentarios"
                  value={comentariosText}
                  onChange={(e) => setComentariosText(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-primary)',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '16px' }}>
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#374151' }}>
                  Total autorizado (MXN)
                </span>
                <span style={{ fontSize: '20px', fontWeight: 800, color: '#111827' }}>
                  $ 1,000,000.00
                </span>
              </div>
            </div>
          </div>
        )}

        {activeDetailTab === 'pagos' && (
          <div style={{ padding: '30px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
            Módulo de Pagos asociados a esta orden de pago.
          </div>
        )}

        {/* Modal: Pagar todos los comprobantes pendientes */}
        {isPagarPendientesModalOpen && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '20px',
            backdropFilter: 'blur(2px)'
          }}>
            <div className="animate-fade-in" style={{
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              width: '100%',
              maxWidth: '560px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              border: '1px solid #e5e7eb'
            }}>
              {/* Modal Header */}
              <div style={{
                backgroundColor: '#f9fafb',
                padding: '16px 24px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                <h3 style={{
                  margin: 0,
                  fontSize: '16px',
                  fontWeight: 600,
                  color: '#374151'
                }}>
                  Pagar todos los comprobantes pendientes
                </h3>
              </div>

              {/* Modal Body */}
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <p style={{
                  margin: 0,
                  fontSize: '14px',
                  color: '#374151',
                  lineHeight: 1.5
                }}>
                  El sistema marcará como pagados 1 comprobantes pendientes de pago por un total de <strong>$ 1,000,000.00 MXN .</strong>
                </p>

                {/* Form Field 1: Cuenta de origen * */}
                <div style={{ position: 'relative' }}>
                  <label style={{
                    position: 'absolute',
                    top: '-8px',
                    left: '12px',
                    backgroundColor: '#ffffff',
                    padding: '0 4px',
                    fontSize: '11px',
                    color: '#6b7280',
                    fontWeight: 500,
                    zIndex: 1
                  }}>
                    Cuenta de origen *
                  </label>
                  <select
                    value={formPagar.cuentaOrigen}
                    onChange={(e) => setFormPagar({ ...formPagar, cuentaOrigen: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px',
                      backgroundColor: '#ffffff',
                      color: '#374151',
                      outline: 'none',
                      appearance: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">---</option>
                    <option value="bbva">BBVA BANCOMER - MONEDA NACIONAL (CTA. 4029)</option>
                    <option value="banamex">BANAMEX - EMPRESARIAL (CTA. 8192)</option>
                    <option value="santander">SANTANDER - OPERATIVA (CTA. 1042)</option>
                  </select>
                  <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#6b7280', fontSize: '10px' }}>▼</div>
                </div>

                {/* Form Field 2: Fecha de ejecución de pago * */}
                <div style={{ position: 'relative' }}>
                  <label style={{
                    position: 'absolute',
                    top: '-8px',
                    left: '12px',
                    backgroundColor: '#ffffff',
                    padding: '0 4px',
                    fontSize: '11px',
                    color: '#6b7280',
                    fontWeight: 500,
                    zIndex: 1
                  }}>
                    Fecha de ejecución de pago *
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                    <input
                      type="text"
                      value={formPagar.fechaEjecucion}
                      onChange={(e) => setFormPagar({ ...formPagar, fechaEjecucion: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '14px',
                        backgroundColor: '#ffffff',
                        color: '#374151',
                        outline: 'none'
                      }}
                    />
                    <Calendar size={18} style={{ position: 'absolute', right: '14px', color: '#6b7280', pointerEvents: 'none' }} />
                  </div>
                </div>

                {/* Form Field 3: Tipo de operación * */}
                <div style={{ position: 'relative' }}>
                  <label style={{
                    position: 'absolute',
                    top: '-8px',
                    left: '12px',
                    backgroundColor: '#ffffff',
                    padding: '0 4px',
                    fontSize: '11px',
                    color: '#6b7280',
                    fontWeight: 500,
                    zIndex: 1
                  }}>
                    Tipo de operación *
                  </label>
                  <select
                    value={formPagar.tipoOperacion}
                    onChange={(e) => setFormPagar({ ...formPagar, tipoOperacion: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px',
                      backgroundColor: '#ffffff',
                      color: '#374151',
                      outline: 'none',
                      appearance: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">---</option>
                    <option value="spei">03 - Transferencia electrónica de fondos (SPEI)</option>
                    <option value="cheque">02 - Cheque nominativo</option>
                    <option value="efectivo">01 - Efectivo</option>
                  </select>
                  <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#6b7280', fontSize: '10px' }}>▼</div>
                </div>

                {/* Form Field 4: Número de referencia * */}
                <div>
                  <input
                    type="text"
                    placeholder="Número de referencia *"
                    value={formPagar.numeroReferencia}
                    onChange={(e) => setFormPagar({ ...formPagar, numeroReferencia: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px',
                      backgroundColor: '#ffffff',
                      color: '#374151',
                      outline: 'none'
                    }}
                  />
                </div>

                {/* Form Field 5: Comprobante bancario de pago (opcional) */}
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Comprobante bancario de pago (opcional)"
                    value={formPagar.comprobanteBancario}
                    onChange={(e) => setFormPagar({ ...formPagar, comprobanteBancario: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 40px 12px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px',
                      backgroundColor: '#ffffff',
                      color: '#374151',
                      outline: 'none'
                    }}
                  />
                  <Paperclip size={18} style={{ position: 'absolute', right: '14px', color: '#6b7280', cursor: 'pointer' }} />
                </div>

                {/* Form Field 6: Comentarios */}
                <div>
                  <input
                    type="text"
                    placeholder="Comentarios"
                    value={formPagar.comentarios}
                    onChange={(e) => setFormPagar({ ...formPagar, comentarios: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px',
                      backgroundColor: '#ffffff',
                      color: '#374151',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div style={{
                padding: '16px 24px',
                borderTop: '1px solid #e5e7eb',
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '16px'
              }}>
                <button
                  onClick={() => setIsPagarPendientesModalOpen(false)}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#0284c7',
                    cursor: 'pointer',
                    padding: '8px 16px'
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    setIsPagarPendientesModalOpen(false);
                    alert('Se han ejecutado y marcado como pagados todos los comprobantes pendientes.');
                  }}
                  style={{
                    backgroundColor: '#38bdf8',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '10px 24px',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#ffffff',
                    cursor: 'pointer',
                    boxShadow: '0 2px 4px rgba(2, 132, 199, 0.2)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  Ejecutar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Enviar a ejecución */}
        {isSendModalOpen && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '20px',
            backdropFilter: 'blur(2px)'
          }}>
            <div className="animate-fade-in" style={{
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              width: '100%',
              maxWidth: '440px',
              overflow: 'hidden',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              border: '1px solid #e5e7eb'
            }}>
              {/* Header */}
              <div style={{
                backgroundColor: '#f9fafb',
                padding: '16px 20px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                <h3 style={{
                  margin: 0,
                  fontSize: '16px',
                  fontWeight: 600,
                  color: '#1f2937'
                }}>
                  Enviar a ejecución
                </h3>
              </div>

              {/* Body */}
              <div style={{ padding: '24px 20px 20px 20px' }}>
                <p style={{
                  margin: '0 0 12px 0',
                  fontSize: '14px',
                  color: '#374151',
                  lineHeight: 1.5
                }}>
                  La orden de pago no podrá modificarse al solicitar su ejecución.
                </p>
                <p style={{
                  margin: 0,
                  fontSize: '14px',
                  color: '#374151',
                  fontWeight: 500
                }}>
                  ¿Deseas continuar?
                </p>
              </div>

              {/* Footer / Buttons */}
              <div style={{
                padding: '16px 20px',
                borderTop: '1px solid #e5e7eb',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <button
                  onClick={() => setIsSendModalOpen(false)}
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    padding: '8px 20px',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#374151',
                    cursor: 'pointer',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    setIsSendModalOpen(false);
                    if (selectedOrder) {
                      selectedOrder.estatus = 'En ejecución';
                    }
                    alert('La orden de pago ha sido enviada a ejecución.');
                  }}
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1.5px solid #3b82f6',
                    borderRadius: '6px',
                    padding: '8px 24px',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#2563eb',
                    cursor: 'pointer',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                    transition: 'all 0.15s ease'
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

  // TABLE VIEW OF ALL PENDING ORDERS
  return (
    <div className="calendar-card animate-fade-in" style={{ padding: '24px', borderRadius: '12px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
      {/* Header with icon, title and menu */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            backgroundColor: '#1e56a0',
            color: '#ffffff',
            borderRadius: '6px',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <PlusSquare size={22} />
          </div>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
            Órdenes de pago pendientes
          </h2>
        </div>
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setIsLeftHeaderMenuOpen(!isLeftHeaderMenuOpen)}
            title="Opciones de listado"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              cursor: 'pointer',
              boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#1e56a0';
              e.currentTarget.style.color = '#1e56a0';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-color)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
          >
            <span>Acciones</span>
            <ChevronDown size={16} />
          </button>

          {isLeftHeaderMenuOpen && (
            <div className="animate-fade-in" style={{
              position: 'absolute',
              top: 'calc(100% + 4px)',
              right: 0,
              backgroundColor: 'var(--bg-card)',
              borderRadius: '8px',
              boxShadow: 'var(--shadow-lg)',
              border: '1px solid var(--border-color)',
              width: '180px',
              zIndex: 100,
              overflow: 'hidden',
              padding: '6px 0'
            }}>
              <button
                onClick={() => { alert('Crear nueva orden de pago'); setIsLeftHeaderMenuOpen(false); }}
                className="dropdown-menu-item"
                style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '13.5px', color: 'var(--text-primary)' }}
              >
                <Plus size={16} style={{ color: '#0284c7' }} />
                <span>Crear nueva orden</span>
              </button>
              <button
                onClick={() => { alert('Actualizando lista...'); setIsLeftHeaderMenuOpen(false); }}
                className="dropdown-menu-item"
                style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '13.5px', color: 'var(--text-primary)' }}
              >
                <RotateCw size={16} style={{ color: '#10b981' }} />
                <span>Actualizar lista</span>
              </button>
              <button
                onClick={() => { alert('Exportando listado a Excel...'); setIsLeftHeaderMenuOpen(false); }}
                className="dropdown-menu-item"
                style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '13.5px', color: 'var(--text-primary)' }}
              >
                <Download size={16} style={{ color: '#f59e0b' }} />
                <span>Exportar listado</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Control Bar: Search input, Estatus select, Buscar button, Refresh icon */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 300px', position: 'relative' }}>
          <input
            type="text"
            placeholder="Buscar CFDIs"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              fontSize: '14px',
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              outline: 'none'
            }}
          />
        </div>

        <div style={{ width: '180px' }}>
          <select
            value={estatusFilter}
            onChange={(e) => setEstatusFilter(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              fontSize: '14px',
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-secondary)',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="">Estatus</option>
            <option value="pendiente">Pendiente</option>
            <option value="revision">En Revisión</option>
          </select>
        </div>

        <button
          style={{
            backgroundColor: 'transparent',
            border: '1.5px solid #f97316',
            color: '#f97316',
            borderRadius: '8px',
            padding: '10px 24px',
            fontWeight: 600,
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          Buscar
        </button>

        <button
          onClick={() => {
            setSearchTerm('');
            setEstatusFilter('');
            setFilterNoOrden('');
            setFilterCompania('');
            setFilterTitulo('');
          }}
          title="Refrescar"
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            color: '#3b82f6',
            cursor: 'pointer',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <RotateCw size={20} />
        </button>
      </div>

      {/* Table Container */}
      <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
          <thead>
            {/* Header Row */}
            <tr style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '12px 16px', width: '40px', borderRight: '1px solid var(--border-color)' }}>
                <input
                  type="checkbox"
                  checked={selectedItems.length === initialData.length && initialData.length > 0}
                  onChange={handleSelectAll}
                />
              </th>
              <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', borderRight: '1px solid var(--border-color)', width: '180px' }}>
                No. Orden
              </th>
              <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', borderRight: '1px solid var(--border-color)', width: '250px' }}>
                Compañía
              </th>
              <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', borderRight: '1px solid var(--border-color)' }}>
                Título
              </th>
              <th style={{ padding: '12px 16px', width: '40px' }}></th>
            </tr>

            {/* Filter Sub-header Row */}
            <tr style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
              <td style={{ padding: '8px 16px', borderRight: '1px solid var(--border-color)' }}></td>
              <td style={{ padding: '8px 16px', borderRight: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #9ca3af', paddingBottom: '2px' }}>
                  <input
                    type="text"
                    placeholder="Filtrar"
                    value={filterNoOrden}
                    onChange={(e) => setFilterNoOrden(e.target.value)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      outline: 'none',
                      fontSize: '12px',
                      color: 'var(--text-secondary)',
                      width: '100%'
                    }}
                  />
                  <ArrowRight size={14} style={{ color: '#9ca3af', marginLeft: '4px' }} />
                </div>
              </td>
              <td style={{ padding: '8px 16px', borderRight: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #9ca3af', paddingBottom: '2px' }}>
                  <input
                    type="text"
                    placeholder="Filtrar"
                    value={filterCompania}
                    onChange={(e) => setFilterCompania(e.target.value)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      outline: 'none',
                      fontSize: '12px',
                      color: 'var(--text-secondary)',
                      width: '100%'
                    }}
                  />
                  <ArrowRight size={14} style={{ color: '#9ca3af', marginLeft: '4px' }} />
                </div>
              </td>
              <td style={{ padding: '8px 16px', borderRight: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #9ca3af', paddingBottom: '2px' }}>
                  <input
                    type="text"
                    placeholder="Filtrar"
                    value={filterTitulo}
                    onChange={(e) => setFilterTitulo(e.target.value)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      outline: 'none',
                      fontSize: '12px',
                      color: 'var(--text-secondary)',
                      width: '100%'
                    }}
                  />
                  <ArrowRight size={14} style={{ color: '#9ca3af', marginLeft: '4px' }} />
                </div>
              </td>
              <td style={{ padding: '8px 16px' }}></td>
            </tr>
          </thead>

          <tbody>
            {filteredData.map((row) => (
              <tr
                key={row.id}
                style={{ borderBottom: '1px solid var(--border-color)', transition: 'background-color 0.15s ease' }}
              >
                <td style={{ padding: '16px', borderRight: '1px solid var(--border-color)' }}>
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(row.id)}
                    onChange={() => handleSelectItem(row.id)}
                  />
                </td>
                <td style={{ padding: '16px', borderRight: '1px solid var(--border-color)' }}>
                  <button
                    onClick={() => setSelectedOrder(row)}
                    className="order-number-btn"
                    title={`Ver detalle de la orden #${row.noOrden}`}
                  >
                    <span>#{row.noOrden}</span>
                    <ExternalLink size={12} style={{ opacity: 0.8 }} />
                  </button>
                </td>
                <td
                  onClick={() => setSelectedOrder(row)}
                  style={{ padding: '16px', fontWeight: 700, color: '#2563eb', borderRight: '1px solid var(--border-color)', width: '220px', lineHeight: 1.3, cursor: 'pointer' }}
                >
                  {row.compania}
                </td>
                <td
                  onClick={() => setSelectedOrder(row)}
                  style={{ padding: '16px', fontWeight: 600, color: 'var(--text-secondary)', borderRight: '1px solid var(--border-color)', cursor: 'pointer' }}
                >
                  {row.titulo}
                </td>
                <td style={{ padding: '16px', textAlign: 'center' }}>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    <MoreVertical size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '20px', marginTop: '20px', fontSize: '12px', color: 'var(--text-secondary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>Registros por página:</span>
          <select
            value={registrosPorPagina}
            onChange={(e) => setRegistrosPorPagina(Number(e.target.value))}
            style={{
              padding: '4px 8px',
              border: 'none',
              background: 'transparent',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              cursor: 'pointer'
            }}
          >
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <div>
          <span>21 - 4 de 4</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}>
            <ChevronLeft size={16} />
          </button>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>1</span>
          <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
