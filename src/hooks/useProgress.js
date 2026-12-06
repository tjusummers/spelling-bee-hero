// Shared progress (word boxes, rounds, bee runs, practice days), kept in this
// browser's localStorage. Every page reads it through this hook.
import { useCallback, useSyncExternalStore } from 'react';
import { loadProgress, saveProgress } from '../lib/storage.js';
import { recordAttempt } from '../lib/srs.js';
import { markPracticed, recordBee, recordRound, resetProgress } from '../lib/progress.js';

let current = loadProgress();
const listeners = new Set();

function set(next) {
  if (next === current) return;
  current = next;
  saveProgress(current);
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useProgress() {
  const progress = useSyncExternalStore(subscribe, () => current);
  const record = useCallback((word, correct) => set(markPracticed(recordAttempt(current, word, correct))), []);
  const addRound = useCallback((info) => set(recordRound(current, info)), []);
  const addBee = useCallback((info) => set(recordBee(current, info)), []);
  const reset = useCallback(() => set(resetProgress()), []);
  return { progress, record, addRound, addBee, reset };
}
