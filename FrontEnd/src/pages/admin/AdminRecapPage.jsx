import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import {
  addDaysISO,
  downloadCSV,
  formatTanggalID,
  getTodayISO,
  isDateInRange,
} from '../../utils/calendar.js';

export default function AdminRecapPage() {
  const { jadwalList, ormawaList } = useApp();
  const today = getTodayISO();

  const [startDate, setStartDate] = useState(today.slice(0, 8) + '01');
  const [endDate, setEndDate] = useState(addDaysISO(today, 30));

  const registeredSet = useMemo(
    () => new Set(ormawaList.map((o) => o.nama.toLowerCase())),
    [ormawaList],
  );

  const recapRows = useMemo(() => {
    const counts = new Map();
    for (const o of ormawaList) {
      counts.set(o.nama, 0);
    }
    let lainnyaCount = 0;
    let total = 0;

    for (const j of jadwalList) {
      if (!isDateInRange(j.tanggal, startDate, endDate)) continue;
      total += 1;
      const matched = ormawaList.find(
        (o) => o.nama.toLowerCase() === j.ormawa.trim().toLowerCase(),
      );
      if (matched) {
        counts.set(matched.nama, (counts.get(matched.nama) || 0) + 1);
      } else {
        lainnyaCount += 1;
      }
    }

    const rows = Array.from(counts.entries()).map(([nama, jumlah]) => ({
      nama,
      jumlah,
    }));
    rows.push({ nama: 'Lainnya (Di luar daftar ormawa)', jumlah: lainnyaCount });
    return { rows, total };
  }, [jadwalList, ormawaList, startDate, endDate, registeredSet]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <h1 style={{ fontSize: 22, marginBottom: 4 }}>Rekap Kegiatan per Periode</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 16 }}>
          Jumlah kegiatan terjadwal tiap ormawa pada rentang tanggal terpilih.
        </p>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="rekap-mulai" className="form-label">
              Dari Tanggal
            </label>
            <input
              id="rekap-mulai"
              type="date"
              className="form-control"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="rekap-selesai" className="form-label">
              Sampai Tanggal
            </label>
            <input
              id="rekap-selesai"
              type="date"
              className="form-control"
              min={startDate}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          <button
            type="button"
            className="btn btn-navy btn-sm"
            onClick={() =>
              downloadCSV(
                `rekap-kegiatan-${startDate}-${endDate}.csv`,
                ['Ormawa / Penyelenggara', 'Jumlah Kegiatan'],
                [
                  ...recapRows.rows.map((r) => [r.nama, r.jumlah]),
                  ['Total Kegiatan', recapRows.total],
                ],
              )
            }
          >
            Unduh CSV
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => window.print()}
          >
            Cetak Rekap
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ormawa / Penyelenggara</th>
              <th>Jumlah Kegiatan ({formatTanggalID(startDate)} – {formatTanggalID(endDate)})</th>
            </tr>
          </thead>
          <tbody>
            {(() => {
              const maxCount = Math.max(
                1,
                ...recapRows.rows.map((r) => r.jumlah),
              );
              return recapRows.rows.map((row) => {
                const pct = Math.round((row.jumlah / maxCount) * 100);
                return (
                  <tr key={row.nama}>
                    <td style={{ fontWeight: 600 }}>{row.nama}</td>
                    <td>
                      <div className="recap-bar-row">
                        <div className="recap-bar-track" aria-hidden="true">
                          <div
                            className="recap-bar-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="recap-bar-count">{row.jumlah}</span>
                      </div>
                    </td>
                  </tr>
                );
              });
            })()}
            <tr style={{ background: '#FAF3ED' }}>
              <td style={{ fontWeight: 700, color: 'var(--color-navy)' }}>
                Total Kegiatan
              </td>
              <td style={{ fontWeight: 700, color: 'var(--color-orange-dark)' }}>
                {recapRows.total}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
