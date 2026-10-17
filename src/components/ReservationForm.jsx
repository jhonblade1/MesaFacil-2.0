import { useState, useEffect } from 'react';

const HOURS_24 = Array.from({ length: 24 }, (_, i) => {
  return `${i.toString().padStart(2, '0')}:00`;
});

export default function ReservationForm({ onAddReservation, existingReservations }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    date: '',
    time: '21:00',
    guests: '2',
    table: 'Mesa 1'
  });

  const [errorMessage, setErrorMessage] = useState('');

  // Validar si existe duplicado exacto en fecha + hora + mesa
  useEffect(() => {
    if (formData.date && formData.time && formData.table) {
      const isOccupied = existingReservations.some(
        (res) =>
          res.date === formData.date &&
          res.time === formData.time &&
          res.table === formData.table
      );

      if (isOccupied) {
        setErrorMessage(`⚠️ La ${formData.table} ya está reservada para el ${formData.date} a las ${formData.time}.`);
      } else {
        setErrorMessage('');
      }
    } else {
      setErrorMessage('');
    }
  }, [formData.date, formData.time, formData.table, existingReservations]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (errorMessage) return;

    if (!formData.name || !formData.date) {
      alert('Por favor completa todos los campos.');
      return;
    }

    onAddReservation(formData);

    // Mantener la fecha actual para facilitar pruebas y resetear nombre
    setFormData((prev) => ({
      ...prev,
      name: '',
      phone: ''
    }));
  };

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <h2 style={{ marginBottom: '15px' }}>Nueva Reserva</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold' }}>Nombre del Cliente:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
            required
          />
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold' }}>Teléfono:</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontWeight: 'bold' }}>Fecha:</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              style={{ width: '100%', padding: '8px', marginTop: '4px' }}
              required
            />
          </div>

          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontWeight: 'bold' }}>Hora / Turno:</label>
            <select
              name="time"
              value={formData.time}
              onChange={handleChange}
              style={{ width: '100%', padding: '8px', marginTop: '4px' }}
            >
              {HOURS_24.map((hour) => (
                <option key={hour} value={hour}>
                  {hour}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontWeight: 'bold' }}>Personas:</label>
            <input
              type="number"
              name="guests"
              min="1"
              max="10"
              value={formData.guests}
              onChange={handleChange}
              style={{ width: '100%', padding: '8px', marginTop: '4px' }}
            />
          </div>

          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontWeight: 'bold' }}>Mesa:</label>
            <select
              name="table"
              value={formData.table}
              onChange={handleChange}
              style={{ width: '100%', padding: '8px', marginTop: '4px' }}
            >
              <option value="Mesa 1">Mesa 1 (Salón - 2p)</option>
              <option value="Mesa 2">Mesa 2 (Salón - 2p)</option>
              <option value="Mesa 3">Mesa 3 (Salón - 4p)</option>
              <option value="Mesa 4">Mesa 4 (Salón - 4p)</option>
              <option value="Mesa 5">Mesa 5 (Terraza - 6p)</option>
              <option value="Mesa 6">Mesa 6 (Terraza - 6p)</option>
            </select>
          </div>
        </div>

        {errorMessage && (
          <div style={{ color: '#d32f2f', background: '#ffebee', padding: '10px', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold' }}>
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={Boolean(errorMessage)}
          style={{
            backgroundColor: errorMessage ? '#ccc' : '#007bff',
            color: '#fff',
            border: 'none',
            padding: '10px',
            borderRadius: '4px',
            cursor: errorMessage ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
            marginTop: '10px'
          }}
        >
          Confirmar Reserva
        </button>
      </form>
    </div>
  );
}