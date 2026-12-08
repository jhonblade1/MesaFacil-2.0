const express = require('express');
const { listarClientes, obtenerCliente, actualizarCliente } = require('../controllers/clientesController');
const { verificarToken } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(verificarToken);

router.get('/', listarClientes);
router.get('/:id', obtenerCliente);
router.put('/:id', actualizarCliente);

module.exports = router;