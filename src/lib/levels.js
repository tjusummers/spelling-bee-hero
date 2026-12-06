// Which level a speller should work on next.
import { levelStats } from './srs.js';

// A level counts as done when this share of its words is learned.
export const LEVEL_DONE = 0.8;

export function levelDone(stats) {
  return stats.total > 0 && stats.learned / stats.total >= LEVEL_DONE;
}

/** The first level that isn't done yet (or the last level if all are). */
export function recommendedLevel(levels, progress) {
  return levels.find((l) => !levelDone(levelStats(progress, l.words))) ?? levels[levels.length - 1];
}
