import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { AlertTriangleIcon, ShieldIcon } from '../../components/Icons.jsx';

export default function AdminResetPasswordPage() {
  const { updateAdminPassword } = useApp();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password.length < 8) {
      setError('Kata sandi baru minimal 8 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    const res = await updateAdminPassword(password);
    setLoading(false);

    if (!res.ok) {
      setError(res.message);
      return;
    }

    setSuccess('Kata sandi berhasil diperbarui. Mengalihkan ke halaman login...');
    setTimeout(() => navigate('/admin/login', { replace: true }), 1500);
  };

  return (
    <main className="page-container">
      <div style={{ maxWidth: 480, margin: '12px auto 0' }}>
        <section className="page-hero-poster">
          <span className="hero-badge-pill">KEMENDAGRI BEM</span>
          <h1 className="hero-poster-title">Atur Ulang Kata Sandi</h1>
          <p className="hero-poster-desc">
            Masukkan kata sandi baru untuk akun admin Anda.
          </p>
        </section>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <ShieldIcon size={22} />
            <h2 style={{ fontSize: 19 }}>Kata Sandi Baru</h2>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label htmlFor="new-password" className="form-label">
                Kata Sandi Baru
              </label>
              <input
                id="new-password"
                type="password"
                className="form-control"
                placeholder="Minimal 8 karakter"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirm-password" className="form-label">
                Konfirmasi Kata Sandi
              </label>
              <input
                id="confirm-password"
                type="password"
                className="form-control"
                placeholder="Ulangi kata sandi baru"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError('');
                }}
                required
              />
            </div>

            {error && (
              <div className="alert-box alert-danger" role="alert">
                <AlertTriangleIcon />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="alert-box alert-success" role="status">
                <span>{success}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
            </button>

            <Link to="/admin/login" className="btn btn-outline">
              Kembali ke Login
            </Link>
          </form>
        </div>
      </div>
    </main>
  );
}
