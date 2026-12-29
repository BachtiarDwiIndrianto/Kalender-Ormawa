import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import publicRoutes from '../src/routes/public.js';
import adminRoutes from '../src/routes/admin.js';
import { addDaysISO, getTodayISO } from '../src/utils/calendar.js';

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api', publicRoutes);
  app.use('/api/admin', adminRoutes);
  return app;
}

async function withServer(fn) {
  const app = createTestApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('API health, auth login, auth me, dan proteksi admin', async () => {
  await withServer(async (baseUrl) => {
    const health = await fetch(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    const healthBody = await health.json();
    assert.equal(healthBody.status, 'ok');

    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'salah' }),
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'admin123' }),
    });
    assert.equal(goodLogin.status, 200);
    const loginBody = await goodLogin.json();
    assert.equal(loginBody.ok, true);
    assert.ok(loginBody.token);

    const unauthMe = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauthMe.status, 401);

    const authMe = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginBody.token}` },
    });
    assert.equal(authMe.status, 200);
    const meBody = await authMe.json();
    assert.equal(meBody.isAdmin, true);

    const unauthAdmin = await fetch(`${baseUrl}/api/admin/jadwal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(unauthAdmin.status, 401);
  });
});

test('POST /api/usulan memvalidasi isian wajib, H-7, dan jam selesai', async () => {
  await withServer(async (baseUrl) => {
    const tooSoon = addDaysISO(getTodayISO(), 3);
    const resH7 = await fetch(`${baseUrl}/api/usulan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nama: 'Rapat Uji',
        ormawa: 'UKM Musik',
        tempat: 'Aula',
        narahubung: '081234567890',
        tanggal: tooSoon,
        mulai: '09:00',
        selesai: '11:00',
      }),
    });
    assert.equal(resH7.status, 400);
    const bodyH7 = await resH7.json();
    assert.match(bodyH7.message, /H-7/i);

    const validDate = addDaysISO(getTodayISO(), 10);
    const resTime = await fetch(`${baseUrl}/api/usulan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nama: 'Rapat Uji',
        ormawa: 'UKM Musik',
        tempat: 'Aula',
        narahubung: '081234567890',
        tanggal: validDate,
        mulai: '14:00',
        selesai: '12:00',
      }),
    });
    assert.equal(resTime.status, 400);
    const bodyTime = await resTime.json();
    assert.match(bodyTime.message, /Jam selesai/i);
  });
});
