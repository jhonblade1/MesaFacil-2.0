const { env, validarEntorno } = require('./config/env');
const { inicializarPoolOracle, cerrarPoolOracle } = require('./config/database');
const app = require('./app');

async function iniciarServidor() {
  try {
    validarEntorno();
    await inicializarPoolOracle();
    console.log('Pool de conexiones Oracle inicializado correctamente.');

    const server = app.listen(env.port, () => {
      console.log('====================================');
      console.log('       MESAFÁCIL 2.0 - API REST     ');
      console.log('====================================');
      console.log(`Servidor activo en: http://localhost:${env.port}`);
    });

    const apagarOrdenadamente = async (signal) => {
      console.log(`\nRecibida señal ${signal}. Cerrando servidor y pool Oracle...`);
      server.close(async () => {
        await cerrarPoolOracle();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => apagarOrdenadamente('SIGINT'));
    process.on('SIGTERM', () => apagarOrdenadamente('SIGTERM'));
  } catch (error) {
    console.error('Error crítico al iniciar MesaFácil Backend:', error.message);
    process.exit(1);
  }
}

iniciarServidor();