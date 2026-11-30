
const express = require('express');

const {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  cambiarEstadoUsuario,
  restablecerPassword
} = require('../controllers/usuariosController');

const {
  verificarToken,
  soloAdmin
} = require('../middleware/authMiddleware');

const router = express.Router();

// Todas las rutas requieren sesión y permisos de administrador
router.use(verificarToken, soloAdmin);

// Listar personal
router.get('/', listarUsuarios);

// Crear cuenta
router.post('/', crearUsuario);

// Actualizar datos
router.put('/:id', actualizarUsuario);

// Activar o desactivar cuenta
router.patch('/:id/estado', cambiarEstadoUsuario);

// Restablecer contraseña
router.patch('/:id/password', restablecerPassword);

module.exports = router;
