
import { useEffect, useState } from 'react';
import {
  Users,
  Search,
  Pencil,
  X,
  Save,
  RefreshCw,
  Mail,
  Phone,
  UserRound
} from 'lucide-react';

import './Clients.css';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/clientes`;
function Clients() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [clienteEditar, setClienteEditar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [notificacion, setNotificacion] = useState('');

  async function cargarClientes() {
    try {
      setCargando(true);
      setError('');

      const respuesta = await fetch(API_URL);
      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado.success) {
        throw new Error('No se pudieron cargar los clientes.');
      }

      setClientes(resultado.clientes);

    } catch (error) {
      console.error('Error al cargar clientes:', error);
      setError(error.message);

    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarClientes();
  }, []);

  const clientesFiltrados = clientes.filter((cliente) => {
    const texto = busqueda.toLowerCase();

    return (
      `${cliente.NOMBRES} ${cliente.APELLIDOS}`
        .toLowerCase().includes(texto) ||
      String(cliente.TELEFONO).includes(texto) ||
      String(cliente.ID_CLIENTE).includes(texto)
    );
  });

  function abrirEdicion(cliente) {
    setClienteEditar({
      ...cliente,
      NOMBRES: cliente.NOMBRES || '',
      APELLIDOS: cliente.APELLIDOS || '',
      TELEFONO: cliente.TELEFONO || '',
      CORREO: cliente.CORREO || ''
    });
  }

  async function guardarCambios(e) {
    e.preventDefault();

    try {
      setGuardando(true);

      const respuesta = await fetch(
        `${API_URL}/${clienteEditar.ID_CLIENTE}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            nombres: clienteEditar.NOMBRES,
            apellidos: clienteEditar.APELLIDOS,
            telefono: clienteEditar.TELEFONO,
            correo: clienteEditar.CORREO
          })
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado.success) {
        throw new Error(
          resultado.mensaje || 'No se pudo actualizar el cliente.'
        );
      }

      setNotificacion(resultado.mensaje);
      setClienteEditar(null);
      await cargarClientes();

    } catch (error) {
      setNotificacion(error.message);

    } finally {
      setGuardando(false);
    }
  }

  function actualizarCampo(campo, valor) {
    setClienteEditar((actual) => ({
      ...actual,
      [campo]: valor
    }));
  }

  return (
    <div className="clients-page">

      <div className="clients-header">
        <div>
          <span className="clients-eyebrow">ADMINISTRACIÓN</span>
          <h1>Gestión de clientes</h1>
          <p>Consulta y administra la información de tus clientes.</p>
        </div>

        <button
          className="clients-refresh"
          onClick={cargarClientes}
          disabled={cargando}
        >
          <RefreshCw size={17} />
          Actualizar
        </button>
      </div>

      <div className="clients-stats">
        <div className="clients-stat-card">
          <div className="clients-stat-icon">
            <Users size={22} />
          </div>
          <div>
            <span>Total de clientes</span>
            <strong>{clientes.length}</strong>
          </div>
        </div>
      </div>

      <div className="clients-toolbar">
        <div className="clients-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Buscar por nombre, teléfono o ID..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <span className="clients-count">
          {clientesFiltrados.length} clientes encontrados
        </span>
      </div>

      {cargando ? (
        <div className="clients-message">
          Cargando clientes...
        </div>
      ) : error ? (
        <div className="clients-message clients-error">
          {error}
          <button onClick={cargarClientes}>Reintentar</button>
        </div>
      ) : clientesFiltrados.length === 0 ? (
        <div className="clients-message">
          No se encontraron clientes.
        </div>
      ) : (
        <div className="clients-table-container">
          <table className="clients-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Cliente</th>
                <th>Teléfono</th>
                <th>Correo electrónico</th>
                <th>Fecha de registro</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {clientesFiltrados.map((cliente) => (
                <tr key={cliente.ID_CLIENTE}>
                  <td>
                    <span className="client-id">
                      #{cliente.ID_CLIENTE}
                    </span>
                  </td>

                  <td>
                    <div className="client-name">
                      <div className="client-avatar">
                        <UserRound size={19} />
                      </div>
                      <strong>
                        {cliente.NOMBRES} {cliente.APELLIDOS}
                      </strong>
                    </div>
                  </td>

                  <td>
                    <span className="client-contact">
                      <Phone size={15} />
                      {cliente.TELEFONO}
                    </span>
                  </td>

                  <td>
                    <span className="client-contact">
                      <Mail size={15} />
                      {cliente.CORREO || 'No registrado'}
                    </span>
                  </td>

                  <td>
                    {cliente.FECHA_REGISTRO
                      ? new Date(cliente.FECHA_REGISTRO)
                          .toLocaleDateString('es-PE')
                      : '—'}
                  </td>

                  <td>
                    <button
                      className="client-edit-button"
                      onClick={() => abrirEdicion(cliente)}
                    >
                      <Pencil size={15} />
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {clienteEditar && (
        <div className="client-modal-overlay">
          <div className="client-modal">

            <div className="client-modal-header">
              <div>
                <span>CLIENTE #{clienteEditar.ID_CLIENTE}</span>
                <h2>Editar información</h2>
              </div>

              <button
                onClick={() => setClienteEditar(null)}
                aria-label="Cerrar"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={guardarCambios}>
              <label>Nombres</label>
              <input
                value={clienteEditar.NOMBRES}
                onChange={(e) =>
                  actualizarCampo('NOMBRES', e.target.value)
                }
                required
              />

              <label>Apellidos</label>
              <input
                value={clienteEditar.APELLIDOS}
                onChange={(e) =>
                  actualizarCampo('APELLIDOS', e.target.value)
                }
                required
              />

              <label>Teléfono</label>
              <input
                value={clienteEditar.TELEFONO}
                onChange={(e) =>
                  actualizarCampo('TELEFONO', e.target.value)
                }
                required
              />

              <label>Correo electrónico</label>
              <input
                type="email"
                value={clienteEditar.CORREO}
                onChange={(e) =>
                  actualizarCampo('CORREO', e.target.value)
                }
              />

              <div className="client-modal-actions">
                <button
                  type="button"
                  className="client-cancel-button"
                  onClick={() => setClienteEditar(null)}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="client-save-button"
                  disabled={guardando}
                >
                  <Save size={17} />
                  {guardando ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {notificacion && (
        <div className="clients-notification">
          {notificacion}
          <button onClick={() => setNotificacion('')}>
            ×
          </button>
        </div>
      )}

    </div>
  );
}

export default Clients;
