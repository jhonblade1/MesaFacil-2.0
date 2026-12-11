export const HORARIOS_RESERVA = Array.from({ length: 18 }, (_, i) => {
  const horaNumero = (i + 7) % 24;
  return `${String(horaNumero).padStart(2, '0')}:00`;
});

export function calcularHoraFin(horaInicio) {
  const [horas] = String(horaInicio || '19:00').split(':').map(Number);
  if (horas === 0 || horas + 2 >= 24) return '23:59';
  return `${String(horas + 2).padStart(2, '0')}:00`;
}

export function validarTelefonoPeruano(telefono) {
  return /^[0-9]{9}$/.test(String(telefono || '').trim());
}

export function existeConflictoReserva(
  reservas = [],
  { fecha, hora, mesa, excludeId = null }
) {
  if (!fecha || !hora || !mesa) return false;

  return reservas.some((r) => {
    const esMismaReserva =
      excludeId !== null && String(r.id) === String(excludeId);
    if (esMismaReserva || r.estado === 'Cancelada') return false;

    return (
      r.fecha === fecha &&
      r.hora === hora &&
      String(r.mesa) === String(mesa)
    );
  });
}