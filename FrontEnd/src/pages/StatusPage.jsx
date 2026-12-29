import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { SearchIcon } from '../components/Icons.jsx';
import { formatTanggalID } from '../utils/calendar.js';

const STATUS_FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'Menunggu', label: 'Menunggu' },
  { id: 'Disetujui', label: 'Disetujui' },
  { id: 'closed', label: 'Ditolak / Batal' },
];

function ProposalDetail({ item }) {
  return (
    <div className="proposal-detail">
      <div className="status-timeline" aria-label="Tahapan status">
        <div className="timeline-step done">1. Terkirim</div>
        <div
          className={`timeline-step ${
            item.status === 'Menunggu' ? 'active' : 'done'
          }`}
        >
          2. Ditinjau Admin
        </div>
        <div
          className={`timeline-step ${
            item.status === 'Disetujui'
              ? 'done'
              : item.status === 'Ditolak' || item.status === 'Dibatalkan'
                ? 'rejected'
                : ''
          }`}
        >
          3. {item.status === 'Menunggu' ? 'Keputusan' : item.status}
        </div>
      </div>

      <dl className="proposal-meta-grid">
        <div>
          <dt>Penyelenggara</dt>
          <dd>{item.ormawa}</dd>
        </div>
        <div>
          <dt>Tanggal &amp; Waktu</dt>
          <dd>
            {formatTanggalID(item.tanggal)} · {item.mulai}–{item.selesai} WIB
          </dd>
        </div>
        <div>
          <dt>Tempat</dt>
          <dd>{item.tempat}</dd>
        </div>
        <div>
          <dt>Kode Lacak</dt>
          <dd className="proposal-code-inline">{item.kode_lacak}</dd>
        </div>
        {item.keterangan && (
          <div className="proposal-meta-full">
            <dt>Keterangan</dt>
            <dd>{item.keterangan}</dd>
          </div>
        )}
      </dl>

      {item.status === 'Menunggu' && (
        <div className="alert-box">
          <span>
            Usulan sedang menunggu peninjauan admin Kemendagri BEM.
          </span>
        </div>
      )}

      {item.status === 'Disetujui' && (
        <div className="alert-box alert-success">
          <span>
            Kegiatan sudah disetujui dan tampil di Kalender Kegiatan Ormawa.
          </span>
        </div>
      )}

      {(item.status === 'Ditolak' || item.status === 'Dibatalkan') && (
        <div className="alert-box alert-danger">
          <div>
            <strong>
              Alasan {item.status === 'Ditolak' ? 'Penolakan' : 'Pembatalan'}:
            </strong>{' '}
            {item.alasan || 'Tidak ada catatan.'}
          </div>
        </div>
      )}
    </div>
  );
}

function ProposalRow({ item, isExpanded, onToggle, badgeNote }) {
  return (
    <div className={`proposal-row ${isExpanded ? 'is-expanded' : ''}`}>
      <button
        type="button"
        className="proposal-row-trigger"
        aria-expanded={isExpanded}
        onClick={() => onToggle(item.id)}
      >
        <div className="proposal-row-main">
          <div className="proposal-row-top">
            <span className="proposal-row-title">{item.nama}</span>
            {badgeNote && <span className="proposal-mine-tag">{badgeNote}</span>}
          </div>
          <div className="proposal-row-sub">
            <span>{item.ormawa}</span>
            <span aria-hidden="true">·</span>
            <span>{formatTanggalID(item.tanggal)}</span>
            <span aria-hidden="true">·</span>
            <span>{item.tempat}</span>
          </div>
        </div>
        <div className="proposal-row-right">
          <StatusBadge status={item.status} />
          <span className="proposal-chevron" aria-hidden="true">
            {isExpanded ? 'Tutup' : 'Detail'}
          </span>
        </div>
      </button>

      {isExpanded && <ProposalDetail item={item} />}
    </div>
  );
}

