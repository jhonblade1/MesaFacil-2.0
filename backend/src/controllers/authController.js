
const oracledb = require('oracledb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { conectarOracle } = require('../config/database');

async function iniciarSesion(req, res) {
  let connection;

  try {
    const { username, password } = req.body;

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        mensaje: 'Ingresa tu usuario y contraseña.'
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('Falta configurar JWT_SECRET.');
    }

    connection = await conectarOracle();

    const resultado = await connection.execute(
      `SELECT ID_USUARIO,
              USERNAME,
              PASSWORD_HASH,
              NOMBRE_COMPLETO,
              ROL,
              ACTIVO
       FROM USUARIOS
       WHERE USERNAME = :username
         AND ACTIVO = 'S'`,
      { username: username.trim() },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        success: false,
        mensaje: 'Usuario o contraseña incorrectos.'
      });
    }

    const usuario = resultado.rows[0];

    const passwordValida = await bcrypt.compare(
      password,
      usuario.PASSWORD_HASH
    );

    if (!passwordValida) {
      return res.status(401).json({
        success: false,
        mensaje: 'Usuario o contraseña incorrectos.'
      });
    }

    const token = jwt.sign(
      {
        id: usuario.ID_USUARIO,
        username: usuario.USERNAME,
        rol: usuario.ROL
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.json({
      success: true,
      mensaje: 'Inicio de sesión correcto.',
      token,
      usuario: {
        id: usuario.ID_USUARIO,
        username: usuario.USERNAME,
        nombre: usuario.NOMBRE_COMPLETO,
        rol: usuario.ROL
      }
    });

  } catch (error) {
    console.error('Error al iniciar sesión:', error);

    return res.status(500).json({
      success: false,
      mensaje: 'No se pudo iniciar sesión.'
    });

  } finally {
    if (connection) await connection.close();
  }
}

module.exports = { iniciarSesion };
