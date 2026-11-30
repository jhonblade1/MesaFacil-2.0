
const oracledb = require('oracledb');
const bcrypt = require('bcryptjs');
const { conectarOracle } = require('../config/database');

const ROLES_PERMITIDOS = [
  'ADMIN',
  'GERENTE',
  'RECEPCIONISTA',
  'MOZO',
  'CAJERO'
];

// Listar usuarios del personal
async function listarUsuarios(req, res) {
  let connection;

  try {
    connection = await conectarOracle();

    const resultado = await connection.execute(
      `SELECT ID_USUARIO,
              USERNAME,
              NOMBRE_COMPLETO,
              ROL,
              ACTIVO
       FROM USUARIOS
       ORDER BY NOMBRE_COMPLETO`,
      {},
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({
      success: true,
      usuarios: resultado.rows
    });

  } catch (error) {
    console.error('Error al listar usuarios:', error);

    res.status(500).json({
      success: false,
      mensaje: 'No se pudo listar el personal.'
    });

  } finally {
    if (connection) await connection.close();
  }
}

// Crear cuenta de trabajador
async function crearUsuario(req, res) {
  let connection;

  try {
    const {
      username,
      password,
      nombreCompleto,
      rol
    } = req.body;

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      typeof nombreCompleto !== 'string' ||
      typeof rol !== 'string' ||
      !username.trim() ||
      !nombreCompleto.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        mensaje: 'Completa todos los campos.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        mensaje: 'La contraseña debe tener al menos 8 caracteres.'
      });
    }

    const rolNormalizado = rol.trim().toUpperCase();

    if (!ROLES_PERMITIDOS.includes(rolNormalizado)) {
      return res.status(400).json({
        success: false,
        mensaje: 'El rol seleccionado no es válido.'
      });
    }

    const usernameNormalizado = username.trim();

    const passwordHash = await bcrypt.hash(password, 10);

    connection = await conectarOracle();

    await connection.execute(
      `INSERT INTO USUARIOS (
        USERNAME,
        PASSWORD_HASH,
        NOMBRE_COMPLETO,
        ROL,
        ACTIVO
      ) VALUES (
        :username,
        :passwordHash,
        :nombreCompleto,
        :rol,
        'S'
      )`,
      {
        username: usernameNormalizado,
        passwordHash,
        nombreCompleto: nombreCompleto.trim(),
        rol: rolNormalizado
      }
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      mensaje: 'Cuenta del personal creada correctamente.'
    });

  } catch (error) {
    if (connection) await connection.rollback();

    if (error.errorNum === 1) {
      return res.status(409).json({
        success: false,
        mensaje: 'Ese nombre de usuario ya está registrado.'
      });
    }

    console.error('Error al crear usuario:', error);

    res.status(500).json({
      success: false,
      mensaje: 'No se pudo crear la cuenta.'
    });

  } finally {
    if (connection) await connection.close();
  }
}

// Actualizar datos del trabajador
async function actualizarUsuario(req, res) {
  let connection;

  try {
    const { id } = req.params;
    const {
      username,
      nombreCompleto,
      rol
    } = req.body;

    if (
      !username?.trim() ||
      !nombreCompleto?.trim() ||
      !rol
    ) {
      return res.status(400).json({
        success: false,
        mensaje: 'Completa todos los campos.'
      });
    }

    const rolNormalizado = rol.trim().toUpperCase();

    if (!ROLES_PERMITIDOS.includes(rolNormalizado)) {
      return res.status(400).json({
        success: false,
        mensaje: 'El rol seleccionado no es válido.'
      });
    }

    connection = await conectarOracle();

    const resultado = await connection.execute(
      `UPDATE USUARIOS
       SET USERNAME = :username,
           NOMBRE_COMPLETO = :nombreCompleto,
           ROL = :rol
       WHERE ID_USUARIO = :id`,
      {
        username: username.trim(),
        nombreCompleto: nombreCompleto.trim(),
        rol: rolNormalizado,
        id
      }
    );

    if (resultado.rowsAffected === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'No se encontró el usuario.'
      });
    }

    await connection.commit();

    res.json({
      success: true,
      mensaje: 'Datos del trabajador actualizados.'
    });

  } catch (error) {
    if (connection) await connection.rollback();

    if (error.errorNum === 1) {
      return res.status(409).json({
        success: false,
        mensaje: 'Ese nombre de usuario ya está registrado.'
      });
    }

    console.error('Error al actualizar usuario:', error);

    res.status(500).json({
      success: false,
      mensaje: 'No se pudo actualizar el usuario.'
    });

  } finally {
    if (connection) await connection.close();
  }
}

// Activar o desactivar cuenta
async function cambiarEstadoUsuario(req, res) {
  let connection;

  try {
    const { id } = req.params;
    const { activo } = req.body;

    if (activo !== 'S' && activo !== 'N') {
      return res.status(400).json({
        success: false,
        mensaje: 'El estado debe ser S o N.'
      });
    }

    if (Number(id) === Number(req.usuario.id) && activo === 'N') {
      return res.status(400).json({
        success: false,
        mensaje: 'No puedes desactivar tu propia cuenta.'
      });
    }

    connection = await conectarOracle();

    const resultado = await connection.execute(
      `UPDATE USUARIOS
       SET ACTIVO = :activo
       WHERE ID_USUARIO = :id`,
      { activo, id }
    );

    if (resultado.rowsAffected === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'No se encontró el usuario.'
      });
    }

    await connection.commit();

    res.json({
      success: true,
      mensaje: activo === 'S'
        ? 'Cuenta activada correctamente.'
        : 'Cuenta desactivada correctamente.'
    });

  } catch (error) {
    if (connection) await connection.rollback();

    console.error('Error al cambiar estado:', error);

    res.status(500).json({
      success: false,
      mensaje: 'No se pudo cambiar el estado de la cuenta.'
    });

  } finally {
    if (connection) await connection.close();
  }
}

// Restablecer contraseña
async function restablecerPassword(req, res) {
  let connection;

  try {
    const { id } = req.params;
    const { nuevaPassword } = req.body;

    if (
      typeof nuevaPassword !== 'string' ||
      nuevaPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        mensaje: 'La contraseña debe tener al menos 8 caracteres.'
      });
    }

    const passwordHash = await bcrypt.hash(nuevaPassword, 10);

    connection = await conectarOracle();

    const resultado = await connection.execute(
      `UPDATE USUARIOS
       SET PASSWORD_HASH = :passwordHash
       WHERE ID_USUARIO = :id`,
      { passwordHash, id }
    );

    if (resultado.rowsAffected === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'No se encontró el usuario.'
      });
    }

    await connection.commit();

    res.json({
      success: true,
      mensaje: 'Contraseña restablecida correctamente.'
    });

  } catch (error) {
    if (connection) await connection.rollback();

    console.error('Error al restablecer contraseña:', error);

    res.status(500).json({
      success: false,
      mensaje: 'No se pudo restablecer la contraseña.'
    });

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
