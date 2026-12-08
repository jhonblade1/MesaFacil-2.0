const clientesValidator = require('../validators/clientesValidator');
const clientesService = require('../services/clientesService');

async function listarClientes(req, res, next) {
  try {
    const clientes = await clientesService.listarClientes();
    return res.json({ success: true, clientes });
  } catch (error) {
    return next(error);
  }
}

async function obtenerCliente(req, res, next) {
  try {
    const idCliente = clientesValidator.validarIdPositivo(
      req.params.id,
      'El identificador del cliente no es válido.'
    );
    const cliente = await clientesService.obtenerCliente(idCliente);
    return res.json({ success: true, cliente });
  } catch (error) {
    return next(error);
  }
}

async function actualizarCliente(req, res, next) {
  try {
    const idCliente = clientesValidator.validarIdPositivo(
      req.params.id,
      'El identificador del cliente no es válido.'
    );
    const datos = clientesValidator.validarDatosCliente(req.body);
    await clientesService.actualizarCliente(idCliente, datos);

    return res.json({
      success: true,
      mensaje: 'Cliente actualizado correctamente.'
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listarClientes,
  obtenerCliente,
  actualizarCliente
};