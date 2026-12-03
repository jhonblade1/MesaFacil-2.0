import { useEffect, useMemo, useState } from 'react';
import {
  Armchair,
  Users,
  Search,
  RefreshCw,
  LayoutGrid,
  CheckCircle2,
  Clock3,
  Wrench,
  Ban
} from 'lucide-react';

import './Tables.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const AREAS = ['Todas', 'Salón', 'Terraza', 'VIP'];

function normalizarArea(area) {
  const valor = String(area || '').trim().toUpperCase();

  if (valor === 'SALON' || valor === 'SALÓN') return 'Salón';
  if (valor === 'TERRAZA') return 'Terraza';
  if (valor === 'VIP') return 'VIP';

  return area || 'Sin área';
}

function normalizarMesa(mesa) {
  return {
    id: mesa.ID_MESA ?? mesa.id_mesa ?? mesa.id,
    numero: mesa.NUMERO_MESA ?? mesa.numero_mesa ?? mesa.numero ?? 'Mesa',
    capacidad: Number(mesa.CAPACIDAD ?? mesa.capacidad ?? 0),
    area: normalizarArea(mesa.AREA ?? mesa.NOMBRE_AREA ?? mesa.area),
    forma: String(mesa.FORMA ?? mesa.forma ?? 'CUADRADA').toUpperCase(),
    estado: String(mesa.ESTADO ?? mesa.estado ?? 'DISPONIBLE').toUpperCase()
  };
}

function obtenerMesas(respuesta) {
  if (Array.isArray(respuesta)) return respuesta;
  if (Array.isArray(respuesta.mesas)) return respuesta.mesas;
  if (Array.isArray(respuesta.data)) return respuesta.data;
  if (Array.isArray(respuesta.datos)) return respuesta.datos;
  if (Array.isArray(respuesta.rows)) return respuesta.rows;

  return [];
}

function estadoPorReserva(mesa, reservations) {
  if (mesa.estado === 'BLOQUEADA') return 'BLOQUEADA';
  if (mesa.estado === 'MANTENIMIENTO') return 'MANTENIMIENTO';

  const ahora = new Date();

  const reservasMesa = reservations.filter((reserva) => {
    const nombreMesa = String(reserva.mesa || '').toUpperCase();
    const numeroMesa = String(mesa.numero).toUpperCase();

    const coincideMesa =
      nombreMesa === numeroMesa ||
      nombreMesa.replace('MESA ', '') === numeroMesa.replace('MESA ', '');

    const estado = String(reserva.estado || '').toUpperCase();

    return coincideMesa && ['PENDIENTE', 'CONFIRMADA'].includes(estado);
  });

  for (const reserva of reservasMesa) {
    if (!reserva.fecha || !reserva.hora) continue;

    const inicio = new Date(`${reserva.fecha}T${reserva.hora}:00`);
    const fin = reserva.horaFin
      ? new Date(`${reserva.fecha}T${reserva.horaFin}:00`)
      : new Date(inicio.getTime() + 2 * 60 * 60 * 1000);

    if (ahora >= inicio && ahora < fin) {
      return 'OCUPADA';
    }

    if (inicio > ahora && inicio.toDateString() === ahora.toDateString()) {
      return 'RESERVADA';
    }
  }

  return 'DISPONIBLE';
}

