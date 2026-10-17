export default function ReservationList({ reservations, onDeleteReservation }) {
  if (reservations.length === 0) {
    return (
      <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h2>Reservas Registradas</h2>
        <p style={{ color: '#777', marginTop: '10px' }}>No hay reservas activas en este momento.</p>
      </div>
    );
  }

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <h2 style={{ fontSize: '20px', marginBottom: '15px' }}>
        Reservas Registradas ({reservations.length})
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '420px', overflowY: 'auto' }}>
        {reservations.map((res) => (
          <div
            key={res.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px',
              borderLeft: '4px solid #007bff',
              backgroundColor: '#f8f9fa',
              borderRadius: '4px'
            }}
          >
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#222' }}>{res.name}</div>
              <div style={{ fontSize: '13px', color: '#666', marginTop: '2px' }}>
                📞 {res.phone || 'Sin teléfono'}
              </div>
              <div style={{ fontSize: '14px', color: '#444', marginTop: '4px' }}>
                📅 {res.date} | ⏰ {res.time} | 🪑 <strong>{res.table}</strong> ({res.guests}p)
              </div>
            </div>

            <button
              onClick={() => onDeleteReservation(res.id)}
              style={{
                backgroundColor: '#dc3545',
                color: '#fff',
                border: 'none',
                padding: '6px 12px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 'bold'
              }}
              title="Cancelar reserva"
            >
              Cancelar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}