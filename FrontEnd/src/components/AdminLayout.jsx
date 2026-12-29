import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import { ShieldIcon } from './Icons.jsx';

export default function AdminLayout() {
  const {
    isAdmin,
    logoutAdmin,
    resetDemoData,
    usulanList,
    jadwalList,
    tanggalPentingList,
    ormawaList,
  } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const pendingCount = usulanList.filter((u) => u.status === 'Menunggu').length;

  const links = [
    { to: '/admin/usulan', label: 'Usulan Kegiatan', badge: pendingCount },
    { to: '/admin/jadwal', label: 'Kelola Jadwal' },
    { to: '/admin/tanggal-penting', label: 'Tanggal Penting' },
    { to: '/admin/master', label: 'Tempat & Ormawa' },
    { to: '/admin/rekap', label: 'Rekap Kegiatan' },
  ];

  const kpis = [
    {
      to: '/admin/usulan',
      label: 'Perlu Ditinjau',
      value: pendingCount,
      tone: pendingCount > 0 ? 'highlight' : 'normal',
    },
    {
      to: '/admin/jadwal',
      label: 'Jadwal Aktif',
      value: jadwalList.length,
      tone: 'normal',
    },
    {
      to: '/admin/tanggal-penting',
      label: 'Tanggal Penting',
      value: tanggalPentingList.length,
      tone: 'normal',
    },
    {
      to: '/admin/master',
      label: 'Ormawa Terdaftar',
      value: ormawaList.length,
      tone: 'normal',
    },
  ];

  return (
    <div className="page-container">
      <section className="admin-banner" aria-label="Ringkasan Panel Admin">
        <div className="admin-banner-top">
          <div>
            <span className="hero-badge-pill">KEMENDAGRI BEM · PANEL ADMIN</span>
            <h1 className="admin-banner-title">Kendali Kalender Ormawa</h1>
            <p className="admin-banner-desc">
              Tinjau pengajuan masuk, atur jadwal resmi, dan pantau rekap
              kegiatan kampus dalam satu tempat.
            </p>
          </div>
          <Link to="/" className="admin-public-link">
            Lihat Kalender Publik
          </Link>
        </div>

        <div className="admin-kpi-grid">
          {kpis.map((kpi) => (
            <Link
              key={kpi.to}
              to={kpi.to}
              className={`admin-kpi-card ${kpi.tone === 'highlight' ? 'is-highlight' : ''}`}
            >
              <span className="admin-kpi-value">{kpi.value}</span>
              <span className="admin-kpi-label">{kpi.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="admin-shell">
        <aside className="admin-sidebar" aria-label="Menu Admin">
          <div className="admin-sidebar-brand">
            <ShieldIcon size={18} />
            <span>Navigasi Admin</span>
          </div>

          <div className="admin-mobile-toggle">
            <strong style={{ color: 'var(--color-navy)', fontSize: 16 }}>
              Menu Admin
            </strong>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
            >
              {menuOpen ? 'Tutup Menu' : 'Buka Menu'}
            </button>
          </div>

          <div className={`admin-nav-list ${menuOpen ? 'open' : ''}`}>
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="admin-nav-badge">{item.badge}</span>
                )}
              </NavLink>
            ))}

            <hr className="admin-sidebar-divider" />

            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => setConfirmResetOpen(true)}
            >
              Reset Data Demo
            </button>

            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={logoutAdmin}
            >
              Keluar Admin
            </button>
          </div>
        </aside>

        <section style={{ minWidth: 0 }}>
          <Outlet />
        </section>
      </div>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset Data Demo?"
        message="Semua perubahan jadwal, usulan, dan master data di browser ini akan dikembalikan ke data awal."
        confirmLabel="Ya, Reset"
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmResetOpen(false);
        }}
      />
    </div>
  );
}
