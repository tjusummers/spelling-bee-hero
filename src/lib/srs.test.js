import { describe, expect, it } from 'vitest';
import { DAY, dueWordIds, emptyProgress, levelStats, pickWords, recordAttempt, MASTERED_BOX } from './srs.js';

const w = { id: 'level-1:cat', levelId: 'level-1' };
const t0 = Date.UTC(2026, 0, 1);

describe('recordAttempt', () => {
  it('moves a first correct spelling to box 1, due tomorrow', () => {
    const p = recordAttempt(emptyProgress(), w, true, t0);
    expect(p.words[w.id]).toMatchObject({ box: 1, attempts: 1, correct: 1, due: t0 + DAY });
  });

  it('sends a miss to box 1, due tomorrow', () => {
    let p = recordAttempt(emptyProgress(), w, true, t0);
    p = recordAttempt(p, w, true, t0 + DAY);
    p = recordAttempt(p, w, false, t0 + 2 * DAY);
    expect(p.words[w.id]).toMatchObject({ box: 1, due: t0 + 3 * DAY, attempts: 3, correct: 2 });
  });

  it('does not move a word up when spelled again before it is due', () => {
    let p = recordAttempt(emptyProgress(), w, true, t0);
    p = recordAttempt(p, w, true, t0 + 1000);
    expect(p.words[w.id].box).toBe(1);
    expect(p.words[w.id].correct).toBe(2);
  });

  it('masters a word after five spaced correct spellings', () => {
    let p = emptyProgress();
    let t = t0;
    for (let i = 0; i < 5; i++) {
      p = recordAttempt(p, w, true, t);
      t += 20 * DAY;
    }
    expect(p.words[w.id].box).toBe(MASTERED_BOX);
    expect(p.words[w.id].due).toBeNull();
  });

  it('does not change the original progress', () => {
    const p = emptyProgress();
    recordAttempt(p, w, true, t0);
    expect(p.words).toEqual({});
  });
});

describe('dueWordIds', () => {
  it('lists words whose review day has come, most overdue first', () => {
    const a = { id: 'a', levelId: 'l' };
    const b = { id: 'b', levelId: 'l' };
    let p = recordAttempt(emptyProgress(), a, false, t0 + 1000);
    p = recordAttempt(p, b, false, t0);
    expect(dueWordIds(p, t0)).toEqual([]);
    expect(dueWordIds(p, t0 + 2 * DAY)).toEqual(['b', 'a']);
  });
});

describe('pickWords', () => {
  it('puts new and low-box words first', () => {
    const words = ['a', 'b', 'c'].map((id) => ({ id, levelId: 'l' }));
    let p = recordAttempt(emptyProgress(), words[0], true, t0);
    p = recordAttempt(p, words[0], true, t0 + 2 * DAY);
    const picked = pickWords(words, p, 2, () => 0.5);
    expect(picked.map((x) => x.id).sort()).toEqual(['b', 'c']);
  });
});

describe('levelStats', () => {
  it('counts seen, learned and mastered words', () => {
    const words = [{ id: 'a', levelId: 'l' }, { id: 'b', levelId: 'l' }];
    const p = { ...emptyProgress(), words: { a: { box: 3, attempts: 4, correct: 3 }, b: { box: 5, attempts: 5, correct: 5 } } };
    expect(levelStats(p, words)).toMatchObject({ total: 2, seen: 2, learned: 2, mastered: 1, attempts: 9, correct: 8 });
  });
});
