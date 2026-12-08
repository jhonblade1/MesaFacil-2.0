import { apiRequest } from './apiClient';

export const clientesService = {
  listar: () => apiRequest('/clientes'),
  actualizar: (idCliente, payload) =>
    apiRequest(`/clientes/${idCliente}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })
};