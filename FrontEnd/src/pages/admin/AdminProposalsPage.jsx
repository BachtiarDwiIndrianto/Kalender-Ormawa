import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { AlertTriangleIcon } from '../../components/Icons.jsx';
import { formatTanggalID } from '../../utils/calendar.js';

export default function AdminProposalsPage() {
  const {
    usulanList,
    checkAvailability,
    approveUsulan,
    rejectUsulan,
    cancelUsulan,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState('Menunggu');
  const [searchQuery, setSearchQuery] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  useEffect(() => {
    if (!rejectTarget) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setRejectTarget(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rejectTarget]);

  const q = searchQuery.trim().toLowerCase();
  const filtered = usulanList.filter((u) => {
    const matchStatus = statusFilter === 'Semua' ? true : u.status === statusFilter;
    const matchQuery =
      !q ||
      u.nama.toLowerCase().includes(q) ||
      u.ormawa.toLowerCase().includes(q) ||
      u.kode_lacak.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const openRejectModal = (proposal, mode) => {
    setRejectTarget({ ...proposal, mode });
    setRejectReason('');
    setRejectError('');
  };

  const handleConfirmReject = (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) {
      setRejectError('Alasan wajib diisi.');
      return;
    }
    if (rejectTarget.mode === 'cancel') {
      cancelUsulan(rejectTarget.id, rejectReason);
    } else {
      rejectUsulan(rejectTarget.id, rejectReason);
    }
    setRejectTarget(null);
  };

  const renderWarnings = (u) => {
    if (u.status !== 'Menunggu') return null;
    const avail = checkAvailability({
      tanggal: u.tanggal,
      mulai: u.mulai,
      selesai: u.selesai,
      tempat: u.tempat,
      tempatKategori: u.tempat_kategori,
      excludeUsulanId: u.id,
    });

    const hasAny =
      avail.matchingImportantDates.length > 0 ||
      avail.conflictSchedules.length > 0 ||
      avail.conflictPendingProposals.length > 0;

    if (!hasAny) return null;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
        {avail.matchingImportantDates.map((tp) => (
          <div key={tp.id} className="alert-box" style={{ padding: '6px 10px' }}>
            <AlertTriangleIcon size={16} />
            <span>Tanggal penting: {tp.judul}</span>
          </div>
        ))}
        {avail.conflictSchedules.length > 0 && (
          <div className="alert-box alert-danger" style={{ padding: '6px 10px' }}>
            <AlertTriangleIcon size={16} />
            <span>
              Bentrok jadwal disetujui:{' '}
              {avail.conflictSchedules.map((j) => j.nama).join(', ')}
            </span>
          </div>
        )}
        {avail.conflictPendingProposals.length > 0 && (
          <div className="alert-box" style={{ padding: '6px 10px' }}>
            <AlertTriangleIcon size={16} />
            <span>
              Sudah ada usulan lain yang menunggu keputusan di tempat &amp; jam
              beririsan.
            </span>
          </div>
        )}
      </div>
    );
  };

  const statusCounts = {
    Semua: usulanList.length,
    Menunggu: usulanList.filter((u) => u.status === 'Menunggu').length,
    Disetujui: usulanList.filter((u) => u.status === 'Disetujui').length,
    Ditolak: usulanList.filter((u) => u.status === 'Ditolak').length,
    Dibatalkan: usulanList.filter((u) => u.status === 'Dibatalkan').length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <h2 style={{ fontSize: 22 }}>Tinjau Usulan Kegiatan</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
              Setujui usulan agar otomatis masuk kalender, atau tolak dengan alasan.
            </p>
          </div>

          <div style={{ flex: '0 1 260px', width: '100%' }}>
            <label htmlFor="search-usulan-admin" className="sr-only">
              Cari usulan
            </label>
            <input
              id="search-usulan-admin"
              type="search"
              className="form-control"
              placeholder="Cari nama, ormawa, kode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div
          className="status-filter-pills"
          style={{ marginBottom: 0 }}
          role="group"
          aria-label="Saring status usulan"
        >
          {['Semua', 'Menunggu', 'Disetujui', 'Ditolak', 'Dibatalkan'].map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                aria-pressed={active}
                className={`filter-pill ${active ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                <span>{st}</span>
                <span className="filter-pill-count">{statusCounts[st]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 28 }}>
          <p style={{ color: 'var(--color-text-muted)' }}>
            Tidak ada usulan dengan status &ldquo;{statusFilter}&rdquo;.
          </p>
        </div>
      ) : (
        <>
          {/* Tampilan Tabel untuk Desktop */}
          <div className="table-wrap desktop-only">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Kegiatan &amp; Kode</th>
                  <th>Jadwal &amp; Tempat</th>
                  <th>Narahubung</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--color-navy)' }}>
                        {u.nama}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--color-orange-dark)', fontWeight: 600 }}>
                        {u.ormawa}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
                        Kode: {u.kode_lacak}
                      </div>
                      {renderWarnings(u)}
                    </td>
                    <td>
                      <div>{formatTanggalID(u.tanggal)}</div>
                      <div>
                        {u.mulai} – {u.selesai} WIB
                      </div>
                      <div style={{ color: 'var(--color-text-muted)' }}>
                        {u.tempat}
                      </div>
                    </td>
                    <td>{u.narahubung}</td>
                    <td>
                      <StatusBadge status={u.status} />
                      {u.alasan && (
                        <div style={{ fontSize: 13, marginTop: 6, color: 'var(--color-text-muted)' }}>
                          {u.alasan}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {u.status === 'Menunggu' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-navy btn-sm"
                              onClick={() => approveUsulan(u.id)}
                            >
                              Setujui
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => openRejectModal(u, 'reject')}
                            >
                              Tolak
                            </button>
                          </>
                        )}
                        {u.status === 'Disetujui' && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openRejectModal(u, 'cancel')}
                          >
                            Batalkan
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tampilan Kartu untuk HP */}
          <div className="mobile-only">
            {filtered.map((u) => (
              <article key={u.id} className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-navy)' }}>
                    {u.kode_lacak}
                  </span>
                  <StatusBadge status={u.status} />
                </div>
                <h2 style={{ fontSize: 18 }}>{u.nama}</h2>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-orange-dark)', marginBottom: 8 }}>
                  {u.ormawa}
                </div>
                <div style={{ fontSize: 14, display: 'grid', gap: 4 }}>
                  <div>
                    <strong>Tanggal:</strong> {formatTanggalID(u.tanggal)}
                  </div>
                  <div>
                    <strong>Waktu:</strong> {u.mulai} – {u.selesai} WIB
                  </div>
                  <div>
                    <strong>Tempat:</strong> {u.tempat}
                  </div>
                  <div>
                    <strong>Narahubung:</strong> {u.narahubung}
                  </div>
                  {u.keterangan && (
                    <div>
                      <strong>Keterangan:</strong> {u.keterangan}
                    </div>
                  )}
                  {u.alasan && (
                    <div>
                      <strong>Alasan:</strong> {u.alasan}
                    </div>
                  )}
                </div>

                {renderWarnings(u)}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                  {u.status === 'Menunggu' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-navy btn-sm"
                        onClick={() => approveUsulan(u.id)}
                      >
                        Setujui
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => openRejectModal(u, 'reject')}
                      >
                        Tolak
                      </button>
                    </>
                  )}
                  {u.status === 'Disetujui' && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => openRejectModal(u, 'cancel')}
                    >
                      Batalkan
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Modal Alasan Tolak / Batalkan */}
      {rejectTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRejectTarget(null);
          }}
        >
          <form onSubmit={handleConfirmReject} className="modal-card">
            <h3 style={{ fontSize: 20 }}>
              {rejectTarget.mode === 'cancel'
                ? 'Batalkan Kegiatan Disetujui'
                : 'Tolak Usulan Kegiatan'}
            </h3>
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>
              {rejectTarget.nama} ({rejectTarget.ormawa})
            </p>
            <div className="form-group">
              <label htmlFor="alasan-penolakan" className="form-label">
                Alasan <span className="required-mark">*</span>
              </label>
              <textarea
                id="alasan-penolakan"
                className="form-control"
                placeholder="Tuliskan alasan yang jelas untuk pengaju"
                value={rejectReason}
                onChange={(e) => {
                  setRejectReason(e.target.value);
                  setRejectError('');
                }}
                required
              />
              {rejectError && <span className="form-error">{rejectError}</span>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setRejectTarget(null)}
              >
                Batal
              </button>
              <button type="submit" className="btn btn-danger">
                {rejectTarget.mode === 'cancel'
                  ? 'Konfirmasi Pembatalan'
                  : 'Tolak Usulan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
