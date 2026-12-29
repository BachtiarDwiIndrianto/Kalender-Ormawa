const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const HARI_SINGKAT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const CAMPUS_TIMEZONE = 'Asia/Jakarta';

export { BULAN_ID, HARI_SINGKAT, CAMPUS_TIMEZONE };

/** Kembalikan tanggal hari ini (YYYY-MM-DD) menurut zona waktu kampus (Asia/Jakarta). */
export function getTodayISO() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: CAMPUS_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  return `${year}-${month}-${day}`;
}

/** Tambah hari ke tanggal ISO (YYYY-MM-DD). */
export function addDaysISO(dateISO, days) {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/** Format YYYY-MM-DD ke "15 Januari 2027". */
export function formatTanggalID(dateISO) {
  if (!dateISO) return '-';
  const [y, m, d] = dateISO.split('-').map(Number);
  return `${d} ${BULAN_ID[m - 1]} ${y}`;
}

/** Format header bulan "Januari 2027". */
export function formatBulanTahun(year, monthIndex) {
  return `${BULAN_ID[monthIndex]} ${year}`;
}

/** Susun sel grid kalender (dimulai Minggu). */
export function buildMonthGrid(year, monthIndex) {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells = [];

  for (let i = 0; i < firstDay; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    cells.push({
      day,
      iso: `${year}-${mm}-${dd}`,
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

/** Cek apakah dua rentang jam ("HH:mm") beririsan. */
export function isTimeOverlap(startA, endA, startB, endB) {
  if (!startA || !endA || !startB || !endB) return false;
  return startA < endB && startB < endA;
}

/** Cek apakah tanggalISO berada di dalam rentang [mulai, selesai] inklusif. */
export function isDateInRange(dateISO, startISO, endISO) {
  if (!dateISO || !startISO || !endISO) return false;
  return dateISO >= startISO && dateISO <= endISO;
}

/** Buat kode lacak unik seperti KLM-2026-4821. */
export function generateTrackingCode() {
  const year = getTodayISO().slice(0, 4);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `KLM-${year}-${rand}`;
}

/** Buat tautan Bagikan ke WhatsApp (F12). */
export function buildWhatsAppUrl(eventItem) {
  const text = [
    `*${eventItem.nama}*`,
    `Penyelenggara: ${eventItem.ormawa}`,
    `Tanggal: ${formatTanggalID(eventItem.tanggal)}`,
    `Waktu: ${eventItem.mulai} - ${eventItem.selesai} WIB`,
    `Tempat: ${eventItem.tempat}`,
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** Buat tautan Tambah ke Google Calendar (F13). */
export function buildGoogleCalendarUrl(eventItem) {
  const compactDate = eventItem.tanggal.replaceAll('-', '');
  const startCompact = `${compactDate}T${eventItem.mulai.replace(':', '')}00`;
  const endCompact = `${compactDate}T${eventItem.selesai.replace(':', '')}00`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${eventItem.nama} (${eventItem.ormawa})`,
    dates: `${startCompact}/${endCompact}`,
    location: eventItem.tempat,
    details: eventItem.keterangan || `Diselenggarakan oleh ${eventItem.ormawa}`,
    ctz: CAMPUS_TIMEZONE,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Unduh array baris sebagai file CSV. */
export function downloadCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replaceAll('"', '""')}"`;
    }
    return str;
  };
  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
