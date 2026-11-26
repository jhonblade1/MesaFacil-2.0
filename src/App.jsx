
import { useState } from 'react';

import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Reservations from './pages/Reservations';
import ReservationForm from './components/ReservationForm';

import useReservations from './hooks/useReservations';

import {
  Bell,
  Search,
  CalendarDays
} from 'lucide-react';

function App() {
  const [activePage, setActivePage] = useState('inicio');
  const [showForm, setShowForm] = useState(false);
  const [notification, setNotification] = useState('');
  const [editingReservation, setEditingReservation] = useState(null);

  const {
    reservations,
    addReservation,
    cancelReservation,
    updateReservation
  } = useReservations();

  const today = new Date().toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const pageTitles = {
    inicio: 'Panel principal',
    reservas: 'Reservaciones',
    calendario: 'Calendario',
    mesas: 'Gestión de mesas',
    clientes: 'Clientes',
    configuracion: 'Configuración'
  };

  const handleSave = (datos) => {
    const resultado = editingReservation
      ? updateReservation(editingReservation.id, datos)
      : addReservation(datos);

    if (resultado.success) {
      setNotification(resultado.message);
      setShowForm(false);
      setEditingReservation(null);
    }

    return resultado;
  };

  const openNewReservation = () => {
    setEditingReservation(null);
    setShowForm(true);
  };

  const openEditReservation = (reservation) => {
    setEditingReservation(reservation);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingReservation(null);
  };

  return (
    <div className="app-layout">

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">

        <header className="topbar">

          <div className="topbar-title">
            <h2>{pageTitles[activePage]}</h2>
            <p>Bienvenido al sistema de gestión</p>
          </div>

          <div className="topbar-actions">

            <div className="date-display">
              <CalendarDays size={17} />
              <span>{today}</span>
            </div>

            <button
              className="icon-button"
              aria-label="Buscar"
            >
              <Search size={19} />
            </button>

            <button
              className="icon-button"
              aria-label="Notificaciones"
            >
              <Bell size={19} />
            </button>

            <div className="user-avatar">
              AD
            </div>

          </div>

        </header>

        <section className="page-container">

          {/* PANEL PRINCIPAL */}
          {activePage === 'inicio' && (
            <Dashboard
              reservations={reservations}
              onNewReservation={openNewReservation}
              onCancelReservation={cancelReservation}
              onViewReservations={() => setActivePage('reservas')}
            />
          )}

          {/* GESTIÓN DE RESERVACIONES */}
          {activePage === 'reservas' && (
            <Reservations
              reservations={reservations}
              onNewReservation={openNewReservation}
              onEditReservation={openEditReservation}
              onCancelReservation={cancelReservation}
            />
          )}

          {/* MÓDULOS PENDIENTES */}
          {!['inicio', 'reservas'].includes(activePage) && (
            <div className="coming-soon">
              <h2>{pageTitles[activePage]}</h2>
              <p>Estamos preparando este módulo.</p>
            </div>
          )}

        </section>

      </main>

      {/* FORMULARIO NUEVO / EDICIÓN */}
      {showForm && (
        <ReservationForm
          key={editingReservation?.id || 'nueva-reserva'}
          initialData={editingReservation}
          onClose={closeForm}
          onSave={handleSave}
        />
      )}

      {/* NOTIFICACIÓN */}
      {notification && (
        <div className="toast-notification" role="status">
          {notification}

          <button
            onClick={() => setNotification('')}
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>
      )}

    </div>
  );
}

export default App;
