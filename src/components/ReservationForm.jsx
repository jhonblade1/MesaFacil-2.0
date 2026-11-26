
import { useState } from 'react';
import { X, CalendarDays, User, Phone, Users, Armchair } from 'lucide-react';
import { TABLES } from '../data/tables';
import { obtenerFechaLocal } from '../hooks/useReservations';


export default function ReservationForm({
  onClose,
  onSave,
  initialData = null
}) {
  const [form, setForm] = useState({
    cliente: initialData?.cliente || '',
    telefono: initialData?.telefono || '',
    fecha: initialData?.fecha || obtenerFechaLocal(),
    hora: initialData?.hora || '19:00',
    personas: String(initialData?.personas || 2),
    mesa: initialData?.mesa || 'Mesa 1',
    observaciones: initialData?.observaciones || ''
  });

  const [error, setError] = useState('');


  const mesasDisponibles = TABLES.filter(
    (mesa) => mesa.capacidad >= Number(form.personas)
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((actual) => ({
      ...actual,
      [name]: value
    }));

    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const resultado = onSave(form);

    if (!resultado.success) {
      setError(resultado.message);
      return;
    }

    onClose();
  };

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <div
        className="reservation-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="welcome-tag">GESTIÓN DE RESERVAS</span>
            <h2>{initialData ? 'Guardar cambios' : 'Guardar reserva'}</h2>
            <p>Ingresa los datos del cliente y su reserva.</p>
          </div>

          <button className="modal-close" onClick={onClose} aria-label="Cerrar">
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
                min={obtenerFechaLocal()}
                value={form.fecha}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              <span>Hora</span>
              <select name="hora" value={form.hora} onChange={handleChange}>
                {Array.from({ length: 16 }, (_, i) => {
                  const hora = `${String(i + 10).padStart(2, '0')}:00`;
                  return <option key={hora} value={hora}>{hora}</option>;
                })}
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
                max="6"
                value={form.personas}
                onChange={(e) => {
                  const cantidad = Math.min(6, Math.max(1, Number(e.target.value)));
                  const mesas = TABLES.filter((mesa) => mesa.capacidad >= cantidad);

                  setForm((actual) => ({
                    ...actual,
                    personas: String(cantidad),
                    mesa: mesas.some((mesa) => mesa.id === actual.mesa)
                      ? actual.mesa
                      : mesas[0].id
                  }));

                  setError('');
                }}
                required
              />
            </label>

            <label>
              <span><Armchair size={15} /> Mesa</span>
              <select name="mesa" value={form.mesa} onChange={handleChange}>
                {mesasDisponibles.map((mesa) => (
                  <option key={mesa.id} value={mesa.id}>
                    {mesa.id} · {mesa.area} · {mesa.capacidad} personas
                  </option>
                ))}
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

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>
              Cancelar
            </button>

            <button type="submit" className="primary-button">
              <CalendarDays size={17} />
              Guardar reserva
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
