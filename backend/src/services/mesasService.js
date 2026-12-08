const { conectarOracle } = require('../config/database');
const mesasRepository = require('../repositories/mesasRepository');
const AppError = require('../utils/appError');

async function listarMesas() {
  let connection;
  try {
    connection = await conectarOracle();
    return await mesasRepository.listarTodas(connection);
  } finally {
    if (connection) await connection.close();
  }
}

async function cambiarEstadoMesa(idMesa, estado) {
  let connection;
  try {
    connection = await conectarOracle();

    const mesa = await mesasRepository.buscarPorIdParaActualizar(connection, idMesa);
    if (!mesa) {
      throw new AppError('No se encontró la mesa seleccionada.', 404);
    }

    if (estado !== 'DISPONIBLE') {
      const reservasActivas = await mesasRepository.contarReservasActivas(connection, idMesa);
      if (reservasActivas > 0) {
        throw new AppError(
          'No se puede cambiar el estado: esta mesa tiene reservas activas. Atiende o cancela esas reservas primero.',
          409
        );
      }
    }

    await mesasRepository.actualizarEstado(connection, idMesa, estado);
    await connection.commit();

    return {
      numeroMesa: mesa.NUMERO_MESA,
      estado
    };
  } catch (error) {
    if (connection) await connection.rollback();
    throw error;
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = {
  listarMesas,
  cambiarEstadoMesa
};