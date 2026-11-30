
const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        mensaje: 'No estás autorizado. Inicia sesión.'
      });
    }

    const token = authorization.split(' ')[1];

    const usuario = jwt.verify(token, process.env.JWT_SECRET);

    req.usuario = usuario;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      mensaje: 'Tu sesión no es válida o ha expirado.'
    });
  }
}

function soloAdmin(req, res, next) {
  if (!req.usuario || req.usuario.rol !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      mensaje: 'No tienes permisos para realizar esta acción.'
    });
  }

  next();
}

module.exports = {
  verificarToken,
  soloAdmin
};
