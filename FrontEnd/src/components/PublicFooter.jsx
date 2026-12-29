import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { MessageCircleIcon } from './Icons.jsx';

function buildWhatsAppLink(phone, message) {
  const digits = (phone || '').replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const base = `https://wa.me/${normalized}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export default function PublicFooter() {
  const { kemendagriContact } = useApp();
  const [copied, setCopied] = useState(false);

  const displayNumber = kemendagriContact?.whatsapp || '+62 831-6318-6560';
  const waUrl = buildWhatsAppLink(
    displayNumber,
    kemendagriContact?.pesanPembuka || '',
  );

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(displayNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard tidak diizinkan browser
    }
  };

  return (
    <footer className="public-footer" aria-label="Kontak Kemendagri BEM">
      <div className="public-footer-card">
        <div className="public-footer-copy">
          <span className="hero-badge-pill public-footer-badge">
            KEMENDAGRI BEM · NARAHUBUNG
          </span>
          <h2 className="public-footer-title">
            Butuh bantuan atau konfirmasi jadwal?
          </h2>
          <p className="public-footer-desc">
            Konsultasikan pengajuan kegiatan, bentrok ruangan, atau perubahan jadwal langsung dengan tim Kemendagri BEM.
          </p>
        </div>

        <div className="public-footer-actions">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn public-footer-cta"
          >
            <MessageCircleIcon size={18} />
            Chat WhatsApp
          </a>

          <button
            type="button"
            className={`btn public-footer-copy-btn${copied ? ' is-copied' : ''}`}
            onClick={handleCopyNumber}
            aria-label="Salin nomor WhatsApp Kemendagri BEM"
          >
            {copied ? 'Nomor Tersalin!' : displayNumber}
          </button>
        </div>
      </div>
    </footer>
  );
}
