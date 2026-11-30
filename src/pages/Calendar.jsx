import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Users,
  Armchair,
  Search,
  Pencil,
  ClipboardList,
  Phone
} from 'lucide-react';

import { TABLES } from '../data/tables';
import './Calendar.css';

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function fechaLocal(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function obtenerEstado(estado) {
  const value = String(estado || '').toUpperCase();

  if (value === 'CONFIRMADA') return 'Confirmada';
  if (value === 'PENDIENTE') return 'Pendiente';
  if (value === 'CANCELADA') return 'Cancelada';

  if (value === 'COMPLETADA' || value === 'FINALIZADA') {
    return 'Finalizada';
  }

  return estado || 'Sin estado';
}

function obtenerArea(nombreMesa) {
  const limpio = String(nombreMesa || '').trim().toUpperCase();
  const mesa = TABLES.find((item) => {
    const id = String(item.id || '').trim().toUpperCase();
    return (
      id === limpio ||
      id.replace(/^MESA\s*/i, '') === limpio.replace(/^MESA\s*/i, '')
    );
  });
  return mesa?.area || 'Sin área';
}

export default function Calendar({
  reservations = [],
  onEditReservation
}) {
  const hoy = fechaLocal(new Date());

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(hoy);
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [areaFilter, setAreaFilter] = useState('Todas');
  const [search, setSearch] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7;

  const monthName = currentDate.toLocaleDateString('es-PE', {
    month: 'long',
    year: 'numeric'
  });

  const reservationsByDate = useMemo(() => {
    const grouped = {};

    reservations.forEach((reservation) => {
      if (!reservation.fecha) return;

      if (!grouped[reservation.fecha]) {
        grouped[reservation.fecha] = [];
      }

      grouped[reservation.fecha].push(reservation);
    });

    return grouped;
  }, [reservations]);

  const selectedReservations = useMemo(() => {
    return (reservationsByDate[selectedDate] || [])
      .filter((reservation) => {
        const estado = obtenerEstado(reservation.estado);
        const area = obtenerArea(reservation.mesa);

        const matchesStatus =
          statusFilter === 'Todos' || estado === statusFilter;

        const matchesArea =
          areaFilter === 'Todas' || area === areaFilter;

        const term = search.trim().toLowerCase();

        const matchesSearch =
          !term ||
          String(reservation.cliente || '').toLowerCase().includes(term) ||
          String(reservation.telefono || '').includes(term) ||
          String(reservation.mesa || '').toLowerCase().includes(term);

        return matchesStatus && matchesArea && matchesSearch;
      })
      .sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));
  }, [
    reservationsByDate,
    selectedDate,
    statusFilter,
    areaFilter,
    search
  ]);

  const activeCount = selectedReservations.filter((reservation) =>
    ['CONFIRMADA', 'PENDIENTE'].includes(
      String(reservation.estado).toUpperCase()
    )
  ).length;

  const changeMonth = (direction) => {
    const next = new Date(year, month + direction, 1);
    setCurrentDate(next);
    setSelectedDate(fechaLocal(next));
  };

  const goToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(fechaLocal(now));
  };

  const selectDay = (day) => {
    setSelectedDate(fechaLocal(new Date(year, month, day)));
  };

  const formatDate = (date) => {
    return new Date(`${date}T12:00:00`).toLocaleDateString('es-PE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const reservationsForDay = reservationsByDate[selectedDate] || [];

  return (
    <main className="calendar-page">
      <header className="calendar-welcome">
        <div>
          <span className="welcome-tag">ORGANIZACIÓN</span>
          <h1>Calendario de reservas</h1>
          <p>Visualiza y administra las reservaciones de tu restaurante.</p>
        </div>

        <div className="calendar-header-icon">
          <CalendarDays size={28} />
        </div>
      </header>

      <section className="calendar-statistics">
        <article className="calendar-stat-card">
          <div className="calendar-stat-icon orange">
            <CalendarDays size={21} />
          </div>
          <div>
            <strong>{reservations.length}</strong>
            <span>Total de reservas</span>
          </div>
        </article>

        <article className="calendar-stat-card">
          <div className="calendar-stat-icon amber">
            <ClipboardList size={21} />
          </div>
          <div>
            <strong>{reservationsForDay.length}</strong>
            <span>Reservas del día</span>
          </div>
        </article>

        <article className="calendar-stat-card">
          <div className="calendar-stat-icon green">
            <Users size={21} />
          </div>
          <div>
            <strong>{activeCount}</strong>
            <span>Reservas activas filtradas</span>
          </div>
        </article>
      </section>

      <div className="calendar-main-grid">
        <section className="calendar-panel">
          <div className="calendar-panel-header">
            <div>
              <span className="calendar-overline">CALENDARIO MENSUAL</span>
              <h2>
                {monthName.charAt(0).toUpperCase() + monthName.slice(1)}
              </h2>
              <p>Selecciona una fecha para consultar sus reservas.</p>
            </div>

            <div className="calendar-controls">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Mes anterior"
              >
                <ChevronLeft size={19} />
              </button>

              <button type="button" className="today-btn" onClick={goToday}>
                Hoy
              </button>

              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Mes siguiente"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          </div>

          <div className="calendar-grid">
            {DIAS.map((day) => (
              <div className="calendar-weekday" key={day}>
                {day}
              </div>
            ))}

            {Array.from({ length: offset }, (_, index) => (
              <div className="calendar-empty" key={`empty-${index}`} />
            ))}

            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = index + 1;
              const date = fechaLocal(new Date(year, month, day));
              const dayReservations = reservationsByDate[date] || [];

              const activeReservations = dayReservations.filter((r) =>
                ['CONFIRMADA', 'PENDIENTE'].includes(
                  String(r.estado).toUpperCase()
                )
              );

              const isToday = date === hoy;
              const isSelected = date === selectedDate;

              return (
                <button
                  type="button"
                  key={date}
                  className={`calendar-day ${
                    isSelected ? 'is-selected' : ''
                  } ${isToday ? 'is-today' : ''} ${
                    dayReservations.length > 0 ? 'has-reservations' : ''
                  }`}
                  onClick={() => selectDay(day)}
                >
                  <span className="calendar-number">{day}</span>

                  {dayReservations.length > 0 && (
                    <>
                      <span className="calendar-reservation-count">
                        {dayReservations.length}
                        {dayReservations.length === 1
                          ? ' reserva'
                          : ' reservas'}
                      </span>

                      <span className="calendar-dots">
                        {activeReservations.length > 0 && (
                          <i className="calendar-dot active-dot" />
                        )}

                        {dayReservations.some(
                          (r) => String(r.estado).toUpperCase() === 'CANCELADA'
                        ) && <i className="calendar-dot cancelled-dot" />}

                        {dayReservations.some((r) =>
                          ['COMPLETADA', 'FINALIZADA'].includes(
                            String(r.estado).toUpperCase()
                          )
                        ) && <i className="calendar-dot finished-dot" />}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div className="calendar-legend">
            <span>
              <i className="calendar-dot active-dot" /> Activas
            </span>
            <span>
              <i className="calendar-dot cancelled-dot" /> Canceladas
            </span>
            <span>
              <i className="calendar-dot finished-dot" /> Finalizadas
            </span>
          </div>
        </section>

        <section className="calendar-panel calendar-day-panel">
          <div className="calendar-day-heading">
            <div>
              <span className="calendar-overline">DETALLE DE RESERVAS</span>
              <h2>{formatDate(selectedDate)}</h2>
              <p>
                {reservationsForDay.length}{' '}
                {reservationsForDay.length === 1
                  ? 'registro para esta fecha'
                  : 'registros para esta fecha'}
              </p>
            </div>
          </div>

          <div className="calendar-filters">
            <div className="calendar-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Buscar cliente, teléfono o mesa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="calendar-filters-row">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filtrar por estado"
              >
                <option value="Todos">Todos los estados</option>
                <option value="Confirmada">Confirmadas</option>
                <option value="Pendiente">Pendientes</option>
                <option value="Cancelada">Canceladas</option>
                <option value="Finalizada">Finalizadas</option>
              </select>

              <select
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
                aria-label="Filtrar por área"
              >
                <option value="Todas">Todas las áreas</option>
                <option value="Salón">Salón</option>
                <option value="Terraza">Terraza</option>
                <option value="VIP">VIP</option>
              </select>
            </div>
          </div>

          {selectedReservations.length === 0 ? (
            <div className="calendar-empty-state">
              <div className="calendar-empty-icon">
                <CalendarDays size={32} />
              </div>
              <strong>No se encontraron reservas</strong>
              <span>
                No hay reservas que coincidan con la fecha y los filtros
                seleccionados.
              </span>
            </div>
          ) : (
            <div className="calendar-reservation-list">
              {selectedReservations.map((reservation) => {
                const estado = obtenerEstado(reservation.estado);
                const active = ['Confirmada', 'Pendiente'].includes(estado);

                return (
                  <article
                    className={`calendar-reservation-card card-${estado.toLowerCase()}`}
                    key={reservation.id}
                  >
                    <div className="calendar-time-slot">
                      <strong>{reservation.hora || '--:--'}</strong>
                      <span>hrs</span>
                    </div>

                    <div className="calendar-reservation-body">
                      <div className="calendar-reservation-top">
                        <div>
                          <strong>{reservation.cliente}</strong>
                          <small>
                            <Phone size={12} /> {reservation.telefono}
                          </small>
                        </div>

                        <span
                          className={`calendar-status status-${estado.toLowerCase()}`}
                        >
                          <i className="status-dot" />
                          {estado}
                        </span>
                      </div>

                      {reservation.observaciones && (
                        <p className="calendar-observations">
                          {reservation.observaciones}
                        </p>
                      )}

                      <div className="calendar-reservation-bottom">
                        <div className="calendar-reservation-data">
                          <span>
                            <Armchair size={14} /> {reservation.mesa}
                          </span>
                          <span className="area-chip">
                            {obtenerArea(reservation.mesa)}
                          </span>
                          <span>
                            <Users size={14} /> {reservation.personas} pers.
                          </span>
                        </div>

                        {active && onEditReservation && (
                          <button
                            type="button"
                            className="calendar-edit-button"
                            onClick={() => onEditReservation(reservation)}
                          >
                            <Pencil size={13} />
                            Editar reserva
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}