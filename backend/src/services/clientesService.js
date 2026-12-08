const { conectarOracle } = require('../config/database');
const clientesRepository = require('../repositories/clientesRepository');
const AppError = require('../utils/appError');

async function listarClientes() {
  let connection;
  try {
    connection = await conectarOracle();
    return await clientesRepository.listarTodos(connection);
  } finally {
    if (connection) await connection.close();
  }
}

async function obtenerCliente(idCliente) {
  let connection;
  try {
    connection = await conectarOracle();
    const cliente = await clientesRepository.buscarPorId(connection, idCliente);
    if (!cliente) {
      throw new AppError('No se encontró el cliente.', 404);
    }
    return cliente;
  } finally {
    if (connection) await connection.close();
  }
}

async function actualizarCliente(idCliente, datos) {
  let connection;
  try {
    connection = await conectarOracle();
    const actualizados = await clientesRepository.actualizar(connection, idCliente, datos);
    if (actualizados === 0) {
      throw new AppError('No se encontró el cliente que deseas modificar.', 404);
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
  listarClientes,
  obtenerCliente,
  actualizarCliente
};