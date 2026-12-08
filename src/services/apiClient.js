import { ENV } from '../config/env';

const TOKEN_KEY = 'mesafacil_token';

export function getAuthToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${ENV.API_URL}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && token) {
    window.dispatchEvent(new CustomEvent('mesafacil:unauthorized'));
  }

  if (!response.ok || data.success === false || data.exitoso === false) {
    throw new Error(data.mensaje || data.message || 'Error en la comunicación con el servidor.');
  }

  return data;
}