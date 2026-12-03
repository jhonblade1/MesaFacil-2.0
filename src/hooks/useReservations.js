import { useEffect, useState } from 'react';
import { TABLES } from '../data/tables';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/reservas`;

// ==========================================
// OBTENER FECHA LOCAL
// ==========================================
export function obtenerFechaLocal() {
  const fecha = new Date();

  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
}

// ==========================================
// BUSCAR MESA DE FORMA TOLERANTE
// ==========================================
function buscarMesa(valor) {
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

// ==========================================
// OBTENER ID ORACLE DE UNA MESA
// ==========================================
function obtenerIdMesa(mesa) {
  if (!mesa) return null;

  if (mesa.oracleId) {
    return Number(mesa.oracleId);
  }

  const numero = String(mesa.id).match(/\d+/);

  return numero ? Number(numero[0]) : null;
}

// ==========================================
// ADAPTAR DATOS DE ORACLE A REACT
// ==========================================
function adaptarReserva(reserva) {
  const inicio = new Date(reserva.FECHA_HORA_INICIO);

  const fin = reserva.FECHA_HORA_FIN
    ? new Date(reserva.FECHA_HORA_FIN)
    : null;

  const fechaLocal = (fecha) => {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  };

  const horaLocal = (fecha) => {
    return `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`;
  };

  const mesaEncontrada = buscarMesa(reserva.NUMERO_MESA);

  return {
    id: String(reserva.ID_RESERVA),
    cliente: reserva.CLIENTE,
    telefono: reserva.TELEFONO,
    fecha: fechaLocal(inicio),
    hora: horaLocal(inicio),
    horaFin: fin ? horaLocal(fin) : '',
    personas: reserva.NUM_PERSONAS,
    mesa: mesaEncontrada ? mesaEncontrada.id : `Mesa ${reserva.NUMERO_MESA}`,
    estado:
      reserva.ESTADO_RESERVA === 'COMPLETADA'
        ? 'FINALIZADA'
        : reserva.ESTADO_RESERVA,
    observaciones: reserva.OBSERVACIONES || ''
  };
}

// ==========================================
// HOOK PRINCIPAL DE RESERVAS
// ==========================================
export default function useReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  // ========================================
  // CARGAR RESERVAS DESDE ORACLE
  // ========================================
  async function cargarReservas() {
    try {
      const respuesta = await fetch(API_URL);

      if (!respuesta.ok) {
        throw new Error('No se pudieron consultar las reservas.');
      }

      const datos = await respuesta.json();

      setReservations(datos.map(adaptarReserva));
    } catch (error) {
      console.error('Error al cargar reservas:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    cargarReservas();
  }, []);

  // ========================================
  // REGISTRAR NUEVA RESERVA
  // ========================================
  async function addReservation(datos) {
    const mesa = buscarMesa(datos.mesa);

    if (!mesa) {
      return {
        success: false,
        message: 'Selecciona una mesa válida.'
      };
    }

    const personas = Number(datos.personas);
    const idMesa = obtenerIdMesa(mesa);

    if (!Number.isInteger(personas) || personas < 1) {
      return {
        success: false,
        message: 'La cantidad de personas no es válida.'
      };
    }

    if (!idMesa) {
      return {
        success: false,
        message: 'No se pudo identificar la mesa en Oracle.'
      };
    }

    if (personas > mesa.capacidad) {
      return {
        success: false,
        message: `La ${mesa.id} tiene capacidad máxima para ${mesa.capacidad} personas.`
      };
    }

    if (datos.fecha < obtenerFechaLocal()) {
      return {
        success: false,
        message: 'No puedes registrar reservas en fechas pasadas.'
      };
    }

    if (!datos.cliente?.trim() || !datos.telefono?.trim()) {
      return {
        success: false,
        message: 'Completa el nombre y teléfono del cliente.'
      };
    }

    const fechaHoraInicio = `${datos.fecha}T${datos.hora}:00`;

    try {
      const respuesta = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          cliente: datos.cliente.trim(),
          telefono: datos.telefono.trim(),
          idMesa,
          fechaHoraInicio,
          numPersonas: personas,
          observaciones: datos.observaciones?.trim() || ''
        })
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        return {
          success: false,
          message: resultado.mensaje || 'No se pudo registrar la reserva.'
        };
      }

      await cargarReservas();

      return {
        success: true,
        message: resultado.mensaje || 'Reserva registrada correctamente.'
      };
    } catch (error) {
      console.error('Error al registrar reserva:', error);

      return {
        success: false,
        message: 'No se pudo conectar con el servidor.'
      };
    }
  }

  // ========================================
  // MODIFICAR RESERVA EN ORACLE
  // ========================================
  async function updateReservation(id, datos) {
    const mesa = buscarMesa(datos.mesa);

    if (!mesa) {
      return {
        success: false,
        message: 'Selecciona una mesa válida.'
      };
    }

    const idMesa = obtenerIdMesa(mesa);
    const personas = Number(datos.personas ?? datos.numPersonas);

    if (!idMesa) {
      return {
        success: false,
        message: 'No se pudo identificar la mesa en Oracle.'
      };
    }

    if (!Number.isInteger(personas) || personas < 1) {
      return {
        success: false,
        message: 'La cantidad de personas no es válida.'
      };
    }

    if (personas > mesa.capacidad) {
      return {
        success: false,
        message: `La ${mesa.id} tiene capacidad máxima para ${mesa.capacidad} personas.`
      };
    }

    if (!datos.cliente?.trim() || !datos.telefono?.trim()) {
      return {
        success: false,
        message: 'Completa el nombre y teléfono del cliente.'
      };
    }

    const fechaHoraInicio =
      datos.fechaHoraInicio || `${datos.fecha}T${datos.hora}:00`;

    try {
      const respuesta = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          cliente: datos.cliente.trim(),
          telefono: datos.telefono.trim(),
          correo: datos.correo || null,
          idMesa,
          fechaHoraInicio,
          numPersonas: personas,
          observaciones: datos.observaciones?.trim() || ''
        })
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        return {
          success: false,
          message: resultado.mensaje || 'No se pudo modificar la reserva.'
        };
      }

      await cargarReservas();

      return {
        success: true,
        message: resultado.mensaje || 'Reserva modificada correctamente.'
      };
    } catch (error) {
      console.error('Error al modificar reserva:', error);

      return {
        success: false,
        message: 'No se pudo conectar con el servidor.'
      };
    }
  }

  // ========================================
  // FINALIZAR RESERVA
  // ========================================
  async function finalizeReservation(id) {
    try {
      const respuesta = await fetch(`${API_URL}/${id}/finalizar`, {
        method: 'PATCH'
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        return {
          success: false,
          message: resultado.mensaje || 'No se pudo finalizar la reserva.'
        };
      }

      await cargarReservas();

      return {
        success: true,
        message: resultado.mensaje
      };
    } catch (error) {
      console.error('Error al finalizar reserva:', error);

      return {
        success: false,
        message: 'No se pudo conectar con el servidor.'
      };
    }
  }

  // ========================================
  // CANCELAR RESERVA
  // ========================================
  async function cancelReservation(id) {
    try {
      const respuesta = await fetch(`${API_URL}/${id}/cancelar`, {
        method: 'PATCH'
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        return {
          success: false,
          message: resultado.mensaje || 'No se pudo cancelar la reserva.'
        };
      }

      await cargarReservas();

      return {
        success: true,
        message: resultado.mensaje
      };
    } catch (error) {
      console.error('Error al cancelar reserva:', error);

      return {
        success: false,
        message: 'No se pudo conectar con el servidor.'
      };
    }
  }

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