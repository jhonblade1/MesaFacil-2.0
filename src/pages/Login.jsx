
import { useState } from 'react';
import {
  LockKeyhole,
  UserRound,
  Eye,
  EyeOff,
  LogIn,
  Utensils
} from 'lucide-react';

import './Login.css';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/auth/login`;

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

      const respuesta = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username,
          password
        })
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado.success) {
        throw new Error(
          resultado.mensaje || 'No se pudo iniciar sesión.'
        );
      }

      sessionStorage.setItem('mesafacil_token', resultado.token);
      sessionStorage.setItem(
        'mesafacil_usuario',
        JSON.stringify(resultado.usuario)
      );

      onLogin(resultado.usuario);

    } catch (error) {
      setError(
        error.message || 'No se pudo conectar con el servidor.'
      );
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

            <label>Usuario</label>

            <div className="login-input">
              <UserRound size={19} />

              <input
                type="text"
                placeholder="Ingresa tu usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <label>Contraseña</label>

            <div className="login-input">
              <LockKeyhole size={19} />

              <input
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
                onClick={() => setMostrarPassword(!mostrarPassword)}
                aria-label="Mostrar u ocultar contraseña"
              >
                {mostrarPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />}
              </button>
            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={cargando}
            >
              {cargando ? 'Ingresando...' : 'Iniciar sesión'}
              <LogIn size={19} />
            </button>

          </form>
        </div>

        <p className="login-footer">
          © 2026 MesaFácil 2.0
        </p>

      </section>
    </main>
  );
}

export default Login;
