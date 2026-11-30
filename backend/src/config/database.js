
const oracledb = require('oracledb');
require('dotenv').config();

async function conectarOracle() {
  let connection;

  try {
    connection = await oracledb.getConnection({
      user: process.env.ORACLE_USER,
      password: process.env.ORACLE_PASSWORD,
      connectString: process.env.ORACLE_CONNECT_STRING,
    });

    console.log('Conexión con Oracle exitosa');
    return connection;
  } catch (error) {
    console.error('Error al conectar con Oracle:', error.message);
    throw error;
  }
}

module.exports = { conectarOracle };
