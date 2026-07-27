import { useState, useEffect } from 'react';
import './App.css';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { PaymentCalendar } from './components/PaymentCalendar';
import { DataTable } from './components/DataTable';
import { OrdenesPagoPendientes } from './components/OrdenesPagoPendientes';
import {
  FileText,
  DollarSign,
  UploadCloud,
  ChevronRight,
  Contact,
  FileCheck,
  ShieldCheck,
  Inbox,
  CreditCard,
  MoreVertical,
  Plus,
  Users,
  ArrowUp,
  Building
} from 'lucide-react';

function App() {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<'admin' | 'proveedor' | 'super_usuario'>('proveedor');
  const [activeTab, setActiveTab] = useState<string>('tablero');
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>('alimentos');
  const [userName] = useState<string>('Username');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [creditDaysMode, setCreditDaysMode] = useState<'empresa' | 'determinar' | null>(null);
  const [maxComplementosMode, setMaxComplementosMode] = useState<'empresa' | 'unlimited' | 'custom' | null>(null);
  const [isProviderActive, setIsProviderActive] = useState<boolean>(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // EFOS / Listado Webhook state for Super Usuario (consumes http://localhost:5678/webhook/getList)
  const [efosWebhookData, setEfosWebhookData] = useState<{
    presunto: string | number;
    definitivo: string | number;
    desvirtuado: string | number;
    favorable: string | number;
    listado: string | number;
    ultimaActualizacionEfos: string;
    ultimaActualizacionListado: string;
    loading: boolean;
    error: string | null;
  }>({
    presunto: '-',
    definitivo: '-',
    desvirtuado: '-',
    favorable: '-',
    listado: '-',
    ultimaActualizacionEfos: '-',
    ultimaActualizacionListado: '-',
    loading: true,
    error: null
  });

  const fetchEfosWebhookData = async () => {
    setEfosWebhookData(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await fetch('https://n8n.albapesamascotas.net/webhook/getList');
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      const data = await response.json();
      const item = Array.isArray(data) ? (data[0] || {}) : data;
      const resumen = item.resumen || item;
      const porTipo = resumen.por_tipo || resumen.porTipo || item.por_tipo || item.porTipo || item;

      // Helper to format number with commas or return as string
      const formatNumber = (num: any): string => {
        if (num === null || num === undefined || num === '-') return '-';
        const n = typeof num === 'number' ? num : Number(String(num).replace(/,/g, ''));
        return !isNaN(n) ? n.toLocaleString('en-US') : String(num);
      };

      const presuntoVal = formatNumber(porTipo.Presunto ?? porTipo.presunto ?? item.Presunto ?? item.presunto ?? '-');
      const definitivoVal = formatNumber(porTipo.Definitivo ?? porTipo.definitivo ?? item.Definitivo ?? item.definitivo ?? '-');
      const desvirtuadoVal = formatNumber(porTipo.Desvirtuado ?? porTipo.desvirtuado ?? item.Desvirtuado ?? item.desvirtuado ?? '-');
      const favorableVal = formatNumber(porTipo["Sentencia Favorable"] ?? porTipo.favorable ?? item["Sentencia Favorable"] ?? item.favorable ?? '-');

      // If explicit total is not provided, calculate sum of categories when flat
      const calculatedSum = (typeof porTipo.Definitivo === 'number' || typeof item.Definitivo === 'number')
        ? (Number(porTipo["Sentencia Favorable"] ?? item["Sentencia Favorable"] ?? 0) +
          Number(porTipo.Desvirtuado ?? item.Desvirtuado ?? 0) +
          Number(porTipo.Definitivo ?? item.Definitivo ?? 0) +
          Number(porTipo.Presunto ?? item.Presunto ?? 0) +
          Number(porTipo["No Especificado"] ?? item["No Especificado"] ?? 0))
        : null;

      const listadoRaw = resumen.total ?? resumen.listado ?? item.total ?? item.listado ?? (calculatedSum !== null && calculatedSum > 0 ? calculatedSum : null) ?? '-';
      const listadoVal = formatNumber(listadoRaw);

      let fechaVal = item.fechaEfos ?? item.ultimaActualizacionEfos ?? resumen.fecha ?? item.fecha;
      if (!fechaVal && typeof item.mensaje === 'string' && item.mensaje.toLowerCase().includes('fecha')) {
        fechaVal = item.mensaje.replace(/^[Hh]ora y fecha de la consulta:\s*/i, '').trim();
      }
      if (!fechaVal) {
        fechaVal = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      }

      setEfosWebhookData({
        presunto: presuntoVal,
        definitivo: definitivoVal,
        desvirtuado: desvirtuadoVal,
        favorable: favorableVal,
        listado: listadoVal,
        ultimaActualizacionEfos: fechaVal,
        ultimaActualizacionListado: fechaVal,
        loading: false,
        error: item.error && item.mensaje ? `Aviso del webhook: ${item.mensaje}` : null
      });
    } catch (err: any) {
      console.error('Error al consumir webhook de EFOS/Listado:', err);
      setEfosWebhookData({
        presunto: '-',
        definitivo: '-',
        desvirtuado: '-',
        favorable: '-',
        listado: '-',
        ultimaActualizacionEfos: '-',
        ultimaActualizacionListado: '-',
        loading: false,
        error: 'No se pudieron obtener los datos desde el webhook'
      });
    }
  };

  useEffect(() => {
    if (userRole === 'super_usuario') {
      fetchEfosWebhookData();
    }
  }, [userRole]);

  // Webhook Search RFC state for Super Usuario (consumes https://n8n.albapesamascotas.net/webhook/searchRFC)
  const [rfcSearchInput, setRfcSearchInput] = useState<string>('');
  const [rfcSearchStatus, setRfcSearchStatus] = useState<{
    loading: boolean;
    result: any | null;
    error: string | null;
  }>({
    loading: false,
    result: null,
    error: null
  });

  const handleVerifyRFC = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanRfc = rfcSearchInput.trim().toUpperCase();
    if (!cleanRfc) {
      alert('Por favor ingresa un RFC para verificar.');
      return;
    }
    setRfcSearchStatus({ loading: true, result: null, error: null });
    try {
      const response = await fetch('https://n8n.albapesamascotas.net/webhook/searchRFC', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rfc: cleanRfc,
          RFC: cleanRfc,
          buscar: cleanRfc,
          query: cleanRfc
        })
      });
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      const data = await response.json();
      setRfcSearchStatus({ loading: false, result: data, error: null });
    } catch (err: any) {
      console.error('Error al verificar RFC en webhook:', err);
      setRfcSearchStatus({
        loading: false,
        result: null,
        error: 'No se pudo conectar con el webhook del buscador RFC'
      });
    }
  };

  const getEfosResultTheme = (result: any) => {
    if (!result) return { color: 'var(--color-blue-secondary)', bg: 'var(--bg-secondary)', border: 'var(--border-color)', badgeBg: 'var(--bg-card)', label: 'Resultado', description: '' };
    const str = typeof result === 'object' ? JSON.stringify(result).toLowerCase() : String(result).toLowerCase();

    if (str.includes('definitivo')) {
      return {
        color: '#ef4444',
        bg: 'rgba(239, 68, 68, 0.08)',
        border: 'rgba(239, 68, 68, 0.4)',
        badgeBg: 'rgba(239, 68, 68, 0.14)',
        label: 'Definitivo',
        description: 'Resolutivo en tu contra. El SAT determinó formalmente que la irregularidad sí existió y que el crédito o la sanción ha quedado firme.'
      };
    }
    if (str.includes('presunto')) {
      return {
        color: '#f59e0b',
        bg: 'rgba(245, 158, 11, 0.08)',
        border: 'rgba(245, 158, 11, 0.4)',
        badgeBg: 'rgba(245, 158, 11, 0.14)',
        label: 'Presunto',
        description: 'Monto o supuesto en duda/sospecha. Punto de partida donde el SAT presupone que existe una omisión o irregularidad, sin ser decisión final.'
      };
    }
    if (str.includes('desvirtuado')) {
      return {
        color: '#0284c7',
        bg: 'rgba(2, 132, 199, 0.08)',
        border: 'rgba(2, 132, 199, 0.4)',
        badgeBg: 'rgba(2, 132, 199, 0.14)',
        label: 'Desvirtuado 🎉',
        description: '¡EL BUENO! Presentaste las pruebas y argumentos necesarios para demostrar que las observaciones del SAT estaban equivocadas. Queda sin efecto a tu favor.'
      };
    }
    if (str.includes('favorable') || str.includes('sentencia')) {
      return {
        color: '#10b981',
        bg: 'rgba(16, 185, 129, 0.08)',
        border: 'rgba(16, 185, 129, 0.4)',
        badgeBg: 'rgba(16, 185, 129, 0.14)',
        label: 'Favorable',
        description: 'Saldos a favor o resoluciones donde el SAT autorizó alguna devolución, compensación o créditos a favor del contribuyente dentro del expediente.'
      };
    }
    return {
      color: 'var(--color-blue-secondary)',
      bg: 'var(--bg-secondary)',
      border: 'var(--border-color)',
      badgeBg: 'var(--bg-card)',
      label: 'Resultado de Verificación',
      description: ''
    };
  };

  // Toggle dark mode class on html tag
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Compute dynamic stats based on workspace
  const getStats = (ws: string) => {
    switch (ws) {
      case 'alimentos':
        return {
          porAutorizar: 0,
          pendientesPago: 0,
          pendientesComplemento: 251,
          aclaracionesPendientes: 0
        };
      case 'servicios':
        return {
          porAutorizar: 1,
          pendientesPago: 0,
          pendientesComplemento: 14,
          aclaracionesPendientes: 1
        };
      case 'tecnologia':
        return {
          porAutorizar: 0,
          pendientesPago: 1,
          pendientesComplemento: 5,
          aclaracionesPendientes: 0
        };
      default:
        return {
          porAutorizar: 0,
          pendientesPago: 0,
          pendientesComplemento: 0,
          aclaracionesPendientes: 0
        };
    }
  };

  const stats = getStats(selectedWorkspace);

  // Render the selected view
  const renderContent = () => {
    switch (activeTab) {
      case 'tablero':
        if (userRole === 'admin') {
          return (
            <div className="dashboard-view animate-fade-in">
              {/* Top green banner/alert */}
              <div style={{
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '8px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '20px',
                color: '#065f46',
                fontSize: '14px',
                fontWeight: 500
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ backgroundColor: '#10b981', color: '#ffffff', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 'bold' }}>✓</div>
                  <span>Expediente ha sido aceptado</span>
                  <span style={{ color: '#6b7280', fontSize: '12px', marginLeft: '10px' }}>17 de sep. de 2025 9:53</span>
                </div>
                <button style={{ backgroundColor: 'var(--color-blue-secondary)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Calendario de pagos Widget */}
              <PaymentCalendar />

              {/* Estado de Cuenta Card */}
              <div className="calendar-card" style={{ padding: '20px', marginTop: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  <div style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '6px', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={18} style={{ color: '#ffffff' }} />
                  </div>
                  <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>Estado de cuenta</h2>
                </div>

                <div className="dashboard-grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                  {/* Col 1 */}
                  <div style={{ borderRight: '1px solid var(--border-color)', paddingRight: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>En proceso de autorización (2)</span>
                      <a href="#comprobantes" onClick={() => setActiveTab('comprobantes')} style={{ fontSize: '10px', color: 'var(--color-blue-secondary)', fontWeight: 600, textDecoration: 'none' }}>VER COMPROBANTES</a>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                      <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>MXN</span>
                      <span style={{ fontSize: '20px', fontWeight: 700, color: '#f97316' }}>$ 54,565.00</span>
                    </div>
                  </div>

                  {/* Col 2 */}
                  <div style={{ borderRight: '1px solid var(--border-color)', paddingRight: '20px', paddingLeft: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>En proceso de pago (0)</span>
                      <a href="#comprobantes" onClick={() => setActiveTab('comprobantes')} style={{ fontSize: '10px', color: 'var(--color-blue-secondary)', fontWeight: 600, textDecoration: 'none' }}>VER COMPROBANTES</a>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                      <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>MXN</span>
                      <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>$ 0.00</span>
                    </div>
                  </div>

                  {/* Col 3 */}
                  <div style={{ borderRight: '1px solid var(--border-color)', paddingRight: '20px', paddingLeft: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Adeudo total (2)</span>
                      <a href="#comprobantes" onClick={() => setActiveTab('comprobantes')} style={{ fontSize: '10px', color: 'var(--color-blue-secondary)', fontWeight: 600, textDecoration: 'none' }}>VER COMPROBANTES</a>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                      <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>MXN</span>
                      <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>$ 54,565.00</span>
                    </div>
                  </div>

                  {/* Col 4 */}
                  <div style={{ paddingLeft: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Total pagado (10)</span>
                      <a href="#pagos" onClick={() => setActiveTab('pagos')} style={{ fontSize: '10px', color: 'var(--color-blue-secondary)', fontWeight: 600, textDecoration: 'none' }}>VER PAGOS</a>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                      <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>MXN</span>
                      <span style={{ fontSize: '20px', fontWeight: 700, color: '#10b981' }}>$ 452,414.00</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comprobantes and Pagos pendientes side-by-side */}
              <div className="dashboard-grid-2-asym" style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '20px', marginTop: '20px' }}>
                {/* Comprobantes card */}
                <div className="calendar-card" style={{ padding: '20px', height: 'fit-content' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                    <div style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '6px', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={18} style={{ color: '#ffffff' }} />
                    </div>
                    <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>Comprobantes</h2>
                  </div>
                  <div className="card-body-inner">
                    <div className="card-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                        <span className="row-number color-blue" style={{ fontSize: '18px', fontWeight: 700 }}>0</span>
                        <span className="row-label" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Por enviar</span>
                      </div>
                      <ChevronRight size={16} style={{ color: '#9ca3af' }} />
                    </div>
                    <div className="card-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                        <span className="row-number color-blue" style={{ fontSize: '18px', fontWeight: 700 }}>2</span>
                        <span className="row-label" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>En proceso</span>
                      </div>
                      <ChevronRight size={16} style={{ color: '#9ca3af' }} />
                    </div>
                  </div>
                </div>

                {/* Pagos pendientes de Complemento de pago */}
                <div className="calendar-card" style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px' }}>
                    <div style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '6px', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <DollarSign size={18} style={{ color: '#ffffff' }} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>Pagos pendientes de Complemento de pago</h2>
                      <p style={{ fontSize: '11px', color: '#f97316', margin: 0 }}>Revisa los pagos recibidos y completa con el Complemento de pago correspondiente</p>
                    </div>
                  </div>

                  <div className="pagos-table-stats-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px' }}>
                    {/* Table */}
                    <div style={{ borderRight: '1px solid var(--border-color)', paddingRight: '20px', overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                            <th style={{ padding: '8px', color: 'var(--text-secondary)', fontWeight: 600 }}>Folio de pago</th>
                            <th style={{ padding: '8px', color: 'var(--text-secondary)', fontWeight: 600 }}>Fecha de pago</th>
                            <th style={{ padding: '8px', color: 'var(--text-secondary)', fontWeight: 600 }}>Monto pagado</th>
                            <th style={{ padding: '8px', color: 'var(--text-secondary)', fontWeight: 600 }}>Fecha límite para Complemento de pago</th>
                            <th style={{ padding: '8px', textAlign: 'center' }}></th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                            <td style={{ padding: '12px 8px', fontWeight: 600, color: 'var(--text-primary)' }}>4729</td>
                            <td style={{ padding: '12px 8px', color: 'var(--text-secondary)' }}>03/07/2026</td>
                            <td style={{ padding: '12px 8px', fontWeight: 600 }}>$ 40,085.00 <span style={{ fontSize: '10px', color: '#9ca3af', fontWeight: 'normal' }}>MXN</span></td>
                            <td style={{ padding: '12px 8px', color: 'var(--text-secondary)' }}>06/07/2026</td>
                            <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                              <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ef4444' }}></span>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Right side stats and button */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', gap: '12px' }}>
                        {/* Stat 1 */}
                        <div style={{ flex: 1, border: '1px solid #fee2e2', borderRadius: '8px', padding: '12px', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <span style={{ fontSize: '24px', fontWeight: 700, color: '#ef4444' }}>1</span>
                          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.2' }}>CFDI's de pago vencidos</span>
                        </div>
                        {/* Stat 2 */}
                        <div style={{ flex: 1, border: '1px solid #e6eefc', borderRadius: '8px', padding: '12px', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <span style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-blue-secondary)' }}>1</span>
                          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.2' }}>CFDI's de pago pendientes</span>
                        </div>
                      </div>
                      <button onClick={() => setActiveTab('pagos')} style={{ backgroundColor: 'var(--color-blue-secondary)', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '10px 16px', fontWeight: 600, fontSize: '13px', width: '100%', cursor: 'pointer' }}>
                        Ir a pagos
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }
        // Admin View (rendered when userRole is proveedor, due to swap)
        if (userRole === 'proveedor') {
          return (
            <div className="dashboard-view animate-fade-in">
              {/* Calendar Widget */}
              <PaymentCalendar />

              {/* Summary Cards Grid (Matching the reference screenshot exactly) */}
              <div className="summary-cards-grid">
                {/* Card 1: Comprobantes */}
                <div className="summary-card" onClick={() => setActiveTab('facturas')}>
                  <div className="card-header-inner">
                    <div className="card-icon-container" style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '6px', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={20} style={{ color: '#ffffff' }} />
                    </div>
                    <h3>Comprobantes</h3>
                  </div>
                  <div className="card-body-inner">
                    <div className="card-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="row-number color-blue">{stats.porAutorizar}</span>
                        <span className="row-label">Por autorizar</span>
                      </div>
                      <ChevronRight size={16} style={{ color: '#9ca3af', opacity: 1 }} />
                    </div>
                    <div className="card-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="row-number color-blue">{stats.pendientesPago}</span>
                        <span className="row-label">Pendientes de Pago</span>
                      </div>
                      <ChevronRight size={16} style={{ color: '#9ca3af', opacity: 1 }} />
                    </div>
                  </div>
                </div>

                {/* Card 2: Pagos */}
                <div className="summary-card" onClick={() => setActiveTab('pagos-pendientes')}>
                  <div className="card-header-inner">
                    <div className="card-icon-container" style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '6px', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <DollarSign size={20} style={{ color: '#ffffff' }} />
                    </div>
                    <h3>Pagos</h3>
                  </div>
                  <div className="card-body-inner">
                    <div className="card-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="row-number color-blue">{stats.pendientesComplemento}</span>
                        <span className="row-label">Pendientes Complemento de pago</span>
                      </div>
                      <ChevronRight size={16} style={{ color: '#9ca3af', opacity: 1 }} />
                    </div>
                  </div>
                </div>

                {/* Card 3: Aclaraciones */}
                <div className="summary-card" onClick={() => setActiveTab('aclaraciones')}>
                  <div className="card-header-inner">
                    <div className="card-icon-container" style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '6px', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Contact size={20} style={{ color: '#ffffff' }} />
                    </div>
                    <h3>Aclaraciones</h3>
                  </div>
                  <div className="card-body-inner">
                    <div className="card-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="row-number color-blue">{stats.aclaracionesPendientes}</span>
                        <span className="row-label">Pendientes por resolver</span>
                      </div>
                      <ChevronRight size={16} style={{ color: '#9ca3af', opacity: 1 }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }

        // Super Usuario View
        if (userRole === 'super_usuario') {
          return (
            <div className="dashboard-view animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Verificación rápida Widget */}
              <div className="calendar-card animate-fade-in" style={{ padding: '24px', marginBottom: '20px', border: '1px solid var(--border-color)', borderRadius: '14px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '10px', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(79, 70, 229, 0.25)' }}>
                      <ShieldCheck size={20} style={{ color: '#ffffff' }} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Verificación rápida</h2>
                        <span style={{ fontSize: '11px', backgroundColor: 'rgba(79, 70, 229, 0.12)', color: 'var(--color-blue-secondary)', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>Sincronización en tiempo actual</span>
                      </div>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>Verifica tus proveedores en la lista de EFOS y No localizados</p>
                    </div>
                  </div>
                  <button
                    onClick={fetchEfosWebhookData}
                    disabled={efosWebhookData.loading}
                    title="Sincronizar con https://n8n.albapesamascotas.net/webhook/getList"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: efosWebhookData.loading ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.03)'
                    }}
                  >
                    <span>{efosWebhookData.loading ? '🔄' : '⚡'}</span>
                    <span>{efosWebhookData.loading ? 'Actualizando...' : 'Actualizar datos'}</span>
                  </button>
                </div>

                {efosWebhookData.error && (
                  <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', marginBottom: '16px', fontWeight: 500 }}>
                    ⚠️ {efosWebhookData.error}
                  </div>
                )}

                <div className="super-user-top-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(330px, 1.5fr) minmax(200px, 1fr) minmax(310px, 1.3fr)', gap: '20px', alignItems: 'stretch' }}>
                  {/* EFOS */}
                  <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '16px 18px', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', display: 'block', letterSpacing: '0.3px' }}>EFOS</span>
                        {efosWebhookData.loading && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <div className="loader-spin" style={{ width: '12px', height: '12px', border: '2px solid rgba(79, 70, 229, 0.3)', borderTopColor: 'var(--color-blue-secondary)', borderRadius: '50%' }}></div>
                            <span style={{ fontSize: '11px', color: 'var(--color-blue-secondary)', fontWeight: 600 }}>Cargando...</span>
                          </div>
                        )}
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>Última actualización: {efosWebhookData.ultimaActualizacionEfos}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px 14px', paddingTop: '4px' }}>
                      {/* Presunto */}
                      <div title="Supuesto en duda o sospecha. El SAT presupone una omisión o irregularidad, pero aún no es decisión final." style={{ cursor: 'help' }}>
                        {efosWebhookData.loading ? (
                          <div className="skeleton-pulse" style={{ width: '64px', height: '26px', backgroundColor: 'rgba(245, 158, 11, 0.15)', borderRadius: '6px', marginBottom: '3px', border: '1px dashed rgba(245, 158, 11, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div className="loader-spin" style={{ width: '12px', height: '12px', border: '2px solid rgba(245, 158, 11, 0.3)', borderTopColor: '#f59e0b', borderRadius: '50%' }}></div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '22px', fontWeight: 800, color: '#f59e0b', display: 'block', lineHeight: 1.1 }}>{efosWebhookData.presunto}</span>
                        )}
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>Presunto</span>
                      </div>

                      {/* Definitivo */}
                      <div title="Resolutivo en tu contra. El SAT determinó formalmente que la irregularidad sí existió y que el crédito o sanción ha quedado firme." style={{ cursor: 'help' }}>
                        {efosWebhookData.loading ? (
                          <div className="skeleton-pulse" style={{ width: '64px', height: '26px', backgroundColor: 'rgba(239, 68, 68, 0.15)', borderRadius: '6px', marginBottom: '3px', border: '1px dashed rgba(239, 68, 68, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div className="loader-spin" style={{ width: '12px', height: '12px', border: '2px solid rgba(239, 68, 68, 0.3)', borderTopColor: '#ef4444', borderRadius: '50%' }}></div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '22px', fontWeight: 800, color: '#ef4444', display: 'block', lineHeight: 1.1 }}>{efosWebhookData.definitivo}</span>
                        )}
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>Definitivo</span>
                      </div>

                      {/* Desvirtuado */}
                      <div title="¡EL BUENO! Presentaste las pruebas y argumentos necesarios para demostrar que las observaciones del SAT estaban equivocadas. Queda sin efecto a tu favor." style={{ cursor: 'help' }}>
                        {efosWebhookData.loading ? (
                          <div className="skeleton-pulse" style={{ width: '64px', height: '26px', backgroundColor: 'rgba(2, 132, 199, 0.15)', borderRadius: '6px', marginBottom: '3px', border: '1px dashed rgba(2, 132, 199, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div className="loader-spin" style={{ width: '12px', height: '12px', border: '2px solid rgba(2, 132, 199, 0.3)', borderTopColor: '#0284c7', borderRadius: '50%' }}></div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '22px', fontWeight: 800, color: '#0284c7', display: 'block', lineHeight: 1.1 }}>{efosWebhookData.desvirtuado}</span>
                        )}
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>Desvirtuado 🎉</span>
                      </div>

                      {/* Favorable */}
                      <div title="Saldos a favor o resoluciones donde el SAT autorizó alguna devolución, compensación o créditos a favor del contribuyente dentro del expediente." style={{ cursor: 'help' }}>
                        {efosWebhookData.loading ? (
                          <div className="skeleton-pulse" style={{ width: '64px', height: '26px', backgroundColor: 'rgba(16, 185, 129, 0.15)', borderRadius: '6px', marginBottom: '3px', border: '1px dashed rgba(16, 185, 129, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div className="loader-spin" style={{ width: '12px', height: '12px', border: '2px solid rgba(16, 185, 129, 0.3)', borderTopColor: '#10b981', borderRadius: '50%' }}></div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '22px', fontWeight: 800, color: '#10b981', display: 'block', lineHeight: 1.1 }}>{efosWebhookData.favorable}</span>
                        )}
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>Favorable</span>
                      </div>
                    </div>
                  </div>

                  {/* LISTADO ART. 69 */}
                  <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '16px 18px', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', display: 'block', letterSpacing: '0.3px' }}>LISTADO ART. 69</span>
                        {efosWebhookData.loading && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <div className="loader-spin" style={{ width: '12px', height: '12px', border: '2px solid rgba(79, 70, 229, 0.3)', borderTopColor: 'var(--color-blue-secondary)', borderRadius: '50%' }}></div>
                            <span style={{ fontSize: '11px', color: 'var(--color-blue-secondary)', fontWeight: 600 }}>Cargando...</span>
                          </div>
                        )}
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>Última actualización: {efosWebhookData.ultimaActualizacionListado}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1, paddingTop: '4px' }}>
                      {efosWebhookData.loading ? (
                        <div className="skeleton-pulse" style={{ width: '90px', height: '32px', backgroundColor: 'rgba(79, 70, 229, 0.15)', borderRadius: '6px', border: '1px dashed rgba(79, 70, 229, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <div className="loader-spin" style={{ width: '16px', height: '16px', border: '2.5px solid rgba(79, 70, 229, 0.3)', borderTopColor: 'var(--color-blue-secondary)', borderRadius: '50%' }}></div>
                        </div>
                      ) : (
                        <span style={{ fontSize: '32px', fontWeight: 800, color: 'var(--color-blue-secondary)', display: 'block', lineHeight: 1.1 }}>{efosWebhookData.listado}</span>
                      )}
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginTop: '4px' }}>Total de registros en listado</span>
                    </div>
                  </div>

                  {/* RFC Verification Input */}
                  <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '16px 18px', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px' }}>
                    <label style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: 700 }}>Verificar RFC</label>
                    <form onSubmit={handleVerifyRFC} style={{ display: 'flex', gap: '10px' }}>
                      <input
                        type="text"
                        placeholder="RFC *"
                        required
                        value={rfcSearchInput}
                        onChange={(e) => setRfcSearchInput(e.target.value.toUpperCase())}
                        style={{
                          flex: 1,
                          padding: '11px 14px',
                          border: '1px solid var(--border-color)',
                          borderRadius: '8px',
                          fontSize: '14px',
                          backgroundColor: 'var(--bg-card)',
                          color: 'var(--text-primary)',
                          fontWeight: 500
                        }}
                      />
                      <button
                        type="submit"
                        disabled={rfcSearchStatus.loading}
                        style={{
                          backgroundColor: 'var(--color-blue-secondary)',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '0 22px',
                          fontWeight: 600,
                          fontSize: '14px',
                          cursor: rfcSearchStatus.loading ? 'not-allowed' : 'pointer',
                          height: '42px',
                          boxShadow: '0 2px 6px rgba(79, 70, 229, 0.25)',
                          transition: 'all 0.2s ease',
                          whiteSpace: 'nowrap',
                          opacity: rfcSearchStatus.loading ? 0.7 : 1
                        }}
                      >
                        {rfcSearchStatus.loading ? 'Verificando...' : 'Verificar'}
                      </button>
                    </form>
                  </div>
                </div>

                {/* RFC Search Result / Error Card */}
                {(rfcSearchStatus.error || rfcSearchStatus.result) && (() => {
                  const theme = getEfosResultTheme(rfcSearchStatus.result);
                  return (
                    <div className="animate-fade-in" style={{ marginTop: '20px', padding: '18px 20px', borderRadius: '12px', backgroundColor: theme.bg, border: `1.5px solid ${theme.border}`, display: 'flex', flexDirection: 'column', gap: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.border}`, paddingBottom: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '20px' }}>🔍</span>
                          <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                            Búsqueda RFC: <span style={{ color: theme.color, fontWeight: 800 }}>{rfcSearchInput || 'RFC'}</span>
                          </span>
                          {rfcSearchStatus.result && (
                            <span style={{ fontSize: '11px', backgroundColor: theme.badgeBg, color: theme.color, padding: '3px 10px', borderRadius: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', border: `1px solid ${theme.border}` }}>
                              {theme.label}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => setRfcSearchStatus({ loading: false, result: null, error: null })}
                          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '18px', padding: '2px 8px' }}
                          title="Cerrar resultado"
                        >
                          ✕
                        </button>
                      </div>

                      {theme.description && (
                        <div style={{ padding: '10px 14px', backgroundColor: 'var(--bg-card)', borderRadius: '8px', borderLeft: `4px solid ${theme.color}`, fontSize: '12.5px', lineHeight: 1.5, color: 'var(--text-primary)', border: `1px solid ${theme.border}`, borderLeftWidth: '4px' }}>
                          <strong style={{ color: theme.color, display: 'block', marginBottom: '2px' }}>{theme.label.replace(' 🎉', '')}:</strong>
                          {theme.description}
                        </div>
                      )}

                      {rfcSearchStatus.error && (
                        <div style={{ color: '#ef4444', fontSize: '13px', fontWeight: 500, padding: '10px', backgroundColor: 'rgba(239, 68, 68, 0.12)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                          ⚠️ {rfcSearchStatus.error}
                        </div>
                      )}

                      {rfcSearchStatus.result && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-primary)' }}>
                          {typeof rfcSearchStatus.result === 'object' && !Array.isArray(rfcSearchStatus.result) ? (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginTop: '4px' }}>
                              {Object.entries(rfcSearchStatus.result).map(([key, value]) => (
                                <div key={key} style={{ backgroundColor: 'var(--bg-card)', padding: '12px 14px', borderRadius: '8px', border: `1px solid ${theme.border}`, boxShadow: '0 2px 5px rgba(0,0,0,0.02)' }}>
                                  <span style={{ fontSize: '11px', color: theme.color, textTransform: 'uppercase', fontWeight: 800, display: 'block', marginBottom: '4px' }}>{key}</span>
                                  <span style={{ fontSize: '14px', fontWeight: 600, color: key.toLowerCase().includes('error') ? '#ef4444' : 'var(--text-primary)', wordBreak: 'break-word' }}>
                                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : Array.isArray(rfcSearchStatus.result) ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              {rfcSearchStatus.result.length === 0 ? (
                                <span style={{ color: 'var(--text-muted)' }}>No se encontraron coincidencias para este RFC en la base de datos.</span>
                              ) : (
                                rfcSearchStatus.result.map((item: any, idx: number) => (
                                  <div key={idx} style={{ backgroundColor: 'var(--bg-card)', padding: '14px', borderRadius: '8px', border: `1px solid ${theme.border}`, boxShadow: '0 2px 5px rgba(0,0,0,0.02)' }}>
                                    {typeof item === 'object' ? (
                                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                                        {Object.entries(item).map(([k, v]) => (
                                          <div key={k}>
                                            <span style={{ fontSize: '11px', color: theme.color, fontWeight: 800, textTransform: 'uppercase', display: 'block' }}>{k}</span>
                                            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <span style={{ fontSize: '14px' }}>{String(item)}</span>
                                    )}
                                  </div>
                                ))
                              )}
                            </div>
                          ) : (
                            <div style={{ backgroundColor: 'var(--bg-card)', padding: '12px 16px', borderRadius: '8px', border: `1px solid ${theme.border}`, fontWeight: 600 }}>
                              {String(rfcSearchStatus.result)}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Calendario de pagos Widget */}
              <PaymentCalendar />

              {/* Tarjetas inferiores */}
              <div className="summary-cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '20px' }}>
                {/* Card 1: Doc. de expedientes */}
                <div className="calendar-card animate-fade-in" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '6px', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Inbox size={18} style={{ color: '#ffffff' }} />
                    </div>
                    <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>Doc. de expedientes</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                      <span style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-blue-secondary)' }}>11</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>PENDIENTES</span>
                    </div>
                    <ChevronRight size={18} style={{ color: '#9ca3af' }} />
                  </div>
                </div>

                {/* Card 2: Comprobantes */}
                <div className="calendar-card animate-fade-in" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '6px', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={18} style={{ color: '#ffffff' }} />
                    </div>
                    <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>Comprobantes</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                      <span style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-blue-secondary)' }}>1</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Por autorizar</span>
                    </div>
                    <ChevronRight size={18} style={{ color: '#9ca3af' }} />
                  </div>
                </div>

                {/* Card 3: Orden de pago */}
                <div className="calendar-card animate-fade-in" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '6px', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CreditCard size={18} style={{ color: '#ffffff' }} />
                    </div>
                    <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>Orden de pago</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                      <span style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-blue-secondary)' }}>0</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Pendientes</span>
                    </div>
                    <ChevronRight size={18} style={{ color: '#9ca3af' }} />
                  </div>
                </div>
              </div>
            </div>
          );
        }

        // Default Fallback
        return <div>Rol de usuario desconocido o no soportado en el tablero.</div>;

      case 'proveedores-administracion':
        return (
          <div className="view-container animate-fade-in" style={{ padding: '20px' }}>
            {/* Header section matching screenshot */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '8px', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building size={24} style={{ color: '#ffffff' }} />
                </div>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Proveedores</h2>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>Administración</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  style={{ backgroundColor: 'var(--color-blue-secondary)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                >
                  <Plus size={18} />
                </button>
                <button style={{ backgroundColor: '#f97316', color: '#ffffff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  <ArrowUp size={18} />
                </button>
                <button style={{ backgroundColor: '#f97316', color: '#ffffff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  <Users size={18} />
                </button>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <MoreVertical size={20} />
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="calendar-card admin-filter-bar" style={{ padding: '15px 20px', display: 'flex', gap: '15px', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Filtrar"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    fontSize: '14px',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>

              {/* Select Estatus */}
              <div style={{ position: 'relative', width: '160px' }}>
                <label style={{ position: 'absolute', top: '-8px', left: '10px', backgroundColor: 'var(--bg-card)', padding: '0 4px', fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>Estatus</label>
                <select style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '14px', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', appearance: 'none' }}>
                  <option>Cualquiera</option>
                  <option>Activo</option>
                  <option>Inactivo</option>
                </select>
                <div style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)', fontSize: '10px' }}>▼</div>
              </div>

              {/* Select Clasificaciones */}
              <div style={{ position: 'relative', width: '180px' }}>
                <label style={{ position: 'absolute', top: '-8px', left: '10px', backgroundColor: 'var(--bg-card)', padding: '0 4px', fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>Clasificaciones</label>
                <select style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '14px', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', appearance: 'none' }}>
                  <option>Cualquiera</option>
                  <option>Nutricion</option>
                  <option>Administracion</option>
                  <option>Materia Prima</option>
                  <option>Mkt Mascotas</option>
                </select>
                <div style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)', fontSize: '10px' }}>▼</div>
              </div>

              <button style={{ backgroundColor: 'transparent', border: '1px solid #f97316', color: '#f97316', borderRadius: '6px', padding: '8px 24px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                Buscar
              </button>
            </div>

            {/* Table */}
            <div className="table-wrapper" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)' }}>
                    <th style={{ padding: '12px 16px', width: '40px' }}><input type="checkbox" /></th>
                    <th style={{ padding: '12px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>Razón social</th>
                    <th style={{ padding: '12px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>Compañías</th>
                    <th style={{ padding: '12px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>ID Externo</th>
                    <th style={{ padding: '12px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>ID Tributario</th>
                    <th style={{ padding: '12px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>Clasificaciones</th>
                    <th style={{ padding: '12px 16px', width: '40px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { razonsocial: '201 OFICIAL', rfc: 'DUO07511286H3', compania: 'ALIMENTOS BALANCEADOS PENJAMO', idExt: '008367', idTrib: '---', clasif: '---', clasifColor: 'var(--text-muted)' },
                    { razonsocial: 'A SYSTEMS', rfc: 'XEXX010101000', compania: 'ALIMENTOS BALANCEADOS PENJAMO', idExt: '001104', idTrib: 'FR76', clasif: 'NUTRICION', clasifColor: '#ef4444' },
                    { razonsocial: 'A.N.A COMPAÑIA DE SEGUROS S.A DE C.V', rfc: 'ANA9509086E3', compania: 'ALIMENTOS BALANCEADOS PENJAMO', idExt: '007561', idTrib: '---', clasif: 'ADMINISTRACION', clasifColor: 'var(--color-blue-secondary)' },
                    { razonsocial: 'AB WISE', rfc: 'AWI191113TR7', compania: 'ALIMENTOS BALANCEADOS PENJAMO', idExt: '007926', idTrib: '---', clasif: 'MATERIA PRIMA', clasifColor: '#10b981' },
                    { razonsocial: 'ABA, S.A. DE C.V.', rfc: 'ABA831027KRA', compania: 'ALIMENTOS BALANCEADOS PENJAMO', idExt: '002862', idTrib: '---', clasif: 'MATERIA PRIMA', clasifColor: '#10b981' },
                    { razonsocial: 'ABARROTES ORIENTE DEL', rfc: 'AOR120304XYZ', compania: 'ALIMENTOS BALANCEADOS PENJAMO', idExt: '003781', idTrib: '---', clasif: 'MKT MASCOTAS', clasifColor: '#8b5cf6' }
                  ].map((row, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '16px' }}><input type="checkbox" /></td>
                      <td style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: '#10b981', display: 'flex', alignItems: 'center' }}>✔</span>
                          <div>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>{row.razonsocial}</span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{row.rfc} | <span style={{ color: '#10b981' }}>Activo</span></span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '16px', color: 'var(--color-blue-secondary)', fontWeight: 600 }}>{row.compania}</td>
                      <td style={{ padding: '16px', color: 'var(--color-blue-secondary)', fontWeight: 600 }}>{row.idExt}</td>
                      <td style={{ padding: '16px', color: row.idTrib !== '---' ? '#f97316' : 'var(--text-muted)', fontWeight: 600 }}>{row.idTrib}</td>
                      <td style={{ padding: '16px', color: row.clasif !== '---' ? row.clasifColor : 'var(--text-muted)', fontWeight: 600, fontSize: '11px' }}>{row.clasif}</td>
                      <td style={{ padding: '16px', textAlign: 'center' }}>
                        <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                          <MoreVertical size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'comprobantes':
      case 'facturas':
        return (
          <div className="view-container animate-fade-in">
            <div className="view-header">
              <div>
                <h2>Comprobantes y Facturas</h2>
                <p className="view-sub">Administra y carga las facturas electrónicas de tu espacio de trabajo.</p>
              </div>
            </div>
            <DataTable type="facturas" workspace={selectedWorkspace} />
          </div>
        );

      case 'ordenes-pago-su':
      case 'ordenes-pago-pendientes':
        return (
          <div className="view-container animate-fade-in">
            <OrdenesPagoPendientes workspace={selectedWorkspace} />
          </div>
        );

      case 'ordenes-pago-ejecucion':
        return (
          <div className="view-container animate-fade-in">
            <div className="view-header">
              <div>
                <h2>Órdenes de Pago - En Ejecución</h2>
                <p className="view-sub">Monitoreo de órdenes de pago en proceso de transferencia bancaria.</p>
              </div>
            </div>
            <DataTable type="pagos" workspace={selectedWorkspace} />
          </div>
        );

      case 'ordenes-pago-archivo':
        return (
          <div className="view-container animate-fade-in">
            <div className="view-header">
              <div>
                <h2>Órdenes de Pago - Archivo</h2>
                <p className="view-sub">Historial de órdenes de pago finalizadas y archivadas.</p>
              </div>
            </div>
            <DataTable type="pagos" workspace={selectedWorkspace} />
          </div>
        );

      case 'pagos':
      case 'pagos-pendientes':
        return (
          <div className="view-container animate-fade-in">
            <div className="view-header">
              <div>
                <h2>Programación y Recepción de Pagos</h2>
                <p className="view-sub">Visualiza el estatus de los pagos y carga los complementos requeridos.</p>
              </div>
            </div>
            <DataTable type="pagos" workspace={selectedWorkspace} />
          </div>
        );

      case 'aclaraciones':
        return (
          <div className="view-container animate-fade-in">
            <div className="view-header">
              <div>
                <h2>Módulo de Aclaraciones</h2>
                <p className="view-sub">Historial de dudas, aclaraciones o disputas sobre facturas o pagos.</p>
              </div>
            </div>
            <DataTable type="aclaraciones" workspace={selectedWorkspace} />
          </div>
        );

      case 'aclaraciones-nueva':
        return (
          <div className="view-container animate-fade-in">
            <div className="view-header">
              <h2>Nueva Solicitud de Aclaración</h2>
              <p className="view-sub">Registra una nueva disputa, duda de pago o diferencias de importes.</p>
            </div>
            <div className="form-card">
              <form onSubmit={(e) => { e.preventDefault(); setActiveTab('aclaraciones'); }} className="form-layout">
                <div className="form-group">
                  <label>Factura o Pago Relacionado</label>
                  <input type="text" placeholder="Ej. FAC-2026-001 o PAG-10023" required className="form-input" />
                </div>
                <div className="form-group">
                  <label>Motivo de la Aclaración</label>
                  <select required className="form-select">
                    <option value="">Seleccione una opción</option>
                    <option value="diferencia">Diferencia en importes o retenciones</option>
                    <option value="pago">Pago no recibido o no reflejado</option>
                    <option value="rechazo">Duda sobre rechazo de factura</option>
                    <option value="otro">Otro motivo</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Descripción detallada</label>
                  <textarea placeholder="Explica detalladamente la situación para agilizar la revisión..." rows={4} required className="form-textarea"></textarea>
                </div>
                <div className="form-group">
                  <label>Adjuntar archivos de respaldo (PDF/XML/Imagen)</label>
                  <div className="file-upload-dropzone">
                    <UploadCloud size={24} className="text-muted" />
                    <span>Arrastra o selecciona tus archivos aquí</span>
                    <span className="file-upload-limit">Máximo 10MB</span>
                  </div>
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setActiveTab('aclaraciones')}>Cancelar</button>
                  <button type="submit" className="btn-accent">Enviar Solicitud</button>
                </div>
              </form>
            </div>
          </div>
        );

      case 'reporte-mensual':
        return (
          <div className="view-container animate-fade-in">
            <div className="view-header">
              <h2>Reporte Mensual de Facturación</h2>
              <p className="view-sub">Estadísticas acumuladas de carga, aceptación y liquidaciones.</p>
            </div>
            <div className="report-dashboard">
              <div className="report-grid">
                <div className="report-stat-card">
                  <h4>Efectividad de Carga</h4>
                  <div className="circular-progress-mock">
                    <span className="progress-value">94%</span>
                  </div>
                  <p>Facturas validadas exitosamente a la primera carga</p>
                </div>
                <div className="report-stat-card">
                  <h4>Promedio de Pago</h4>
                  <div className="days-badge">22 Días</div>
                  <p>Tiempo promedio transcurrido entre aprobación y depósito bancario</p>
                </div>
                <div className="report-stat-card">
                  <h4>Cumplimiento de Plazos</h4>
                  <div className="compliance-status">
                    <FileCheck size={32} className="color-success" />
                    <span>Excelente</span>
                  </div>
                  <p>Complementos de pago entregados a tiempo este trimestre</p>
                </div>
              </div>

              <div className="report-detail-box">
                <h3>Preguntas frecuentes</h3>
                <div className="faq-list">
                  <div className="faq-item">
                    <h5>¿Cuándo se programan los pagos?</h5>
                    <p>Los pagos se procesan los días viernes posteriores a la autorización completa del comprobante en el portal.</p>
                  </div>
                  <div className="faq-item">
                    <h5>¿Qué pasa si mi factura es rechazada?</h5>
                    <p>Recibirás una notificación y podrás ver el motivo en el panel de Comprobantes para cargar una nueva versión corregida.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return <div>Página no encontrada.</div>;
    }
  };

  return (
    <div className="app-container">
      {/* Top Header */}
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        userName={userName}
        userRole={userRole}
        setUserRole={setUserRole}
        onToggleSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
      />

      {/* Main Body */}
      <div className="app-body">
        {/* Mobile Sidebar Backdrop */}
        {isMobileSidebarOpen && (
          <div
            className="mobile-sidebar-backdrop"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedWorkspace={selectedWorkspace}
          setSelectedWorkspace={setSelectedWorkspace}
          userRole={userRole}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Content View */}
        <main className="content-area">
          {renderContent()}
        </main>
      </div>

      {/* Add Provider Modal */}
      {isAddModalOpen && (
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
          zIndex: 9999,
          padding: '20px'
        }}>
          <div className="calendar-card animate-fade-in" style={{
            width: '100%',
            maxWidth: '550px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '24px',
            position: 'relative',
            boxShadow: '0 10px 25px rgba(0,0,0,0.15)'
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ backgroundColor: 'var(--color-blue-secondary)', borderRadius: '6px', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building size={18} style={{ color: '#ffffff' }} />
                </div>
                <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Nuevo Proveedor</h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', minWidth: '50px', textAlign: 'right' }}>
                  {isProviderActive ? 'Activo' : 'Inactivo'}
                </span>
                {/* Toggle Switch */}
                <label style={{
                  position: 'relative',
                  display: 'inline-block',
                  width: '40px',
                  height: '20px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    checked={isProviderActive}
                    onChange={() => setIsProviderActive(!isProviderActive)}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: isProviderActive ? 'var(--color-blue-secondary)' : '#d1d5db',
                    borderRadius: '20px',
                    transition: '0.3s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      left: isProviderActive ? '22px' : '2px',
                      bottom: '2px',
                      width: '16px',
                      height: '16px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.3s'
                    }}></span>
                  </span>
                </label>
              </div>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={(e) => { e.preventDefault(); setIsAddModalOpen(false); }} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

              {/* Razón Social */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Razón social *</label>
                <input
                  type="text"
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>

              {/* RFC */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>RFC *</label>
                <input
                  type="text"
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>

              {/* Tipo */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Tipo *</label>
                <div style={{ position: 'relative' }}>
                  <select style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', appearance: 'none' }}>
                    <option>Seleccionar</option>
                    <option>Regular</option>
                    <option>Agente aduanal</option>
                    <option>Foráneo</option>
                  </select>
                  <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)', fontSize: '10px' }}>▼</div>
                </div>
              </div>

              {/* País */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>País *</label>
                <div style={{ position: 'relative' }}>
                  <select style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', appearance: 'none' }}>
                    <option>México</option>
                  </select>
                  <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)', fontSize: '10px' }}>▼</div>
                </div>
              </div>

              {/* Flujos de trabajo */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Flujos de trabajo</label>
                <div style={{ position: 'relative' }}>
                  <select style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', appearance: 'none' }}>
                    <option>Seleccionar</option>
                  </select>
                  <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)', fontSize: '10px' }}>▼</div>
                </div>
              </div>

              {/* ID Externo */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>ID Externo</label>
                <input
                  type="text"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>

              {/* ID Tributario */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>ID Tributario</label>
                <input
                  type="text"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>

              {/* Compañías */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Compañías</label>
                <div style={{ position: 'relative' }}>
                  <select style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', appearance: 'none' }}>
                    <option>Seleccionar</option>
                  </select>
                  <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)', fontSize: '10px' }}>▼</div>
                </div>
              </div>

              {/* Plantilla de expediente */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Plantilla de expediente *</label>
                <div style={{ position: 'relative' }}>
                  <select style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', appearance: 'none' }}>
                    <option>Seleccionar</option>
                    <option>Persona moral</option>
                    <option>Persona física</option>
                    <option>Extranjero</option>
                    <option>Agente aduanal</option>
                    <option>Sin expediente</option>
                  </select>
                  <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)', fontSize: '10px' }}>▼</div>
                </div>
              </div>

              {/* Días de crédito */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Días de crédito</span>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer', color: 'var(--text-primary)' }}>
                  <input
                    type="radio"
                    name="credit_days"
                    checked={creditDaysMode === 'empresa'}
                    onChange={() => setCreditDaysMode('empresa')}
                    style={{ accentColor: 'var(--color-blue-secondary)' }}
                  />
                  <span>Establecidos por la empresa (15)</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer', color: 'var(--text-primary)' }}>
                  <input
                    type="radio"
                    name="credit_days"
                    checked={creditDaysMode === 'determinar'}
                    onChange={() => setCreditDaysMode('determinar')}
                    style={{ accentColor: 'var(--color-blue-secondary)' }}
                  />
                  <span>Determinar días para este proveedor</span>
                </label>

                {/* No. de dias Input */}
                {creditDaysMode === 'determinar' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '5px' }}>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>No. de días</label>
                    <input
                      type="number"
                      defaultValue={0}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: 'var(--bg-card)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Máximo número de complementos de pago pendientes vencidos */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Máximo número de complementos de pago pendientes vencidos</span>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer', color: 'var(--text-primary)' }}>
                  <input
                    type="radio"
                    name="max_complementos"
                    checked={maxComplementosMode === 'empresa'}
                    onChange={() => setMaxComplementosMode('empresa')}
                    style={{ accentColor: 'var(--color-blue-secondary)' }}
                  />
                  <span>Establecidos por la empresa (1)</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', cursor: 'pointer', color: 'var(--text-primary)' }}>
                  <input
                    type="radio"
                    name="max_complementos"
                    checked={maxComplementosMode === 'unlimited'}
                    onChange={() => setMaxComplementosMode('unlimited')}
                    style={{ accentColor: 'var(--color-blue-secondary)', marginTop: '3px' }}
                  />
                  <span>Sin límite. El proveedor puede tener Complemento de pago pendientes ilimitados.</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', cursor: 'pointer', color: 'var(--text-primary)' }}>
                  <input
                    type="radio"
                    name="max_complementos"
                    checked={maxComplementosMode === 'custom'}
                    onChange={() => setMaxComplementosMode('custom')}
                    style={{ accentColor: 'var(--color-blue-secondary)', marginTop: '3px' }}
                  />
                  <span>Personalizar máximo de Complemento de pago pendientes para este proveedor.</span>
                </label>
              </div>

              {/* Toggles */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                {/* Toggle 1: Aplica descuento pronto pago */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <label style={{ position: 'relative', display: 'inline-block', width: '34px', height: '18px', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ opacity: 0, width: 0, height: 0 }} />
                    <span style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#d1d5db', borderRadius: '18px', transition: '0.3s' }}>
                      <span style={{ position: 'absolute', left: '2px', bottom: '2px', width: '14px', height: '14px', backgroundColor: '#ffffff', borderRadius: '50%', transition: '0.3s' }}></span>
                    </span>
                  </label>
                  <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>Aplica descuento pronto pago</span>
                </div>

                {/* Toggle 2: Omitir validación de fecha */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <label style={{ position: 'relative', display: 'inline-block', width: '34px', height: '18px', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ opacity: 0, width: 0, height: 0 }} />
                    <span style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#d1d5db', borderRadius: '18px', transition: '0.3s' }}>
                      <span style={{ position: 'absolute', left: '2px', bottom: '2px', width: '14px', height: '14px', backgroundColor: '#ffffff', borderRadius: '50%', transition: '0.3s' }}></span>
                    </span>
                  </label>
                  <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>Omitir validación de fecha para dar de alta comprobantes</span>
                </div>

                {/* Toggle 3: Este proveedor puede agregar facturas de anticipos */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <label style={{ position: 'relative', display: 'inline-block', width: '34px', height: '18px', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ opacity: 0, width: 0, height: 0 }} />
                    <span style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#d1d5db', borderRadius: '18px', transition: '0.3s' }}>
                      <span style={{ position: 'absolute', left: '2px', bottom: '2px', width: '14px', height: '14px', backgroundColor: '#ffffff', borderRadius: '50%', transition: '0.3s' }}></span>
                    </span>
                  </label>
                  <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>Este proveedor puede agregar facturas de anticipos</span>
                </div>
              </div>

              {/* Carta porte */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Carta porte *</label>
                <div style={{ position: 'relative' }}>
                  <select style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', appearance: 'none' }}>
                    <option>Seleccionar</option>
                  </select>
                  <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)', fontSize: '10px' }}>▼</div>
                </div>
              </div>

              {/* Actions buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px', alignItems: 'center' }}>
                <button type="button" style={{ background: 'none', border: 'none', color: 'var(--color-blue-secondary)', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }} onClick={() => setIsAddModalOpen(false)}>Cancelar</button>
                <button type="submit" style={{ backgroundColor: 'var(--color-blue-secondary)', border: 'none', color: '#ffffff', padding: '10px 24px', borderRadius: '6px', fontWeight: 600, fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>Agregar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
