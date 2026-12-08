const express = require('express');
const { listarMesas, actualizarEstadoMesa } = require('../controllers/mesasController');
const { verificarToken } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(verificarToken);

router.get('/', listarMesas);
router.patch('/:id/estado', actualizarEstadoMesa);

module.exports = router;