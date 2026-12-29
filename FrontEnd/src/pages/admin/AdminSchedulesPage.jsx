import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { formatTanggalID, getTodayISO } from '../../utils/calendar.js';

const EMPTY_FORM = {
  nama: '',
  ormawa: '',
  tanggal: getTodayISO(),
  mulai: '09:00',
  selesai: '12:00',
  tempat: '',
  keterangan: '',
};

export default function AdminSchedulesPage() {
  const {
    jadwalList,
    ormawaList,
    tempatList,
    addJadwal,
    updateJadwal,
    deleteJadwal,
  } = useApp();

  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    ormawa: ormawaList[0]?.nama || '',
    tempat: tempatList[0]?.nama || '',
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState('');

  const q = searchQuery.trim().toLowerCase();
  const sortedSchedules = [...jadwalList]
    .filter((j) => {
      const matchMonth = !monthFilter || j.tanggal.startsWith(monthFilter);
      const matchQuery =
        !q ||
        j.nama.toLowerCase().includes(q) ||
        j.ormawa.toLowerCase().includes(q) ||
        j.tempat.toLowerCase().includes(q);
      return matchMonth && matchQuery;
    })
    .sort((a, b) =>
      `${a.tanggal} ${a.mulai}`.localeCompare(`${b.tanggal} ${b.mulai}`),
    );

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      ormawa: ormawaList[0]?.nama || '',
      tempat: tempatList[0]?.nama || '',
    });
    setErrorMsg('');
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      nama: item.nama,
      ormawa: item.ormawa,
      tanggal: item.tanggal,
      mulai: item.mulai,
      selesai: item.selesai,
      tempat: item.tempat,
      keterangan: item.keterangan || '',
    });
    setErrorMsg('');
    setFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.nama.trim() || !form.ormawa.trim() || !form.tempat.trim()) {
      setErrorMsg('Nama kegiatan, ormawa, dan tempat wajib diisi.');
      return;
    }
    if (form.mulai >= form.selesai) {
      setErrorMsg('Jam selesai harus lebih akhir dari jam mulai.');
      return;
    }
    if (editingId) {
      updateJadwal(editingId, form);
    } else {
      addJadwal(form);
    }
    setFormOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ fontSize: 22 }}>Kelola Jadwal</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
            Admin dapat menambah jadwal langsung (tanpa batas H-7), mengubah, atau
            menghapus jadwal.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + Tambah Jadwal
        </button>
      </div>

      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          alignItems: 'center',
        }}
      >
        <label htmlFor="search-jadwal" className="sr-only">
          Cari jadwal
        </label>
        <input
          id="search-jadwal"
          type="search"
          className="form-control"
          style={{ flex: '1 1 220px' }}
          placeholder="Cari nama kegiatan, ormawa, atau tempat..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <label htmlFor="filter-bulan-jadwal" className="form-label">
          Bulan:
        </label>
        <input
          id="filter-bulan-jadwal"
          type="month"
          className="form-control"
          style={{ width: 'auto' }}
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
        />
        {monthFilter && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setMonthFilter('')}
          >
            Semua Bulan
          </button>
        )}
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="card form-grid">
          <h2 className="form-span-2" style={{ fontSize: 18 }}>
            {editingId ? 'Ubah Jadwal' : 'Tambah Jadwal Baru'}
          </h2>

          <div className="form-group form-span-2">
            <label htmlFor="jdw-nama" className="form-label">
              Nama Kegiatan *
            </label>
            <input
              id="jdw-nama"
              className="form-control"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="jdw-ormawa" className="form-label">
              Ormawa / Penyelenggara *
            </label>
            <input
              id="jdw-ormawa"
              list="ormawa-datalist"
              className="form-control"
              value={form.ormawa}
              onChange={(e) => setForm({ ...form, ormawa: e.target.value })}
              required
            />
            <datalist id="ormawa-datalist">
              {ormawaList.map((o) => (
                <option key={o.id} value={o.nama} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label htmlFor="jdw-tempat" className="form-label">
              Tempat *
            </label>
            <input
              id="jdw-tempat"
              list="tempat-datalist"
              className="form-control"
              value={form.tempat}
              onChange={(e) => setForm({ ...form, tempat: e.target.value })}
              required
            />
            <datalist id="tempat-datalist">
              {tempatList.map((t) => (
                <option key={t.id} value={t.nama} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label htmlFor="jdw-tanggal" className="form-label">
              Tanggal *
            </label>
            <input
              id="jdw-tanggal"
              type="date"
              className="form-control"
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="form-group">
              <label htmlFor="jdw-mulai" className="form-label">
                Mulai *
              </label>
              <input
                id="jdw-mulai"
                type="time"
                className="form-control"
                value={form.mulai}
                onChange={(e) => setForm({ ...form, mulai: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="jdw-selesai" className="form-label">
                Selesai *
              </label>
              <input
                id="jdw-selesai"
                type="time"
                className="form-control"
                value={form.selesai}
                onChange={(e) => setForm({ ...form, selesai: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group form-span-2">
            <label htmlFor="jdw-ket" className="form-label">
              Keterangan
            </label>
            <textarea
              id="jdw-ket"
              className="form-control"
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            />
          </div>

          {errorMsg && (
            <div className="alert-box alert-danger form-span-2">{errorMsg}</div>
          )}

          <div className="form-span-2" style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary">
              Simpan Jadwal
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setFormOpen(false)}
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="table-wrap desktop-only">
        <table className="data-table">
          <thead>
            <tr>
              <th>Kegiatan</th>
              <th>Tanggal &amp; Waktu</th>
              <th>Tempat</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {sortedSchedules.map((j) => (
              <tr key={j.id}>
                <td>
                  <div style={{ fontWeight: 700, color: 'var(--color-navy)' }}>
                    {j.nama}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--color-orange-dark)', fontWeight: 600 }}>
                    {j.ormawa}
                  </div>
                </td>
                <td>
                  <div>{formatTanggalID(j.tanggal)}</div>
                  <div>
                    {j.mulai} – {j.selesai} WIB
                  </div>
                </td>
                <td>{j.tempat}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => openEdit(j)}
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setDeleteTarget(j)}
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mobile-only">
        {sortedSchedules.map((j) => (
          <article key={j.id} className="card">
            <h2 style={{ fontSize: 18 }}>{j.nama}</h2>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-orange-dark)', marginBottom: 6 }}>
              {j.ormawa}
            </div>
            <div style={{ fontSize: 14, display: 'grid', gap: 4 }}>
              <div>{formatTanggalID(j.tanggal)} · {j.mulai} – {j.selesai} WIB</div>
              <div>{j.tempat}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => openEdit(j)}
              >
                Ubah
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setDeleteTarget(j)}
              >
                Hapus
              </button>
            </div>
          </article>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Jadwal Kegiatan?"
        message={
          deleteTarget?.usulan_id
            ? `Jadwal "${deleteTarget?.nama}" berasal dari usulan ormawa. Jika dihapus, status usulannya akan otomatis menjadi Dibatalkan.`
            : `Apakah Anda yakin ingin menghapus jadwal "${deleteTarget?.nama}"?`
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteJadwal(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
