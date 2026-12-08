const express = require('express');
const cors = require('cors');
const { env } = require('./config/env');
const { conectarOracle } = require('./config/database');
const apiRoutes = require('./routes');
const { rutaNoEncontrada, manejadorErrores } = require('./middleware/errorMiddleware');

const app = express();

const origenesPermitidos = env.corsOrigin
  ? env.corsOrigin.split(',').map((o) => o.trim()).filter(Boolean)
  : null;

app.use(cors({
  origin(origin, callback) {
    if (!origenesPermitidos || !origin || origenesPermitidos.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origen no permitido por CORS.'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({
    success: true,
    mensaje: 'Servidor MesaFácil 2.0 funcionando correctamente'
  });
});

app.get('/api/estado-db', async (req, res, next) => {
  let connection;
  try {
    connection = await conectarOracle();
    const result = await connection.execute(`
      SELECT USER AS USUARIO, SYS_CONTEXT('USERENV', 'CON_NAME') AS CONTENEDOR
      FROM DUAL
    `);

    return res.json({
      success: true,
      conectado: true,
      datos: result.rows
    });
  } catch (error) {
    return next(error);
  } finally {
    if (connection) await connection.close();
  }
});

app.use('/api', apiRoutes);
app.use(rutaNoEncontrada);
app.use(manejadorErrores);

module.exports = app;