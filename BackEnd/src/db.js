import pg from 'pg';
import { addDaysISO, getTodayISO } from './utils/calendar.js';

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL || '';
const isLocalDb =
  connectionString.includes('localhost') ||
  connectionString.includes('127.0.0.1');
const useSsl =
  process.env.DB_SSL === 'true' ||
  connectionString.includes('sslmode=require') ||
  (!isLocalDb && Boolean(connectionString));

export const pool = new Pool({
  connectionString,
  ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});

export function buildSeedData() {
  const today = getTodayISO();
  const d3 = addDaysISO(today, 3);
  const d7 = addDaysISO(today, 7);
  const d9 = addDaysISO(today, 9);
  const d12 = addDaysISO(today, 12);
  const d15 = addDaysISO(today, 15);
  const d18 = addDaysISO(today, 18);

  return {
    ormawaList: [
      { id: 'orm-1', nama: 'UKM English Club (EC)' },
      { id: 'orm-2', nama: 'UKM Penelitian dan Pengembangan (Litbang)' },
      { id: 'orm-3', nama: 'UKM Kewirausahaan' },
      { id: 'orm-4', nama: 'UKM Paduan Suara (Padus)' },
      { id: 'orm-5', nama: 'UKM Musik' },
      { id: 'orm-6', nama: 'UKM Tari' },
      { id: 'orm-7', nama: 'UKM Teater' },
      { id: 'orm-8', nama: 'UKM Olahraga' },
      { id: 'orm-9', nama: 'UKM Mahasiswa Pecinta Alam (Mapala)' },
      { id: 'orm-10', nama: 'UKM Kerohanian' },
      { id: 'orm-11', nama: 'UKM Korps Sukarela (KSR PMI)' },
      { id: 'orm-12', nama: 'UKM Pusat Informasi dan Konseling Mahasiswa (PIK-MA)' },
      { id: 'orm-13', nama: 'UKM Jurnalistik' },
      { id: 'orm-14', nama: 'UKM Fotografi dan Videografi (FOVI)' },
    ],
    tempatList: [
      { id: 'tmp-1', nama: 'Aula' },
      { id: 'tmp-2', nama: 'Perpus' },
      { id: 'tmp-3', nama: 'G1A' },
      { id: 'tmp-4', nama: 'G1B' },
      { id: 'tmp-5', nama: 'G1C' },
      { id: 'tmp-6', nama: 'G1D' },
      { id: 'tmp-7', nama: 'G1E' },
      { id: 'tmp-8', nama: 'GIF' },
      { id: 'tmp-9', nama: 'G1H' },
      { id: 'tmp-10', nama: 'LAB AI' },
      { id: 'tmp-11', nama: 'LAB SAINS DATA' },
      { id: 'tmp-12', nama: 'LAB KOMPUTER' },
      { id: 'tmp-13', nama: 'LAB PROGAMING' },
      { id: 'tmp-14', nama: 'RUBY 1' },
      { id: 'tmp-15', nama: 'RUBY 2' },
      { id: 'tmp-16', nama: 'RUBY 3' },
      { id: 'tmp-17', nama: 'RUBY 4' },
      { id: 'tmp-18', nama: 'RUBY 5' },
      { id: 'tmp-19', nama: 'RUBY 6' },
      { id: 'tmp-20', nama: 'RUBY 7' },
      { id: 'tmp-21', nama: 'RUBY 8' },
      { id: 'tmp-22', nama: 'G3A' },
      { id: 'tmp-23', nama: 'G3B' },
      { id: 'tmp-24', nama: 'G3C' },
      { id: 'tmp-25', nama: 'G3D' },
      { id: 'tmp-26', nama: 'G3E' },
      { id: 'tmp-27', nama: 'G3F' },
      { id: 'tmp-28', nama: 'E COMMERS' },
      { id: 'tmp-29', nama: 'STUDIO BISDIG' },
      { id: 'tmp-30', nama: 'Lapangan UPB' },
      { id: 'tmp-31', nama: 'Parkiran' },
    ],
    tanggalPentingList: [
      {
        id: 'tp-1',
        judul: 'Rapat Koordinasi Ormawa',
        tanggal_mulai: d3,
        tanggal_selesai: d3,
        keterangan: 'Agenda wajib perwakilan seluruh ketua ormawa bersama BEM.',
      },
      {
        id: 'tp-2',
        judul: 'Masa Tenang & Persiapan UAS',
        tanggal_mulai: d15,
        tanggal_selesai: addDaysISO(today, 17),
        keterangan: 'Kegiatan non-akademik disarankan ditunda selama masa persiapan ujian.',
      },
    ],
    usulanList: [
      {
        id: 'usl-1',
        kode_lacak: 'KLM-2026-1024',
        nama: 'Seminar Nasional Riset & Inovasi',
        ormawa: 'UKM Penelitian dan Pengembangan (Litbang)',
        ormawa_kategori: 'UKM Penelitian dan Pengembangan (Litbang)',
        tanggal: d7,
        mulai: '09:00',
        selesai: '12:30',
        tempat: 'Aula',
        tempat_kategori: 'Aula',
        narahubung: '081234567890 (Raka)',
        keterangan: 'Seminar terbuka untuk mahasiswa umum dengan 2 pembicara tamu.',
        status: 'Disetujui',
        alasan: '',
        dibuat_pada: today,
      },
      {
        id: 'usl-2',
        kode_lacak: 'KLM-2026-2048',
        nama: 'Latihan Gabungan Akustik',
        ormawa: 'UKM Musik',
        ormawa_kategori: 'UKM Musik',
        tanggal: d9,
        mulai: '15:00',
        selesai: '17:30',
        tempat: 'G1A',
        tempat_kategori: 'G1A',
        narahubung: '085678901234 (Nadia)',
        keterangan: 'Persiapan pentas seni awal semester.',
        status: 'Menunggu',
        alasan: '',
        dibuat_pada: today,
      },
      {
        id: 'usl-3',
        kode_lacak: 'KLM-2026-3072',
        nama: 'Turnamen Futsal Antar Angkatan',
        ormawa: 'UKM Olahraga',
        ormawa_kategori: 'UKM Olahraga',
        tanggal: d12,
        mulai: '08:00',
        selesai: '16:00',
        tempat: 'Lapangan Upacara',
        tempat_kategori: 'Lainnya',
        narahubung: '082198765432 (Dimas)',
        keterangan: 'Babak penyisihan dan final dalam satu hari.',
        status: 'Ditolak',
        alasan: 'Lapangan sedang dalam jadwal pemeliharaan rutin kampus.',
        dibuat_pada: today,
      },
    ],
    jadwalList: [
      {
        id: 'jdw-1',
        usulan_id: null,
        nama: 'Rapat Kerja Awal Tahun UKM',
        ormawa: 'UKM Kewirausahaan',
        tanggal: today,
        mulai: '13:00',
        selesai: '16:00',
        tempat: 'RUBY 1',
        keterangan: 'Penyusunan linimasa program kerja semester genap.',
        diubah_pada: today,
      },
      {
        id: 'jdw-2',
        usulan_id: 'usl-1',
        nama: 'Seminar Nasional Riset & Inovasi',
        ormawa: 'UKM Penelitian dan Pengembangan (Litbang)',
        tanggal: d7,
        mulai: '09:00',
        selesai: '12:30',
        tempat: 'Aula',
        keterangan: 'Seminar terbuka untuk mahasiswa umum dengan 2 pembicara tamu.',
        diubah_pada: today,
      },
      {
        id: 'jdw-3',
        usulan_id: null,
        nama: 'Pelatihan Jurnalistik Dasar',
        ormawa: 'UKM Jurnalistik',
        tanggal: d18,
        mulai: '10:00',
        selesai: '14:00',
        tempat: 'STUDIO BISDIG',
        keterangan: 'Wajib bagi anggota baru UKM Jurnalistik.',
        diubah_pada: today,
      },
    ],
    kemendagriContact: {
      whatsapp: '+62 831-6318-6560',
      pesanPembuka:
        'Halo Kemendagri BEM, saya ingin bertanya mengenai kalender acara kampus.',
    },
  };
}

