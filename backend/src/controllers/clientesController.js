
const oracledb = require('oracledb');
const { conectarOracle } = require('../config/database');

// ==========================================
// 1. CONSULTAR TODOS LOS CLIENTES
// ==========================================
async function listarClientes(req, res) {
  let connection;

  try {
    connection = await conectarOracle();

    const resultado = await connection.execute(
      `SELECT ID_CLIENTE,
              NOMBRES,
              APELLIDOS,
              TELEFONO,
              CORREO,
              FECHA_REGISTRO
       FROM CLIENTES
       ORDER BY ID_CLIENTE DESC`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({
      success: true,
      clientes: resultado.rows
    });

  } catch (error) {
    console.error('Error al consultar clientes:', error);

    res.status(500).json({
      success: false,
      mensaje: 'No se pudieron consultar los clientes.'
    });

  } finally {
    if (connection) await connection.close();
  }
}

// ==========================================
// 2. CONSULTAR UN CLIENTE POR ID
// ==========================================
async function obtenerCliente(req, res) {
  let connection;

  try {
    const idCliente = Number(req.params.id);

    if (!Number.isInteger(idCliente) || idCliente < 1) {
      return res.status(400).json({
        success: false,
        mensaje: 'El identificador del cliente no es válido.'
      });
    }

    connection = await conectarOracle();

    const resultado = await connection.execute(
      `SELECT ID_CLIENTE,
              NOMBRES,
              APELLIDOS,
              TELEFONO,
              CORREO,
              FECHA_REGISTRO
       FROM CLIENTES
       WHERE ID_CLIENTE = :idCliente`,
      { idCliente },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'No se encontró el cliente.'
      });
    }

    res.json({
      success: true,
      cliente: resultado.rows[0]
    });

  } catch (error) {
    console.error('Error al consultar cliente:', error);

    res.status(500).json({
      success: false,
      mensaje: 'No se pudo consultar el cliente.'
    });

  } finally {
    if (connection) await connection.close();
  }
}

// ==========================================
// 3. EDITAR UN CLIENTE
// ==========================================
async function actualizarCliente(req, res) {
  let connection;

  try {
    const idCliente = Number(req.params.id);

    const {
      nombres,
      apellidos,
      telefono,
      correo
    } = req.body;

    if (
      !Number.isInteger(idCliente) ||
      idCliente < 1 ||
      !nombres?.trim() ||
      !apellidos?.trim() ||
      !telefono?.trim()
    ) {
      return res.status(400).json({
        success: false,
        mensaje: 'Completa los nombres, apellidos y teléfono.'
      });
    }

    connection = await conectarOracle();

    const resultado = await connection.execute(
      `UPDATE CLIENTES
       SET NOMBRES = :nombres,
           APELLIDOS = :apellidos,
           TELEFONO = :telefono,
           CORREO = :correo
       WHERE ID_CLIENTE = :idCliente`,
      {
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        telefono: telefono.trim(),
        correo: correo?.trim() || null,
        idCliente
      }
    );

    if (resultado.rowsAffected === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'No se encontró el cliente que deseas modificar.'
      });
    }

    await connection.commit();

    res.json({
      success: true,
      mensaje: 'Cliente actualizado correctamente.'
    });

  } catch (error) {
    if (connection) await connection.rollback();

    console.error('Error al actualizar cliente:', error);

    res.status(500).json({
      success: false,
      mensaje: 'No se pudo actualizar el cliente.',
      error: error.message
    });

  } finally {
    if (connection) await connection.close();
  }
}

module.exports = {
  listarClientes,
  obtenerCliente,
  actualizarCliente
};
