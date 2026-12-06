// Leitner-style spaced repetition for words.
// Spelling a word right moves it up a box and brings it back later; spelling it
// wrong sends it back to box 1, due again tomorrow. A correct spelling before
// the word is due again doesn't move it up, so cramming one word ten times in a
// day counts once. Box 3 or higher counts as learned, box 5 as mastered.

export const DAY = 24 * 60 * 60 * 1000;
export const INTERVAL_DAYS = [0, 1, 2, 4, 8, 16];
export const LEARNED_BOX = 3;
export const MASTERED_BOX = 5;

export function emptyProgress() {
  return { version: 1, words: {}, rounds: [], bees: [], days: {} };
}

/** Records one attempt at a word. Returns a new progress object. */
export function recordAttempt(progress, word, correct, now = Date.now()) {
  const prev = progress.words[word.id] ?? {
    level: word.levelId,
    attempts: 0,
    correct: 0,
    box: 0,
    due: null,
    lastSeen: null,
  };
  const next = { ...prev, level: word.levelId, attempts: prev.attempts + 1, lastSeen: now };
  if (correct) {
    next.correct = prev.correct + 1;
    const early = prev.box > 0 && prev.due != null && now < prev.due;
    if (!early && prev.box < MASTERED_BOX) {
      next.box = prev.box + 1;
      next.due = next.box >= MASTERED_BOX ? null : now + INTERVAL_DAYS[next.box] * DAY;
    }
  } else {
    next.box = 1;
    next.due = now + INTERVAL_DAYS[1] * DAY;
  }
  return { ...progress, words: { ...progress.words, [word.id]: next } };
}

export const isLearned = (e) => !!e && e.box >= LEARNED_BOX;
export const isMastered = (e) => !!e && e.box >= MASTERED_BOX;

/** Ids of words due for review now, most overdue first. */
export function dueWordIds(progress, now = Date.now()) {
  return Object.entries(progress.words)
    .filter(([, e]) => e.box > 0 && e.box < MASTERED_BOX && e.due != null && e.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id);
}

/** Per-level counts for a list of words. */
export function levelStats(progress, words) {
  const s = { total: words.length, seen: 0, learned: 0, mastered: 0, attempts: 0, correct: 0 };
  for (const w of words) {
    const e = progress.words[w.id];
    if (!e) continue;
    s.seen++;
    s.attempts += e.attempts;
    s.correct += e.correct;
    if (isLearned(e)) s.learned++;
    if (isMastered(e)) s.mastered++;
  }
  return s;
}

/**
 * Picks words for a practice round: words never tried and words in low boxes
 * come first, in random order within each box.
 */
export function pickWords(words, progress, count, random = Math.random) {
  return words
    .map((w) => ({ w, box: progress.words[w.id]?.box ?? 0, r: random() }))
    .sort((a, b) => a.box - b.box || a.r - b.r)
    .slice(0, count)
    .map((x) => x.w);
}

export function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