export async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ormawa (
      id TEXT PRIMARY KEY,
      nama TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS tempat (
      id TEXT PRIMARY KEY,
      nama TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS tanggal_penting (
      id TEXT PRIMARY KEY,
      judul TEXT NOT NULL,
      tanggal_mulai TEXT NOT NULL,
      tanggal_selesai TEXT NOT NULL,
      keterangan TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS usulan (
      id TEXT PRIMARY KEY,
      kode_lacak TEXT NOT NULL UNIQUE,
      nama TEXT NOT NULL,
      ormawa TEXT NOT NULL,
      ormawa_kategori TEXT NOT NULL,
      tanggal TEXT NOT NULL,
      mulai TEXT NOT NULL,
      selesai TEXT NOT NULL,
      tempat TEXT NOT NULL,
      tempat_kategori TEXT NOT NULL,
      narahubung TEXT NOT NULL,
      keterangan TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Menunggu',
      alasan TEXT NOT NULL DEFAULT '',
      dibuat_pada TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_usulan_tanggal ON usulan (tanggal);
    CREATE INDEX IF NOT EXISTS idx_usulan_status ON usulan (status);

    CREATE TABLE IF NOT EXISTS jadwal (
      id TEXT PRIMARY KEY,
      usulan_id TEXT NULL,
      nama TEXT NOT NULL,
      ormawa TEXT NOT NULL,
      tanggal TEXT NOT NULL,
      mulai TEXT NOT NULL,
      selesai TEXT NOT NULL,
      tempat TEXT NOT NULL,
      keterangan TEXT NOT NULL DEFAULT '',
      diubah_pada TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_jadwal_tanggal ON jadwal (tanggal);

    CREATE TABLE IF NOT EXISTS app_setting (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

async function insertSeedData(client) {
  const seed = buildSeedData();

  for (const item of seed.ormawaList) {
    await client.query(
      'INSERT INTO ormawa (id, nama) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING',
      [item.id, item.nama],
    );
  }

  for (const item of seed.tempatList) {
    await client.query(
      'INSERT INTO tempat (id, nama) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING',
      [item.id, item.nama],
    );
  }

  for (const item of seed.tanggalPentingList) {
    await client.query(
      `INSERT INTO tanggal_penting (id, judul, tanggal_mulai, tanggal_selesai, keterangan)
       VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING`,
      [
        item.id,
        item.judul,
        item.tanggal_mulai,
        item.tanggal_selesai,
        item.keterangan,
      ],
    );
  }

  for (const item of seed.usulanList) {
    await client.query(
      `INSERT INTO usulan (
         id, kode_lacak, nama, ormawa, ormawa_kategori, tanggal, mulai, selesai,
         tempat, tempat_kategori, narahubung, keterangan, status, alasan, dibuat_pada
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       ON CONFLICT (id) DO NOTHING`,
      [
        item.id,
        item.kode_lacak,
        item.nama,
        item.ormawa,
        item.ormawa_kategori,
        item.tanggal,
        item.mulai,
        item.selesai,
        item.tempat,
        item.tempat_kategori,
        item.narahubung,
        item.keterangan,
        item.status,
        item.alasan,
        item.dibuat_pada,
      ],
    );
  }

  for (const item of seed.jadwalList) {
    await client.query(
      `INSERT INTO jadwal (
         id, usulan_id, nama, ormawa, tanggal, mulai, selesai, tempat, keterangan, diubah_pada
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (id) DO NOTHING`,
      [
        item.id,
        item.usulan_id,
        item.nama,
        item.ormawa,
        item.tanggal,
        item.mulai,
        item.selesai,
        item.tempat,
        item.keterangan,
        item.diubah_pada,
      ],
    );
  }

  await client.query(
    `INSERT INTO app_setting (key, value)
     VALUES ('kemendagri_contact', $1::jsonb)
     ON CONFLICT (key) DO NOTHING`,
    [JSON.stringify(seed.kemendagriContact)],
  );
}

export async function ensureSeededIfEmpty() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM ormawa');
  if (rows[0].total > 0) {
    return;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await insertSeedData(client);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function resetSeedDatabase() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      'TRUNCATE TABLE jadwal, usulan, tanggal_penting, tempat, ormawa, app_setting',
    );
    await insertSeedData(client);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function getBootstrapData() {
  const [ormawaRes, tempatRes, tpRes, usulanRes, jadwalRes, settingRes] =
    await Promise.all([
      pool.query('SELECT id, nama FROM ormawa ORDER BY created_at ASC, id ASC'),
      pool.query('SELECT id, nama FROM tempat ORDER BY created_at ASC, id ASC'),
      pool.query(
        'SELECT id, judul, tanggal_mulai, tanggal_selesai, keterangan FROM tanggal_penting ORDER BY tanggal_mulai ASC, id ASC',
      ),
      pool.query(
        `SELECT id, kode_lacak, nama, ormawa, ormawa_kategori, tanggal, mulai, selesai,
                tempat, tempat_kategori, narahubung, keterangan, status, alasan, dibuat_pada
         FROM usulan
         ORDER BY created_at DESC, id DESC`,
      ),
      pool.query(
        `SELECT id, usulan_id, nama, ormawa, tanggal, mulai, selesai, tempat, keterangan, diubah_pada
         FROM jadwal
         ORDER BY tanggal ASC, mulai ASC, id ASC`,
      ),
      pool.query(
        "SELECT value FROM app_setting WHERE key = 'kemendagri_contact' LIMIT 1",
      ),
    ]);

  const fallbackContact = buildSeedData().kemendagriContact;
  return {
    ormawaList: ormawaRes.rows,
    tempatList: tempatRes.rows,
    tanggalPentingList: tpRes.rows,
    usulanList: usulanRes.rows,
    jadwalList: jadwalRes.rows,
    kemendagriContact: settingRes.rows[0]?.value || fallbackContact,
  };
}
