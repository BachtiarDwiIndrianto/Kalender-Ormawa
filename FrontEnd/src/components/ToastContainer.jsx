import { useApp } from '../context/AppContext.jsx';

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 16,
        right: 16,
        zIndex: 80,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        maxWidth: 360,
        width: 'calc(100vw - 32px)',
      }}
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`alert-box toast-item ${
            t.type === 'danger' ? 'alert-danger' : 'alert-success'
          }`}
          style={{
            boxShadow: 'var(--shadow-md)',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>{t.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Tutup notifikasi"
            style={{
              background: 'none',
              border: 'none',
              fontWeight: 700,
              cursor: 'pointer',
              color: 'inherit',
              padding: '2px 6px',
            }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
