const oracledb = require('oracledb');

async function listarCalendario(connection) {
  const result = await connection.execute(
    `SELECT ID_RESERVA,
            FECHA_HORA_INICIO,
            FECHA_HORA_FIN,
            NUM_PERSONAS,
            ESTADO_RESERVA,
            CLIENTE,
            TELEFONO,
            ID_MESA,
            NUMERO_MESA,
            CAPACIDAD,
            AREA,
            OBSERVACIONES
     FROM VW_CALENDARIO_RESERVAS
     ORDER BY FECHA_HORA_INICIO DESC`,
    [],
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );
  return result.rows;
}

async function buscarActivaPorId(connection, idReserva) {
  const result = await connection.execute(
    `SELECT ID_CLIENTE
     FROM RESERVAS
     WHERE ID_RESERVA = :idReserva
       AND ESTADO IN ('PENDIENTE', 'CONFIRMADA')`,
    { idReserva },
    { outFormat: oracledb.OUT_FORMAT_OBJECT }
  );
  return result.rows[0] || null;
}

async function crear(connection, { idCliente, idMesa, inicio, personas, observaciones }) {
  const result = await connection.execute(
    `INSERT INTO RESERVAS
       (ID_CLIENTE, ID_MESA, FECHA_HORA_INICIO, FECHA_HORA_FIN, NUM_PERSONAS, ESTADO, OBSERVACIONES)
     VALUES
       (:idCliente, :idMesa, :inicio, NULL, :personas, 'CONFIRMADA', :observaciones)
     RETURNING ID_RESERVA INTO :idReserva`,
    {
      idCliente,
      idMesa,
      inicio,
      personas,
      observaciones: observaciones || null,
      idReserva: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
    }
  );
  return result.outBinds.idReserva[0];
}

async function actualizar(connection, idReserva, { idMesa, inicio, personas, observaciones }) {
  const result = await connection.execute(
    `UPDATE RESERVAS
     SET ID_MESA = :idMesa,
         FECHA_HORA_INICIO = :inicio,
         FECHA_HORA_FIN = NULL,
         NUM_PERSONAS = :personas,
         OBSERVACIONES = :observaciones
     WHERE ID_RESERVA = :idReserva
       AND ESTADO IN ('PENDIENTE', 'CONFIRMADA')`,
    {
      idMesa,
      inicio,
      personas,
      observaciones: observaciones || null,
      idReserva
    }
  );
  return result.rowsAffected;
}

async function cancelar(connection, idReserva) {
  const result = await connection.execute(
    `UPDATE RESERVAS
     SET ESTADO = 'CANCELADA'
     WHERE ID_RESERVA = :idReserva
       AND ESTADO IN ('PENDIENTE', 'CONFIRMADA')`,
    { idReserva }
  );
  return result.rowsAffected;
}

async function finalizar(connection, idReserva) {
  const result = await connection.execute(
    `UPDATE RESERVAS
     SET FECHA_HORA_FIN = SYSTIMESTAMP,
         ESTADO = 'COMPLETADA'
     WHERE ID_RESERVA = :idReserva
       AND ESTADO IN ('PENDIENTE', 'CONFIRMADA')`,
    { idReserva }
  );
  return result.rowsAffected;
}

module.exports = {
  listarCalendario,
  buscarActivaPorId,
  crear,
  actualizar,
  cancelar,
  finalizar
};