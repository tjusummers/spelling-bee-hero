// Loads every level file in ./levels (src/content/levels/<level>.json), easiest first.
// See docs/CONTENT_FORMAT.md for the format.

const modules = import.meta.glob('./levels/*.json', { eager: true, import: 'default' });

export const wordId = (levelId, word) => `${levelId}:${word.toLowerCase()}`;

const levels = Object.values(modules)
  .sort((a, b) => a.order - b.order)
  .map((level) => ({
    ...level,
    words: level.words.map((w) => ({ ...w, id: wordId(level.id, w.word), levelId: level.id })),
  }));

const byId = new Map(levels.map((l) => [l.id, l]));
const wordsById = new Map(levels.flatMap((l) => l.words.map((w) => [w.id, w])));

export function getLevels() {
  return levels;
}

export function getLevel(id) {
  return byId.get(id);
}

export function getWord(id) {
  return wordsById.get(id);
}

export function getAllWords() {
  return levels.flatMap((l) => l.words);
}

/** The level after this one, or null at the top. */
export function nextLevel(id) {
  const i = levels.findIndex((l) => l.id === id);
  return i >= 0 && i < levels.length - 1 ? levels[i + 1] : null;
}
