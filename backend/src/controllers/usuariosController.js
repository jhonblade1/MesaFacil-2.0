const { validarIdPositivo } = require('../validators/clientesValidator');
const usuariosValidator = require('../validators/usuariosValidator');
const usuariosService = require('../services/usuariosService');

async function listarUsuarios(req, res, next) {
  try {
    const usuarios = await usuariosService.listarUsuarios();
    return res.json({ success: true, usuarios });
  } catch (error) {
    return next(error);
  }
}

async function crearUsuario(req, res, next) {
  try {
    const datos = usuariosValidator.validarCrearUsuario(req.body);
    await usuariosService.crearUsuario(datos);

    return res.status(201).json({
      success: true,
      mensaje: 'Cuenta del personal creada correctamente.'
    });
  } catch (error) {
    return next(error);
  }
}

async function actualizarUsuario(req, res, next) {
  try {
    const id = validarIdPositivo(req.params.id, 'El identificador de usuario no es válido.');
    const datos = usuariosValidator.validarActualizarUsuario(req.body);
    await usuariosService.actualizarUsuario(id, datos);

    return res.json({
      success: true,
      mensaje: 'Datos del trabajador actualizados.'
    });
  } catch (error) {
    return next(error);
  }
}

async function cambiarEstadoUsuario(req, res, next) {
  try {
    const id = validarIdPositivo(req.params.id, 'El identificador de usuario no es válido.');
    const { activo } = req.body;
    usuariosValidator.validarCambioEstadoUsuario(id, activo, req.usuario.id);
    await usuariosService.cambiarEstadoUsuario(id, activo);

    return res.json({
      success: true,
      mensaje: activo === 'S'
        ? 'Cuenta activada correctamente.'
        : 'Cuenta desactivada correctamente.'
    });
  } catch (error) {
    return next(error);
  }
}

async function restablecerPassword(req, res, next) {
  try {
    const id = validarIdPositivo(req.params.id, 'El identificador de usuario no es válido.');
    const { nuevaPassword } = req.body;
    usuariosValidator.validarNuevaPassword(nuevaPassword);
    await usuariosService.restablecerPassword(id, nuevaPassword);

    return res.json({
      success: true,
      mensaje: 'Contraseña restablecida correctamente.'
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  cambiarEstadoUsuario,
  restablecerPassword
};