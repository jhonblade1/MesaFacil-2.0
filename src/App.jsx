import { useState } from 'react';
import ReservationForm from './components/ReservationForm';
import ReservationList from './components/ReservationList';
import CalendarView from './components/CalendarView';

function App() {
  const [reservations, setReservations] = useState([
    {
      id: 1,
      name: 'Carlos Mendoza',
      phone: '987654321',
      date: '2026-10-25',
      time: '19:00',
      guests: '4',
      table: 'Mesa 3'
    }
  ]);

  const handleAddReservation = (newReservation) => {
    const reservationWithId = {
      ...newReservation,
      id: Date.now()
    };
    setReservations((prev) => [...prev, reservationWithId]);
  };

  const handleDeleteReservation = (id) => {
    if (confirm('¿Estás seguro de cancelar esta reserva?')) {
      setReservations(reservations.filter((res) => res.id !== id));
    }
  };

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto', padding: '30px 20px' }}>
      <header style={{ marginBottom: '25px', borderBottom: '2px solid #e0e0e0', paddingBottom: '15px' }}>
        <h1 style={{ color: '#1a1a1a', fontSize: '28px' }}>🍽️ Sistema de Reservas - Restaurante</h1>
        <p style={{ color: '#666', marginTop: '6px' }}>Gestión centralizada de mesas y control anti-duplicados</p>
      </header>

      {/* Fila superior: Formulario y Lista */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '25px', alignItems: 'start' }}>
        <ReservationForm 
          onAddReservation={handleAddReservation} 
          existingReservations={reservations} 
        />
        <ReservationList 
          reservations={reservations} 
          onDeleteReservation={handleDeleteReservation} 
        />
      </div>

      {/* Fila inferior: Calendario / Mapa de Disponibilidad */}
      <CalendarView reservations={reservations} />
    </div>
  );
}

export default App;