const STATUS_CLASS = {
  Menunggu: 'status-menunggu',
  Disetujui: 'status-disetujui',
  Ditolak: 'status-ditolak',
  Dibatalkan: 'status-dibatalkan',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_CLASS[status] || 'status-dibatalkan';
  return <span className={`status-badge ${cls}`}>{status}</span>;
}
