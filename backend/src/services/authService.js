const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { conectarOracle } = require('../config/database');
const { env } = require('../config/env');
const usuariosRepository = require('../repositories/usuariosRepository');
const AppError = require('../utils/appError');

async function autenticar({ username, password }) {
  let connection;

  try {
    connection = await conectarOracle();
    const usuario = await usuariosRepository.buscarActivoPorUsername(connection, username);

    if (!usuario) {
      throw new AppError('Usuario o contraseña incorrectos.', 401);
    }

    const passwordValida = await bcrypt.compare(password, usuario.PASSWORD_HASH);
    if (!passwordValida) {
      throw new AppError('Usuario o contraseña incorrectos.', 401);
    }

    const token = jwt.sign(
      {
        id: usuario.ID_USUARIO,
        username: usuario.USERNAME,
        rol: usuario.ROL
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    return {
      token,
      usuario: {
        id: usuario.ID_USUARIO,
        username: usuario.USERNAME,
        nombre: usuario.NOMBRE_COMPLETO,
        rol: usuario.ROL
      }
    };
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = { autenticar };