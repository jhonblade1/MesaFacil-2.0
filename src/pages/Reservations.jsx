
import { useMemo, useState } from 'react';
import {
  Search,
  CalendarDays,
  Users,
  Armchair,
  Pencil,
  XCircle,
  Filter,
  ClipboardList,
  CheckCircle,
  Clock
} from 'lucide-react';

export default function Reservations({
  reservations,
  onNewReservation,
  onEditReservation,
  onCancelReservation,
  onFinalizeReservation
}) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');

  const normalizarEstado = (estado) => {
    const valor = String(estado || '').toUpperCase();

    if (valor === 'CONFIRMADA') return 'Confirmada';
    if (valor === 'PENDIENTE') return 'Pendiente';
    if (valor === 'CANCELADA') return 'Cancelada';
    if (valor === 'FINALIZADA' || valor === 'COMPLETADA') {
    return 'Finalizada';
    }
    return estado || 'Sin estado';
  };

  const filteredReservations = useMemo(() => {
    return [...reservations]
      .filter((reservation) => {
        const term = search.toLowerCase().trim();

        const matchesSearch =
          (reservation.cliente || '').toLowerCase().includes(term) ||
          (reservation.telefono || '').includes(term);

        const matchesDate =
          !dateFilter || reservation.fecha === dateFilter;

        const estado = normalizarEstado(reservation.estado);

        const matchesStatus =
          statusFilter === 'Todos' ||
          estado === statusFilter;

        return matchesSearch && matchesDate && matchesStatus;
      })
      .sort((a, b) =>
        `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`)
      );
  }, [reservations, search, dateFilter, statusFilter]);

  const formatDate = (date) => {
    if (!date) return '—';

    return new Date(`${date}T12:00:00`).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleCancel = (reservation) => {
    const confirmed = window.confirm(
      `¿Deseas cancelar la reserva de ${reservation.cliente}?`
    );

    if (confirmed) {
      onCancelReservation(reservation.id);
    }
  };

  const handleFinalize = async (reservation) => {
    const confirmed = window.confirm(
      `¿Confirmas que el cliente ${reservation.cliente} se ha retirado y deseas liberar la ${reservation.mesa}?`
    );

    if (!confirmed) return;

    if (!onFinalizeReservation) {
      window.alert('La función de finalización todavía no está conectada.');
      return;
    }

    const resultado = await onFinalizeReservation(reservation.id);

    if (resultado && resultado.success === false) {
      window.alert(resultado.message || 'No se pudo finalizar la reserva.');
    }
  };

  const activas = reservations.filter((r) =>
    ['CONFIRMADA', 'PENDIENTE'].includes(
      String(r.estado).toUpperCase()
    )
  );

  return (
    <div className="reservations-page">
      <div className="welcome-section">
        <div>
          <span className="welcome-tag">ADMINISTRACIÓN</span>
          <h1>Gestión de reservaciones</h1>
          <p>Consulta, busca y administra las reservas de tus clientes.</p>
        </div>

        <button className="primary-button" onClick={onNewReservation}>
          + Nueva reserva
        </button>
      </div>

      <div className="reservation-summary">
        <div className="reservation-summary-card">
          <ClipboardList size={21}/>
          <div>
            <strong>{reservations.length}</strong>
            <span>Total registradas</span>
          </div>
        </div>

        <div className="reservation-summary-card">
          <CalendarDays size={21}/>
          <div>
            <strong>{reservations.filter(r =>
              normalizarEstado(r.estado) === 'Confirmada'
            ).length}</strong>
            <span>Confirmadas</span>
          </div>
        </div>

        <div className="reservation-summary-card">
          <Users size={21}/>
          <div>
            <strong>{reservations.filter(r =>
              normalizarEstado(r.estado) === 'Pendiente'
            ).length}</strong>
            <span>Pendientes</span>
          </div>
        </div>

        <div className="reservation-summary-card">
          <CheckCircle size={21}/>
          <div>
            <strong>{reservations.filter(r =>
              normalizarEstado(r.estado) === 'Finalizada'
            ).length}</strong>
            <span>Finalizadas</span>
          </div>
        </div>
      </div>

      <section className="content-card">
        <div className="card-header">
          <div>
            <h3>Listado de reservaciones</h3>
            <p>{filteredReservations.length} resultados encontrados</p>
          </div>
        </div>

        <div className="reservation-filters">
          <div className="search-field">
            <Search size={18}/>
            <input
              type="search"
              placeholder="Buscar por cliente o teléfono..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-field">
            <CalendarDays size={17}/>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filtrar por fecha"
            />
          </div>

          <div className="filter-field">
            <Filter size={17}/>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filtrar por estado"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Confirmada">Confirmadas</option>
              <option value="Pendiente">Pendientes</option>
              <option value="Finalizada">Finalizadas</option>
              <option value="Cancelada">Canceladas</option>
            </select>
          </div>

          <button
            className="secondary-button"
            onClick={() => {
              setSearch('');
              setDateFilter('');
              setStatusFilter('Todos');
            }}
          >
            Limpiar
          </button>
        </div>

        <div className="reservation-summary-card">
          <Clock size={20}/>
          <div>
            <strong>{activas.length}</strong>
            <span>Reservas activas pendientes de finalizar</span>
          </div>
        </div>

        {filteredReservations.length === 0 ? (
          <div className="empty-state">
            <ClipboardList size={38}/>
            <strong>No se encontraron reservaciones</strong>
            <span>Prueba cambiando los filtros o registra una nueva reserva.</span>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="reservations-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Teléfono</th>
                  <th>Fecha</th>
                  <th>Hora inicio</th>
                  <th>Hora salida</th>
                  <th>Personas</th>
                  <th>Mesa</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filteredReservations.map((reservation) => {
                  const estado = normalizarEstado(reservation.estado);

                  const esActiva =
                    estado === 'Confirmada' ||
                    estado === 'Pendiente';

                  return (
                    <tr key={reservation.id}>
                      <td><strong>{reservation.cliente}</strong></td>
                      <td>{reservation.telefono}</td>
                      <td>{formatDate(reservation.fecha)}</td>
                      <td>{reservation.hora || '—'}</td>
                      <td>{reservation.horaFin || 'Pendiente'}</td>
                      <td>{reservation.personas}</td>
                      <td>
                        <span className="table-label">
                          <Armchair size={14}/>
                          {reservation.mesa}
                        </span>
                      </td>
                      <td>
                        <span className={`status ${
                          estado === 'Confirmada'
                            ? 'confirmed'
                            : estado === 'Pendiente'
                              ? 'pending'
                              : estado === 'Finalizada'
                                ? 'confirmed'
                                : 'cancelled'
                        }`}>
                          {estado}
                        </span>
                      </td>
                      <td>
                        <div className="reservation-actions">
                          {esActiva && (
                            <>
                              <button
                                className="action-edit"
                                title="Editar reserva"
                                aria-label={`Editar reserva de ${reservation.cliente}`}
                                onClick={() => onEditReservation(reservation)}
                              >
                                <Pencil size={16}/>
                              </button>

                              <button
                                className="action-cancel"
                                title="Cancelar reserva"
                                aria-label={`Cancelar reserva de ${reservation.cliente}`}
                                onClick={() => handleCancel(reservation)}
                              >
                                <XCircle size={16}/>
                              </button>

                              <button
                                className="action-edit"
                                title="Finalizar reserva y liberar mesa"
                                aria-label={`Finalizar reserva de ${reservation.cliente}`}
                                onClick={() => handleFinalize(reservation)}
                              >
                                <CheckCircle size={17}/>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
