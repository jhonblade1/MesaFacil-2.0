const bcrypt = require('bcryptjs');
const { conectarOracle } = require('../config/database');
const usuariosRepository = require('../repositories/usuariosRepository');
const AppError = require('../utils/appError');

async function listarUsuarios() {
  let connection;
  try {
    connection = await conectarOracle();
    return await usuariosRepository.listarTodos(connection);
  } finally {
    if (connection) await connection.close();
  }
}

async function crearUsuario({ username, password, nombreCompleto, rol }) {
  let connection;
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    connection = await conectarOracle();
    await usuariosRepository.insertar(connection, {
      username,
      passwordHash,
      nombreCompleto,
      rol
    });
    await connection.commit();
  } catch (error) {
    if (connection) await connection.rollback();
    if (error.errorNum === 1) {
      throw new AppError('Ese nombre de usuario ya está registrado.', 409);
    }
    throw error;
  } finally {
    if (connection) await connection.close();
  }
}

async function actualizarUsuario(id, datos) {
  let connection;
  try {
    connection = await conectarOracle();
    const actualizados = await usuariosRepository.actualizarDatos(connection, id, datos);
    if (actualizados === 0) {
      throw new AppError('No se encontró el usuario.', 404);
    }
    await connection.commit();
  } catch (error) {
    if (connection) await connection.rollback();
    if (error.errorNum === 1) {
      throw new AppError('Ese nombre de usuario ya está registrado.', 409);
    }
    throw error;
  } finally {
    if (connection) await connection.close();
  }
}

async function cambiarEstadoUsuario(id, activo) {
  let connection;
  try {
    connection = await conectarOracle();
    const actualizados = await usuariosRepository.actualizarEstado(connection, id, activo);
    if (actualizados === 0) {
      throw new AppError('No se encontró el usuario.', 404);
    }
    await connection.commit();
  } catch (error) {
    if (connection) await connection.rollback();
    throw error;
  } finally {
    if (connection) await connection.close();
  }
}

async function restablecerPassword(id, nuevaPassword) {
  let connection;
  try {
    const passwordHash = await bcrypt.hash(nuevaPassword, 10);
    connection = await conectarOracle();
    const actualizados = await usuariosRepository.actualizarPassword(connection, id, passwordHash);
    if (actualizados === 0) {
      throw new AppError('No se encontró el usuario.', 404);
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
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  cambiarEstadoUsuario,
  restablecerPassword
};