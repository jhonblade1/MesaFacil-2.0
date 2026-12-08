const express = require('express');
const authRoutes = require('./authRoutes');
const reservasRoutes = require('./reservasRoutes');
const clientesRoutes = require('./clientesRoutes');
const usuariosRoutes = require('./usuariosRoutes');
const mesasRoutes = require('./mesasRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/reservas', reservasRoutes);
router.use('/clientes', clientesRoutes);
router.use('/usuarios', usuariosRoutes);
router.use('/mesas', mesasRoutes);

module.exports = router;