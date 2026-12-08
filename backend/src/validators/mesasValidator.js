const AppError = require('../utils/appError');

const ESTADOS_MESA_PERMITIDOS = ['DISPONIBLE', 'BLOQUEADA', 'MANTENIMIENTO'];

function validarCambioEstadoMesa(idParam, body) {
  const idMesa = Number(idParam);
  const estado = String(body?.estado || '').trim().toUpperCase();

  if (!Number.isInteger(idMesa) || idMesa < 1) {
    throw new AppError('El identificador de la mesa no es válido.', 400);
  }

  if (!ESTADOS_MESA_PERMITIDOS.includes(estado)) {
    throw new AppError('El estado seleccionado no es válido.', 400);
  }

  return { idMesa, estado };
}

module.exports = { validarCambioEstadoMesa };