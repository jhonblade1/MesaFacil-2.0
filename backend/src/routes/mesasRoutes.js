const express = require('express');
const router = express.Router();
const {
  listarMesas,
  actualizarEstadoMesa
} = require('../controllers/mesasController');

router.get('/', listarMesas);
router.patch('/:id/estado', actualizarEstadoMesa);

module.exports = router;
