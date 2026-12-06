// Spelling bee mode: words get harder as the speller climbs.

// Move up one level after this many correct words.
export const BEE_STEP = 3;

/** Index of the level the next word comes from. */
export function beeLevelIndex(startIndex, score, levelCount) {
  return Math.min(startIndex + Math.floor(score / BEE_STEP), levelCount - 1);
}
