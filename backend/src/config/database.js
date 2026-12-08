const oracledb = require('oracledb');
const { env } = require('./env');

let poolPromise = null;

async function inicializarPoolOracle() {
  if (!poolPromise) {
    poolPromise = oracledb.createPool({
      user: env.oracle.user,
      password: env.oracle.password,
      connectString: env.oracle.connectString,
      poolMin: env.oracle.poolMin,
      poolMax: env.oracle.poolMax,
      poolIncrement: env.oracle.poolIncrement
    });
  }
  return poolPromise;
}

async function conectarOracle() {
  try {
    const pool = await inicializarPoolOracle();
    return await pool.getConnection();
  } catch (error) {
    console.error('Error al obtener conexión del pool de Oracle:', error.message);
    throw error;
  }
}

async function cerrarPoolOracle() {
  if (poolPromise) {
    const pool = await poolPromise;
    await pool.close(5);
    poolPromise = null;
  }
}

module.exports = {
  inicializarPoolOracle,
  conectarOracle,
  cerrarPoolOracle
};