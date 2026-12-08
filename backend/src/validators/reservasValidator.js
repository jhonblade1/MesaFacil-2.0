const AppError = require('../utils/appError');

function normalizarNombreCliente({ nombres, apellidos, cliente }) {
  let nombreCliente = nombres?.trim();
  let apellidoCliente = apellidos?.trim();

  if ((!nombreCliente || !apellidoCliente) && cliente) {
    const partes = String(cliente).trim().split(/\s+/);
    nombreCliente = partes.shift();
    apellidoCliente = partes.join(' ') || '-';
  }

  return { nombreCliente, apellidoCliente };
}

function validarPayloadReserva(body) {
  const { idMesa, fechaHoraInicio, numPersonas, telefono, correo, observaciones } = body || {};
  const { nombreCliente, apellidoCliente } = normalizarNombreCliente(body || {});

  if (!nombreCliente || !apellidoCliente || !telefono || !idMesa || !fechaHoraInicio || !numPersonas) {
    throw new AppError('Completa los datos obligatorios de la reserva.', 400);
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
    throw new AppError('Verifica la fecha, la mesa y la cantidad de personas.', 400);
  }

  return {
    nombres: nombreCliente,
    apellidos: apellidoCliente,
    telefono: String(telefono).trim(),
    correo: correo?.trim() || null,
    idMesa: mesa,
    inicio,
    personas,
    observaciones: observaciones?.trim() || null
  };
}

module.exports = { validarPayloadReserva };