import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import {
  CalendarIcon,
  PlusCircleIcon,
  SearchIcon,
  ShieldIcon,
} from './Icons.jsx';

export default function Navbar() {
  const { isAdmin } = useApp();

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <NavLink to="/" className="brand-link">
            <img
              src="/logo-bem.jpeg"
              alt="Logo BEM Kemendagri"
              className="brand-badge"
              style={{ objectFit: 'cover', background: '#000000', padding: 2 }}
            />
            <div>
              <div className="brand-title">Kalender Ormawa</div>
              <div className="brand-subtitle">Kemendagri BEM</div>
            </div>
          </NavLink>

          <nav className="desktop-nav" aria-label="Navigasi utama">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <CalendarIcon size={18} />
              Kalender
            </NavLink>
            <NavLink
              to="/ajukan"
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <PlusCircleIcon size={18} />
              Ajukan Kegiatan
            </NavLink>
            <NavLink
              to="/cek-status"
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <SearchIcon size={18} />
              Cek Status
            </NavLink>
            <NavLink
              to={isAdmin ? '/admin/usulan' : '/admin/login'}
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <ShieldIcon size={18} />
              {isAdmin ? 'Panel Admin' : 'Admin'}
            </NavLink>
          </nav>

          {/* Tautan cepat Admin di header khusus layar HP/Tablet */}
          <NavLink
            to={isAdmin ? '/admin/usulan' : '/admin/login'}
            className="mobile-admin-btn"
            aria-label={isAdmin ? 'Panel Admin' : 'Masuk halaman admin'}
            title={isAdmin ? 'Panel Admin' : 'Admin'}
          >
            <ShieldIcon size={18} />
            <span className="mobile-admin-label">
              {isAdmin ? 'Panel' : 'Admin'}
            </span>
          </NavLink>
        </div>
      </header>

      {/* Menu bawah khusus HP / Tablet (< 1024px) sesuai design.md */}
      <nav className="mobile-bottom-nav" aria-label="Menu bawah">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `mobile-nav-item ${isActive ? 'active' : ''}`
          }
        >
          <CalendarIcon size={20} />
          <span>Kalender</span>
        </NavLink>
        <NavLink
          to="/ajukan"
          className={({ isActive }) =>
            `mobile-nav-item ${isActive ? 'active' : ''}`
          }
        >
          <PlusCircleIcon size={20} />
          <span>Ajukan</span>
        </NavLink>
        <NavLink
          to="/cek-status"
          className={({ isActive }) =>
            `mobile-nav-item ${isActive ? 'active' : ''}`
          }
        >
          <SearchIcon size={20} />
          <span>Cek Status</span>
        </NavLink>
      </nav>
    </>
  );
}
