const AppError = require('../utils/appError');

const ROLES_PERMITIDOS = ['ADMIN', 'GERENTE', 'RECEPCIONISTA', 'MOZO', 'CAJERO'];

function validarCrearUsuario(body) {
  const { username, password, nombreCompleto, rol } = body || {};

  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    typeof nombreCompleto !== 'string' ||
    typeof rol !== 'string' ||
    !username.trim() ||
    !nombreCompleto.trim() ||
    !password
  ) {
    throw new AppError('Completa todos los campos.', 400);
  }

  if (password.length < 8) {
    throw new AppError('La contraseña debe tener al menos 8 caracteres.', 400);
  }

  const rolNormalizado = rol.trim().toUpperCase();
  if (!ROLES_PERMITIDOS.includes(rolNormalizado)) {
    throw new AppError('El rol seleccionado no es válido.', 400);
  }

  return {
    username: username.trim(),
    password,
    nombreCompleto: nombreCompleto.trim(),
    rol: rolNormalizado
  };
}

function validarActualizarUsuario(body) {
  const { username, nombreCompleto, rol } = body || {};

  if (!username?.trim() || !nombreCompleto?.trim() || !rol) {
    throw new AppError('Completa todos los campos.', 400);
  }

  const rolNormalizado = rol.trim().toUpperCase();
  if (!ROLES_PERMITIDOS.includes(rolNormalizado)) {
    throw new AppError('El rol seleccionado no es válido.', 400);
  }

  return {
    username: username.trim(),
    nombreCompleto: nombreCompleto.trim(),
    rol: rolNormalizado
  };
}

function validarCambioEstadoUsuario(idTarget, activo, idActual) {
  if (activo !== 'S' && activo !== 'N') {
    throw new AppError('El estado debe ser S o N.', 400);
  }

  if (Number(idTarget) === Number(idActual) && activo === 'N') {
    throw new AppError('No puedes desactivar tu propia cuenta.', 400);
  }
}

function validarNuevaPassword(nuevaPassword) {
  if (typeof nuevaPassword !== 'string' || nuevaPassword.length < 8) {
    throw new AppError('La contraseña debe tener al menos 8 caracteres.', 400);
  }
}

module.exports = {
  ROLES_PERMITIDOS,
  validarCrearUsuario,
  validarActualizarUsuario,
  validarCambioEstadoUsuario,
  validarNuevaPassword
};