
import { useEffect, useState } from 'react';
import {
  obtenerReservas,
  guardarReservas
} from '../services/storageService';
import { TABLES } from '../data/tables';

export function obtenerFechaLocal() {
  const fecha = new Date();

  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
}

function generarId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `RES-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function useReservations() {
  const [reservations, setReservations] = useState(obtenerReservas);

  useEffect(() => {
    guardarReservas(reservations);
  }, [reservations]);

  const addReservation = (datos) => {
    const mesa = TABLES.find((item) => item.id === datos.mesa);

    if (!mesa) {
      return { success: false, message: 'Selecciona una mesa válida.' };
    }

    const personas = Number(datos.personas);

    if (!Number.isInteger(personas) || personas < 1) {
      return { success: false, message: 'La cantidad de personas no es válida.' };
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

    if (!datos.cliente?.trim()) {
      return {
        success: false,
        message: 'Ingresa el nombre del cliente.'
      };
    }

    if (!datos.telefono?.trim()) {
      return {
        success: false,
        message: 'Ingresa el teléfono del cliente.'
      };
    }

    const duplicada = reservations.some(
      (reserva) =>
        reserva.fecha === datos.fecha &&
        reserva.hora === datos.hora &&
        reserva.mesa === datos.mesa &&
        reserva.estado !== 'Cancelada'
    );

    if (duplicada) {
      return {
        success: false,
        message: 'Esta mesa ya tiene una reserva en ese horario.'
      };
    }

    const nuevaReserva = {
      id: generarId(),
      cliente: datos.cliente.trim(),
      telefono: datos.telefono.trim(),
      fecha: datos.fecha,
      hora: datos.hora,
      personas,
      mesa: datos.mesa,
      estado: 'Confirmada',
      observaciones: datos.observaciones?.trim() || '',
      fechaRegistro: new Date().toISOString()
    };

    setReservations((actuales) => [...actuales, nuevaReserva]);

    return {
      success: true,
      message: 'La reserva se registró correctamente.',
      reserva: nuevaReserva
    };
  };

  const cancelReservation = (id) => {
    setReservations((actuales) =>
      actuales.map((reserva) =>
        reserva.id === id
          ? { ...reserva, estado: 'Cancelada' }
          : reserva
      )
    );
  };

  const updateReservation = (id, cambios) => {
    const reservaOriginal = reservations.find((item) => item.id === id);

    if (!reservaOriginal) {
      return { success: false, message: 'No se encontró la reserva.' };
    }

    const datos = { ...reservaOriginal, ...cambios };
    const mesa = TABLES.find((item) => item.id === datos.mesa);

    if (!mesa || Number(datos.personas) < 1 || Number(datos.personas) > mesa.capacidad) {
      return {
        success: false,
        message: 'La cantidad de personas supera la capacidad de la mesa.'
      };
    }

    const duplicada = reservations.some(
      (reserva) =>
        reserva.id !== id &&
        reserva.fecha === datos.fecha &&
        reserva.hora === datos.hora &&
        reserva.mesa === datos.mesa &&
        reserva.estado !== 'Cancelada'
    );

    if (duplicada) {
      return {
        success: false,
        message: 'Esta mesa ya está reservada en ese horario.'
      };
    }

    setReservations((actuales) =>
      actuales.map((reserva) =>
        reserva.id === id ? datos : reserva
      )
    );

    return { success: true, message: 'Reserva actualizada correctamente.' };
  };

  return {
    reservations,
    addReservation,
    cancelReservation,
    updateReservation
  };
}
