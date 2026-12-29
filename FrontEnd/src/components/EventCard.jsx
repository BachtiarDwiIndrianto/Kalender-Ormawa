import {
  buildGoogleCalendarUrl,
  buildWhatsAppUrl,
  formatTanggalID,
} from '../utils/calendar.js';
import { CalendarIcon, ShareIcon } from './Icons.jsx';

export default function EventCard({ event }) {
  return (
    <article className="event-card">
      <div>
        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: 'var(--color-orange-dark)',
            marginBottom: 4,
          }}
        >
          {event.ormawa}
        </div>
        <h3 style={{ fontSize: 18, color: 'var(--color-navy)' }}>{event.nama}</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14 }}>
        <div>
          <strong>Tanggal:</strong> {formatTanggalID(event.tanggal)}
        </div>
        <div>
          <strong>Waktu:</strong> {event.mulai} – {event.selesai} WIB
        </div>
        <div>
          <strong>Tempat:</strong> {event.tempat}
        </div>
        {event.keterangan && (
          <p style={{ color: 'var(--color-text-muted)', marginTop: 4 }}>
            {event.keterangan}
          </p>
        )}
      </div>

      <div className="event-card-actions">
        <a
          href={buildWhatsAppUrl(event)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-sm"
        >
          <ShareIcon size={15} />
          Bagikan ke WhatsApp
        </a>
        <a
          href={buildGoogleCalendarUrl(event)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-navy btn-sm"
        >
          <CalendarIcon size={15} />
          Google Calendar
        </a>
      </div>
    </article>
  );
}
