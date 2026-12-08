import { useState } from 'react';
import {
  LockKeyhole,
  UserRound,
  Eye,
  EyeOff,
  LogIn,
  Utensils
} from 'lucide-react';
import { loginRequest } from '../services/authService';
import './Login.css';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    try {
      setCargando(true);
      const resultado = await loginRequest(username, password);
      onLogin(resultado.usuario, resultado.token);
    } catch (err) {
      setError(err.message || 'No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-container">
        <div className="login-brand">
          <div className="login-logo">
            <Utensils size={30} />
          </div>
          <h1>MesaFácil</h1>
          <p>Sistema de gestión de reservas</p>
        </div>

        <div className="login-card">
          <h2>Bienvenido</h2>
          <p className="login-subtitle">
            Ingresa tus credenciales para continuar
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-username">Usuario</label>
            <div className="login-input">
              <UserRound size={19} />
              <input
                id="login-username"
                type="text"
                placeholder="Ingresa tu usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <label htmlFor="login-password">Contraseña</label>
            <div className="login-input">
              <LockKeyhole size={19} />
              <input
                id="login-password"
                type={mostrarPassword ? 'text' : 'password'}
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setMostrarPassword((prev) => !prev)}
                aria-label="Mostrar u ocultar contraseña"
              >
                {mostrarPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && <div className="login-error">{error}</div>}

            <button type="submit" className="login-button" disabled={cargando}>
              {cargando ? 'Ingresando...' : 'Iniciar sesión'}
              <LogIn size={19} />
            </button>
          </form>
        </div>

        <p className="login-footer">© 2026 MesaFácil 2.0</p>
      </section>
    </main>
  );
}

export default Login;