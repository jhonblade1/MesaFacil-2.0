import { useCallback, useMemo, useState } from 'react';
import './App.css';

import { useAuth } from './context/AuthContext';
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

import { Bell, Search, CalendarDays } from 'lucide-react';

const PAGE_TITLES = {
  inicio: 'Panel principal',
  reservas: 'Reservaciones',
  calendario: 'Calendario',
  mesas: 'Gestión de mesas',
  clientes: 'Clientes',
  personal: 'Gestión del personal',
  configuracion: 'Configuración'
};

function App() {
  const { usuario, isAuthenticated, login, logout } = useAuth();
  const [activePage, setActivePage] = useState('inicio');
  const [showForm, setShowForm] = useState(false);
  const [notification, setNotification] = useState('');
  const [editingReservation, setEditingReservation] = useState(null);

  const {
    reservations,
    addReservation,
    finalizeReservation,
    cancelReservation,
    updateReservation
  } = useReservations(isAuthenticated);

  const today = useMemo(
    () =>
      new Date().toLocaleDateString('es-PE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),
    []
  );

  const handleLogout = useCallback(() => {
    logout();
    setActivePage('inicio');
  }, [logout]);

  const handleSave = useCallback(
    async (datos) => {
      const resultado = editingReservation
        ? await updateReservation(editingReservation.id, datos)
        : await addReservation(datos);

      if (resultado.success) {
        setNotification(resultado.message);
        setShowForm(false);
        setEditingReservation(null);
      }
      return resultado;
    },
    [editingReservation, updateReservation, addReservation]
  );

  const openNewReservation = useCallback(() => {
    setEditingReservation(null);
    setShowForm(true);
  }, []);

  const openEditReservation = useCallback((reservation) => {
    setEditingReservation(reservation);
    setShowForm(true);
  }, []);

  const closeForm = useCallback(() => {
    setShowForm(false);
    setEditingReservation(null);
  }, []);

  const handleFinalizeReservation = useCallback(
    async (id) => {
      const resultado = await finalizeReservation(id);
      if (resultado.success) setNotification(resultado.message);
      return resultado;
    },
    [finalizeReservation]
  );

  const handleCancelReservation = useCallback(
    async (id) => {
      const resultado = await cancelReservation(id);
      if (resultado.success) setNotification(resultado.message);
      return resultado;
    },
    [cancelReservation]
  );

  if (!isAuthenticated) {
    return <Login onLogin={login} />;
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        onLogout={handleLogout}
        usuario={usuario}
      />

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            <h2>{PAGE_TITLES[activePage] || 'Panel principal'}</h2>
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
              {(usuario?.nombre || 'AD').substring(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="page-container">
          {activePage === 'inicio' && (
            <Dashboard
              reservations={reservations}
              onNewReservation={openNewReservation}
              onCancelReservation={handleCancelReservation}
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

          {activePage === 'mesas' && <Tables reservations={reservations} />}

          {activePage === 'clientes' && <Clients />}

          {activePage === 'personal' && usuario?.rol === 'ADMIN' && <Personal />}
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
          <button onClick={() => setNotification('')} aria-label="Cerrar">
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default App;