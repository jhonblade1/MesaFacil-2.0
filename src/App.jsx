import { useState } from 'react';
import './App.css';

import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Reservations from './pages/Reservations';
import Calendar from './pages/Calendar';
import Tables from './pages/Tables';
import Clients from './pages/Clients';
import Personal from './pages/Personal';
import Login from './pages/Login';
import ReservationForm from './components/ReservationForm';

import useReservations from './hooks/useReservations';

import {
  Bell,
  Search,
  CalendarDays
} from 'lucide-react';

function App() {
  const [activePage, setActivePage] = useState('inicio');

  const [usuarioAutenticado, setUsuarioAutenticado] = useState(() => {
    try {
      const usuario = sessionStorage.getItem('mesafacil_usuario');
      const token = sessionStorage.getItem('mesafacil_token');

      return usuario && token ? JSON.parse(usuario) : null;
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    sessionStorage.removeItem('mesafacil_token');
    sessionStorage.removeItem('mesafacil_usuario');

    setUsuarioAutenticado(null);
    setActivePage('inicio');
  };

  const [showForm, setShowForm] = useState(false);
  const [notification, setNotification] = useState('');
  const [editingReservation, setEditingReservation] = useState(null);

  const {
    reservations,
    addReservation,
    finalizeReservation,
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
    personal: 'Gestión del personal',
    configuracion: 'Configuración'
  };

  const handleSave = async (datos) => {
    let resultado;

    if (editingReservation) {
      resultado = await updateReservation(
        editingReservation.id,
        datos
      );
    } else {
      resultado = await addReservation(datos);
    }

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

  const handleFinalizeReservation = async (id) => {
    const resultado = await finalizeReservation(id);

    if (resultado.success) {
      setNotification(resultado.message);
    }

    return resultado;
  };

  const handleCancelReservation = async (id) => {
    const resultado = await cancelReservation(id);

    if (resultado.success) {
      setNotification(resultado.message);
    }

    return resultado;
  };

  if (!usuarioAutenticado) {
    return <Login onLogin={setUsuarioAutenticado} />;
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        onLogout={handleLogout}
        usuario={usuarioAutenticado}
      />

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            <h2>{pageTitles[activePage] || 'Panel principal'}</h2>
            <p>Bienvenido al sistema de gestión</p>
          </div>

          <div className="topbar-actions">
            <div className="date-display">
              <CalendarDays size={17} />
              <span>{today}</span>
            </div>

            <button className="icon-button" aria-label="Buscar">
              <Search size={19} />
            </button>

            <button className="icon-button" aria-label="Notificaciones">
              <Bell size={19} />
            </button>

            <div className="user-avatar">
              AD
            </div>
          </div>
        </header>

        <section className="page-container">
          {activePage === 'inicio' && (
            <Dashboard
              reservations={reservations}
              onNewReservation={openNewReservation}
              onViewReservations={() => setActivePage('reservas')}
            />
          )}

          {activePage === 'reservas' && (
            <Reservations
              reservations={reservations}
              onNewReservation={openNewReservation}
              onEditReservation={openEditReservation}
              onCancelReservation={handleCancelReservation}
              onFinalizeReservation={handleFinalizeReservation}
            />
          )}

          {activePage === 'calendario' && (
            <Calendar
              reservations={reservations}
              onEditReservation={openEditReservation}
            />
          )}

          {activePage === 'mesas' && (
            <Tables reservations={reservations} />
          )}

          {activePage === 'clientes' && (
            <Clients />
          )}

          {activePage === 'personal' && usuarioAutenticado?.rol === 'ADMIN' && (
            <Personal />
          )}
        </section>
      </main>

      {showForm && (
        <ReservationForm
          key={editingReservation?.id || 'nueva-reserva'}
          initialData={editingReservation}
          onClose={closeForm}
          onSave={handleSave}
        />
      )}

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