const oracledb = require('oracledb');
const { conectarOracle } = require('../config/database');

// ==========================================
// 1. CONSULTAR TODAS LAS RESERVAS
// ==========================================
async function listarReservas(req, res) {
  let connection;

  try {
    connection = await conectarOracle();

    const resultado = await connection.execute(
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

    res.json(resultado.rows);

  } catch (error) {
    console.error('Error al consultar reservas:', error);
    res.status(500).json({
      mensaje: 'No se pudieron consultar las reservas',
      error: error.message
    });

  } finally {
    if (connection) await connection.close();
  }
}

// ==========================================
// 2. CONSULTAR LAS MESAS
// ==========================================
async function listarMesas(req, res) {
  let connection;

  try {
    connection = await conectarOracle();

    const resultado = await connection.execute(
      `SELECT M.ID_MESA,
              M.NUMERO_MESA,
              M.CAPACIDAD,
              M.ESTADO,
              A.NOMBRE AS AREA
       FROM MESAS M
       JOIN AREAS A ON A.ID_AREA = M.ID_AREA
       ORDER BY M.ID_MESA`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json(resultado.rows);

  } catch (error) {
    console.error('Error al consultar mesas:', error);
    res.status(500).json({
      mensaje: 'No se pudieron consultar las mesas',
      error: error.message
    });

  } finally {
    if (connection) await connection.close();
  }
}

// ==========================================
// 3. REGISTRAR UNA NUEVA RESERVA
// ==========================================
async function crearReserva(req, res) {
  let connection;

  try {
    const {
      nombres,
      apellidos,
      cliente,
      telefono,
      correo,
      idMesa,
      fechaHoraInicio,
      numPersonas,
      observaciones
    } = req.body;

    let nombreCliente = nombres;
    let apellidoCliente = apellidos;

    if ((!nombreCliente || !apellidoCliente) && cliente) {
      const partes = cliente.trim().split(/\s+/);
      nombreCliente = partes.shift();
      apellidoCliente = partes.join(' ') || '-';
    }

    if (
      !nombreCliente ||
      !apellidoCliente ||
      !telefono ||
      !idMesa ||
      !fechaHoraInicio ||
      !numPersonas
    ) {
      return res.status(400).json({
        mensaje: 'Completa los datos obligatorios de la reserva.'
      });
    }

    const inicio = new Date(fechaHoraInicio);
    const personas = Number(numPersonas);
    const mesa = Number(idMesa);

    if (
      Number.isNaN(inicio.getTime()) ||
      !Number.isInteger(personas) ||
      personas < 1 ||
      !Number.isInteger(mesa) ||
      mesa < 1
    ) {
      return res.status(400).json({
        mensaje: 'Verifica la fecha, la mesa y la cantidad de personas.'
      });
    }

    connection = await conectarOracle();

    // Buscar cliente existente por teléfono
    const clienteExistente = await connection.execute(
      `SELECT ID_CLIENTE
       FROM CLIENTES
       WHERE TELEFONO = :telefono
       FETCH FIRST 1 ROWS ONLY`,
      { telefono },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    let idCliente;

    if (clienteExistente.rows.length > 0) {
      idCliente = clienteExistente.rows[0].ID_CLIENTE;

    } else {
      const nuevoCliente = await connection.execute(
        `INSERT INTO CLIENTES
           (NOMBRES, APELLIDOS, TELEFONO, CORREO)
         VALUES
           (:nombres, :apellidos, :telefono, :correo)
         RETURNING ID_CLIENTE INTO :idCliente`,
        {
          nombres: nombreCliente,
          apellidos: apellidoCliente,
          telefono,
          correo: correo || null,
          idCliente: {
            dir: oracledb.BIND_OUT,
            type: oracledb.NUMBER
          }
        }
      );

      idCliente = nuevoCliente.outBinds.idCliente[0];
    }

    // Registrar reserva SIN hora de finalización
    const nuevaReserva = await connection.execute(
      `INSERT INTO RESERVAS
         (ID_CLIENTE,
          ID_MESA,
          FECHA_HORA_INICIO,
          FECHA_HORA_FIN,
          NUM_PERSONAS,
          ESTADO,
          OBSERVACIONES)
       VALUES
         (:idCliente,
          :idMesa,
          :inicio,
          NULL,
          :personas,
          'CONFIRMADA',
          :observaciones)
       RETURNING ID_RESERVA INTO :idReserva`,
      {
        idCliente,
        idMesa: mesa,
        inicio,
        personas,
        observaciones: observaciones || null,
        idReserva: {
          dir: oracledb.BIND_OUT,
          type: oracledb.NUMBER
        }
      }
    );

    await connection.commit();

    res.status(201).json({
      exitoso: true,
      mensaje: 'Reserva registrada correctamente en Oracle.',
      idReserva: nuevaReserva.outBinds.idReserva[0]
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Error al revertir:', rollbackError.message);
      }
    }

    console.error('Error al registrar reserva:', error);

    const esValidacionOracle = [
      20001, 20002, 20003, 20004
    ].includes(error.errorNum);

    res.status(esValidacionOracle ? 400 : 500).json({
      exitoso: false,
      mensaje: esValidacionOracle
        ? error.message
        : 'No se pudo registrar la reserva.',
      error: error.message
    });

  } finally {
    if (connection) await connection.close();
  }
}

// ==========================================
// 4. ACTUALIZAR UNA RESERVA
// ==========================================
async function actualizarReserva(req, res) {
  let connection;

  try {
    const idReserva = Number(req.params.id);

    const {
      nombres,
      apellidos,
      cliente,
      telefono,
      correo,
      idMesa,
      fechaHoraInicio,
      numPersonas,
      observaciones
    } = req.body;

    let nombreCliente = nombres;
    let apellidoCliente = apellidos;

    if ((!nombreCliente || !apellidoCliente) && cliente) {
      const partes = cliente.trim().split(/\s+/);
      nombreCliente = partes.shift();
      apellidoCliente = partes.join(' ') || '-';
    }

    if (
      !Number.isInteger(idReserva) ||
      idReserva < 1 ||
      !nombreCliente ||
      !apellidoCliente ||
      !telefono ||
      !idMesa ||
      !fechaHoraInicio ||
      !numPersonas
    ) {
      return res.status(400).json({
        exitoso: false,
        mensaje: 'Completa correctamente los datos obligatorios.'
      });
    }

    const inicio = new Date(fechaHoraInicio);
    const personas = Number(numPersonas);
    const mesa = Number(idMesa);

    if (
      Number.isNaN(inicio.getTime()) ||
      !Number.isInteger(personas) ||
      personas < 1 ||
      !Number.isInteger(mesa) ||
      mesa < 1
    ) {
      return res.status(400).json({
        exitoso: false,
        mensaje: 'Verifica la fecha, la mesa y la cantidad de personas.'
      });
    }

    connection = await conectarOracle();

    // Buscar la reserva y su cliente
    const reservaActual = await connection.execute(
      `SELECT ID_CLIENTE
       FROM RESERVAS
       WHERE ID_RESERVA = :idReserva
         AND ESTADO IN ('PENDIENTE', 'CONFIRMADA')`,
      { idReserva },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (reservaActual.rows.length === 0) {
      return res.status(404).json({
        exitoso: false,
        mensaje: 'La reserva no existe o ya no se puede modificar.'
      });
    }

    const idCliente = reservaActual.rows[0].ID_CLIENTE;

    // Actualizar los datos del cliente
    await connection.execute(
      `UPDATE CLIENTES
       SET NOMBRES = :nombres,
           APELLIDOS = :apellidos,
           TELEFONO = :telefono,
           CORREO = :correo
       WHERE ID_CLIENTE = :idCliente`,
      {
        nombres: nombreCliente,
        apellidos: apellidoCliente,
        telefono,
        correo: correo || null,
        idCliente
      }
    );

    // Actualizar la reserva manteniendo FECHA_HORA_FIN en NULL mientras siga activa
    const resultado = await connection.execute(
      `UPDATE RESERVAS
       SET ID_MESA = :idMesa,
           FECHA_HORA_INICIO = :inicio,
           FECHA_HORA_FIN = NULL,
           NUM_PERSONAS = :personas,
           OBSERVACIONES = :observaciones
       WHERE ID_RESERVA = :idReserva
         AND ESTADO IN ('PENDIENTE', 'CONFIRMADA')`,
      {
        idMesa: mesa,
        inicio,
        personas,
        observaciones: observaciones || null,
        idReserva
      }
    );

    if (resultado.rowsAffected === 0) {
      await connection.rollback();

      return res.status(404).json({
        exitoso: false,
        mensaje: 'No se pudo modificar la reserva.'
      });
    }

    await connection.commit();

    res.json({
      exitoso: true,
      mensaje: 'Reserva modificada correctamente en Oracle.'
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Error al revertir:', rollbackError.message);
      }
    }

    console.error('Error al modificar reserva:', error);

    const esValidacionOracle = [
      20001, 20002, 20003, 20004
    ].includes(error.errorNum);

    res.status(esValidacionOracle ? 400 : 500).json({
      exitoso: false,
      mensaje: esValidacionOracle
        ? error.message
        : 'No se pudo modificar la reserva.',
      error: error.message
    });

  } finally {
    if (connection) await connection.close();
  }
}

// ==========================================
// 5. CANCELAR UNA RESERVA
// ==========================================
async function cancelarReserva(req, res) {
  let connection;

  try {
    const idReserva = Number(req.params.id);

    if (!Number.isInteger(idReserva) || idReserva < 1) {
      return res.status(400).json({
        exitoso: false,
        mensaje: 'El identificador de la reserva no es válido.'
      });
    }

    connection = await conectarOracle();

    const resultado = await connection.execute(
      `UPDATE RESERVAS
       SET ESTADO = 'CANCELADA'
       WHERE ID_RESERVA = :idReserva
         AND ESTADO IN ('PENDIENTE', 'CONFIRMADA')`,
      { idReserva }
    );

    if (resultado.rowsAffected === 0) {
      await connection.rollback();

      return res.status(404).json({
        exitoso: false,
        mensaje: 'No se encontró una reserva activa que pueda cancelarse.'
      });
    }

    await connection.commit();

    res.json({
      exitoso: true,
      mensaje: 'Reserva cancelada correctamente en Oracle.'
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Error al revertir:', rollbackError.message);
      }
    }

    console.error('Error al cancelar reserva:', error);

    res.status(500).json({
      exitoso: false,
      mensaje: 'No se pudo cancelar la reserva.',
      error: error.message
    });

  } finally {
    if (connection) await connection.close();
  }
}

// ==========================================
// 6. FINALIZAR UNA RESERVA
// ==========================================
async function finalizarReserva(req, res) {
  let connection;

  try {
    const idReserva = Number(req.params.id);

    if (!Number.isInteger(idReserva) || idReserva < 1) {
      return res.status(400).json({
        success: false,
        mensaje: 'El identificador de la reserva no es válido.'
      });
    }

    connection = await conectarOracle();

    const resultado = await connection.execute(
      `UPDATE RESERVAS
       SET FECHA_HORA_FIN = SYSTIMESTAMP,
           ESTADO = 'COMPLETADA'
       WHERE ID_RESERVA = :idReserva
         AND ESTADO IN ('PENDIENTE', 'CONFIRMADA')`,
      { idReserva },
      { autoCommit: false }
    );

    if (resultado.rowsAffected === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        mensaje: 'No se encontró una reserva activa para finalizar.'
      });
    }

    await connection.commit();

    return res.json({
      success: true,
      mensaje: 'Reserva finalizada correctamente.'
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error('Error al finalizar reserva:', error);

    return res.status(500).json({
      success: false,
      mensaje: 'No se pudo finalizar la reserva.',
      error: error.message
    });

  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

// ==========================================
// 7. CAMBIAR ESTADO DE UNA MESA
// ==========================================
async function actualizarEstadoMesa(req, res) {
  let connection;

  try {
    const idMesa = Number(req.params.id);
    const estado = String(req.body.estado || '').toUpperCase();

    const estadosPermitidos = [
      'DISPONIBLE',
      'BLOQUEADA',
      'MANTENIMIENTO'
    ];

    if (!Number.isInteger(idMesa) || idMesa < 1) {
      return res.status(400).json({
        success: false,
        mensaje: 'El identificador de la mesa no es válido.'
      });
    }

    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({
        success: false,
        mensaje: 'El estado seleccionado no es válido.'
      });
    }

    connection = await conectarOracle();

    // Verificar que la mesa exista
    const mesa = await connection.execute(
      `SELECT ID_MESA, NUMERO_MESA, ESTADO
       FROM MESAS
       WHERE ID_MESA = :idMesa
       FOR UPDATE`,
      { idMesa },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (mesa.rows.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        mensaje: 'No se encontró la mesa seleccionada.'
      });
    }

    // No permitir bloquear una mesa con reservas activas
    if (estado !== 'DISPONIBLE') {
      const reservasActivas = await connection.execute(
        `SELECT COUNT(*) AS TOTAL
         FROM RESERVAS
         WHERE ID_MESA = :idMesa
           AND ESTADO IN ('PENDIENTE', 'CONFIRMADA')`,
        { idMesa },
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );

      const total = Number(reservasActivas.rows[0].TOTAL);

      if (total > 0) {
        await connection.rollback();

        return res.status(409).json({
          success: false,
          mensaje: 'No se puede cambiar el estado: esta mesa tiene reservas activas. Atiende o cancela esas reservas primero.'
        });
      }
    }

    await connection.execute(
      `UPDATE MESAS
       SET ESTADO = :estado
       WHERE ID_MESA = :idMesa`,
      { estado, idMesa }
    );

    await connection.commit();

    return res.json({
      success: true,
      mensaje: `El estado de ${mesa.rows[0].NUMERO_MESA} se actualizó correctamente.`,
      estado
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Error al revertir:', rollbackError.message);
      }
    }

    console.error('Error al actualizar estado de mesa:', error);

    return res.status(500).json({
      success: false,
      mensaje: 'No se pudo actualizar el estado de la mesa.',
      error: error.message
    });

  } finally {
    if (connection) await connection.close();
  }
}

// ==========================================
// EXPORTAR FUNCIONES
// ==========================================
module.exports = {
  listarReservas,
  listarMesas,
  crearReserva,
  actualizarReserva,
  finalizarReserva,
  cancelarReserva,
  actualizarEstadoMesa
};