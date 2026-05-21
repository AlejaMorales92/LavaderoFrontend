// ============================================================
// Componente 05: Sidebar
// Archivo: src/components/common/Sidebar.jsx
// Descripción: Menú lateral de navegación del sistema.
// Filtra las opciones según el rol del usuario autenticado:
// Administrador ve todo, Planillador ve clientes y servicios,
// Lavador solo ve los servicios asignados.
// ============================================================
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  MdDashboard, MdPeople, MdDirectionsCar,
  MdReceipt, MdBarChart, MdSettings
} from 'react-icons/md';
import { FaCarWash } from 'react-icons/fa';

// Definición de ítems del menú con control de acceso por rol
const MENU_ITEMS = [
  {
    grupo: 'Principal',
    items: [
      { label: 'Dashboard',    ruta: '/dashboard',    icono: <MdDashboard />,    roles: ['Administrador', 'Planillador'] },
    ],
  },
  {
    grupo: 'Gestión',
    items: [
      { label: 'Clientes',     ruta: '/clientes',     icono: <MdPeople />,       roles: ['Administrador', 'Planillador'] },
      { label: 'Lavadores',    ruta: '/lavadores',    icono: <MdDirectionsCar />,roles: ['Administrador'] },
    ],
  },
  {
    grupo: 'Operaciones',
    items: [
      { label: 'Servicios',    ruta: '/transacciones',icono: <FaCarWash />,      roles: ['Administrador', 'Planillador', 'Lavador'] },
      { label: 'Informes',     ruta: '/informes',     icono: <MdBarChart />,     roles: ['Administrador'] },
    ],
  },
];

/**
 * Sidebar: barra lateral de navegación.
 * @param {boolean} abierto - estado de apertura en móvil
 */
function Sidebar({ abierto }) {
  // Obtener el rol del usuario del contexto
  const { usuario } = useAuth();
  const rol = usuario?.TipoAcceso || '';

  return (
    <aside className={`sidebar ${abierto ? 'abierto' : ''}`}>
      {/* Logo / nombre del negocio */}
      <div className="sidebar-logo">
        <FaCarWash style={{ color: 'var(--acento)', fontSize: '1.6rem', marginBottom: 8 }} />
        <h5>Multiservicios<br />La Primavera</h5>
        <span>Lavadero de Autos</span>
      </div>

      {/* Navegación: renderiza grupos y filtra por rol */}
      <nav className="sidebar-nav">
        {MENU_ITEMS.map((grupo) => {
          // Filtrar ítems accesibles según el rol del usuario
          const itemsAccesibles = grupo.items.filter(item =>
            item.roles.includes(rol)
          );

          // No mostrar el grupo si no hay ítems accesibles
          if (itemsAccesibles.length === 0) return null;

          return (
            <div key={grupo.grupo}>
              <p className="sidebar-group-label">{grupo.grupo}</p>
              {itemsAccesibles.map((item) => (
                <NavLink
                  key={item.ruta}
                  to={item.ruta}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'activo' : ''}`
                  }
                >
                  {item.icono}
                  {item.label}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      {/* Pie del sidebar */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        fontSize: '0.72rem',
        color: 'rgba(255,255,255,0.4)',
      }}>
        ADSO · Ficha 3070259
      </div>
    </aside>
  );
}

export default Sidebar;
