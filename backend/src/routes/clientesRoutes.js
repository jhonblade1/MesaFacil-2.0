
const express = require('express');

const {
  listarClientes,
  obtenerCliente,
  actualizarCliente
} = require('../controllers/clientesController');

const router = express.Router();

// Consultar todos los clientes
router.get('/', listarClientes);

// Consultar un cliente por ID
router.get('/:id', obtenerCliente);

// Actualizar un cliente
router.put('/:id', actualizarCliente);

module.exports = router;
