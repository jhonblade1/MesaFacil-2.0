const express = require('express');
const authRoutes = require('./authRoutes');
const reservasRoutes = require('./reservasRoutes');
const clientesRoutes = require('./clientesRoutes');
const usuariosRoutes = require('./usuariosRoutes');
const mesasRoutes = require('./mesasRoutes');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    mensaje: 'API REST MesaFácil 2.0 operativa',
    version: '2.0.0'
  });
});

router.use('/auth', authRoutes);
router.use('/reservas', reservasRoutes);
router.use('/clientes', clientesRoutes);
router.use('/usuarios', usuariosRoutes);
router.use('/mesas', mesasRoutes);

module.exports = router;