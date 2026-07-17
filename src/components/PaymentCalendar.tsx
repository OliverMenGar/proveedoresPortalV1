import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

export const PaymentCalendar: React.FC = () => {
  // Setup default state to July 2026 as shown in the screenshot
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 6, 8)); // July 8, 2026

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];

  // Get calendar days
  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y: number, m: number) => new Date(y, m, 1).getDay();

  const daysInCurrentMonth = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  const daysInPrevMonth = getDaysInMonth(year, month - 1);

  const calendarCells = [];

  // Previous month cells (muted)
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    calendarCells.push({
      day: daysInPrevMonth - i,
      isCurrentMonth: false,
      monthType: 'prev',
      dateStr: `${year}-${month}-${daysInPrevMonth - i}`
    });
  }

  // Current month cells
  for (let i = 1; i <= daysInCurrentMonth; i++) {
    calendarCells.push({
      day: i,
      isCurrentMonth: true,
      monthType: 'current',
      dateStr: `${year}-${month + 1}-${i}`
    });
  }

  // Next month cells (muted)
  const remainingCells = 42 - calendarCells.length; // standard 6-row grid
  for (let i = 1; i <= remainingCells; i++) {
    calendarCells.push({
      day: i,
      isCurrentMonth: false,
      monthType: 'next',
      dateStr: `${year}-${month + 2}-${i}`
    });
  }

  // Helper to determine cell styling and events
  const getEventForDay = (day: number, isCurrentMonth: boolean) => {
    if (!isCurrentMonth) return null;

    // Events matching screenshot in July 2026, and replicated for other months
    if (day === 8) {
      return {
        type: 'yellow-indicator',
        label: ''
      };
    }
    if (day === 15) {
      return {
        type: 'yellow-event',
        label: 'Último día recepción'
      };
    }
    if (day === daysInCurrentMonth) {
      return {
        type: 'red-event',
        label: 'Último día recepción'
      };
    }
    return null;
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date(2026, 6, 8)); // Return to July 2026 (design state)
  };

  const daysOfWeek = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  return (
    <div className="calendar-card">
      <div className="calendar-header-top">
        <div className="calendar-title-container">
          <div className="calendar-icon-bg">
            <Calendar size={18} style={{ color: '#ffffff' }} />
          </div>
          <h2>Calendario de pagos</h2>
        </div>
      </div>

      <div className="calendar-layout">
        {/* Main Grid */}
        <div className="calendar-grid-container">
          <div className="calendar-controls">
            <span className="current-month-label">
              {monthNames[month]} de {year}
            </span>
            <div className="control-buttons">
              <button className="btn-today" onClick={handleToday}>Hoy</button>
              <div className="nav-arrows">
                <button className="btn-arrow" onClick={handlePrevMonth}><ChevronLeft size={16} /></button>
                <button className="btn-arrow" onClick={handleNextMonth}><ChevronRight size={16} /></button>
              </div>
            </div>
          </div>

          <div className="calendar-grid">
            {/* Headers */}
            {daysOfWeek.map(d => (
              <div key={d} className="calendar-day-header">{d}</div>
            ))}

            {/* Cells */}
            {calendarCells.map((cell, idx) => {
              const event = getEventForDay(cell.day, cell.isCurrentMonth);
              let cellClass = "calendar-day-cell";
              if (!cell.isCurrentMonth) cellClass += " muted-day";

              // Apply active highlighting based on event type
              if (event?.type === 'yellow-indicator') cellClass += " event-yellow-indicator";
              if (event?.type === 'yellow-event') cellClass += " event-yellow-active";
              if (event?.type === 'red-event') cellClass += " event-red-active";

              const isToday = cell.isCurrentMonth && cell.day === 8 && month === 6 && year === 2026;
              if (isToday) cellClass += " today-cell";

              return (
                <div key={idx} className={cellClass}>
                  <span className="day-number">{cell.day}</span>
                  {event && event.label && (
                    <div className={`event-banner ${event.type}`}>
                      {event.label}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend Panel */}
        <div className="calendar-legend-panel" style={{ backgroundColor: 'transparent', borderLeft: 'none', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', justifyContent: 'flex-start', paddingTop: '40px' }}>
          <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="legend-dot dot-red" style={{ display: 'inline-block', width: '14px', height: '14px', borderRadius: '50%', backgroundColor: 'var(--color-red-dot)' }}></span>
            <span className="legend-text" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Fin de recepción de facturas del mes</span>
          </div>
          <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="legend-dot dot-yellow" style={{ display: 'inline-block', width: '14px', height: '14px', borderRadius: '50%', backgroundColor: 'var(--color-yellow-dot)' }}></span>
            <span className="legend-text" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Cierre de recepción de facturas PUE del mes</span>
          </div>
        </div>
      </div>
    </div>
  );
};
