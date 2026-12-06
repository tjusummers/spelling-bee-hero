import { describe, expect, it } from 'vitest';
import { dayKey, markPracticed, normalizeProgress, recordBee, recordRound, streak, wordsToday } from './progress.js';
import { emptyProgress } from './srs.js';
import { beeLevelIndex } from './bee.js';
import { recommendedLevel } from './levels.js';

const noon = (y, m, d) => new Date(y, m - 1, d, 12).getTime();

describe('streak', () => {
  it('counts days in a row ending today', () => {
    let p = emptyProgress();
    for (const d of [1, 2, 3]) p = markPracticed(p, noon(2026, 3, d));
    expect(streak(p, noon(2026, 3, 3))).toBe(3);
  });
  it('still counts if today is not done yet', () => {
    let p = markPracticed(emptyProgress(), noon(2026, 3, 2));
    expect(streak(p, noon(2026, 3, 3))).toBe(1);
  });
  it('breaks after a missed day', () => {
    let p = markPracticed(emptyProgress(), noon(2026, 3, 1));
    p = markPracticed(p, noon(2026, 3, 3));
    expect(streak(p, noon(2026, 3, 3))).toBe(1);
    expect(streak(p, noon(2026, 3, 5))).toBe(0);
  });
  it('counts words practiced today', () => {
    let p = markPracticed(emptyProgress(), noon(2026, 3, 3));
    p = markPracticed(p, noon(2026, 3, 3));
    expect(wordsToday(p, noon(2026, 3, 3))).toBe(2);
    expect(p.days[dayKey(noon(2026, 3, 3))]).toBe(2);
  });
});

describe('rounds and bees', () => {
  it('records rounds and bee runs', () => {
    let p = recordRound(emptyProgress(), { mode: 'practice', levelId: 'level-1', total: 10, correct: 8 }, 5);
    p = recordBee(p, { startLevel: 'level-1', reachedLevel: 'level-3', score: 7 }, 6);
    expect(p.rounds).toEqual([{ at: 5, mode: 'practice', levelId: 'level-1', total: 10, correct: 8 }]);
    expect(p.bees[0]).toMatchObject({ score: 7, reachedLevel: 'level-3' });
  });
  it('fills in missing fields from older saves', () => {
    expect(normalizeProgress({ version: 1, words: { a: {} } })).toMatchObject({ rounds: [], bees: [], days: {} });
  });
});

describe('bee climbing', () => {
  it('moves up a level every three correct words and stops at the top', () => {
    expect(beeLevelIndex(0, 0, 7)).toBe(0);
    expect(beeLevelIndex(0, 3, 7)).toBe(1);
    expect(beeLevelIndex(2, 8, 7)).toBe(4);
    expect(beeLevelIndex(5, 30, 7)).toBe(6);
  });
});

describe('recommendedLevel', () => {
  const levels = [
    { id: 'one', words: [{ id: 'a' }, { id: 'b' }] },
    { id: 'two', words: [{ id: 'c' }] },
  ];
  it('starts at the first level', () => {
    expect(recommendedLevel(levels, emptyProgress()).id).toBe('one');
  });
  it('moves on when most of a level is learned', () => {
    const p = { ...emptyProgress(), words: { a: { box: 3 }, b: { box: 4 } } };
    expect(recommendedLevel(levels, p).id).toBe('two');
  });
});
