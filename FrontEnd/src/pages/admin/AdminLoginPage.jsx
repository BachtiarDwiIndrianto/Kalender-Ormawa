import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { isSupabaseConfigured } from '../../utils/supabase.js';
import { AlertTriangleIcon, ShieldIcon } from '../../components/Icons.jsx';

export default function AdminLoginPage() {
  const { isAdmin, loginAdmin, requestPasswordReset } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAdmin) {
    return <Navigate to="/admin/usulan" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    if (resetMode) {
      const res = await requestPasswordReset(email);
      setLoading(false);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setInfo(res.message);
      return;
    }

    const res = await loginAdmin({ email, password });
    setLoading(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    navigate('/admin/usulan', { replace: true });
  };

  return (
    <main className="page-container">
      <div style={{ maxWidth: 480, margin: '12px auto 0' }}>
        <section className="page-hero-poster">
          <span className="hero-badge-pill">KEMENDAGRI BEM</span>
          <h1 className="hero-poster-title">Panel Admin</h1>
          <p className="hero-poster-desc">
            Masuk untuk meninjau usulan kegiatan, mengelola jadwal, dan mengatur
            tanggal penting kampus.
          </p>
        </section>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <ShieldIcon size={22} />
            <h2 style={{ fontSize: 19 }}>
              {resetMode ? 'Atur Ulang Kata Sandi' : 'Masuk Akun Admin'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label htmlFor="admin-email" className="form-label">
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                className="form-control"
                placeholder="admin@bem.ac.id"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                  setInfo('');
                }}
                required={isSupabaseConfigured || resetMode}
              />
            </div>

            {!resetMode && (
              <div className="form-group">
                <label htmlFor="admin-password" className="form-label">
                  Kata Sandi
                </label>
                <input
                  id="admin-password"
                  type="password"
                  className="form-control"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  required
                />
              </div>
            )}

            {error && (
              <div className="alert-box alert-danger" role="alert">
                <AlertTriangleIcon />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div className="alert-box alert-success" role="status">
                <span>{info}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? 'Memproses...'
                : resetMode
                  ? 'Kirim Tautan Reset ke Email'
                  : 'Masuk ke Panel Admin'}
            </button>

            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setResetMode((prev) => !prev);
                setError('');
                setInfo('');
              }}
            >
              {resetMode ? 'Kembali ke Login' : 'Lupa kata sandi?'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
