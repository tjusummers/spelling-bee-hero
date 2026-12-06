import { describe, expect, it } from 'vitest';
import { blankWord, diffLetters, isCorrect, normalize } from './answer.js';

describe('isCorrect', () => {
  const word = { word: 'color', alternates: ['colour'] };
  it('accepts the word in any case with extra spaces', () => {
    expect(isCorrect('  Color ', word)).toBe(true);
  });
  it('accepts listed alternate spellings', () => {
    expect(isCorrect('colour', word)).toBe(true);
  });
  it('rejects misspellings and empty answers', () => {
    expect(isCorrect('coler', word)).toBe(false);
    expect(isCorrect('', word)).toBe(false);
  });
  it('treats curly and straight apostrophes the same', () => {
    expect(normalize('o’clock')).toBe("o'clock");
  });
});

describe('diffLetters', () => {
  it('marks a missing letter', () => {
    const steps = diffLetters('neccessary', 'necessary');
    expect(steps.filter((s) => s.type === 'extra')).toHaveLength(1);
    expect(steps.filter((s) => s.type === 'same')).toHaveLength(9);
  });
  it('marks a wrong letter', () => {
    expect(diffLetters('cot', 'cat').map((s) => s.type)).toEqual(['same', 'wrong', 'same']);
  });
  it('marks letters left out', () => {
    expect(diffLetters('rythm', 'rhythm').map((s) => s.type)).toEqual(['same', 'missing', 'same', 'same', 'same', 'same']);
  });
  it('is all same for a right answer', () => {
    expect(diffLetters('Zephyr', 'zephyr').every((s) => s.type === 'same')).toBe(true);
  });
});

describe('blankWord', () => {
  it('hides the word and its alternates', () => {
    expect(blankWord('What color is your colour?', { word: 'color', alternates: ['colour'] })).toBe(
      'What _____ is your _____?',
    );
  });
  it('hides capitalized uses', () => {
    expect(blankWord('Fahrenheit was a scientist.', { word: 'Fahrenheit' })).toBe('_____ was a scientist.');
  });
});
