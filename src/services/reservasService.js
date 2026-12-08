import { apiRequest } from './apiClient';

export const reservasService = {
  listar: () => apiRequest('/reservas'),
  crear: (payload) =>
    apiRequest('/reservas', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  actualizar: (id, payload) =>
    apiRequest(`/reservas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  finalizar: (id) =>
    apiRequest(`/reservas/${id}/finalizar`, {
      method: 'PATCH'
    }),
  cancelar: (id) =>
    apiRequest(`/reservas/${id}/cancelar`, {
      method: 'PATCH'
    })
};