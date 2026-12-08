const { conectarOracle } = require('../config/database');
const clientesRepository = require('../repositories/clientesRepository');
const reservasRepository = require('../repositories/reservasRepository');
const AppError = require('../utils/appError');

async function listarReservas() {
  let connection;
  try {
    connection = await conectarOracle();
    return await reservasRepository.listarCalendario(connection);
  } finally {
    if (connection) await connection.close();
  }
}

async function crearReserva(datos) {
  let connection;
  try {
    connection = await conectarOracle();

    const existente = await clientesRepository.buscarPorTelefono(connection, datos.telefono);
    const idCliente = existente
      ? existente.ID_CLIENTE
      : await clientesRepository.crear(connection, datos);

    const idReserva = await reservasRepository.crear(connection, {
      idCliente,
      idMesa: datos.idMesa,
      inicio: datos.inicio,
      personas: datos.personas,
      observaciones: datos.observaciones
    });

    await connection.commit();
    return idReserva;
  } catch (error) {
    if (connection) await connection.rollback();
    throw error;
  } finally {
    if (connection) await connection.close();
  }
}

async function actualizarReserva(idReserva, datos) {
  let connection;
  try {
    connection = await conectarOracle();

    const reservaActual = await reservasRepository.buscarActivaPorId(connection, idReserva);
    if (!reservaActual) {
      throw new AppError('La reserva no existe o ya no se puede modificar.', 404);
    }

    await clientesRepository.actualizar(connection, reservaActual.ID_CLIENTE, datos);

    const actualizadas = await reservasRepository.actualizar(connection, idReserva, datos);
    if (actualizadas === 0) {
      throw new AppError('No se pudo modificar la reserva.', 404);
    }

    await connection.commit();
  } catch (error) {
    if (connection) await connection.rollback();
    throw error;
  } finally {
    if (connection) await connection.close();
  }
}

async function cancelarReserva(idReserva) {
  let connection;
  try {
    connection = await conectarOracle();
    const canceladas = await reservasRepository.cancelar(connection, idReserva);
    if (canceladas === 0) {
      throw new AppError('No se encontró una reserva activa que pueda cancelarse.', 404);
    }
    await connection.commit();
  } catch (error) {
    if (connection) await connection.rollback();
    throw error;
  } finally {
    if (connection) await connection.close();
  }
}

async function finalizarReserva(idReserva) {
  let connection;
  try {
    connection = await conectarOracle();
    const finalizadas = await reservasRepository.finalizar(connection, idReserva);
    if (finalizadas === 0) {
      throw new AppError('No se encontró una reserva activa para finalizar.', 404);
    }
    await connection.commit();
  } catch (error) {
    if (connection) await connection.rollback();
    throw error;
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = {
  listarReservas,
  crearReserva,
  actualizarReserva,
  cancelarReserva,
  finalizarReserva
};