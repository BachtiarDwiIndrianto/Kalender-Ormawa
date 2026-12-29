import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysISO,
  generateTrackingCode,
  getTodayISO,
  isDateInRange,
  isTimeOverlap,
} from '../src/utils/calendar.js';

test('addDaysISO menambah hari dengan benar melewati batas bulan', () => {
  assert.equal(addDaysISO('2026-12-29', 7), '2027-01-05');
  assert.equal(addDaysISO('2026-02-27', 2), '2026-03-01');
});

test('isDateInRange memeriksa rentang tanggal inklusif', () => {
  assert.equal(isDateInRange('2026-12-15', '2026-12-15', '2026-12-17'), true);
  assert.equal(isDateInRange('2026-12-16', '2026-12-15', '2026-12-17'), true);
  assert.equal(isDateInRange('2026-12-18', '2026-12-15', '2026-12-17'), false);
});

test('isTimeOverlap mendeteksi irisan waktu secara akurat', () => {
  assert.equal(isTimeOverlap('09:00', '12:00', '11:00', '13:00'), true);
  assert.equal(isTimeOverlap('09:00', '12:00', '12:00', '14:00'), false);
  assert.equal(isTimeOverlap('13:00', '15:00', '09:00', '12:00'), false);
});

test('generateTrackingCode menghasilkan kode unik sesuai format tahun', () => {
  const year = getTodayISO().slice(0, 4);
  const code = generateTrackingCode(new Set());
  assert.match(code, new RegExp(`^KLM-${year}-\\d{4}$`));
});
