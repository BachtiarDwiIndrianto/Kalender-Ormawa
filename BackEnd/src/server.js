import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { Temporal } from 'temporal-polyfill';
import { assertProductionSecurity } from './auth.js';
import { ensureSchema, ensureSeededIfEmpty } from './db.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDistDir = path.resolve(__dirname, '../../FrontEnd/dist');

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(helmet());
app.use(
  cors({
    origin:
      process.env.CORS_ORIGIN ||
      (process.env.VERCEL === '1' ? true : 'http://localhost:5173'),
    credentials: true,
  }),
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: Temporal.Now.instant().toString(),
  });
});

app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

const shouldServeFrontend =
  process.env.SERVE_FRONTEND === 'true' || process.env.NODE_ENV === 'production';

if (shouldServeFrontend && fs.existsSync(frontendDistDir)) {
  app.use(express.static(frontendDistDir));
  app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => {
    res.sendFile(path.join(frontendDistDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err?.code === '23505') {
    return res.status(409).json({
      ok: false,
      message: 'Data dengan nama atau kode yang sama sudah terdaftar.',
    });
  }
  return res.status(500).json({
    ok: false,
    message: 'Terjadi kesalahan pada server.',
  });
});

let initPromise = null;

export function initApp() {
  if (!initPromise) {
    initPromise = (async () => {
      assertProductionSecurity();
      try {
        await ensureSchema();
        await ensureSeededIfEmpty();
        console.log('Database siap dan terhubung.');
      } catch (err) {
        console.warn(
          'Peringatan: Database belum dapat dihubungi saat startup:',
          err.message || err.code,
        );
      }
    })();
  }
  return initPromise;
}

export default app;

async function start() {
  await initApp();
  app.listen(port, () => {
    console.log(`Server berjalan di http://localhost:${port}`);
  });
}

if (process.env.VERCEL !== '1') {
  start();
}
