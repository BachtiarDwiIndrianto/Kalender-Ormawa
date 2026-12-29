import { Router } from 'express';
import { requireAdmin } from '../auth.js';
import { getBootstrapData, pool, resetSeedDatabase } from '../db.js';
import { getTodayISO, isTimeOverlap } from '../utils/calendar.js';

const router = Router();
router.use(requireAdmin);

async function findScheduleConflict({ tanggal, mulai, selesai, tempat, excludeId }) {
  const { rows } = await pool.query(
    'SELECT id, nama, mulai, selesai, tempat FROM jadwal WHERE tanggal = $1',
    [tanggal],
  );
  const targetPlace = (tempat || '').trim().toLowerCase();
  return rows.find(
    (j) =>
      j.id !== excludeId &&
      j.tempat.trim().toLowerCase() === targetPlace &&
      isTimeOverlap(mulai, selesai, j.mulai, j.selesai),
  );
}

router.post('/usulan/:id/approve', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT * FROM usulan WHERE id = $1', [id]);
    const target = rows[0];
    if (!target) {
      return res.status(404).json({ ok: false, message: 'Usulan tidak ditemukan.' });
    }

    const conflict = await findScheduleConflict({
      tanggal: target.tanggal,
      mulai: target.mulai,
      selesai: target.selesai,
      tempat: target.tempat,
    });
    if (conflict) {
      return res.status(409).json({
        ok: false,
        message: `Gagal menyetujui: bentrok dengan "${conflict.nama}".`,
      });
    }

    const today = getTodayISO();
    const schedule = {
      id: `jdw-${Date.now()}`,
      usulan_id: target.id,
      nama: target.nama,
      ormawa: target.ormawa,
      tanggal: target.tanggal,
      mulai: target.mulai,
      selesai: target.selesai,
      tempat: target.tempat,
      keterangan: target.keterangan,
      diubah_pada: today,
    };

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        "UPDATE usulan SET status = 'Disetujui', alasan = '' WHERE id = $1",
        [id],
      );
      await client.query(
        `INSERT INTO jadwal (
           id, usulan_id, nama, ormawa, tanggal, mulai, selesai, tempat, keterangan, diubah_pada
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          schedule.id,
          schedule.usulan_id,
          schedule.nama,
          schedule.ormawa,
          schedule.tanggal,
          schedule.mulai,
          schedule.selesai,
          schedule.tempat,
          schedule.keterangan,
          schedule.diubah_pada,
        ],
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    return res.json({ ok: true, schedule });
  } catch (err) {
    return next(err);
  }
});

router.post('/usulan/:id/reject', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { alasan } = req.body || {};
    if (!alasan || !String(alasan).trim()) {
      return res.status(400).json({ ok: false, message: 'Alasan penolakan wajib diisi.' });
    }
    const { rowCount } = await pool.query(
      "UPDATE usulan SET status = 'Ditolak', alasan = $2 WHERE id = $1",
      [id, String(alasan).trim()],
    );
    if (!rowCount) {
      return res.status(404).json({ ok: false, message: 'Usulan tidak ditemukan.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.post('/usulan/:id/cancel', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { alasan } = req.body || {};
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        "UPDATE usulan SET status = 'Dibatalkan', alasan = $2 WHERE id = $1",
        [id, String(alasan || '').trim()],
      );
      await client.query('DELETE FROM jadwal WHERE usulan_id = $1', [id]);
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.post('/jadwal', async (req, res, next) => {
  try {
    const payload = req.body || {};
    if (!payload.mulai || !payload.selesai || payload.mulai >= payload.selesai) {
      return res.status(400).json({
        ok: false,
        message: 'Jam selesai harus lebih akhir dari jam mulai.',
      });
    }
    const conflict = await findScheduleConflict({
      tanggal: payload.tanggal,
      mulai: payload.mulai,
      selesai: payload.selesai,
      tempat: payload.tempat,
    });
    if (conflict) {
      return res.status(409).json({
        ok: false,
        message: `Jadwal bentrok dengan "${conflict.nama}" (${conflict.mulai}–${conflict.selesai}).`,
      });
    }

    const schedule = {
      id: `jdw-${Date.now()}`,
      usulan_id: null,
      nama: String(payload.nama || '').trim(),
      ormawa: String(payload.ormawa || '').trim(),
      tanggal: payload.tanggal,
      mulai: payload.mulai,
      selesai: payload.selesai,
      tempat: String(payload.tempat || '').trim(),
      keterangan: String(payload.keterangan || '').trim(),
      diubah_pada: getTodayISO(),
    };

    await pool.query(
      `INSERT INTO jadwal (
         id, usulan_id, nama, ormawa, tanggal, mulai, selesai, tempat, keterangan, diubah_pada
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        schedule.id,
        schedule.usulan_id,
        schedule.nama,
        schedule.ormawa,
        schedule.tanggal,
        schedule.mulai,
        schedule.selesai,
        schedule.tempat,
        schedule.keterangan,
        schedule.diubah_pada,
      ],
    );
    return res.status(201).json({ ok: true, schedule });
  } catch (err) {
    return next(err);
  }
});

