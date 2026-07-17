import React, { useState } from 'react';
import { Search, Download, Eye, FileUp, Filter, CheckCircle2, AlertTriangle, Clock, RefreshCw, Plus } from 'lucide-react';

interface DataTableProps {
  type: 'facturas' | 'pagos' | 'aclaraciones';
  workspace: string;
}

export const DataTable: React.FC<DataTableProps> = ({ type, workspace }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');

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
    const list = workspaceData.pagos;
    const filtered = list.filter(item => {
      const matchesSearch = item.folioPago.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.factura.toLowerCase().includes(searchTerm.toLowerCase());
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
              placeholder="Buscar por pago o factura..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-controls">
            <div className="filter-select-wrapper">
              <Filter size={16} className="filter-icon" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="todos">Todos los estatus</option>
                <option value="pendiente complemento">Pendiente Complemento</option>
                <option value="programado">Programado</option>
                <option value="completado">Completado</option>
              </select>
            </div>
          </div>
        </div>

        <div className="responsive-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Folio de Pago</th>
                <th>Factura Relacionada</th>
                <th>Fecha Programada</th>
                <th>Monto de Pago</th>
                <th>Estatus</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map(item => (
                  <tr key={item.id}>
                    <td className="font-semibold">{item.folioPago}</td>
                    <td>{item.factura}</td>
                    <td>{item.fechaProg}</td>
                    <td className="font-semibold text-right">{formatCurrency(item.monto)}</td>
                    <td>
                      <span className={getStatusBadgeClass(item.estado)}>
                        {getStatusIcon(item.estado)}
                        <span>{item.estado}</span>
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        {item.estado === 'Pendiente Complemento' ? (
                          <button className="btn-accent-sm flex-center">
                            <FileUp size={14} />
                            <span>Cargar XML</span>
                          </button>
                        ) : (
                          <button className="icon-btn-action" title="Descargar comprobante"><Download size={16} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="no-data-cell">No se encontraron registros de pagos.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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
