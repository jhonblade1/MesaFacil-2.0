import { useMemo, useState } from 'react';
import {
  X,
  CalendarDays,
  User,
  Phone,
  Users,
  Armchair
} from 'lucide-react';
import { TABLES } from '../data/tables';
import { buscarMesa, obtenerFechaLocal } from '../hooks/useReservations';
import {
  HORARIOS_RESERVA,
  calcularHoraFin,
  validarTelefonoPeruano,
  existeConflictoReserva
} from '../utils/reservationHelpers';

export default function ReservationForm({
  onClose,
  onSave,
  initialData = null,
  reservas = []
}) {
  const personasIniciales = Number(initialData?.personas || 2);
  const mesaInicialEncontrada = buscarMesa(initialData?.mesa);
  const primeraMesaValida =
    TABLES.find((m) => m.capacidad >= personasIniciales)?.id || '';

  const [form, setForm] = useState({
    cliente: initialData?.cliente || '',
    telefono: initialData?.telefono || '',
    fecha: initialData?.fecha || obtenerFechaLocal(),
    hora: initialData?.hora || '19:00',
    personas: String(personasIniciales),
    mesa: mesaInicialEncontrada?.id || primeraMesaValida,
    observaciones: initialData?.observaciones || ''
  });

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const mesasDisponibles = useMemo(
    () => TABLES.filter((mesa) => mesa.capacidad >= Number(form.personas || 1)),
    [form.personas]
  );

  const hayConflicto = useMemo(
    () =>
      existeConflictoReserva(reservas, {
        fecha: form.fecha,
        hora: form.hora,
        mesa: form.mesa,
        excludeId: initialData?.id ?? null
      }),
    [reservas, form.fecha, form.hora, form.mesa, initialData?.id]
  );

  const mensajeConflicto = hayConflicto
    ? `La ${form.mesa} ya tiene una reserva el ${form.fecha} a las ${form.hora}.`
    : '';
  const errorVisible = error || mensajeConflicto;

  const handleChange = (e) => {
    const { name, value } = e.target;
    const valorLimpio =
      name === 'telefono' ? value.replace(/\D/g, '').slice(0, 9) : value;

    setForm((actual) => ({ ...actual, [name]: valorLimpio }));
    setError('');
  };

  const handlePersonasChange = (e) => {
    const valor = e.target.value;
    if (valor === '') {
      setForm((actual) => ({ ...actual, personas: '', mesa: '' }));
      setError('');
      return;
    }

    const cantidad = Math.min(8, Math.max(1, Number(valor)));
    const mesas = TABLES.filter((mesa) => mesa.capacidad >= cantidad);

    setForm((actual) => ({
      ...actual,
      personas: String(cantidad),
      mesa: mesas.some((mesa) => mesa.id === actual.mesa)
        ? actual.mesa
        : mesas[0]?.id || ''
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || hayConflicto) return;
    setError('');

    if (!form.cliente.trim() || !form.telefono.trim()) {
      setError('Completa el nombre y teléfono del cliente.');
      return;
    }

    if (!validarTelefonoPeruano(form.telefono)) {
      setError('El teléfono debe tener exactamente 9 dígitos.');
      return;
    }

    if (!form.fecha || !form.hora || !form.mesa) {
      setError('Completa todos los datos de la reserva.');
      return;
    }

    if (!HORARIOS_RESERVA.includes(form.hora)) {
      setError('El horario de reserva debe estar entre 07:00 y 00:00.');
      return;
    }

    const cantidad = Number(form.personas);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 8) {
      setError('La cantidad de personas debe estar entre 1 y 8.');
      return;
    }

    const mesaSeleccionada = buscarMesa(form.mesa);
    if (!mesaSeleccionada) {
      setError('La mesa seleccionada no es válida.');
      return;
    }

    if (cantidad > mesaSeleccionada.capacidad) {
      setError('La mesa seleccionada no tiene capacidad suficiente.');
      return;
    }

    setSaving(true);
    try {
      const resultado = await onSave({
        ...form,
        horaFin: calcularHoraFin(form.hora),
        mesa: mesaSeleccionada.id,
        cliente: form.cliente.trim(),
        observaciones: form.observaciones.trim(),
        personas: String(cantidad)
      });

      if (!resultado || !resultado.success) {
        setError(resultado?.message || 'No se pudo guardar la reserva.');
      }
    } catch (err) {
      console.error('Error al guardar reserva:', err);
      setError('Ocurrió un error al guardar la reserva.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      onMouseDown={() => {
        if (!saving) onClose();
      }}
    >
      <div className="reservation-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="welcome-tag">GESTIÓN DE RESERVAS</span>
            <h2>{initialData ? 'Editar reserva' : 'Nueva reserva'}</h2>
            <p>
              {initialData
                ? 'Modifica los datos de la reservación.'
                : 'Ingresa los datos del cliente y su reserva.'}
            </p>
          </div>
          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Cerrar"
            type="button"
            disabled={saving}
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="reservation-form">
          <label>
            <span><User size={15} /> Nombre del cliente</span>
            <input
              name="cliente"
              value={form.cliente}
              onChange={handleChange}
              placeholder="Ej. Carlos Mendoza"
              maxLength={80}
              required
            />
          </label>

          <label>
            <span><Phone size={15} /> Teléfono</span>
            <input
              name="telefono"
              type="tel"
              inputMode="numeric"
              value={form.telefono}
              onChange={handleChange}
              placeholder="Ej. 987654321"
              pattern="[0-9]{9}"
              maxLength={9}
              title="Ingresa un teléfono peruano de 9 dígitos."
              required
            />
          </label>

          <div className="form-row">
            <label>
              <span><CalendarDays size={15} /> Fecha</span>
              <input
                name="fecha"
                type="date"
                min={initialData ? undefined : obtenerFechaLocal()}
                value={form.fecha}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              <span>Hora (07:00 - 00:00)</span>
              <select name="hora" value={form.hora} onChange={handleChange} required>
                {HORARIOS_RESERVA.map((hora) => (
                  <option key={hora} value={hora}>{hora}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-row">
            <label>
              <span><Users size={15} /> Número de personas</span>
              <input
                name="personas"
                type="number"
                min="1"
                max="8"
                value={form.personas}
                onChange={handlePersonasChange}
                required
              />
            </label>

            <label>
              <span><Armchair size={15} /> Mesa</span>
              <select
                name="mesa"
                value={form.mesa}
                onChange={handleChange}
                disabled={mesasDisponibles.length === 0}
                required
              >
                {mesasDisponibles.length === 0 ? (
                  <option value="">Sin mesas disponibles</option>
                ) : (
                  mesasDisponibles.map((mesa) => (
                    <option key={mesa.id} value={mesa.id}>
                      {mesa.id} · {mesa.area} · {mesa.capacidad} personas
                    </option>
                  ))
                )}
              </select>
            </label>
          </div>

          <label>
            <span>Observaciones (opcional)</span>
            <textarea
              name="observaciones"
              value={form.observaciones}
              onChange={handleChange}
              placeholder="Preferencias o indicaciones del cliente..."
              rows="3"
              maxLength={300}
            />
          </label>

          {errorVisible && <div className="form-error" role="alert">{errorVisible}</div>}

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
              disabled={saving}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="primary-button"
              disabled={saving || hayConflicto || mesasDisponibles.length === 0}
            >
              <CalendarDays size={17} />
              {saving ? 'Guardando...' : initialData ? 'Guardar cambios' : 'Guardar reserva'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}