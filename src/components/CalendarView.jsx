import { useState } from 'react';

const TABLES = [
  { id: 'Mesa 1', type: 'Salón', cap: 2 },
  { id: 'Mesa 2', type: 'Salón', cap: 2 },
  { id: 'Mesa 3', type: 'Salón', cap: 4 },
  { id: 'Mesa 4', type: 'Salón', cap: 4 },
  { id: 'Mesa 5', type: 'Terraza', cap: 6 },
  { id: 'Mesa 6', type: 'Terraza', cap: 6 },
];

const HOURS_24 = Array.from({ length: 24 }, (_, i) => {
  return `${i.toString().padStart(2, '0')}:00`;
});

export default function CalendarView({ reservations }) {
  // Establece por defecto la fecha de hoy
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedShift, setSelectedShift] = useState('21:00');

  // Buscar si la mesa está ocupada en la fecha y hora seleccionadas en el filtro
  const getOccupant = (tableId) => {
    return reservations.find(
      (res) => res.date === selectedDate && res.time === selectedShift && res.table === tableId
    );
  };

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginTop: '20px' }}>
      <h2 style={{ fontSize: '20px', marginBottom: '10px' }}>🗺️ Disponibilidad en Tiempo Real</h2>
      <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
        Selecciona fecha y hora para consultar qué mesas se encuentran ocupadas.
      </p>

      {/* Controles de filtro */}
      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <div>
          <label style={{ fontWeight: 'bold', fontSize: '14px', display: 'block' }}>Fecha:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{ padding: '8px', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }}
          />
        </div>

        <div>
          <label style={{ fontWeight: 'bold', fontSize: '14px', display: 'block' }}>Hora (24h):</label>
          <select
            value={selectedShift}
            onChange={(e) => setSelectedShift(e.target.value)}
            style={{ padding: '8px', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            {HOURS_24.map((hour) => (
              <option key={hour} value={hour}>{hour}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Cuadrícula de mesas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px' }}>
        {TABLES.map((table) => {
          const occupant = getOccupant(table.id);
          const isOccupied = Boolean(occupant);

          return (
            <div
              key={table.id}
              style={{
                border: `2px solid ${isOccupied ? '#dc3545' : '#28a745'}`,
                backgroundColor: isOccupied ? '#fdf2f2' : '#f0fdf4',
                padding: '15px',
                borderRadius: '8px',
                textAlign: 'center',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: isOccupied ? '#b02a37' : '#155724' }}>
                {table.id}
              </div>
              <div style={{ fontSize: '12px', color: '#666', margin: '4px 0' }}>
                {table.type} ({table.cap} pers.)
              </div>
              <div
                style={{
                  display: 'inline-block',
                  padding: '3px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  backgroundColor: isOccupied ? '#dc3545' : '#28a745',
                  color: '#fff',
                  marginTop: '6px'
                }}
              >
                {isOccupied ? 'OCUPADA' : 'DISPONIBLE'}
              </div>

              {isOccupied && (
                <div style={{ fontSize: '12px', color: '#333', marginTop: '8px', borderTop: '1px solid #f5c2c7', paddingTop: '6px', fontWeight: '500' }}>
                  👤 {occupant.name}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}