const oracledb = require('oracledb');
const { conectarOracle } = require('../config/database');

async function listarMesas(req, res) {
  let connection;

  try {
    connection = await conectarOracle();

    const result = await connection.execute(
      `SELECT
         m.ID_MESA,
         m.NUMERO_MESA,
         m.ID_AREA,
         a.NOMBRE AS NOMBRE_AREA,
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

    res.json({
      success: true,
      mesas: result.rows
    });
  } catch (error) {
    console.error('Error al listar mesas:', error);

    res.status(500).json({
      success: false,
      mensaje: 'No se pudieron consultar las mesas.',
      error: error.message
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

async function actualizarEstadoMesa(req, res) {
  let connection;
  const { id } = req.params;
  const { estado } = req.body;

  if (!estado) {
    return res.status(400).json({
      success: false,
      mensaje: 'El nuevo estado de la mesa es obligatorio.'
    });
  }

  try {
    connection = await conectarOracle();

    const result = await connection.execute(
      `UPDATE MESAS
          SET ESTADO = :estado
        WHERE ID_MESA = :id`,
      {
        estado: String(estado).toUpperCase(),
        id: Number(id)
      },
      { autoCommit: true }
    );

    if (result.rowsAffected === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Mesa no encontrada.'
      });
    }

    res.json({
      success: true,
      mensaje: 'Estado de la mesa actualizado correctamente.'
    });
  } catch (error) {
    console.error('Error al actualizar estado de mesa:', error);

    res.status(500).json({
      success: false,
      mensaje: 'No se pudo actualizar el estado de la mesa.',
      error: error.message
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

module.exports = {
  listarMesas,
  actualizarEstadoMesa
};
