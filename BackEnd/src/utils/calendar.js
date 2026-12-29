import { Temporal } from 'temporal-polyfill';

export function getTodayISO() {
  return Temporal.Now.plainDateISO().toString();
}

export function addDaysISO(isoDate, days) {
  return Temporal.PlainDate.from(isoDate).add({ days }).toString();
}

export function isDateInRange(targetISO, startISO, endISO) {
  return targetISO >= startISO && targetISO <= endISO;
}

export function isTimeOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

export function generateTrackingCode(existingCodes = new Set()) {
  const year = Temporal.Now.plainDateISO().year;
  for (let i = 0; i < 30; i += 1) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const code = `KLM-${year}-${num}`;
    if (!existingCodes.has(code)) {
      return code;
    }
  }
  return `KLM-${year}-${Date.now().toString().slice(-4)}`;
}
