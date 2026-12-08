import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { clientesService } from '../services/clientesService';
import './Clients.css';

function Clients() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [clienteEditar, setClienteEditar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [notificacion, setNotificacion] = useState('');

  const cargarClientes = useCallback(async () => {
    try {
      setCargando(true);
      setError('');
      const resultado = await clientesService.listar();
      setClientes(resultado.clientes || []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los clientes.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarClientes();
  }, [cargarClientes]);

  const clientesFiltrados = useMemo(() => {
    const texto = busqueda.toLowerCase();
    return clientes.filter(
      (cliente) =>
        `${cliente.NOMBRES} ${cliente.APELLIDOS}`.toLowerCase().includes(texto) ||
        String(cliente.TELEFONO).includes(texto) ||
        String(cliente.ID_CLIENTE).includes(texto)
    );
  }, [clientes, busqueda]);

  const abrirEdicion = (cliente) => {
    setClienteEditar({
      ...cliente,
      NOMBRES: cliente.NOMBRES || '',
      APELLIDOS: cliente.APELLIDOS || '',
      TELEFONO: cliente.TELEFONO || '',
      CORREO: cliente.CORREO || ''
    });
  };

  const actualizarCampo = (campo, valor) => {
    setClienteEditar((prev) => ({ ...prev, [campo]: valor }));
  };

  const guardarCambios = async (e) => {
    e.preventDefault();
    try {
      setGuardando(true);
      const resultado = await clientesService.actualizar(clienteEditar.ID_CLIENTE, {
        nombres: clienteEditar.NOMBRES,
        apellidos: clienteEditar.APELLIDOS,
        telefono: clienteEditar.TELEFONO,
        correo: clienteEditar.CORREO
      });
      setNotificacion(resultado.mensaje || 'Cliente actualizado correctamente.');
      setClienteEditar(null);
      await cargarClientes();
    } catch (err) {
      window.alert(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="clients-page">
      <div className="clients-header">
        <div>
          <span className="clients-tag">DIRECTORIO</span>
          <h1>Gestión de clientes</h1>
          <p>Consulta y actualiza los datos de los clientes registrados en Oracle.</p>
        </div>

        <button className="clients-refresh" onClick={cargarClientes}>
          <RefreshCw size={17} />
          Actualizar
        </button>
      </div>

      <div className="clients-toolbar">
        <div className="clients-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Buscar por nombre, teléfono o ID..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="clients-count">
          <Users size={18} />
          <span>{clientesFiltrados.length} clientes</span>
        </div>
      </div>

      {cargando ? (
        <div className="clients-empty">Cargando clientes desde Oracle...</div>
      ) : error ? (
        <div className="clients-empty">{error}</div>
      ) : clientesFiltrados.length === 0 ? (
        <div className="clients-empty">No se encontraron clientes.</div>
      ) : (
        <div className="clients-table-wrapper">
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
                  <td><span className="client-id">#{cliente.ID_CLIENTE}</span></td>
                  <td>
                    <div className="client-name">
                      <div className="client-avatar"><UserRound size={19} /></div>
                      <strong>{cliente.NOMBRES} {cliente.APELLIDOS}</strong>
                    </div>
                  </td>
                  <td>
                    <span className="client-contact"><Phone size={15} />{cliente.TELEFONO}</span>
                  </td>
                  <td>
                    <span className="client-contact"><Mail size={15} />{cliente.CORREO || 'No registrado'}</span>
                  </td>
                  <td>
                    {cliente.FECHA_REGISTRO
                      ? new Date(cliente.FECHA_REGISTRO).toLocaleDateString('es-PE')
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
              <button onClick={() => setClienteEditar(null)} aria-label="Cerrar">
                <X size={21} />
              </button>
            </div>

            <form onSubmit={guardarCambios}>
              <label>Nombres</label>
              <input
                value={clienteEditar.NOMBRES}
                onChange={(e) => actualizarCampo('NOMBRES', e.target.value)}
                required
              />

              <label>Apellidos</label>
              <input
                value={clienteEditar.APELLIDOS}
                onChange={(e) => actualizarCampo('APELLIDOS', e.target.value)}
                required
              />

              <label>Teléfono</label>
              <input
                value={clienteEditar.TELEFONO}
                onChange={(e) => actualizarCampo('TELEFONO', e.target.value)}
                required
              />

              <label>Correo electrónico</label>
              <input
                type="email"
                value={clienteEditar.CORREO}
                onChange={(e) => actualizarCampo('CORREO', e.target.value)}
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
          <button onClick={() => setNotificacion('')}>×</button>
        </div>
      )}
    </div>
  );
}

export default Clients;