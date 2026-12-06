import { describe, expect, it } from 'vitest';
import { getAllWords, getLevels, getWord, nextLevel } from './index.js';
import { blankWord } from '../lib/answer.js';

describe('content', () => {
  it('has levels in order from grade 1 up', () => {
    const levels = getLevels();
    expect(levels.length).toBeGreaterThanOrEqual(7);
    expect(levels[0].grade).toBe('Grade 1');
    expect(nextLevel(levels[0].id)).toBe(levels[1]);
    expect(nextLevel(levels.at(-1).id)).toBeNull();
  });

  it('gives every word a unique id that can be looked up', () => {
    const words = getAllWords();
    expect(new Set(words.map((w) => w.id)).size).toBe(words.length);
    for (const w of words) expect(getWord(w.id)).toBe(w);
  });

  it('hides the word in every sentence hint', () => {
    for (const w of getAllWords()) expect(blankWord(w.sentence, w)).toContain('_____');
  });
});
