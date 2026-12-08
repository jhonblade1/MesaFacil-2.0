import { apiRequest } from './apiClient';

export const usuariosService = {
  listar: () => apiRequest('/usuarios'),
  crear: (payload) =>
    apiRequest('/usuarios', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  actualizar: (id, payload) =>
    apiRequest(`/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  cambiarEstado: (id, activo) =>
    apiRequest(`/usuarios/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ activo })
    }),
  restablecerPassword: (id, nuevaPassword) =>
    apiRequest(`/usuarios/${id}/password`, {
      method: 'PATCH',
      body: JSON.stringify({ nuevaPassword })
    })
};