export default function StatusPage() {
  const { usulanList, mySubmissionCodes } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('kode') || '';

  const [query, setQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] = useState('all');

  const initialExpanded = useMemo(() => {
    if (!initialQuery) return null;
    const match = usulanList.find(
      (u) => u.kode_lacak.toLowerCase() === initialQuery.trim().toLowerCase(),
    );
    return match ? match.id : null;
  }, [initialQuery, usulanList]);

  const [expandedId, setExpandedId] = useState(initialExpanded);

  const myCodeSet = useMemo(
    () => new Set(mySubmissionCodes.map((c) => c.toLowerCase())),
    [mySubmissionCodes],
  );

  const myProposals = useMemo(() => {
    if (mySubmissionCodes.length === 0) return [];
    const byCode = new Map(
      usulanList.map((u) => [u.kode_lacak.toLowerCase(), u]),
    );
    return mySubmissionCodes
      .map((code) => byCode.get(code.toLowerCase()))
      .filter(Boolean);
  }, [mySubmissionCodes, usulanList]);

  const statusCounts = useMemo(() => {
    const counts = { all: usulanList.length, Menunggu: 0, Disetujui: 0, closed: 0 };
    for (const u of usulanList) {
      if (u.status === 'Menunggu') counts.Menunggu += 1;
      else if (u.status === 'Disetujui') counts.Disetujui += 1;
      else counts.closed += 1;
    }
    return counts;
  }, [usulanList]);

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return usulanList.filter((u) => {
      if (statusFilter === 'Menunggu' && u.status !== 'Menunggu') return false;
      if (statusFilter === 'Disetujui' && u.status !== 'Disetujui') return false;
      if (
        statusFilter === 'closed' &&
        u.status !== 'Ditolak' &&
        u.status !== 'Dibatalkan'
      ) {
        return false;
      }
      if (!q) return true;
      return (
        u.nama.toLowerCase().includes(q) ||
        u.ormawa.toLowerCase().includes(q) ||
        u.tempat.toLowerCase().includes(q) ||
        u.kode_lacak.toLowerCase().includes(q)
      );
    });
  }, [usulanList, query, statusFilter]);

  const handleQueryChange = (value) => {
    setQuery(value);
    if (!value.trim() && searchParams.has('kode')) {
      setSearchParams({});
    }
  };

  const handleToggle = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const hasActiveFilter = query.trim() !== '' || statusFilter !== 'all';

  return (
    <main className="page-container">
      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <section className="page-hero-poster">
          <span className="hero-badge-pill">LACAK PENGAJUAN</span>
          <h1 className="hero-poster-title">Cek Status Usulan</h1>
          <p className="hero-poster-desc">
            Cari langsung lewat nama kegiatan atau ormawa, atau pilih dari
            daftar pengajuan di bawah tanpa perlu menyimpan kode.
          </p>
        </section>

        {myProposals.length > 0 && !hasActiveFilter && (
          <section className="card" style={{ marginBottom: 16 }}>
            <div className="status-section-head">
              <div>
                <h2 className="status-section-title">Pengajuan dari Perangkat Ini</h2>
                <p className="form-hint">
                  Tersimpan otomatis setelah kamu mengirim usulan dari browser ini.
                </p>
              </div>
            </div>
            <div className="proposal-list">
              {myProposals.map((item) => (
                <ProposalRow
                  key={`my-${item.id}`}
                  item={item}
                  isExpanded={expandedId === item.id}
                  onToggle={handleToggle}
                  badgeNote="Pengajuanmu"
                />
              ))}
            </div>
          </section>
        )}

        <section className="card">
          <div className="status-search-bar">
            <label htmlFor="cari-usulan" className="sr-only">
              Cari nama kegiatan, ormawa, tempat, atau kode lacak
            </label>
            <div className="search-input-wrap">
              <span className="search-input-icon" aria-hidden="true">
                <SearchIcon size={18} />
              </span>
              <input
                id="cari-usulan"
                type="search"
                className="form-control search-input-field"
                placeholder="Ketik nama kegiatan, ormawa, tempat, atau kode..."
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
              />
            </div>
            {hasActiveFilter && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  handleQueryChange('');
                  setStatusFilter('all');
                }}
              >
                Reset
              </button>
            )}
          </div>

          <div
            className="status-filter-pills"
            role="group"
            aria-label="Saring berdasarkan status"
          >
            {STATUS_FILTERS.map((f) => {
              const active = statusFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  className={`filter-pill ${active ? 'active' : ''}`}
                  onClick={() => setStatusFilter(f.id)}
                >
                  <span>{f.label}</span>
                  <span className="filter-pill-count">{statusCounts[f.id]}</span>
                </button>
              );
            })}
          </div>

          <div className="status-list-meta">
            Menampilkan {filteredList.length} dari {usulanList.length} usulan
          </div>

          {filteredList.length === 0 ? (
            <div className="status-empty-state" role="status">
              <p className="status-empty-title">Tidak ada usulan yang cocok</p>
              <p className="form-hint">
                Coba kata kunci lain seperti nama acara atau nama ormawa, atau
                hapus filter status.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 12 }}>
                {hasActiveFilter && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      handleQueryChange('');
                      setStatusFilter('all');
                    }}
                  >
                    Tampilkan Semua Usulan
                  </button>
                )}
                <Link to="/ajukan" className="btn btn-primary">
                  Ajukan Kegiatan Baru
                </Link>
              </div>
            </div>
          ) : (
            <div className="proposal-list">
              {filteredList.map((item) => (
                <ProposalRow
                  key={item.id}
                  item={item}
                  isExpanded={expandedId === item.id}
                  onToggle={handleToggle}
                  badgeNote={
                    myCodeSet.has(item.kode_lacak.toLowerCase())
                      ? 'Pengajuanmu'
                      : null
                  }
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
