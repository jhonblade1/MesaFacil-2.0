const { env } = require('../config/env');

const CODIGOS_VALIDACION_ORACLE = [20001, 20002, 20003, 20004];

function rutaNoEncontrada(req, res) {
  res.status(404).json({
    success: false,
    exitoso: false,
    mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
}

function manejadorErrores(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      exitoso: false,
      mensaje: error.message
    });
  }

  if (CODIGOS_VALIDACION_ORACLE.includes(error.errorNum)) {
    const mensajeLimpio = String(error.message || '')
      .replace(/^ORA-\d+:\s*/i, '')
      .split('\n')[0]
      .trim();

    return res.status(400).json({
      success: false,
      exitoso: false,
      mensaje: mensajeLimpio || 'La operación infringe una regla de validación.'
    });
  }

  if (error.errorNum === 1) {
    return res.status(409).json({
      success: false,
      exitoso: false,
      mensaje: 'Ya existe un registro con esos datos únicos.'
    });
  }

  console.error('Error interno no controlado:', error);

  return res.status(500).json({
    success: false,
    exitoso: false,
    mensaje: 'Error interno del servidor.',
    ...(env.nodeEnv === 'development' ? { detalle: error.message } : {})
  });
}

module.exports = {
  rutaNoEncontrada,
  manejadorErrores
};