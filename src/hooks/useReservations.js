import { useCallback, useEffect, useState } from 'react';
import { TABLES } from '../data/tables';
import { reservasService } from '../services/reservasService';

export function obtenerFechaLocal(fecha = new Date()) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function buscarMesa(valor) {
  const limpio = String(valor || '').trim().toUpperCase();
  if (!limpio) return null;

  return (
    TABLES.find((m) => {
      const idMesa = String(m.id || '').trim().toUpperCase();
      return (
        idMesa === limpio ||
        idMesa.replace(/^MESA\s*/i, '') === limpio.replace(/^MESA\s*/i, '')
      );
    }) || null
  );
}

function obtenerIdMesa(mesa) {
  if (!mesa) return null;
  if (mesa.oracleId) return Number(mesa.oracleId);
  const numero = String(mesa.id).match(/\d+/);
  return numero ? Number(numero[0]) : null;
}

export function adaptarReserva(reserva) {
  const inicio = new Date(reserva.FECHA_HORA_INICIO);
  const fin = reserva.FECHA_HORA_FIN ? new Date(reserva.FECHA_HORA_FIN) : null;

  const horaLocal = (fecha) =>
    `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`;

  const mesaEncontrada = buscarMesa(reserva.NUMERO_MESA);

  return {
    id: String(reserva.ID_RESERVA),
    cliente: reserva.CLIENTE,
    telefono: reserva.TELEFONO,
    fecha: obtenerFechaLocal(inicio),
    hora: horaLocal(inicio),
    horaFin: fin ? horaLocal(fin) : '',
    personas: reserva.NUM_PERSONAS,
    mesa: mesaEncontrada ? mesaEncontrada.id : `Mesa ${reserva.NUMERO_MESA}`,
    estado:
      reserva.ESTADO_RESERVA === 'COMPLETADA'
        ? 'FINALIZADA'
        : String(reserva.ESTADO_RESERVA || '').toUpperCase(),
    observaciones: reserva.OBSERVACIONES || ''
  };
}

export default function useReservations(enabled = true) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const cargarReservas = useCallback(async () => {
    if (!enabled) {
      setReservations([]);
      setLoading(false);
      return;
    }

    try {
      const datos = await reservasService.listar();
      setReservations(Array.isArray(datos) ? datos.map(adaptarReserva) : []);
    } catch (error) {
      console.error('Error al cargar reservas:', error);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    cargarReservas();
  }, [cargarReservas]);

  const addReservation = useCallback(
    async (datos) => {
      const mesa = buscarMesa(datos.mesa);
      if (!mesa) {
        return { success: false, message: 'Selecciona una mesa válida.' };
      }

      const personas = Number(datos.personas);
      const idMesa = obtenerIdMesa(mesa);

      if (!Number.isInteger(personas) || personas < 1) {
        return { success: false, message: 'La cantidad de personas no es válida.' };
      }

      if (!idMesa) {
        return { success: false, message: 'No se pudo identificar la mesa en Oracle.' };
      }

      if (personas > mesa.capacidad) {
        return {
          success: false,
          message: `La ${mesa.id} tiene capacidad máxima para ${mesa.capacidad} personas.`
        };
      }

      if (datos.fecha < obtenerFechaLocal()) {
        return { success: false, message: 'No puedes registrar reservas en fechas pasadas.' };
      }

      if (!datos.cliente?.trim() || !datos.telefono?.trim()) {
        return { success: false, message: 'Completa el nombre y teléfono del cliente.' };
      }

      try {
        const resultado = await reservasService.crear({
          cliente: datos.cliente.trim(),
          telefono: datos.telefono.trim(),
          idMesa,
          fechaHoraInicio: `${datos.fecha}T${datos.hora}:00`,
          numPersonas: personas,
          observaciones: datos.observaciones?.trim() || ''
        });

        await cargarReservas();
        return {
          success: true,
          message: resultado.mensaje || 'Reserva registrada correctamente.'
        };
      } catch (error) {
        return { success: false, message: error.message };
      }
    },
    [cargarReservas]
  );

  const updateReservation = useCallback(
    async (id, datos) => {
      const mesa = buscarMesa(datos.mesa);
      if (!mesa) {
        return { success: false, message: 'Selecciona una mesa válida.' };
      }

      const idMesa = obtenerIdMesa(mesa);
      const personas = Number(datos.personas ?? datos.numPersonas);

      if (!idMesa || !Number.isInteger(personas) || personas < 1) {
        return { success: false, message: 'Verifica la mesa y la cantidad de personas.' };
      }

      if (personas > mesa.capacidad) {
        return {
          success: false,
          message: `La ${mesa.id} tiene capacidad máxima para ${mesa.capacidad} personas.`
        };
      }

      if (!datos.cliente?.trim() || !datos.telefono?.trim()) {
        return { success: false, message: 'Completa el nombre y teléfono del cliente.' };
      }

      try {
        const resultado = await reservasService.actualizar(id, {
          cliente: datos.cliente.trim(),
          telefono: datos.telefono.trim(),
          correo: datos.correo || null,
          idMesa,
          fechaHoraInicio: datos.fechaHoraInicio || `${datos.fecha}T${datos.hora}:00`,
          numPersonas: personas,
          observaciones: datos.observaciones?.trim() || ''
        });

        await cargarReservas();
        return {
          success: true,
          message: resultado.mensaje || 'Reserva modificada correctamente.'
        };
      } catch (error) {
        return { success: false, message: error.message };
      }
    },
    [cargarReservas]
  );

  const finalizeReservation = useCallback(
    async (id) => {
      try {
        const resultado = await reservasService.finalizar(id);
        await cargarReservas();
        return { success: true, message: resultado.mensaje };
      } catch (error) {
        return { success: false, message: error.message };
      }
    },
    [cargarReservas]
  );

  const cancelReservation = useCallback(
    async (id) => {
      try {
        const resultado = await reservasService.cancelar(id);
        await cargarReservas();
        return { success: true, message: resultado.mensaje };
      } catch (error) {
        return { success: false, message: error.message };
      }
    },
    [cargarReservas]
  );

  return {
    reservations,
    loading,
    addReservation,
    updateReservation,
    finalizeReservation,
    cancelReservation,
    cargarReservas
  };
}