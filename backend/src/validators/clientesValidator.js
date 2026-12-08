const AppError = require('../utils/appError');

function validarIdPositivo(valor, mensaje = 'El identificador no es válido.') {
  const id = Number(valor);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(mensaje, 400);
  }
  return id;
}

function validarDatosCliente(body) {
  const { nombres, apellidos, telefono, correo } = body || {};

  if (!nombres?.trim() || !apellidos?.trim() || !telefono?.trim()) {
    throw new AppError('Completa los nombres, apellidos y teléfono.', 400);
  }

  return {
    nombres: nombres.trim(),
    apellidos: apellidos.trim(),
    telefono: telefono.trim(),
    correo: correo?.trim() || null
  };
}

module.exports = {
  validarIdPositivo,
  validarDatosCliente
};