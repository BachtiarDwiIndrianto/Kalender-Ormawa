import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getAdminToken, setAdminToken } from '../utils/api.js';
import { isSupabaseConfigured, supabase } from '../utils/supabase.js';
import {
  addDaysISO,
  generateTrackingCode,
  getTodayISO,
  isDateInRange,
  isTimeOverlap,
} from '../utils/calendar.js';

const STORAGE_KEY = 'kalender_ormawa_state_v4';
const MY_SUBMISSIONS_KEY = 'kalender_ormawa_my_codes_v1';
const ADMIN_AUTH_KEY = 'kalender_ormawa_admin_auth';
const DEMO_ADMIN_PASSWORD = 'admin123';

const AppContext = createContext(null);

function createSeedData() {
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

function loadInitialState() {
  const seed = createSeedData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...seed,
        ...parsed,
        kemendagriContact: {
          ...seed.kemendagriContact,
          ...(parsed.kemendagriContact || {}),
        },
      };
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return seed;
}

export function AppProvider({ children }) {
  const [data, setData] = useState(loadInitialState);
  const [backendOnline, setBackendOnline] = useState(false);
  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      return (
        Boolean(getAdminToken()) ||
        sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true'
      );
    } catch {
      return false;
    }
  });

  const [mySubmissionCodes, setMySubmissionCodes] = useState(() => {
    try {
      const raw = localStorage.getItem(MY_SUBMISSIONS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [toasts, setToasts] = useState([]);

  const notify = (message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const refreshBootstrap = async () => {
    const res = await apiRequest('/bootstrap');
    if (!res.networkError && res.ok && res.body?.data) {
      setBackendOnline(true);
      setData(res.body.data);
      return true;
    }
    return false;
  };

  useEffect(() => {
    let active = true;
    let authSub = null;

    if (isSupabaseConfigured && supabase) {
      const { data: subData } = supabase.auth.onAuthStateChange(
        (_event, session) => {
          if (!active) return;
          if (session?.access_token) {
            setAdminToken(session.access_token);
          }
        },
      );
      authSub = subData?.subscription || null;
    }

    (async () => {
      const res = await apiRequest('/bootstrap');
      if (!active) return;
      if (!res.networkError && res.ok && res.body?.data) {
        setBackendOnline(true);
        setData(res.body.data);
        if (getAdminToken()) {
          const authRes = await apiRequest('/auth/me');
          if (!active) return;
          if (!authRes.networkError && !authRes.ok) {
            setIsAdmin(false);
            setAdminToken('');
            try {
              sessionStorage.removeItem(ADMIN_AUTH_KEY);
            } catch {
              // Abaikan
            }
          }
        }
      }
    })();
    return () => {
      active = false;
      authSub?.unsubscribe();
    };
  }, []);

  const resetDemoData = async () => {
    if (backendOnline) {
      const res = await apiRequest('/admin/reset-demo', { method: 'POST' });
      if (!res.networkError) {
        if (res.ok && res.body?.data) {
          setData(res.body.data);
          setMySubmissionCodes([]);
          notify('Data pratinjau dikembalikan ke kondisi awal.');
        } else {
          notify(res.body?.message || 'Gagal mereset data.', 'danger');
        }
        return;
      }
    }
    const fresh = createSeedData();
    setData(fresh);
    setMySubmissionCodes([]);
    notify('Data pratinjau dikembalikan ke kondisi awal.');
  };

  useEffect(() => {
    try {
      localStorage.setItem(MY_SUBMISSIONS_KEY, JSON.stringify(mySubmissionCodes));
    } catch {
      // Abaikan error penyimpanan
    }
  }, [mySubmissionCodes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Abaikan error penyimpanan
    }
  }, [data]);

  const loginAdmin = async (credentials) => {
    const email =
      typeof credentials === 'object' ? credentials?.email?.trim() || '' : '';
    const password =
      typeof credentials === 'object' ? credentials?.password || '' : credentials;

    if (isSupabaseConfigured && supabase) {
      if (!email || !password) {
        return { ok: false, message: 'Email dan kata sandi wajib diisi.' };
      }
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error || !authData?.session?.access_token) {
        const errMsg = (error?.message || '').toLowerCase();
        if (errMsg.includes('email not confirmed')) {
          return {
            ok: false,
            message:
              'Email admin belum dikonfirmasi di Supabase. Pastikan "Auto Confirm User" dicentang.',
          };
        }
        return { ok: false, message: 'Email atau kata sandi admin salah.' };
      }

      const token = authData.session.access_token;
      setAdminToken(token);

      const meRes = await apiRequest('/auth/me');
      if (!meRes.networkError && !meRes.ok) {
        setAdminToken('');
        await supabase.auth.signOut().catch(() => {});
        return {
          ok: false,
          message: 'Akun email ini tidak memiliki akses admin.',
        };
      }

      if (!meRes.networkError) {
        setBackendOnline(true);
      }
      setIsAdmin(true);
      try {
        sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
      } catch {
        // Abaikan
      }
      return { ok: true };
    }

    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (!res.networkError) {
      if (res.ok && res.body?.token) {
        setBackendOnline(true);
        setAdminToken(res.body.token);
        setIsAdmin(true);
        try {
          sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
        } catch {
          // Abaikan
        }
        return { ok: true };
      }
      return {
        ok: false,
        message: res.body?.message || 'Email atau kata sandi admin salah.',
      };
    }

    const isLocalHost =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1');

    if (!isLocalHost) {
      return {
        ok: false,
        message:
          'Konfigurasi login Supabase belum aktif di hosting. Pastikan VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY diset di Environment Variables (Production) lalu Redeploy.',
      };
    }

    if (password === DEMO_ADMIN_PASSWORD) {
      setIsAdmin(true);
      try {
        sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
      } catch {
        // Abaikan
      }
      return { ok: true };
    }
    return { ok: false, message: 'Email atau kata sandi admin salah.' };
  };

  const requestPasswordReset = async (email) => {
    const cleanEmail = email?.trim() || '';
    if (!cleanEmail) {
      return { ok: false, message: 'Masukkan alamat email admin.' };
    }
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        message:
          'Reset kata sandi via email membutuhkan konfigurasi Supabase Auth (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY).',
      };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });
    if (error) {
      return { ok: false, message: 'Gagal mengirim email reset kata sandi.' };
    }
    return {
      ok: true,
      message:
        'Jika email terdaftar, tautan untuk mengatur ulang kata sandi telah dikirim ke inbox Anda.',
    };
  };

  const updateAdminPassword = async (newPassword) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        message: 'Supabase Auth belum dikonfigurasi pada frontend.',
      };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return {
        ok: false,
        message: error.message || 'Gagal memperbarui kata sandi.',
      };
    }
    return { ok: true };
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
    setAdminToken('');
    if (isSupabaseConfigured && supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    try {
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // Abaikan
    }
  };

  /**
   * Cek bentrok jadwal disetujui, usulan Menunggu, dan tanggal penting (F7, F10, F11, F16).
   */
  const checkAvailability = ({
    tanggal,
    mulai,
    selesai,
    tempat,
    tempatKategori,
    excludeJadwalId = null,
    excludeUsulanId = null,
  }) => {
    const matchingImportantDates = tanggal
      ? data.tanggalPentingList.filter((tp) =>
          isDateInRange(tanggal, tp.tanggal_mulai, tp.tanggal_selesai),
        )
      : [];

    const isCustomPlace =
      tempatKategori === 'Lainnya' ||
      (typeof tempat === 'string' && tempat.trim().toLowerCase() === 'lainnya');

    if (!tanggal || !mulai || !selesai || !tempat || isCustomPlace) {
      return {
        isCustomPlace,
        conflictSchedules: [],
        conflictPendingProposals: [],
        matchingImportantDates,
      };
    }

    const normalizedPlace = tempat.trim().toLowerCase();

    const conflictSchedules = data.jadwalList.filter(
      (j) =>
        j.id !== excludeJadwalId &&
        j.tanggal === tanggal &&
        j.tempat.trim().toLowerCase() === normalizedPlace &&
        isTimeOverlap(mulai, selesai, j.mulai, j.selesai),
    );

    const conflictPendingProposals = data.usulanList.filter(
      (u) =>
        u.id !== excludeUsulanId &&
        u.status === 'Menunggu' &&
        u.tanggal === tanggal &&
        u.tempat.trim().toLowerCase() === normalizedPlace &&
        isTimeOverlap(mulai, selesai, u.mulai, u.selesai),
    );

    return {
      isCustomPlace: false,
      conflictSchedules,
      conflictPendingProposals,
      matchingImportantDates,
    };
  };

  const submitUsulan = async (payload) => {
    if (backendOnline) {
      const res = await apiRequest('/usulan', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!res.networkError) {
        if (!res.ok) {
          return {
            ok: false,
            message: res.body?.message || 'Gagal mengirim usulan.',
          };
        }
        const proposal = res.body.proposal;
        setData((prev) => ({
          ...prev,
          usulanList: [proposal, ...prev.usulanList],
        }));
        setMySubmissionCodes((prev) => [
          proposal.kode_lacak,
          ...prev.filter((c) => c !== proposal.kode_lacak),
        ]);
        return { ok: true, proposal };
      }
    }

    const today = getTodayISO();
    const minDate = addDaysISO(today, 7);
    if (payload.tanggal < minDate) {
      return {
        ok: false,
        message: 'Tanggal kegiatan minimal 7 hari (H-7) setelah hari ini.',
      };
    }
    if (payload.mulai >= payload.selesai) {
      return {
        ok: false,
        message: 'Jam selesai harus lebih akhir dari jam mulai.',
      };
    }

    const availability = checkAvailability({
      tanggal: payload.tanggal,
      mulai: payload.mulai,
      selesai: payload.selesai,
      tempat: payload.tempat,
      tempatKategori: payload.tempatKategori,
    });

    if (availability.conflictSchedules.length > 0) {
      const bentrokNama = availability.conflictSchedules
        .map((j) => `${j.nama} (${j.mulai}–${j.selesai} WIB)`)
        .join(', ');
      return {
        ok: false,
        message: `Pengajuan otomatis gagal karena bentrok dengan jadwal yang sudah disetujui: ${bentrokNama}.`,
      };
    }

    let code = generateTrackingCode();
    const existingCodes = new Set(data.usulanList.map((u) => u.kode_lacak));
    while (existingCodes.has(code)) {
      code = generateTrackingCode();
    }

    const newProposal = {
      id: `usl-${Date.now()}`,
      kode_lacak: code,
      nama: payload.nama.trim(),
      ormawa: payload.ormawa.trim(),
      ormawa_kategori: payload.ormawaKategori,
      tanggal: payload.tanggal,
      mulai: payload.mulai,
      selesai: payload.selesai,
      tempat: payload.tempat.trim(),
      tempat_kategori: payload.tempatKategori,
      narahubung: payload.narahubung.trim(),
      keterangan: (payload.keterangan || '').trim(),
      status: 'Menunggu',
      alasan: '',
      dibuat_pada: today,
    };

    setData((prev) => ({
      ...prev,
      usulanList: [newProposal, ...prev.usulanList],
    }));
    setMySubmissionCodes((prev) => [
      code,
      ...prev.filter((c) => c !== code),
    ]);

    return { ok: true, proposal: newProposal };
  };

  const approveUsulan = async (usulanId) => {
    if (backendOnline) {
      const res = await apiRequest(`/admin/usulan/${usulanId}/approve`, {
        method: 'POST',
      });
      if (!res.networkError) {
        if (!res.ok) {
          notify(res.body?.message || 'Gagal menyetujui usulan.', 'danger');
          return;
        }
        await refreshBootstrap();
        notify('Usulan disetujui dan ditambahkan ke kalender.');
        return;
      }
    }

    const target = data.usulanList.find((u) => u.id === usulanId);
    if (!target) return;
    const today = getTodayISO();

    const newSchedule = {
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

    setData((prev) => ({
      ...prev,
      usulanList: prev.usulanList.map((u) =>
        u.id === usulanId ? { ...u, status: 'Disetujui', alasan: '' } : u,
      ),
      jadwalList: [
        ...prev.jadwalList.filter((j) => j.usulan_id !== usulanId),
        newSchedule,
      ],
    }));
    notify('Usulan disetujui dan ditambahkan ke kalender.');
  };

  const rejectUsulan = async (usulanId, alasan) => {
    if (backendOnline) {
      const res = await apiRequest(`/admin/usulan/${usulanId}/reject`, {
        method: 'POST',
        body: JSON.stringify({ alasan }),
      });
      if (!res.networkError) {
        if (!res.ok) {
          notify(res.body?.message || 'Gagal menolak usulan.', 'danger');
          return;
        }
        await refreshBootstrap();
        notify('Usulan ditolak.', 'danger');
        return;
      }
    }

    setData((prev) => ({
      ...prev,
      usulanList: prev.usulanList.map((u) =>
        u.id === usulanId ? { ...u, status: 'Ditolak', alasan: alasan.trim() } : u,
      ),
      jadwalList: prev.jadwalList.filter((j) => j.usulan_id !== usulanId),
    }));
    notify('Usulan ditolak.', 'danger');
  };

  const cancelUsulan = async (usulanId, alasan = 'Dibatalkan oleh admin.') => {
    if (backendOnline) {
      const res = await apiRequest(`/admin/usulan/${usulanId}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ alasan }),
      });
      if (!res.networkError) {
        if (!res.ok) {
          notify(res.body?.message || 'Gagal membatalkan usulan.', 'danger');
          return;
        }
        await refreshBootstrap();
        notify('Kegiatan dibatalkan dan dihapus dari kalender.');
        return;
      }
    }

    setData((prev) => ({
      ...prev,
      usulanList: prev.usulanList.map((u) =>
        u.id === usulanId ? { ...u, status: 'Dibatalkan', alasan: alasan.trim() } : u,
      ),
      jadwalList: prev.jadwalList.filter((j) => j.usulan_id !== usulanId),
    }));
    notify('Kegiatan dibatalkan dan dihapus dari kalender.');
  };

  const addJadwal = async (payload) => {
    if (backendOnline) {
      const res = await apiRequest('/admin/jadwal', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!res.networkError) {
        if (!res.ok) {
          notify(res.body?.message || 'Gagal menambah jadwal.', 'danger');
          return;
        }
        await refreshBootstrap();
        notify('Jadwal berhasil ditambahkan.');
        return;
      }
    }

    const today = getTodayISO();
    const newSchedule = {
      id: `jdw-${Date.now()}`,
      usulan_id: null,
      nama: payload.nama.trim(),
      ormawa: payload.ormawa.trim(),
      tanggal: payload.tanggal,
      mulai: payload.mulai,
      selesai: payload.selesai,
      tempat: payload.tempat.trim(),
      keterangan: (payload.keterangan || '').trim(),
      diubah_pada: today,
    };
    setData((prev) => ({
      ...prev,
      jadwalList: [...prev.jadwalList, newSchedule],
    }));
    notify('Jadwal berhasil ditambahkan.');
  };

  const updateJadwal = async (jadwalId, payload) => {
    if (backendOnline) {
      const res = await apiRequest(`/admin/jadwal/${jadwalId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      if (!res.networkError) {
        if (!res.ok) {
          notify(res.body?.message || 'Gagal memperbarui jadwal.', 'danger');
          return;
        }
        await refreshBootstrap();
        notify('Jadwal berhasil diperbarui.');
        return;
      }
    }

    const today = getTodayISO();
    setData((prev) => ({
      ...prev,
      jadwalList: prev.jadwalList.map((j) =>
        j.id === jadwalId
          ? {
              ...j,
              nama: payload.nama.trim(),
              ormawa: payload.ormawa.trim(),
              tanggal: payload.tanggal,
              mulai: payload.mulai,
              selesai: payload.selesai,
              tempat: payload.tempat.trim(),
              keterangan: (payload.keterangan || '').trim(),
              diubah_pada: today,
            }
          : j,
      ),
    }));
    notify('Jadwal berhasil diperbarui.');
  };

  const deleteJadwal = async (jadwalId) => {
    if (backendOnline) {
      const res = await apiRequest(`/admin/jadwal/${jadwalId}`, {
        method: 'DELETE',
      });
      if (!res.networkError) {
        if (res.ok) {
          await refreshBootstrap();
          notify('Jadwal berhasil dihapus.');
        } else {
          notify(res.body?.message || 'Gagal menghapus jadwal.', 'danger');
        }
        return;
      }
    }

    const target = data.jadwalList.find((j) => j.id === jadwalId);
    setData((prev) => ({
      ...prev,
      jadwalList: prev.jadwalList.filter((j) => j.id !== jadwalId),
      usulanList:
        target && target.usulan_id
          ? prev.usulanList.map((u) =>
              u.id === target.usulan_id
                ? {
                    ...u,
                    status: 'Dibatalkan',
                    alasan: 'Jadwal dihapus atau dibatalkan oleh admin.',
                  }
                : u,
            )
          : prev.usulanList,
    }));
    notify('Jadwal berhasil dihapus.');
  };

  const addTanggalPenting = async (payload) => {
    if (backendOnline) {
      const res = await apiRequest('/admin/tanggal-penting', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!res.networkError) {
        if (res.ok) await refreshBootstrap();
        return;
      }
    }

    const newItem = {
      id: `tp-${Date.now()}`,
      judul: payload.judul.trim(),
      tanggal_mulai: payload.tanggal_mulai,
      tanggal_selesai: payload.tanggal_selesai || payload.tanggal_mulai,
      keterangan: (payload.keterangan || '').trim(),
    };
    setData((prev) => ({
      ...prev,
      tanggalPentingList: [...prev.tanggalPentingList, newItem],
    }));
  };

  const updateTanggalPenting = async (id, payload) => {
    if (backendOnline) {
      const res = await apiRequest(`/admin/tanggal-penting/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      if (!res.networkError) {
        if (res.ok) await refreshBootstrap();
        return;
      }
    }

    setData((prev) => ({
      ...prev,
      tanggalPentingList: prev.tanggalPentingList.map((tp) =>
        tp.id === id
          ? {
              ...tp,
              judul: payload.judul.trim(),
              tanggal_mulai: payload.tanggal_mulai,
              tanggal_selesai: payload.tanggal_selesai || payload.tanggal_mulai,
              keterangan: (payload.keterangan || '').trim(),
            }
          : tp,
      ),
    }));
  };

  const deleteTanggalPenting = async (id) => {
    if (backendOnline) {
      const res = await apiRequest(`/admin/tanggal-penting/${id}`, {
        method: 'DELETE',
      });
      if (!res.networkError) {
        if (res.ok) await refreshBootstrap();
        return;
      }
    }

    setData((prev) => ({
      ...prev,
      tanggalPentingList: prev.tanggalPentingList.filter((tp) => tp.id !== id),
    }));
  };

  const addTempat = async (nama) => {
    if (backendOnline) {
      const res = await apiRequest('/admin/tempat', {
        method: 'POST',
        body: JSON.stringify({ nama }),
      });
      if (!res.networkError) {
        if (res.ok) await refreshBootstrap();
        else notify(res.body?.message || 'Gagal menambah tempat.', 'danger');
        return;
      }
    }
    setData((prev) => ({
      ...prev,
      tempatList: [...prev.tempatList, { id: `tmp-${Date.now()}`, nama: nama.trim() }],
    }));
  };

  const updateTempat = async (id, nama) => {
    if (backendOnline) {
      const res = await apiRequest(`/admin/tempat/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ nama }),
      });
      if (!res.networkError) {
        if (res.ok) await refreshBootstrap();
        else notify(res.body?.message || 'Gagal mengubah tempat.', 'danger');
        return;
      }
    }
    setData((prev) => ({
      ...prev,
      tempatList: prev.tempatList.map((t) =>
        t.id === id ? { ...t, nama: nama.trim() } : t,
      ),
    }));
  };

  const deleteTempat = async (id) => {
    if (backendOnline) {
      const res = await apiRequest(`/admin/tempat/${id}`, {
        method: 'DELETE',
      });
      if (!res.networkError) {
        if (res.ok) await refreshBootstrap();
        return;
      }
    }
    setData((prev) => ({
      ...prev,
      tempatList: prev.tempatList.filter((t) => t.id !== id),
    }));
  };

  const addOrmawa = async (nama) => {
    if (backendOnline) {
      const res = await apiRequest('/admin/ormawa', {
        method: 'POST',
        body: JSON.stringify({ nama }),
      });
      if (!res.networkError) {
        if (res.ok) await refreshBootstrap();
        else notify(res.body?.message || 'Gagal menambah ormawa.', 'danger');
        return;
      }
    }
    setData((prev) => ({
      ...prev,
      ormawaList: [...prev.ormawaList, { id: `orm-${Date.now()}`, nama: nama.trim() }],
    }));
  };

  const updateOrmawa = async (id, nama) => {
    if (backendOnline) {
      const res = await apiRequest(`/admin/ormawa/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ nama }),
      });
      if (!res.networkError) {
        if (res.ok) await refreshBootstrap();
        else notify(res.body?.message || 'Gagal mengubah ormawa.', 'danger');
        return;
      }
    }
    setData((prev) => ({
      ...prev,
      ormawaList: prev.ormawaList.map((o) =>
        o.id === id ? { ...o, nama: nama.trim() } : o,
      ),
    }));
  };

  const deleteOrmawa = async (id) => {
    if (backendOnline) {
      const res = await apiRequest(`/admin/ormawa/${id}`, {
        method: 'DELETE',
      });
      if (!res.networkError) {
        if (res.ok) await refreshBootstrap();
        return;
      }
    }
    setData((prev) => ({
      ...prev,
      ormawaList: prev.ormawaList.filter((o) => o.id !== id),
    }));
  };

  const updateKemendagriContact = async ({ whatsapp, pesanPembuka }) => {
    if (backendOnline) {
      const res = await apiRequest('/admin/kontak-kemendagri', {
        method: 'PUT',
        body: JSON.stringify({ whatsapp, pesanPembuka }),
      });
      if (!res.networkError) {
        if (!res.ok) {
          return {
            ok: false,
            message: res.body?.message || 'Gagal memperbarui kontak.',
          };
        }
        await refreshBootstrap();
        notify('Kontak Kemendagri berhasil diperbarui.');
        return { ok: true };
      }
    }

    const cleaned = whatsapp.trim();
    const digits = cleaned.replace(/\D/g, '');
    if (digits.length < 8) {
      return { ok: false, message: 'Nomor WhatsApp minimal 8 digit.' };
    }

    setData((prev) => ({
      ...prev,
      kemendagriContact: {
        whatsapp: cleaned,
        pesanPembuka: (pesanPembuka || '').trim(),
      },
    }));
    notify('Kontak Kemendagri berhasil diperbarui.');
    return { ok: true };
  };

  return (
    <AppContext.Provider
      value={{
        ...data,
        backendOnline,
        mySubmissionCodes,
        isAdmin,
        toasts,
        notify,
        dismissToast,
        resetDemoData,
        loginAdmin,
        logoutAdmin,
        requestPasswordReset,
        updateAdminPassword,
        checkAvailability,
        submitUsulan,
        approveUsulan,
        rejectUsulan,
        cancelUsulan,
        addJadwal,
        updateJadwal,
        deleteJadwal,
        updateKemendagriContact,
        addTanggalPenting,
        updateTanggalPenting,
        deleteTanggalPenting,
        addTempat,
        updateTempat,
        deleteTempat,
        addOrmawa,
        updateOrmawa,
        deleteOrmawa,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus dipakai di dalam AppProvider');
  return ctx;
}