function Tables({ reservations = [] }) {
  const [mesas, setMesas] = useState([]);
  const [areaSeleccionada, setAreaSeleccionada] = useState('Todas');
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [guardandoMesa, setGuardandoMesa] = useState(null);

  const cargarMesas = async () => {
    try {
      setCargando(true);
      setError('');

      const baseUrl = API_URL.replace(/\/+$/, '');
      const url = `${baseUrl}/mesas`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('No se pudieron consultar las mesas.');
      }

      const resultado = await response.json();

      if (resultado.success === false) {
        throw new Error(resultado.mensaje || 'Error al consultar las mesas.');
      }

      const registros = obtenerMesas(resultado);
      setMesas(registros.map(normalizarMesa));
    } catch (err) {
      console.error('Error al cargar mesas:', err);
      setError(err.message || 'No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  const cambiarEstadoMesa = async (idMesa, nuevoEstado) => {
    try {
      setGuardandoMesa(idMesa);
      const baseUrl = API_URL.replace(/\/+$/, '');

      const response = await fetch(`${baseUrl}/mesas/${idMesa}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          estado: nuevoEstado
        })
      });

      const resultado = await response.json();

      if (!response.ok || resultado.success === false) {
        throw new Error(
          resultado.mensaje || 'No se pudo cambiar el estado.'
        );
      }

      window.alert(resultado.mensaje);
      await cargarMesas();
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      window.alert(error.message);
      await cargarMesas();
    } finally {
      setGuardandoMesa(null);
    }
  };

  useEffect(() => {
    cargarMesas();
  }, []);

  const mesasConEstado = useMemo(() => {
    return mesas.map((mesa) => ({
      ...mesa,
      estadoVisual: estadoPorReserva(mesa, reservations)
    }));
  }, [mesas, reservations]);

  const mesasFiltradas = useMemo(() => {
    return mesasConEstado.filter((mesa) => {
      const coincideArea =
        areaSeleccionada === 'Todas' || mesa.area === areaSeleccionada;

      const coincideBusqueda =
        String(mesa.numero).toLowerCase().includes(busqueda.toLowerCase()) ||
        mesa.area.toLowerCase().includes(busqueda.toLowerCase());

      return coincideArea && coincideBusqueda;
    });
  }, [mesasConEstado, areaSeleccionada, busqueda]);

  const disponibles = mesasConEstado.filter(
    (mesa) => mesa.estadoVisual === 'DISPONIBLE'
  ).length;

  const ocupadas = mesasConEstado.filter(
    (mesa) => mesa.estadoVisual === 'OCUPADA'
  ).length;

  const reservadas = mesasConEstado.filter(
    (mesa) => mesa.estadoVisual === 'RESERVADA'
  ).length;

  const bloqueadas = mesasConEstado.filter((mesa) =>
    ['BLOQUEADA', 'MANTENIMIENTO'].includes(mesa.estadoVisual)
  ).length;

  const capacidadTotal = mesasConEstado.reduce(
    (total, mesa) => total + mesa.capacidad,
    0
  );

  const etiquetaEstado = {
    DISPONIBLE: 'Disponible',
    OCUPADA: 'Ocupada',
    RESERVADA: 'Reservada',
    BLOQUEADA: 'Bloqueada',
    MANTENIMIENTO: 'Mantenimiento'
  };

  const iconoEstado = {
    DISPONIBLE: CheckCircle2,
    OCUPADA: Users,
    RESERVADA: Clock3,
    BLOQUEADA: Ban,
    MANTENIMIENTO: Wrench
  };

  return (
    <div className="tables-page">
      <div className="tables-welcome">
        <div>
          <span className="tables-tag">ADMINISTRACIÓN</span>
          <h1>Gestión de mesas</h1>
          <p>Consulta la distribución y disponibilidad de las mesas del restaurante.</p>
        </div>

        <button className="tables-refresh" onClick={cargarMesas}>
          <RefreshCw size={17} />
          Actualizar
        </button>
      </div>

      <div className="tables-stats">
        <div className="tables-stat-card">
          <div className="tables-stat-icon orange">
            <Armchair size={22} />
          </div>
          <div>
            <strong>{mesas.length}</strong>
            <span>Total de mesas</span>
          </div>
        </div>

        <div className="tables-stat-card">
          <div className="tables-stat-icon green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <strong>{disponibles}</strong>
            <span>Disponibles</span>
          </div>
        </div>

        <div className="tables-stat-card">
          <div className="tables-stat-icon red">
            <Users size={22} />
          </div>
          <div>
            <strong>{ocupadas}</strong>
            <span>Ocupadas</span>
          </div>
        </div>

        <div className="tables-stat-card">
          <div className="tables-stat-icon yellow">
            <Clock3 size={22} />
          </div>
          <div>
            <strong>{reservadas}</strong>
            <span>Reservadas</span>
          </div>
        </div>
      </div>

      <section className="tables-content">
        <div className="tables-content-header">
          <div>
            <h2>Distribución de mesas</h2>
            <p>
              {mesas.length} mesas registradas · Capacidad total: {capacidadTotal} personas
            </p>
          </div>

          <div className="tables-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Buscar mesa o área..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>

        <div className="tables-area-filters">
          {AREAS.map((area) => (
            <button
              key={area}
              className={areaSeleccionada === area ? 'active' : ''}
              onClick={() => setAreaSeleccionada(area)}
            >
              {area}
              {area === 'Todas'
                ? ` (${mesas.length})`
                : ` (${mesas.filter((m) => m.area === area).length})`}
            </button>
          ))}
        </div>

        <div className="tables-legend">
          <span>
            <i className="dot available" /> Disponible
          </span>
          <span>
            <i className="dot occupied" /> Ocupada
          </span>
          <span>
            <i className="dot reserved" /> Reservada
          </span>
          <span>
            <i className="dot blocked" /> Bloqueada / mantenimiento
          </span>
        </div>

        {cargando ? (
          <div className="tables-message">
            <RefreshCw className="tables-loading-icon" size={28} />
            <strong>Cargando mesas...</strong>
            <span>Consultando información de Oracle.</span>
          </div>
        ) : error ? (
          <div className="tables-message tables-error">
            <strong>No se pudieron cargar las mesas</strong>
            <span>{error}</span>
            <button className="tables-refresh" onClick={cargarMesas}>
              Intentar nuevamente
            </button>
          </div>
        ) : mesasFiltradas.length === 0 ? (
          <div className="tables-message">
            <LayoutGrid size={32} />
            <strong>No se encontraron mesas</strong>
            <span>Prueba cambiando el área o el texto de búsqueda.</span>
          </div>
        ) : (
          <div className="tables-grid">
            {mesasFiltradas.map((mesa) => {
              const Icon = iconoEstado[mesa.estadoVisual] || Armchair;
              const numeroCorto =
                String(mesa.numero).replace(/[^0-9]/g, '') || mesa.numero;

              return (
                <article
                  className={`table-card table-${mesa.estadoVisual.toLowerCase()}`}
                  key={mesa.id}
                >
                  <div className="table-card-top">
                    <span
                      className={`table-status-badge ${mesa.estadoVisual.toLowerCase()}`}
                    >
                      <Icon size={14} />
                      {etiquetaEstado[mesa.estadoVisual]}
                    </span>
                  </div>

                  <div className={`table-visual ${mesa.forma.toLowerCase()}`}>
                    {Array.from({ length: mesa.capacidad }).map((_, index) => (
                      <span
                        key={index}
                        className="table-chair"
                        style={{
                          '--chair-angle': `${(360 / Math.max(mesa.capacidad, 1)) * index}deg`
                        }}
                      />
                    ))}
                    <div className="table-surface">
                      <span>{numeroCorto}</span>
                    </div>
                  </div>

                  <h3>{mesa.numero}</h3>
                  <p className="table-area-name">{mesa.area}</p>

                  <div className="table-card-footer">
                    <span>
                      <Users size={16} />
                      {mesa.capacidad} personas
                    </span>
                    <span className="table-id">ID: {mesa.id}</span>
                  </div>

                  <div className="table-card-actions">
                    <label htmlFor={`estado-mesa-${mesa.id}`}>
                      Estado de la mesa
                    </label>

                    <select
                      id={`estado-mesa-${mesa.id}`}
                      className="table-state-select"
                      value={mesa.estado}
                      disabled={
                        mesa.estadoVisual === 'OCUPADA' ||
                        mesa.estadoVisual === 'RESERVADA' ||
                        guardandoMesa === mesa.id
                      }
                      onChange={(e) =>
                        cambiarEstadoMesa(mesa.id, e.target.value)
                      }
                    >
                      <option value="DISPONIBLE">Disponible</option>
                      <option value="MANTENIMIENTO">Mantenimiento</option>
                      <option value="BLOQUEADA">Bloqueada</option>
                    </select>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="tables-bottom-note">
        <span>
          <Armchair size={17} />
          {bloqueadas} mesas bloqueadas o en mantenimiento
        </span>
        <span>Información consultada desde Oracle</span>
      </div>
    </div>
  );
}

export default Tables;