
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { conectarOracle } = require('./config/database');

const reservasRoutes = require('./routes/reservasRoutes');
const clientesRoutes = require('./routes/clientesRoutes');
const authRoutes = require('./routes/authRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');
const mesasRoutes = require('./routes/mesasRoutes');

const app = express();

// Configuración general
app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Ruta principal
app.get('/', (req, res) => {
  res.json({
    success: true,
    mensaje: 'Servidor MesaFácil funcionando correctamente'
  });
});

// Verificar conexión con Oracle
app.get('/api/estado-db', async (req, res) => {
  let connection;

  try {
    connection = await conectarOracle();

    const result = await connection.execute(`
      SELECT
        USER AS USUARIO,
        SYS_CONTEXT('USERENV', 'CON_NAME') AS CONTENEDOR
      FROM DUAL
    `);

    res.json({
      success: true,
      conectado: true,
      datos: result.rows
    });

  } catch (error) {
    console.error('Error de conexión Oracle:', error);

    res.status(500).json({
      success: false,
      conectado: false,
      mensaje: 'No se pudo conectar con Oracle',
      error: error.message
    });

  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

// Rutas del sistema
app.use('/api/auth', authRoutes);
app.use('/api/reservas', reservasRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/mesas', mesasRoutes);

// Control de rutas inexistentes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    mensaje: 'Ruta no encontrada'
  });
});

// Manejo de errores
app.use((error, req, res, next) => {
  console.error('Error del servidor:', error);

  res.status(500).json({
    success: false,
    mensaje: 'Error interno del servidor'
  });
});

// Iniciar servidor
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log('====================================');
  console.log('       MESAFÁCIL 2.0');
  console.log('====================================');
  console.log(`Servidor: http://localhost:${PORT}`);
  console.log(`API reservas: http://localhost:${PORT}/api/reservas`);
  console.log(`API clientes: http://localhost:${PORT}/api/clientes`);
  console.log(`API usuarios: http://localhost:${PORT}/api/usuarios`);
  console.log('Servidor iniciado correctamente');
});

