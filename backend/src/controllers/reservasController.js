const { validarIdPositivo } = require('../validators/clientesValidator');
const reservasValidator = require('../validators/reservasValidator');
const reservasService = require('../services/reservasService');
const mesasService = require('../services/mesasService');
const mesasValidator = require('../validators/mesasValidator');

async function listarReservas(req, res, next) {
  try {
    const reservas = await reservasService.listarReservas();
    return res.json(reservas);
  } catch (error) {
    return next(error);
  }
}

async function listarMesas(req, res, next) {
  try {
    const mesas = await mesasService.listarMesas();
    return res.json(mesas);
  } catch (error) {
    return next(error);
  }
}

async function crearReserva(req, res, next) {
  try {
    const datos = reservasValidator.validarPayloadReserva(req.body);
    const idReserva = await reservasService.crearReserva(datos);

    return res.status(201).json({
      success: true,
      exitoso: true,
      mensaje: 'Reserva registrada correctamente en Oracle.',
      idReserva
    });
  } catch (error) {
    return next(error);
  }
}

async function actualizarReserva(req, res, next) {
  try {
    const idReserva = validarIdPositivo(
      req.params.id,
      'El identificador de la reserva no es válido.'
    );
    const datos = reservasValidator.validarPayloadReserva(req.body);
    await reservasService.actualizarReserva(idReserva, datos);

    return res.json({
      success: true,
      exitoso: true,
      mensaje: 'Reserva modificada correctamente en Oracle.'
    });
  } catch (error) {
    return next(error);
  }
}

async function cancelarReserva(req, res, next) {
  try {
    const idReserva = validarIdPositivo(
      req.params.id,
      'El identificador de la reserva no es válido.'
    );
    await reservasService.cancelarReserva(idReserva);

    return res.json({
      success: true,
      exitoso: true,
      mensaje: 'Reserva cancelada correctamente en Oracle.'
    });
  } catch (error) {
    return next(error);
  }
}

async function finalizarReserva(req, res, next) {
  try {
    const idReserva = validarIdPositivo(
      req.params.id,
      'El identificador de la reserva no es válido.'
    );
    await reservasService.finalizarReserva(idReserva);

    return res.json({
      success: true,
      exitoso: true,
      mensaje: 'Reserva finalizada correctamente.'
    });
  } catch (error) {
    return next(error);
  }
}

async function actualizarEstadoMesa(req, res, next) {
  try {
    const { idMesa, estado } = mesasValidator.validarCambioEstadoMesa(
      req.params.id,
      req.body
    );
    const resultado = await mesasService.cambiarEstadoMesa(idMesa, estado);

    return res.json({
      success: true,
      mensaje: `El estado de ${resultado.numeroMesa} se actualizó correctamente.`,
      estado: resultado.estado
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listarReservas,
  listarMesas,
  crearReserva,
  actualizarReserva,
  finalizarReserva,
  cancelarReserva,
  actualizarEstadoMesa
};