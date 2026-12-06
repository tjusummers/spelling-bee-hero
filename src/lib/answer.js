// Checking a typed spelling, and lining it up against the right one so the
// app can show exactly which letters were wrong, missing or extra.

export function normalize(text) {
  return (text ?? '')
    .normalize('NFC')
    .replace(/[‘’]/g, "'")
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/** True when the typed text matches the word or one of its accepted spellings. */
export function isCorrect(typed, entry) {
  const t = normalize(typed);
  if (!t) return false;
  return [entry.word, ...(entry.alternates ?? [])].some((w) => normalize(w) === t);
}

/**
 * Lines up two spellings letter by letter (edit distance). Returns a list of
 * steps: same, wrong (typed a different letter), missing (left a letter out)
 * or extra (typed a letter that doesn't belong).
 */
export function diffLetters(typed, correct) {
  const a = [...normalize(typed)];
  const b = [...normalize(correct)];
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j - 1] + cost, d[i - 1][j] + 1, d[i][j - 1] + 1);
    }
  }
  const steps = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      steps.push({ type: a[i - 1] === b[j - 1] ? 'same' : 'wrong', typed: a[i - 1], expected: b[j - 1] });
      i--;
      j--;
    } else if (j > 0 && d[i][j] === d[i][j - 1] + 1) {
      steps.push({ type: 'missing', expected: b[j - 1] });
      j--;
    } else {
      steps.push({ type: 'extra', typed: a[i - 1] });
      i--;
    }
  }
  return steps.reverse();
}

/** Replaces the word (and its accepted spellings) with a blank so hints don't give the spelling away. */
export function blankWord(text, entry) {
  let out = text;
  for (const w of [entry.word, ...(entry.alternates ?? [])]) {
    const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(escaped, 'gi'), '_____');
  }
  return out;
}
