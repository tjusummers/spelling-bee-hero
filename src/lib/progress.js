// Everything progress holds besides the word boxes in srs.js: practice rounds,
// spelling bee runs, and which days were practiced (for the streak).
import { emptyProgress } from './srs.js';

export const MAX_ROUNDS = 200;

/** Fills in fields that older saved progress does not have. */
export function normalizeProgress(p) {
  const base = emptyProgress();
  if (!p || typeof p !== 'object') return base;
  return {
    ...base,
    ...p,
    version: 1,
    words: p.words && typeof p.words === 'object' ? p.words : {},
    rounds: Array.isArray(p.rounds) ? p.rounds : [],
    bees: Array.isArray(p.bees) ? p.bees : [],
    days: p.days && typeof p.days === 'object' ? p.days : {},
  };
}

/** Local calendar date as YYYY-MM-DD. */
export function dayKey(ms) {
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Counts one practiced word toward today. */
export function markPracticed(progress, now = Date.now()) {
  const p = normalizeProgress(progress);
  const key = dayKey(now);
  return { ...p, days: { ...p.days, [key]: (p.days[key] ?? 0) + 1 } };
}

export function wordsToday(progress, now = Date.now()) {
  return normalizeProgress(progress).days[dayKey(now)] ?? 0;
}

/** Days in a row with practice, ending today (or yesterday, if today isn't done yet). */
export function streak(progress, now = Date.now()) {
  const days = normalizeProgress(progress).days;
  const d = new Date(now);
  d.setHours(12, 0, 0, 0);
  if (!days[dayKey(d.getTime())]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days[dayKey(d.getTime())]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Adds a finished practice or review round. */
export function recordRound(progress, { mode, levelId, total, correct }, now = Date.now()) {
  const p = normalizeProgress(progress);
  const round = { at: now, mode, levelId: levelId ?? null, total, correct };
  return { ...p, rounds: [...p.rounds, round].slice(-MAX_ROUNDS) };
}

/** Adds a finished spelling bee run. */
export function recordBee(progress, { startLevel, reachedLevel, score }, now = Date.now()) {
  const p = normalizeProgress(progress);
  const bee = { at: now, startLevel, reachedLevel, score };
  return { ...p, bees: [...p.bees, bee].slice(-MAX_ROUNDS) };
}

export function resetProgress() {
  return emptyProgress();
}
