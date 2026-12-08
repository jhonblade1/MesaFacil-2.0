const oracledb = require('oracledb');

async function listarTodas(connection) {
  const result = await connection.execute(
    `SELECT
       m.ID_MESA,
       m.NUMERO_MESA,
       m.ID_AREA,
       a.NOMBRE AS NOMBRE_AREA,
       a.NOMBRE AS AREA,
       m.CAPACIDAD,
       m.UBICACION_X,
       m.UBICACION_Y,
       m.FORMA,
       m.ESTADO
     FROM MESAS m
     LEFT JOIN AREAS a ON m.ID_AREA = a.ID_AREA
     ORDER BY m.ID_MESA`,
    [],
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );
  return result.rows;
}

async function buscarPorIdParaActualizar(connection, idMesa) {
  const result = await connection.execute(
    `SELECT ID_MESA, NUMERO_MESA, ESTADO
     FROM MESAS
     WHERE ID_MESA = :idMesa
     FOR UPDATE`,
    { idMesa },
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );
  return result.rows[0] || null;
}

async function contarReservasActivas(connection, idMesa) {
  const result = await connection.execute(
    `SELECT COUNT(*) AS TOTAL
     FROM RESERVAS
     WHERE ID_MESA = :idMesa
       AND ESTADO IN ('PENDIENTE', 'CONFIRMADA')`,
    { idMesa },
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );
  return Number(result.rows[0].TOTAL);
}

async function actualizarEstado(connection, idMesa, estado) {
  const result = await connection.execute(
    `UPDATE MESAS SET ESTADO = :estado WHERE ID_MESA = :idMesa`,
    { estado, idMesa }
  );
  return result.rowsAffected;
}

module.exports = {
  listarTodas,
  buscarPorIdParaActualizar,
  contarReservasActivas,
  actualizarEstado
};