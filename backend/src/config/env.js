const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const requiredVars = [
  'ORACLE_USER',
  'ORACLE_PASSWORD',
  'ORACLE_CONNECT_STRING',
  'JWT_SECRET'
];

function validarEntorno() {
  const faltantes = requiredVars.filter((key) => !process.env[key]);
  if (faltantes.length > 0) {
    throw new Error(
      `Faltan variables de entorno obligatorias en backend/.env: ${faltantes.join(', ')}`
    );
  }
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3001,
  corsOrigin: process.env.CORS_ORIGIN || '',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  oracle: {
    user: process.env.ORACLE_USER,
    password: process.env.ORACLE_PASSWORD,
    connectString: process.env.ORACLE_CONNECT_STRING,
    poolMin: Number(process.env.ORACLE_POOL_MIN) || 1,
    poolMax: Number(process.env.ORACLE_POOL_MAX) || 10,
    poolIncrement: Number(process.env.ORACLE_POOL_INCREMENT) || 1
  }
};

module.exports = { env, validarEntorno };