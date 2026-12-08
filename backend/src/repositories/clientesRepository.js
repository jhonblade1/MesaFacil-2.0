const oracledb = require('oracledb');

async function listarTodos(connection) {
  const result = await connection.execute(
    `SELECT ID_CLIENTE, NOMBRES, APELLIDOS, TELEFONO, CORREO, FECHA_REGISTRO
     FROM CLIENTES
     ORDER BY ID_CLIENTE DESC`,
    [],
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );
  return result.rows;
}

async function buscarPorId(connection, idCliente) {
  const result = await connection.execute(
    `SELECT ID_CLIENTE, NOMBRES, APELLIDOS, TELEFONO, CORREO, FECHA_REGISTRO
     FROM CLIENTES
     WHERE ID_CLIENTE = :idCliente`,
    { idCliente },
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );
  return result.rows[0] || null;
}

async function buscarPorTelefono(connection, telefono) {
  const result = await connection.execute(
    `SELECT ID_CLIENTE
     FROM CLIENTES
     WHERE TELEFONO = :telefono
     FETCH FIRST 1 ROWS ONLY`,
    { telefono },
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );
  return result.rows[0] || null;
}

async function crear(connection, { nombres, apellidos, telefono, correo }) {
  const result = await connection.execute(
    `INSERT INTO CLIENTES (NOMBRES, APELLIDOS, TELEFONO, CORREO)
     VALUES (:nombres, :apellidos, :telefono, :correo)
     RETURNING ID_CLIENTE INTO :idCliente`,
    {
      nombres,
      apellidos,
      telefono,
      correo: correo || null,
      idCliente: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
    }
  );
  return result.outBinds.idCliente[0];
}

async function actualizar(connection, idCliente, { nombres, apellidos, telefono, correo }) {
  const result = await connection.execute(
    `UPDATE CLIENTES
     SET NOMBRES = :nombres, APELLIDOS = :apellidos, TELEFONO = :telefono, CORREO = :correo
     WHERE ID_CLIENTE = :idCliente`,
    {
      nombres,
      apellidos,
      telefono,
      correo: correo || null,
      idCliente
    }
  );
  return result.rowsAffected;
}

module.exports = {
  listarTodos,
  buscarPorId,
  buscarPorTelefono,
  crear,
  actualizar
};