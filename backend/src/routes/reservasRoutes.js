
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

const router = express.Router();

// Consultar reservas
router.get('/', listarReservas);

// Consultar mesas
router.get('/mesas', listarMesas);

// Cambiar estado de una mesa
router.patch('/mesas/:id/estado', actualizarEstadoMesa);

// Registrar reserva
router.post('/', crearReserva);

// Modificar reserva
router.put('/:id', actualizarReserva);

// Finalizar reserva
router.patch('/:id/finalizar', finalizarReserva);

// Cancelar reserva
router.patch('/:id/cancelar', cancelarReserva);

module.exports = router;
