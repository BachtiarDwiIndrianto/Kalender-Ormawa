import { Router } from 'express';
import {
  createAdminToken,
  isSupabaseAuthConfigured,
  loginWithSupabasePassword,
  verifyAdminPassword,
  verifyAdminToken,
  verifySupabaseAdminToken,
} from '../auth.js';
import { getBootstrapData, pool } from '../db.js';
import {
  addDaysISO,
  generateTrackingCode,
  getTodayISO,
  isTimeOverlap,
} from '../utils/calendar.js';

const router = Router();

router.get('/bootstrap', async (_req, res, next) => {
  try {
    const data = await getBootstrapData();
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (isSupabaseAuthConfigured() && email) {
      const result = await loginWithSupabasePassword(email, password);
      if (!result.ok) {
        return res.status(401).json({ ok: false, message: result.message });
      }
      return res.json({ ok: true, token: result.token, user: result.user });
    }

    const valid = await verifyAdminPassword(password);
    if (!valid) {
      return res
        .status(401)
        .json({ ok: false, message: 'Kata sandi admin salah.' });
    }
    const token = createAdminToken();
    return res.json({ ok: true, token });
  } catch (err) {
    return next(err);
  }
});

router.get('/auth/me', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const session = verifyAdminToken(token) || (await verifySupabaseAdminToken(token));
  if (!session) {
    return res.status(401).json({ ok: false, isAdmin: false });
  }
  return res.json({ ok: true, isAdmin: true, email: session.email || null });
});

router.post('/usulan', async (req, res, next) => {
  try {
    const payload = req.body || {};
    const today = getTodayISO();
    const minDate = addDaysISO(today, 7);

    if (!payload.nama || !String(payload.nama).trim()) {
      return res.status(400).json({ ok: false, message: 'Nama kegiatan wajib diisi.' });
    }
    if (!payload.ormawa || !String(payload.ormawa).trim()) {
      return res.status(400).json({ ok: false, message: 'Ormawa / penyelenggara wajib diisi.' });
    }
    if (!payload.tempat || !String(payload.tempat).trim()) {
      return res.status(400).json({ ok: false, message: 'Tempat kegiatan wajib diisi.' });
    }
    if (!payload.narahubung || !String(payload.narahubung).trim()) {
      return res.status(400).json({ ok: false, message: 'Narahubung wajib diisi.' });
    }
    if (!payload.tanggal || payload.tanggal < minDate) {
      return res.status(400).json({
        ok: false,
        message: 'Pengajuan kegiatan minimal harus H-7 sebelum tanggal acara.',
      });
    }
    if (!payload.mulai || !payload.selesai || payload.mulai >= payload.selesai) {
      return res.status(400).json({
        ok: false,
        message: 'Jam selesai harus lebih akhir dari jam mulai.',
      });
    }

    const tempatTrimmed = String(payload.tempat).trim();
    const tempatKategori = payload.tempatKategori || tempatTrimmed;

    if (tempatKategori !== 'Lainnya') {
      const targetPlace = tempatTrimmed.toLowerCase();
      const [jadwalRes, pendingRes] = await Promise.all([
        pool.query('SELECT nama, mulai, selesai, tempat FROM jadwal WHERE tanggal = $1', [
          payload.tanggal,
        ]),
        pool.query(
          "SELECT nama, mulai, selesai, tempat, tempat_kategori FROM usulan WHERE tanggal = $1 AND status = 'Menunggu'",
          [payload.tanggal],
        ),
      ]);

      const conflictSchedule = jadwalRes.rows.find(
        (j) =>
          j.tempat.trim().toLowerCase() === targetPlace &&
          isTimeOverlap(payload.mulai, payload.selesai, j.mulai, j.selesai),
      );
      if (conflictSchedule) {
        return res.status(409).json({
          ok: false,
          message: `Usulan ditolak otomatis karena bentrok dengan jadwal resmi "${conflictSchedule.nama}".`,
        });
      }

      const conflictPending = pendingRes.rows.find(
        (u) =>
          u.tempat_kategori !== 'Lainnya' &&
          u.tempat.trim().toLowerCase() === targetPlace &&
          isTimeOverlap(payload.mulai, payload.selesai, u.mulai, u.selesai),
      );
      if (conflictPending) {
        return res.status(409).json({
          ok: false,
          message: `Slot waktu dan tempat ini sedang diajukan oleh "${conflictPending.nama}" (status Menunggu).`,
        });
      }
    }

    const existingCodesRes = await pool.query('SELECT kode_lacak FROM usulan');
    const existingCodes = new Set(existingCodesRes.rows.map((r) => r.kode_lacak));
    const kodeLacak = generateTrackingCode(existingCodes);

    const proposal = {
      id: `usl-${Date.now()}`,
      kode_lacak: kodeLacak,
      nama: String(payload.nama).trim(),
      ormawa: String(payload.ormawa).trim(),
      ormawa_kategori: payload.ormawaKategori || String(payload.ormawa).trim(),
      tanggal: payload.tanggal,
      mulai: payload.mulai,
      selesai: payload.selesai,
      tempat: tempatTrimmed,
      tempat_kategori: tempatKategori,
      narahubung: String(payload.narahubung).trim(),
      keterangan: String(payload.keterangan || '').trim(),
      status: 'Menunggu',
      alasan: '',
      dibuat_pada: today,
    };

    await pool.query(
      `INSERT INTO usulan (
         id, kode_lacak, nama, ormawa, ormawa_kategori, tanggal, mulai, selesai,
         tempat, tempat_kategori, narahubung, keterangan, status, alasan, dibuat_pada
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        proposal.id,
        proposal.kode_lacak,
        proposal.nama,
        proposal.ormawa,
        proposal.ormawa_kategori,
        proposal.tanggal,
        proposal.mulai,
        proposal.selesai,
        proposal.tempat,
        proposal.tempat_kategori,
        proposal.narahubung,
        proposal.keterangan,
        proposal.status,
        proposal.alasan,
        proposal.dibuat_pada,
      ],
    );

    return res.status(201).json({ ok: true, proposal });
  } catch (err) {
    return next(err);
  }
});

export default router;
