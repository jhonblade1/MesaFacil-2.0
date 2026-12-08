import { apiRequest } from './apiClient';

export const mesasService = {
  listar: () => apiRequest('/mesas'),
  cambiarEstado: (idMesa, estado) =>
    apiRequest(`/mesas/${idMesa}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado })
    })
};