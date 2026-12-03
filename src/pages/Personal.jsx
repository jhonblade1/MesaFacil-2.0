
import { useEffect, useState } from 'react';
import {
  UserPlus,
  Search,
  Pencil,
  UserCheck,
  UserX,
  KeyRound,
  X,
  Users
} from 'lucide-react';

import './Personal.css';

const API_URL = (import.meta.env.VITE_API_URL || '/api/reservas').replace('/reservas', '/usuarios');

const ROLES = [
  'ADMIN',
  'GERENTE',
  'RECEPCIONISTA',
  'MOZO',
  'CAJERO'
];

export default function Personal() {
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modo, setModo] = useState('crear');
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const [formulario, setFormulario] = useState({
    username: '',
    password: '',
    nombreCompleto: '',
    rol: 'RECEPCIONISTA'
  });

  const token = sessionStorage.getItem('mesafacil_token');

  const cargarUsuarios = async () => {
    setCargando(true);
    setError('');

    try {
      const respuesta = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo cargar el personal.');
      }

      setUsuarios(datos.usuarios || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cambiarCampo = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value
    });
  };

  const abrirCrear = () => {
    setModo('crear');
    setUsuarioEditando(null);
    setFormulario({
      username: '',
      password: '',
      nombreCompleto: '',
      rol: 'RECEPCIONISTA'
    });
    setMensaje('');
    setError('');
    setModalAbierto(true);
  };

  const abrirEditar = (usuario) => {
    setModo('editar');
    setUsuarioEditando(usuario);
    setFormulario({
      username: usuario.USERNAME,
      password: '',
      nombreCompleto: usuario.NOMBRE_COMPLETO,
      rol: usuario.ROL
    });
    setMensaje('');
    setError('');
    setModalAbierto(true);
  };

  const guardarUsuario = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    const editando = modo === 'editar';

    const url = editando
      ? `${API_URL}/${usuarioEditando.ID_USUARIO}`
      : API_URL;

    const cuerpo = {
      username: formulario.username,
      nombreCompleto: formulario.nombreCompleto,
      rol: formulario.rol
    };

    if (!editando) {
      cuerpo.password = formulario.password;
    }

    try {
      const respuesta = await fetch(url, {
        method: editando ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(cuerpo)
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo guardar el usuario.');
      }

      setModalAbierto(false);
      setMensaje(datos.mensaje);
      await cargarUsuarios();

    } catch (err) {
      setError(err.message);
    }
  };

  const cambiarEstado = async (usuario) => {
    const nuevoEstado = usuario.ACTIVO === 'S' ? 'N' : 'S';

    if (!window.confirm(
      `¿Deseas ${nuevoEstado === 'S' ? 'activar' : 'desactivar'} la cuenta de ${usuario.NOMBRE_COMPLETO}?`
    )) return;

    try {
      const respuesta = await fetch(
        `${API_URL}/${usuario.ID_USUARIO}/estado`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ activo: nuevoEstado })
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje);
      }

      setMensaje(datos.mensaje);
      await cargarUsuarios();

    } catch (err) {
      setError(err.message);
    }
  };

  const restablecerPassword = async (usuario) => {
    const nuevaPassword = window.prompt(
      `Ingresa la nueva contraseña para ${usuario.NOMBRE_COMPLETO} (mínimo 8 caracteres):`
    );

    if (nuevaPassword === null) return;

    try {
      const respuesta = await fetch(
        `${API_URL}/${usuario.ID_USUARIO}/password`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ nuevaPassword })
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje);
      }

      setMensaje(datos.mensaje);

    } catch (err) {
      setError(err.message);
    }
  };

  const usuariosFiltrados = usuarios.filter((usuario) =>
    `${usuario.NOMBRE_COMPLETO} ${usuario.USERNAME} ${usuario.ROL}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  const activos = usuarios.filter((u) => u.ACTIVO === 'S').length;

  return (
    <div className="personal-page">

      <div className="personal-header">
        <div>
          <h2>Gestión del personal</h2>
          <p>Administra las cuentas y permisos de los trabajadores.</p>
        </div>

        <button className="personal-primary" onClick={abrirCrear}>
          <UserPlus size={18} />
          Nuevo trabajador
        </button>
      </div>

      <div className="personal-stats">
        <div className="personal-stat">
          <Users size={23} />
          <div>
            <span>Total de trabajadores</span>
            <strong>{usuarios.length}</strong>
          </div>
        </div>

        <div className="personal-stat">
          <UserCheck size={23} />
          <div>
            <span>Cuentas activas</span>
            <strong>{activos}</strong>
          </div>
        </div>

        <div className="personal-stat">
          <UserX size={23} />
          <div>
            <span>Cuentas inactivas</span>
            <strong>{usuarios.length - activos}</strong>
          </div>
        </div>
      </div>

      <div className="personal-toolbar">
        <div className="personal-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por nombre, usuario o rol..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      {mensaje && (
        <div className="personal-success">{mensaje}</div>
      )}

      {error && (
        <div className="personal-error">{error}</div>
      )}

      <div className="personal-table-container">
        <table className="personal-table">
          <thead>
            <tr>
              <th>Trabajador</th>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {cargando ? (
              <tr>
                <td colSpan="5">Cargando personal...</td>
              </tr>
            ) : usuariosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="5">No se encontraron trabajadores.</td>
              </tr>
            ) : (
              usuariosFiltrados.map((usuario) => (
                <tr key={usuario.ID_USUARIO}>
                  <td>
                    <strong>{usuario.NOMBRE_COMPLETO}</strong>
                  </td>

                  <td>{usuario.USERNAME}</td>

                  <td>
                    <span className="personal-role">
                      {usuario.ROL}
                    </span>
                  </td>

                  <td>
                    <span className={`personal-status ${
                      usuario.ACTIVO === 'S' ? 'activo' : 'inactivo'
                    }`}>
                      {usuario.ACTIVO === 'S' ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>

                  <td>
                    <div className="personal-actions">
                      <button
                        title="Editar"
                        onClick={() => abrirEditar(usuario)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        title="Restablecer contraseña"
                        onClick={() => restablecerPassword(usuario)}
                      >
                        <KeyRound size={17} />
                      </button>

                      <button
                        title={usuario.ACTIVO === 'S' ? 'Desactivar' : 'Activar'}
                        onClick={() => cambiarEstado(usuario)}
                      >
                        {usuario.ACTIVO === 'S'
                          ? <UserX size={17} />
                          : <UserCheck size={17} />
                        }
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalAbierto && (
        <div className="personal-modal-overlay">
          <div className="personal-modal">

            <div className="personal-modal-header">
              <div>
                <h3>
                  {modo === 'crear' ? 'Registrar trabajador' : 'Editar trabajador'}
                </h3>
                <p>Completa los datos de la cuenta.</p>
              </div>

              <button
                type="button"
                onClick={() => setModalAbierto(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardarUsuario}>
              <label>Nombre completo</label>
              <input
                name="nombreCompleto"
                value={formulario.nombreCompleto}
                onChange={cambiarCampo}
                required
              />

              <label>Nombre de usuario</label>
              <input
                name="username"
                value={formulario.username}
                onChange={cambiarCampo}
                required
              />

              {modo === 'crear' && (
                <>
                  <label>Contraseña inicial</label>
                  <input
                    type="password"
                    name="password"
                    value={formulario.password}
                    onChange={cambiarCampo}
                    minLength="8"
                    required
                  />
                </>
              )}

              <label>Rol del trabajador</label>
              <select
                name="rol"
                value={formulario.rol}
                onChange={cambiarCampo}
                required
              >
                {ROLES.map((rol) => (
                  <option key={rol} value={rol}>{rol}</option>
                ))}
              </select>

              {error && (
                <div className="personal-error">{error}</div>
              )}

              <div className="personal-modal-actions">
                <button
                  type="button"
                  className="personal-secondary"
                  onClick={() => setModalAbierto(false)}
                >
                  Cancelar
                </button>

                <button type="submit" className="personal-primary">
                  {modo === 'crear' ? 'Crear cuenta' : 'Guardar cambios'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
