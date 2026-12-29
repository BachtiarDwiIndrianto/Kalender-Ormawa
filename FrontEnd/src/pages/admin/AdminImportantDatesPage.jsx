import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { AlertTriangleIcon } from '../../components/Icons.jsx';
import { formatTanggalID, getTodayISO, isDateInRange } from '../../utils/calendar.js';

export default function AdminImportantDatesPage() {
  const {
    tanggalPentingList,
    jadwalList,
    usulanList,
    addTanggalPenting,
    updateTanggalPenting,
    deleteTanggalPenting,
  } = useApp();

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    judul: '',
    tanggal_mulai: getTodayISO(),
    tanggal_selesai: getTodayISO(),
    keterangan: '',
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  // F10: Saat admin menambah atau mengubah tanggal penting, tampilkan usulan & kegiatan yang jatuh pada tanggal tersebut
  const affectedItems = useMemo(() => {
    if (!form.tanggal_mulai) return { schedules: [], proposals: [] };
    const end = form.tanggal_selesai || form.tanggal_mulai;
    return {
      schedules: jadwalList.filter((j) =>
        isDateInRange(j.tanggal, form.tanggal_mulai, end),
      ),
      proposals: usulanList.filter(
        (u) =>
          u.status === 'Menunggu' &&
          isDateInRange(u.tanggal, form.tanggal_mulai, end),
      ),
    };
  }, [form.tanggal_mulai, form.tanggal_selesai, jadwalList, usulanList]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.judul.trim()) return;
    if (editingId) {
      updateTanggalPenting(editingId, form);
      setEditingId(null);
    } else {
      addTanggalPenting(form);
    }
    setForm({
      judul: '',
      tanggal_mulai: getTodayISO(),
      tanggal_selesai: getTodayISO(),
      keterangan: '',
    });
  };

  const handleEdit = (tp) => {
    setEditingId(tp.id);
    setForm({
      judul: tp.judul,
      tanggal_mulai: tp.tanggal_mulai,
      tanggal_selesai: tp.tanggal_selesai,
      keterangan: tp.keterangan || '',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <h1 style={{ fontSize: 22, marginBottom: 4 }}>Tanggal Penting</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 16 }}>
          Kelola UTS, UAS, hari libur, atau agenda BEM. Pengaju akan mendapat
          peringatan jika memilih tanggal ini.
        </p>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group form-span-2">
            <label htmlFor="tp-judul" className="form-label">
              Judul Tanggal Penting *
            </label>
            <input
              id="tp-judul"
              className="form-control"
              placeholder="Contoh: Pekan UTS Genap"
              value={form.judul}
              onChange={(e) => setForm({ ...form, judul: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="tp-mulai" className="form-label">
              Tanggal Mulai *
            </label>
            <input
              id="tp-mulai"
              type="date"
              className="form-control"
              value={form.tanggal_mulai}
              onChange={(e) =>
                setForm({
                  ...form,
                  tanggal_mulai: e.target.value,
                  tanggal_selesai:
                    form.tanggal_selesai < e.target.value
                      ? e.target.value
                      : form.tanggal_selesai,
                })
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="tp-selesai" className="form-label">
              Tanggal Selesai *
            </label>
            <input
              id="tp-selesai"
              type="date"
              className="form-control"
              min={form.tanggal_mulai}
              value={form.tanggal_selesai}
              onChange={(e) =>
                setForm({ ...form, tanggal_selesai: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group form-span-2">
            <label htmlFor="tp-ket" className="form-label">
              Keterangan
            </label>
            <input
              id="tp-ket"
              className="form-control"
              placeholder="Catatan singkat untuk ormawa"
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            />
          </div>

          {(affectedItems.schedules.length > 0 ||
            affectedItems.proposals.length > 0) && (
            <div className="alert-box form-span-2">
              <AlertTriangleIcon />
              <div>
                <strong>
                  Terdapat kegiatan/usulan pada rentang tanggal ini (keputusan
                  tetap di admin):
                </strong>
                {affectedItems.schedules.map((j) => (
                  <div key={j.id}>
                    &bull; [Jadwal] {j.nama} ({j.ormawa}, {formatTanggalID(j.tanggal)})
                  </div>
                ))}
                {affectedItems.proposals.map((u) => (
                  <div key={u.id}>
                    &bull; [Usulan Menunggu] {u.nama} ({u.ormawa},{' '}
                    {formatTanggalID(u.tanggal)})
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="form-span-2" style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Simpan Perubahan' : 'Tambah Tanggal Penting'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm({
                    judul: '',
                    tanggal_mulai: getTodayISO(),
                    tanggal_selesai: getTodayISO(),
                    keterangan: '',
                  });
                }}
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {tanggalPentingList.map((tp) => (
          <div
            key={tp.id}
            className="card"
            style={{
              background: 'var(--color-lime)',
              borderColor: '#95B844',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>
              <h2 style={{ fontSize: 18 }}>{tp.judul}</h2>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-navy)' }}>
                {formatTanggalID(tp.tanggal_mulai)}
                {tp.tanggal_selesai !== tp.tanggal_mulai
                  ? ` – ${formatTanggalID(tp.tanggal_selesai)}`
                  : ''}
              </div>
              {tp.keterangan && <p style={{ fontSize: 14, marginTop: 4 }}>{tp.keterangan}</p>}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => handleEdit(tp)}
              >
                Ubah
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setDeleteTarget(tp)}
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Tanggal Penting?"
        message={`Hapus "${deleteTarget?.judul}" dari daftar tanggal penting?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteTanggalPenting(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
