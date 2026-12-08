import { memo, useMemo } from 'react';
import {
  CalendarCheck,
  Clock,
  Users,
  Armchair,
  Plus,
  ArrowUpRight
} from 'lucide-react';
import { TABLES } from '../data/tables';
import { obtenerFechaLocal } from '../hooks/useReservations';

function Dashboard({
  reservations = [],
  onNewReservation,
  onCancelReservation,
  onViewReservations
}) {
  const {
    reservasHoy,
    pendientes,
    clientesCount,
    ocupadas,
    disponibles,
    porcentaje,
    proximasReservas
  } = useMemo(() => {
    const today = obtenerFechaLocal();
    const hoyActivas = reservations.filter(
      (r) =>
        r.fecha === today &&
        !['CANCELADA', 'FINALIZADA'].includes(String(r.estado).toUpperCase())
    );
    const hoyPendientes = hoyActivas.filter(
      (r) => String(r.estado).toUpperCase() === 'PENDIENTE'
    );
    const clientesUnicos = new Set(
      reservations
        .filter((r) => String(r.estado).toUpperCase() !== 'CANCELADA')
        .map((r) => r.telefono)
    ).size;
    const mesasOcupadas = new Set(hoyActivas.map((r) => r.mesa)).size;
    const mesasDisponibles = Math.max(0, TABLES.length - mesasOcupadas);
    const pct = Math.round((mesasOcupadas / TABLES.length) * 100);
    const ordenadas = [...hoyActivas].sort((a, b) => a.hora.localeCompare(b.hora));

    return {
      reservasHoy: hoyActivas,
      pendientes: hoyPendientes,
      clientesCount: clientesUnicos,
      ocupadas: mesasOcupadas,
      disponibles: mesasDisponibles,
      porcentaje: pct,
      proximasReservas: ordenadas
    };
  }, [reservations]);

  const statistics = [
    {
      title: 'Reservas de hoy',
      value: reservasHoy.length,
      detail: 'Reservaciones activas',
      icon: CalendarCheck,
      color: 'orange'
    },
    {
      title: 'Pendientes',
      value: pendientes.length,
      detail: 'Por confirmar',
      icon: Clock,
      color: 'yellow'
    },
    {
      title: 'Clientes',
      value: clientesCount,
      detail: 'Clientes registrados',
      icon: Users,
      color: 'purple'
    },
    {
      title: 'Mesas disponibles',
      value: disponibles,
      detail: `De ${TABLES.length} mesas totales`,
      icon: Armchair,
      color: 'green'
    }
  ];

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <div>
          <span className="welcome-tag">RESUMEN OPERATIVO</span>
          <h1>¡Hola, administrador!</h1>
          <p>Este es el resumen de tu restaurante para hoy.</p>
        </div>

        <button className="primary-button" onClick={onNewReservation}>
          <Plus size={19} />
          Nueva reserva
        </button>
      </div>

      <div className="statistics-grid">
        {statistics.map((stat) => {
          const Icon = stat.icon;
          return (
            <div className="stat-card" key={stat.title}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={23} />
              </div>
              <div className="stat-content">
                <span>{stat.title}</span>
                <h2>{stat.value}</h2>
                <p>{stat.detail}</p>
              </div>
              <ArrowUpRight className="stat-arrow" size={18} />
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="content-card reservations-card">
          <div className="card-header">
            <div>
              <h3>Reservaciones de hoy</h3>
              <p>Reservas registradas para la fecha actual</p>
            </div>
            <button className="text-button" onClick={onViewReservations}>
              Ver todas
            </button>
          </div>

          {proximasReservas.length === 0 ? (
            <div className="empty-state">
              <CalendarCheck size={35} />
              <strong>No hay reservas para hoy</strong>
              <span>Registra una nueva reserva para comenzar.</span>
              <button className="text-button" onClick={onNewReservation}>
                Crear primera reserva
              </button>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Hora</th>
                    <th>Personas</th>
                    <th>Mesa</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {proximasReservas.map((reserva) => {
                    const esConfirmada = String(reserva.estado).toUpperCase() === 'CONFIRMADA';
                    return (
                      <tr key={reserva.id}>
                        <td><strong>{reserva.cliente}</strong></td>
                        <td>{reserva.hora}</td>
                        <td>{reserva.personas}</td>
                        <td>{reserva.mesa}</td>
                        <td>
                          <span className={`status ${esConfirmada ? 'confirmed' : 'pending'}`}>
                            {esConfirmada ? 'Confirmada' : 'Pendiente'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="cancel-button"
                            onClick={() => {
                              if (
                                onCancelReservation &&
                                window.confirm('¿Deseas cancelar esta reserva?')
                              ) {
                                onCancelReservation(reserva.id);
                              }
                            }}
                          >
                            Cancelar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="content-card summary-card">
          <div className="card-header">
            <div>
              <h3>Ocupación de mesas</h3>
              <p>Estado de las mesas reservadas hoy</p>
            </div>
          </div>

          <div className="occupancy">
            <div className="occupancy-number">
              <strong>{porcentaje}%</strong>
              <span>de ocupación</span>
            </div>
            <div className="progress-track">
              <div className="progress-value" style={{ width: `${porcentaje}%` }} />
            </div>
          </div>

          <div className="table-summary">
            <div>
              <span className="legend-dot occupied" />
              <span>Mesas ocupadas</span>
              <strong>{ocupadas}</strong>
            </div>
            <div>
              <span className="legend-dot available" />
              <span>Mesas disponibles</span>
              <strong>{disponibles}</strong>
            </div>
          </div>

          <div className="summary-note">
            <Armchair size={18} />
            <span>Capacidad total: {TABLES.length} mesas</span>
          </div>
        </section>
      </div>

      <footer className="dashboard-footer">
        <span>MesaFácil · Sistema de Reservas</span>
        <span>Información actualizada automáticamente</span>
      </footer>
    </div>
  );
}

export default memo(Dashboard);