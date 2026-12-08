const AppError = require('../utils/appError');

function validarLogin(body) {
  const { username, password } = body || {};

  if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
    throw new AppError('Ingresa tu usuario y contraseña.', 400);
  }

  return {
    username: username.trim(),
    password
  };
}

module.exports = { validarLogin };