const oracledb = require('oracledb');

async function buscarActivoPorUsername(connection, username) {
  const result = await connection.execute(
    `SELECT ID_USUARIO, USERNAME, PASSWORD_HASH, NOMBRE_COMPLETO, ROL, ACTIVO
     FROM USUARIOS
     WHERE USERNAME = :username AND ACTIVO = 'S'`,
    { username },
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );
  return result.rows[0] || null;
}

async function listarTodos(connection) {
  const result = await connection.execute(
    `SELECT ID_USUARIO, USERNAME, NOMBRE_COMPLETO, ROL, ACTIVO
     FROM USUARIOS
     ORDER BY NOMBRE_COMPLETO`,
    {},
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );
  return result.rows;
}

async function insertar(connection, { username, passwordHash, nombreCompleto, rol }) {
  await connection.execute(
    `INSERT INTO USUARIOS (USERNAME, PASSWORD_HASH, NOMBRE_COMPLETO, ROL, ACTIVO)
     VALUES (:username, :passwordHash, :nombreCompleto, :rol, 'S')`,
    { username, passwordHash, nombreCompleto, rol }
  );
}

async function actualizarDatos(connection, id, { username, nombreCompleto, rol }) {
  const result = await connection.execute(
    `UPDATE USUARIOS
     SET USERNAME = :username, NOMBRE_COMPLETO = :nombreCompleto, ROL = :rol
     WHERE ID_USUARIO = :id`,
    { username, nombreCompleto, rol, id }
  );
  return result.rowsAffected;
}

async function actualizarEstado(connection, id, activo) {
  const result = await connection.execute(
    `UPDATE USUARIOS SET ACTIVO = :activo WHERE ID_USUARIO = :id`,
    { activo, id }
  );
  return result.rowsAffected;
}

async function actualizarPassword(connection, id, passwordHash) {
  const result = await connection.execute(
    `UPDATE USUARIOS SET PASSWORD_HASH = :passwordHash WHERE ID_USUARIO = :id`,
    { passwordHash, id }
  );
  return result.rowsAffected;
}

module.exports = {
  buscarActivoPorUsername,
  listarTodos,
  insertar,
  actualizarDatos,
  actualizarEstado,
  actualizarPassword
};