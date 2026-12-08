const authValidator = require('../validators/authValidator');
const authService = require('../services/authService');

async function iniciarSesion(req, res, next) {
  try {
    const credenciales = authValidator.validarLogin(req.body);
    const sesion = await authService.autenticar(credenciales);

    return res.json({
      success: true,
      mensaje: 'Inicio de sesión correcto.',
      ...sesion
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { iniciarSesion };