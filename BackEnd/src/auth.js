import crypto from 'node:crypto';
import argon2 from 'argon2';

const DEFAULT_TOKEN_SECRET = 'dev-kalender-acara-secret-change-me';
const TOKEN_SECRET = process.env.ADMIN_TOKEN_SECRET || DEFAULT_TOKEN_SECRET;
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const FALLBACK_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

export function isSupabaseAuthConfigured() {
  return Boolean(
    process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_ANON_KEY?.trim(),
  );
}

function getAllowedAdminEmails() {
  const raw = process.env.ADMIN_EMAILS || '';
  return raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedAdminEmail(email) {
  if (!email) return false;
  const allowed = getAllowedAdminEmails();
  if (allowed.length === 0) return true;
  return allowed.includes(String(email).trim().toLowerCase());
}

export function assertProductionSecurity() {
  const isProd = process.env.NODE_ENV === 'production';
  if (isSupabaseAuthConfigured()) {
    if (isProd && getAllowedAdminEmails().length === 0) {
      console.warn(
        'Info keamanan: ADMIN_EMAILS belum diset; semua akun Supabase Auth diizinkan sebagai admin.',
      );
    }
    return;
  }

  const usingDefaultSecret =
    !process.env.ADMIN_TOKEN_SECRET ||
    process.env.ADMIN_TOKEN_SECRET === DEFAULT_TOKEN_SECRET ||
    process.env.ADMIN_TOKEN_SECRET === 'ganti-dengan-string-acak-yang-panjang';
  const usingDefaultPassword =
    !process.env.ADMIN_PASSWORD_HASH &&
    (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD === 'admin123');

  if (isProd && (usingDefaultSecret || usingDefaultPassword)) {
    throw new Error(
      'Konfigurasi produksi tidak aman: set SUPABASE_URL + SUPABASE_ANON_KEY, atau ADMIN_TOKEN_SECRET acak dan ADMIN_PASSWORD_HASH di .env.',
    );
  }
  if (!isProd && (usingDefaultSecret || usingDefaultPassword)) {
    console.warn(
      'Info keamanan: masih memakai kredensial/secret bawaan pengembangan. Ganti sebelum deploy produksi.',
    );
  }
}

export async function verifyAdminPassword(password) {
  if (typeof password !== 'string' || !password) {
    return false;
  }

  const envHash = process.env.ADMIN_PASSWORD_HASH;
  if (envHash) {
    try {
      return await argon2.verify(envHash, password);
    } catch {
      return false;
    }
  }

  const a = Buffer.from(password, 'utf8');
  const b = Buffer.from(FALLBACK_ADMIN_PASSWORD, 'utf8');
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function createAdminToken() {
  const payload = {
    role: 'admin',
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url',
  );
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) {
    return null;
  }

  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    );
    if (!payload || payload.role !== 'admin' || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function verifySupabaseAdminToken(token) {
  if (!token || !isSupabaseAuthConfigured()) {
    return null;
  }
  const baseUrl = process.env.SUPABASE_URL.replace(/\/$/, '');
  const anonKey = process.env.SUPABASE_ANON_KEY.trim();
  try {
    const response = await fetch(`${baseUrl}/auth/v1/user`, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) return null;
    const user = await response.json();
    if (!user?.email || !isAllowedAdminEmail(user.email)) {
      return null;
    }
    return { role: 'admin', email: user.email, sub: user.id };
  } catch {
    return null;
  }
}

export async function loginWithSupabasePassword(email, password) {
  if (!isSupabaseAuthConfigured()) {
    return { ok: false, message: 'Supabase Auth belum dikonfigurasi.' };
  }
  if (!email || !password) {
    return { ok: false, message: 'Email dan kata sandi wajib diisi.' };
  }
  if (!isAllowedAdminEmail(email)) {
    return { ok: false, message: 'Email ini tidak terdaftar sebagai admin.' };
  }

  const baseUrl = process.env.SUPABASE_URL.replace(/\/$/, '');
  const anonKey = process.env.SUPABASE_ANON_KEY.trim();
  try {
    const response = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body?.access_token) {
      return {
        ok: false,
        message: 'Email atau kata sandi admin salah.',
      };
    }
    return {
      ok: true,
      token: body.access_token,
      user: body.user || { email },
    };
  } catch {
    return { ok: false, message: 'Gagal terhubung ke layanan autentikasi.' };
  }
}

export function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const session = verifyAdminToken(token);
  if (session) {
    req.admin = session;
    return next();
  }

  if (token && isSupabaseAuthConfigured()) {
    return verifySupabaseAdminToken(token).then((supaSession) => {
      if (!supaSession) {
        return res
          .status(401)
          .json({ ok: false, message: 'Sesi admin tidak valid atau sudah berakhir.' });
      }
      req.admin = supaSession;
      return next();
    });
  }

  return res
    .status(401)
    .json({ ok: false, message: 'Sesi admin tidak valid atau sudah berakhir.' });
}
