const mesasValidator = require('../validators/mesasValidator');
const mesasService = require('../services/mesasService');

async function listarMesas(req, res, next) {
  try {
    const mesas = await mesasService.listarMesas();
    return res.json({ success: true, mesas });
  } catch (error) {
    return next(error);
  }
}

async function actualizarEstadoMesa(req, res, next) {
  try {
    const { idMesa, estado } = mesasValidator.validarCambioEstadoMesa(
      req.params.id,
      req.body
    );
    const resultado = await mesasService.cambiarEstadoMesa(idMesa, estado);

    return res.json({
      success: true,
      mensaje: `El estado de ${resultado.numeroMesa} se actualizó correctamente.`,
      estado: resultado.estado
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listarMesas,
  actualizarEstadoMesa
};