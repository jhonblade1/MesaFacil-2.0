
import {
  LayoutDashboard,
  CalendarCheck,
  CalendarDays,
  Armchair,
  Users,
  UserCog,
  Settings,
  Utensils,
  LogOut
} from 'lucide-react';

const menuItems = [
  { id: 'inicio', label: 'Panel principal', icon: LayoutDashboard },
  { id: 'reservas', label: 'Reservaciones', icon: CalendarCheck },
  { id: 'calendario', label: 'Calendario', icon: CalendarDays },
  { id: 'mesas', label: 'Gestión de mesas', icon: Armchair },
  { id: 'clientes', label: 'Clientes', icon: Users },
  {
    id: 'personal',
    label: 'Gestión del personal',
    icon: UserCog,
    soloAdmin: true
  }
];

export default function Sidebar({
  activePage,
  setActivePage,
  onLogout,
  usuario
}) {
  return (
    <aside className="sidebar">

      <div className="brand">
        <div className="brand-icon">
          <Utensils size={25} />
        </div>

        <div>
          <h1>Mesa<span>Fácil</span></h1>
          <p>GESTIÓN DE RESTAURANTES</p>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="menu-caption">MENÚ PRINCIPAL</span>

        <nav className="sidebar-nav">
          {menuItems
            .filter(
              (item) => !item.soloAdmin || usuario?.rol === 'ADMIN'
            )
            .map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  className={`nav-item ${
                    activePage === item.id ? 'active' : ''
                  }`}
                  onClick={() => setActivePage(item.id)}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </button>
              );
            })}
        </nav>
      </div>

      <div className="sidebar-bottom">

        <button
          className={`nav-item ${
            activePage === 'configuracion' ? 'active' : ''
          }`}
          onClick={() => setActivePage('configuracion')}
        >
          <Settings size={19} />
          <span>Configuración</span>
        </button>

        <div className="sidebar-profile">

          <div className="profile-avatar">
            {(usuario?.nombre || 'AD').substring(0, 2).toUpperCase()}
          </div>

          <div className="profile-info">
            <strong>
              {usuario?.nombre || 'Administrador'}
            </strong>

            <span>
              {usuario?.rol || 'Gestión del restaurante'}
            </span>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={onLogout}
            title="Cerrar sesión"
          >
            <LogOut size={17} />
          </button>

        </div>
      </div>

    </aside>
  );
}
