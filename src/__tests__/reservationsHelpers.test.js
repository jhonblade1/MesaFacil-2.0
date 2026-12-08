import { describe, expect, it } from 'vitest';
import { adaptarReserva, buscarMesa } from '../hooks/useReservations';

describe('Utilidades de reservas y mesas', () => {
  it('encuentra mesas tolerando prefijos y mayúsculas', () => {
    expect(buscarMesa('mesa 1')?.oracleId).toBe(1);
    expect(buscarMesa('9')?.id).toBe('Mesa 9');
    expect(buscarMesa('99')).toBeNull();
  });

  it('adapta un registro de VW_CALENDARIO_RESERVAS al formato del frontend', () => {
    const registroOracle = {
      ID_RESERVA: 42,
      CLIENTE: 'Carlos Mendoza',
      TELEFONO: '987654321',
      FECHA_HORA_INICIO: '2026-12-10T19:00:00',
      FECHA_HORA_FIN: null,
      NUM_PERSONAS: 4,
      NUMERO_MESA: 'Mesa 2',
      ESTADO_RESERVA: 'COMPLETADA',
      OBSERVACIONES: 'Cerca a ventana'
    };
    const adaptado = adaptarReserva(registroOracle);
    expect(adaptado.id).toBe('42');
    expect(adaptado.estado).toBe('FINALIZADA');
    expect(adaptado.mesa).toBe('Mesa 2');
    expect(adaptado.personas).toBe(4);
  });
});