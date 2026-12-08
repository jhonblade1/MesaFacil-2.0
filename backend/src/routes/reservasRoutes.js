const express = require('express');
const {
  listarReservas,
  listarMesas,
  crearReserva,
  actualizarReserva,
  finalizarReserva,
  cancelarReserva,
  actualizarEstadoMesa
} = require('../controllers/reservasController');
const { verificarToken } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(verificarToken);

router.get('/', listarReservas);
router.get('/mesas', listarMesas);
router.patch('/mesas/:id/estado', actualizarEstadoMesa);
router.post('/', crearReserva);
router.put('/:id', actualizarReserva);
router.patch('/:id/finalizar', finalizarReserva);
router.patch('/:id/cancelar', cancelarReserva);

module.exports = router;