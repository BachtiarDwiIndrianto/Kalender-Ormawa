import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';

function MasterSection({ title, placeholder, items, onAdd, onUpdate, onDelete }) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAdd(newName);
    setNewName('');
  };

  const handleSaveEdit = (id) => {
    if (!editName.trim()) return;
    onUpdate(id, editName);
    setEditingId(null);
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 style={{ fontSize: 20 }}>{title}</h2>

      <form onSubmit={handleAdd} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input
          type="text"
          className="form-control"
          style={{ flex: '1 1 200px' }}
          placeholder={placeholder}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          Tambah
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              padding: '10px 12px',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-btn)',
              background: 'var(--color-cream)',
            }}
          >
            {editingId === item.id ? (
              <div style={{ display: 'flex', gap: 8, flex: '1 1 220px' }}>
                <input
                  type="text"
                  className="form-control"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-navy btn-sm"
                  onClick={() => handleSaveEdit(item.id)}
                >
                  Simpan
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setEditingId(null)}
                >
                  Batal
                </button>
              </div>
            ) : (
              <>
                <span style={{ fontWeight: 600 }}>{item.nama}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setEditingId(item.id);
                      setEditName(item.nama);
                    }}
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setDeleteTarget(item)}
                  >
                    Hapus
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus ${title}?`}
        message={`Hapus "${deleteTarget?.nama}" dari daftar?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export default function AdminMasterDataPage() {
  const {
    tempatList,
    ormawaList,
    kemendagriContact,
    addTempat,
    updateTempat,
    deleteTempat,
    addOrmawa,
    updateOrmawa,
    deleteOrmawa,
    updateKemendagriContact,
  } = useApp();

  const [waNumber, setWaNumber] = useState(kemendagriContact?.whatsapp || '');
  const [waMessage, setWaMessage] = useState(kemendagriContact?.pesanPembuka || '');
  const [contactError, setContactError] = useState('');

  useEffect(() => {
    setWaNumber(kemendagriContact?.whatsapp || '');
    setWaMessage(kemendagriContact?.pesanPembuka || '');
  }, [kemendagriContact]);

  const handleSaveContact = async (e) => {
    e.preventDefault();
    setContactError('');
    const res = await updateKemendagriContact({
      whatsapp: waNumber,
      pesanPembuka: waMessage,
    });
    if (!res.ok) {
      setContactError(res.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <h1 style={{ fontSize: 22, marginBottom: 4 }}>Daftar Tempat &amp; Ormawa</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
          Pilihan di bawah ini tampil pada form pengajuan dan filter kalender.
          Opsi &ldquo;Lainnya&rdquo; selalu tersedia otomatis di form pengajuan.
        </p>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <h2 style={{ fontSize: 20, marginBottom: 4 }}>Kontak Kemendagri BEM</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
            Nomor WhatsApp di bawah ini ditampilkan pada kartu kontak di seluruh halaman publik.
          </p>
        </div>

        <form onSubmit={handleSaveContact} className="form-grid">
          <div className="form-group">
            <label htmlFor="kemendagri-wa" className="form-label">
              Nomor WhatsApp <span className="required-mark">*</span>
            </label>
            <input
              id="kemendagri-wa"
              type="text"
              className="form-control"
              placeholder="Contoh: +62 831-6318-6560 atau 083163186560"
              value={waNumber}
              onChange={(e) => {
                setWaNumber(e.target.value);
                setContactError('');
              }}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="kemendagri-msg" className="form-label">
              Pesan Pembuka Otomatis (opsional)
            </label>
            <input
              id="kemendagri-msg"
              type="text"
              className="form-control"
              placeholder="Pesan bawaan saat tombol Chat WhatsApp diklik"
              value={waMessage}
              onChange={(e) => setWaMessage(e.target.value)}
            />
          </div>

          {contactError && (
            <div className="alert-box alert-danger form-span-2" role="alert">
              <span>{contactError}</span>
            </div>
          )}

          <div className="form-span-2" style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-navy">
              Simpan Kontak
            </button>
          </div>
        </form>
      </div>

      <div className="form-grid">
        <MasterSection
          title="Daftar Tempat"
          placeholder="Nama tempat baru..."
          items={tempatList}
          onAdd={addTempat}
          onUpdate={updateTempat}
          onDelete={deleteTempat}
        />

        <MasterSection
          title="Daftar Ormawa"
          placeholder="Nama ormawa baru..."
          items={ormawaList}
          onAdd={addOrmawa}
          onUpdate={updateOrmawa}
          onDelete={deleteOrmawa}
        />
      </div>
    </div>
  );
}