router.put('/jadwal/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const payload = req.body || {};
    if (!payload.mulai || !payload.selesai || payload.mulai >= payload.selesai) {
      return res.status(400).json({
        ok: false,
        message: 'Jam selesai harus lebih akhir dari jam mulai.',
      });
    }
    const conflict = await findScheduleConflict({
      tanggal: payload.tanggal,
      mulai: payload.mulai,
      selesai: payload.selesai,
      tempat: payload.tempat,
      excludeId: id,
    });
    if (conflict) {
      return res.status(409).json({
        ok: false,
        message: `Perubahan bentrok dengan "${conflict.nama}" (${conflict.mulai}–${conflict.selesai}).`,
      });
    }

    const updatedAt = getTodayISO();
    const { rows } = await pool.query(
      `UPDATE jadwal
       SET nama = $2, ormawa = $3, tanggal = $4, mulai = $5, selesai = $6,
           tempat = $7, keterangan = $8, diubah_pada = $9
       WHERE id = $1
       RETURNING id, usulan_id, nama, ormawa, tanggal, mulai, selesai, tempat, keterangan, diubah_pada`,
      [
        id,
        String(payload.nama || '').trim(),
        String(payload.ormawa || '').trim(),
        payload.tanggal,
        payload.mulai,
        payload.selesai,
        String(payload.tempat || '').trim(),
        String(payload.keterangan || '').trim(),
        updatedAt,
      ],
    );
    if (!rows[0]) {
      return res.status(404).json({ ok: false, message: 'Jadwal tidak ditemukan.' });
    }
    return res.json({ ok: true, schedule: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/jadwal/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM jadwal WHERE id = $1', [req.params.id]);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.post('/tanggal-penting', async (req, res, next) => {
  try {
    const payload = req.body || {};
    const item = {
      id: `tp-${Date.now()}`,
      judul: String(payload.judul || '').trim(),
      tanggal_mulai: payload.tanggal_mulai,
      tanggal_selesai: payload.tanggal_selesai || payload.tanggal_mulai,
      keterangan: String(payload.keterangan || '').trim(),
    };
    await pool.query(
      `INSERT INTO tanggal_penting (id, judul, tanggal_mulai, tanggal_selesai, keterangan)
       VALUES ($1,$2,$3,$4,$5)`,
      [
        item.id,
        item.judul,
        item.tanggal_mulai,
        item.tanggal_selesai,
        item.keterangan,
      ],
    );
    return res.status(201).json({ ok: true, item });
  } catch (err) {
    return next(err);
  }
});

router.put('/tanggal-penting/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const payload = req.body || {};
    const { rows } = await pool.query(
      `UPDATE tanggal_penting
       SET judul = $2, tanggal_mulai = $3, tanggal_selesai = $4, keterangan = $5
       WHERE id = $1
       RETURNING id, judul, tanggal_mulai, tanggal_selesai, keterangan`,
      [
        id,
        String(payload.judul || '').trim(),
        payload.tanggal_mulai,
        payload.tanggal_selesai || payload.tanggal_mulai,
        String(payload.keterangan || '').trim(),
      ],
    );
    if (!rows[0]) {
      return res.status(404).json({ ok: false, message: 'Tanggal penting tidak ditemukan.' });
    }
    return res.json({ ok: true, item: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/tanggal-penting/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM tanggal_penting WHERE id = $1', [req.params.id]);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.post('/tempat', async (req, res, next) => {
  try {
    const nama = String(req.body?.nama || '').trim();
    if (!nama) return res.status(400).json({ ok: false, message: 'Nama tempat wajib diisi.' });
    const item = { id: `tmp-${Date.now()}`, nama };
    await pool.query('INSERT INTO tempat (id, nama) VALUES ($1, $2)', [item.id, item.nama]);
    return res.status(201).json({ ok: true, item });
  } catch (err) {
    return next(err);
  }
});

router.put('/tempat/:id', async (req, res, next) => {
  try {
    const nama = String(req.body?.nama || '').trim();
    if (!nama) return res.status(400).json({ ok: false, message: 'Nama tempat wajib diisi.' });
    const { rows } = await pool.query(
      'UPDATE tempat SET nama = $2 WHERE id = $1 RETURNING id, nama',
      [req.params.id, nama],
    );
    return res.json({ ok: true, item: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/tempat/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM tempat WHERE id = $1', [req.params.id]);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.post('/ormawa', async (req, res, next) => {
  try {
    const nama = String(req.body?.nama || '').trim();
    if (!nama) return res.status(400).json({ ok: false, message: 'Nama ormawa wajib diisi.' });
    const item = { id: `orm-${Date.now()}`, nama };
    await pool.query('INSERT INTO ormawa (id, nama) VALUES ($1, $2)', [item.id, item.nama]);
    return res.status(201).json({ ok: true, item });
  } catch (err) {
    return next(err);
  }
});

router.put('/ormawa/:id', async (req, res, next) => {
  try {
    const nama = String(req.body?.nama || '').trim();
    if (!nama) return res.status(400).json({ ok: false, message: 'Nama ormawa wajib diisi.' });
    const { rows } = await pool.query(
      'UPDATE ormawa SET nama = $2 WHERE id = $1 RETURNING id, nama',
      [req.params.id, nama],
    );
    return res.json({ ok: true, item: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/ormawa/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM ormawa WHERE id = $1', [req.params.id]);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.put('/kontak-kemendagri', async (req, res, next) => {
  try {
    const whatsapp = String(req.body?.whatsapp || '').trim();
    const digits = whatsapp.replace(/\D/g, '');
    if (digits.length < 8) {
      return res.status(400).json({ ok: false, message: 'Nomor WhatsApp minimal 8 digit.' });
    }
    const contact = {
      whatsapp,
      pesanPembuka: String(req.body?.pesanPembuka || '').trim(),
    };
    await pool.query(
      `INSERT INTO app_setting (key, value)
       VALUES ('kemendagri_contact', $1::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [JSON.stringify(contact)],
    );
    return res.json({ ok: true, contact });
  } catch (err) {
    return next(err);
  }
});

router.post('/reset-demo', async (_req, res, next) => {
  try {
    await resetSeedDatabase();
    const data = await getBootstrapData();
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
});

export default router;
