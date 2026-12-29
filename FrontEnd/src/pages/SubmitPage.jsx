import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { AlertTriangleIcon } from '../components/Icons.jsx';
import { addDaysISO, formatTanggalID, getTodayISO } from '../utils/calendar.js';

export default function SubmitPage() {
  const { ormawaList, tempatList, checkAvailability, submitUsulan } = useApp();
  const [searchParams] = useSearchParams();

  const todayISO = getTodayISO();
  const minDateISO = addDaysISO(todayISO, 7);
  const initialDate = searchParams.get('tanggal') || minDateISO;

  const [form, setForm] = useState({
    nama: '',
    ormawaKategori: ormawaList[0]?.nama || 'Lainnya',
    ormawaLainnya: '',
    tanggal: initialDate >= minDateISO ? initialDate : minDateISO,
    mulai: '09:00',
    selesai: '12:00',
    tempatKategori: tempatList[0]?.nama || 'Lainnya',
    tempatLainnya: '',
    narahubung: '',
    keterangan: '',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [submittedProposal, setSubmittedProposal] = useState(null);
  const [copied, setCopied] = useState(false);

  const effectiveOrmawa =
    form.ormawaKategori === 'Lainnya' ? form.ormawaLainnya : form.ormawaKategori;
  const effectiveTempat =
    form.tempatKategori === 'Lainnya' ? form.tempatLainnya : form.tempatKategori;

  // Cek ketersediaan langsung saat form diisi (F7, F10, F11)
  const availability = useMemo(
    () =>
      checkAvailability({
        tanggal: form.tanggal,
        mulai: form.mulai,
        selesai: form.selesai,
        tempat: effectiveTempat,
        tempatKategori: form.tempatKategori,
      }),
    [
      checkAvailability,
      form.tanggal,
      form.mulai,
      form.selesai,
      effectiveTempat,
      form.tempatKategori,
    ],
  );

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.nama.trim()) {
      setErrorMsg('Nama kegiatan wajib diisi.');
      return;
    }
    if (form.ormawaKategori === 'Lainnya' && !form.ormawaLainnya.trim()) {
      setErrorMsg('Nama penyelenggara wajib diisi jika memilih Lainnya.');
      return;
    }
    if (form.tempatKategori === 'Lainnya' && !form.tempatLainnya.trim()) {
      setErrorMsg('Nama tempat wajib diisi jika memilih Lainnya.');
      return;
    }
    if (!form.narahubung.trim()) {
      setErrorMsg('Narahubung wajib diisi.');
      return;
    }

    const res = await submitUsulan({
      nama: form.nama,
      ormawa: effectiveOrmawa,
      ormawaKategori: form.ormawaKategori,
      tanggal: form.tanggal,
      mulai: form.mulai,
      selesai: form.selesai,
      tempat: effectiveTempat,
      tempatKategori: form.tempatKategori,
      narahubung: form.narahubung,
      keterangan: form.keterangan,
    });

    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }

    setSubmittedProposal(res.proposal);
  };

  const handleCopyCode = async () => {
    if (!submittedProposal) return;
    try {
      await navigator.clipboard.writeText(submittedProposal.kode_lacak);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard tidak diizinkan
    }
  };

  if (submittedProposal) {
    return (
      <main className="page-container">
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <section className="page-hero-poster">
            <span className="hero-badge-pill">USULAN TERKIRIM</span>
            <h1 className="hero-poster-title">Usulan Berhasil Dikirim</h1>
            <p className="hero-poster-desc">
              Usulan Anda sudah masuk ke antrean peninjauan Kemendagri BEM dan
              otomatis tersimpan di perangkat ini.
            </p>
          </section>

          <div className="card">
            <div className="alert-box alert-success" style={{ marginBottom: 16 }}>
              <div>
                <strong>Status: Menunggu Keputusan Admin</strong>
                <p style={{ marginTop: 4 }}>
                  Usulan terkirim, belum disetujui. Tunggu keputusan admin
                  sebelum menyebarkan undangan. Anda bisa memantau statusnya
                  langsung di halaman Cek Status lewat nama kegiatan, ormawa,
                  atau daftar pengajuan perangkat ini.
                </p>
              </div>
            </div>

            <div
              style={{
                background: 'var(--color-cream)',
                border: '1.5px solid var(--color-border-strong)',
                borderRadius: 'var(--radius-card)',
                padding: 18,
                textAlign: 'center',
                marginBottom: 18,
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-navy)' }}>
                Kode Lacak (Opsional)
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 28,
                  color: 'var(--color-navy)',
                  margin: '6px 0 12px',
                  letterSpacing: '0.04em',
                }}
              >
                {submittedProposal.kode_lacak}
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleCopyCode}
              >
                {copied ? 'Kode Disalin!' : 'Salin Kode Lacak'}
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link
                to={`/cek-status?kode=${submittedProposal.kode_lacak}`}
                className="btn btn-primary"
              >
                Cek Status Usulan
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSubmittedProposal(null)}
              >
                Ajukan Kegiatan Lain
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const isAvailabilityClean =
    form.tanggal >= minDateISO &&
    form.mulai < form.selesai &&
    availability.matchingImportantDates.length === 0 &&
    availability.conflictSchedules.length === 0 &&
    availability.conflictPendingProposals.length === 0;

  return (
    <main className="page-container">
      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <section className="page-hero-poster">
          <span className="hero-badge-pill">TANPA LOGIN · MINIMAL H-7</span>
          <h1 className="hero-poster-title">Ajukan Kegiatan Ormawa</h1>
          <p className="hero-poster-desc">
            Isi jadwal kegiatanmu (mulai {formatTanggalID(minDateISO)}). Sistem
            otomatis mengecek bentrok tempat dan tanggal penting.
          </p>
        </section>

        <div className="card">
          <div className="step-strip" aria-hidden="true">
            <div className="step-chip">1. Isi Detail Acara</div>
            <div className="step-chip">2. Cek Bentrok Otomatis</div>
            <div className="step-chip">3. Terima Kode Lacak</div>
          </div>

          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            <div className="form-section-title form-span-2">
              1. Identitas Kegiatan
            </div>
          <div className="form-group form-span-2">
            <label htmlFor="nama-kegiatan" className="form-label">
              Nama Kegiatan <span className="required-mark">*</span>
            </label>
            <input
              id="nama-kegiatan"
              type="text"
              className="form-control"
              placeholder="Contoh: Seminar Nasional Kepemimpinan"
              value={form.nama}
              onChange={(e) => handleChange('nama', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="ormawa" className="form-label">
              Ormawa / Penyelenggara <span className="required-mark">*</span>
            </label>
            <select
              id="ormawa"
              className="form-control"
              value={form.ormawaKategori}
              onChange={(e) => handleChange('ormawaKategori', e.target.value)}
            >
              {ormawaList.map((o) => (
                <option key={o.id} value={o.nama}>
                  {o.nama}
                </option>
              ))}
              <option value="Lainnya">Lainnya (Di luar daftar)</option>
            </select>
          </div>

          {form.ormawaKategori === 'Lainnya' && (
            <div className="form-group">
              <label htmlFor="ormawa-lainnya" className="form-label">
                Nama Penyelenggara <span className="required-mark">*</span>
              </label>
              <input
                id="ormawa-lainnya"
                type="text"
                className="form-control"
                placeholder="Tulis nama panitia / penyelenggara"
                value={form.ormawaLainnya}
                onChange={(e) => handleChange('ormawaLainnya', e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group form-span-2">
            <label htmlFor="narahubung" className="form-label">
              Narahubung (WhatsApp &amp; Nama){' '}
              <span className="required-mark">*</span>
            </label>
            <input
              id="narahubung"
              type="text"
              className="form-control"
              placeholder="Contoh: 081234567890 (Budi)"
              value={form.narahubung}
              onChange={(e) => handleChange('narahubung', e.target.value)}
              required
            />
            <span className="form-hint">
              Nomor narahubung hanya terlihat oleh admin.
            </span>
          </div>

          <div className="form-section-title form-span-2" style={{ marginTop: 4 }}>
            2. Waktu &amp; Lokasi
          </div>

          <div className="form-group">
            <label htmlFor="tanggal" className="form-label">
              Tanggal Kegiatan <span className="required-mark">*</span>
            </label>
            <input
              id="tanggal"
              type="date"
              className="form-control"
              min={minDateISO}
              value={form.tanggal}
              onChange={(e) => handleChange('tanggal', e.target.value)}
              required
            />
            {form.tanggal && form.tanggal < minDateISO && (
              <span className="form-error">
                Minimal H-7 dari hari ini ({formatTanggalID(minDateISO)}).
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="tempat" className="form-label">
              Tempat <span className="required-mark">*</span>
            </label>
            <select
              id="tempat"
              className="form-control"
              value={form.tempatKategori}
              onChange={(e) => handleChange('tempatKategori', e.target.value)}
            >
              {tempatList.map((t) => (
                <option key={t.id} value={t.nama}>
                  {t.nama}
                </option>
              ))}
              <option value="Lainnya">Lainnya (Lokasi lain)</option>
            </select>
          </div>

          {form.tempatKategori === 'Lainnya' && (
            <div className="form-group form-span-2">
              <label htmlFor="tempat-lainnya" className="form-label">
                Nama Tempat <span className="required-mark">*</span>
              </label>
              <input
                id="tempat-lainnya"
                type="text"
                className="form-control"
                placeholder="Contoh: Ruang Kelas 304 / Lokasi luar kampus"
                value={form.tempatLainnya}
                onChange={(e) => handleChange('tempatLainnya', e.target.value)}
                required
              />
              <span className="form-hint">
                Bentrok untuk tempat &ldquo;Lainnya&rdquo; akan diperiksa manual oleh admin.
              </span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="jam-mulai" className="form-label">
              Jam Mulai (WIB) <span className="required-mark">*</span>
            </label>
            <input
              id="jam-mulai"
              type="time"
              className="form-control"
              value={form.mulai}
              onChange={(e) => handleChange('mulai', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="jam-selesai" className="form-label">
              Jam Selesai (WIB) <span className="required-mark">*</span>
            </label>
            <input
              id="jam-selesai"
              type="time"
              className="form-control"
              value={form.selesai}
              onChange={(e) => handleChange('selesai', e.target.value)}
              required
            />
          </div>

          {/* Peringatan ketersediaan real-time (F7, F10, F11) */}
          {isAvailabilityClean && (
            <div className="alert-box alert-success form-span-2" role="status">
              <span>
                <strong>Jadwal Tersedia:</strong> Tidak ditemukan bentrok tempat
                maupun tanggal penting pada waktu yang dipilih.
              </span>
            </div>
          )}

          {availability.matchingImportantDates.length > 0 && (
            <div className="alert-box form-span-2" role="status">
              <AlertTriangleIcon />
              <div>
                <strong>Peringatan Tanggal Penting:</strong>
                {availability.matchingImportantDates.map((tp) => (
                  <div key={tp.id}>
                    {tp.judul} ({formatTanggalID(tp.tanggal_mulai)}
                    {tp.tanggal_selesai !== tp.tanggal_mulai
                      ? ` – ${formatTanggalID(tp.tanggal_selesai)}`
                      : ''}
                    ){tp.keterangan ? ` — ${tp.keterangan}` : ''}
                  </div>
                ))}
              </div>
            </div>
          )}

          {availability.conflictSchedules.length > 0 && (
            <div className="alert-box alert-danger form-span-2" role="status">
              <AlertTriangleIcon />
              <div>
                <strong>Bentrok Jadwal (Otomatis Ditolak):</strong> Tempat dan
                waktu beririsan dengan kegiatan yang sudah disetujui. Silakan
                pilih tanggal, jam, atau tempat lain:
                {availability.conflictSchedules.map((j) => (
                  <div key={j.id}>
                    &bull; {j.nama} ({j.ormawa}, {j.mulai}–{j.selesai} WIB)
                  </div>
                ))}
              </div>
            </div>
          )}

          {availability.conflictPendingProposals.length > 0 && (
            <div className="alert-box form-span-2" role="status">
              <AlertTriangleIcon />
              <div>
                <strong>Sudah ada usulan lain yang menunggu keputusan</strong>{' '}
                pada tempat dan waktu yang beririsan. Usulan Anda tetap dapat
                dikirim; keputusan akhir berada di admin.
              </div>
            </div>
          )}

          <div className="form-group form-span-2">
            <label htmlFor="keterangan" className="form-label">
              Keterangan Tambahan
            </label>
            <textarea
              id="keterangan"
              className="form-control"
              placeholder="Ringkasan acara, perkiraan peserta, atau catatan untuk admin"
              value={form.keterangan}
              onChange={(e) => handleChange('keterangan', e.target.value)}
            />
          </div>

          {errorMsg && (
            <div className="alert-box alert-danger form-span-2" role="alert">
              <AlertTriangleIcon />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="form-span-2" style={{ display: 'flex', gap: 10 }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={availability.conflictSchedules.length > 0}
            >
              Kirim Usulan Kegiatan
            </button>
          </div>
        </form>
        </div>
      </div>
    </main>
  );
}
