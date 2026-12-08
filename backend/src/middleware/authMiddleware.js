const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

function verificarToken(req, res, next) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        exitoso: false,
        mensaje: 'No estás autorizado. Inicia sesión.'
      });
    }

    const token = authorization.split(' ')[1];
    req.usuario = jwt.verify(token, env.jwtSecret);
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      exitoso: false,
      mensaje: 'Tu sesión no es válida o ha expirado.'
    });
  }
}

function autorizarRoles(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        success: false,
        exitoso: false,
        mensaje: 'No tienes permisos para realizar esta acción.'
      });
    }
    return next();
  };
}

const soloAdmin = autorizarRoles('ADMIN');

module.exports = {
  verificarToken,
  autorizarRoles,
  soloAdmin
};