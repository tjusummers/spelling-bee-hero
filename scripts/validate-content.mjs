// Checks every src/content/levels/<level>.json against the format in docs/CONTENT_FORMAT.md.
// Usage: npm run validate
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'levels');
const POS = ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection'];
const errors = [];
const seenWords = new Map();
const seenIds = new Map();
const seenOrders = new Map();

const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const contains = (text, word) => text.toLowerCase().includes(word.toLowerCase());

const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
if (!files.length) errors.push('no level files found');

for (const file of files) {
  let level;
  try {
    level = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  } catch (e) {
    errors.push(`${file}: not valid JSON (${e.message})`);
    continue;
  }
  for (const f of ['id', 'name', 'grade', 'icon', 'description']) {
    if (!isStr(level[f])) errors.push(`${file}: "${f}" must be a non-empty string`);
  }
  if (seenIds.has(level.id)) errors.push(`${file}: id "${level.id}" already used in ${seenIds.get(level.id)}`);
  seenIds.set(level.id, file);
  if (!Number.isInteger(level.order)) errors.push(`${file}: "order" must be a whole number`);
  else if (seenOrders.has(level.order)) errors.push(`${file}: order ${level.order} already used in ${seenOrders.get(level.order)}`);
  else seenOrders.set(level.order, file);
  if (!Array.isArray(level.words) || !level.words.length) {
    errors.push(`${file}: "words" must be a non-empty list`);
    continue;
  }
  level.words.forEach((w, i) => {
    const where = `${file} word ${i + 1}${isStr(w.word) ? ` (${w.word})` : ''}`;
    for (const f of ['word', 'definition', 'sentence', 'origin']) {
      if (!isStr(w[f])) errors.push(`${where}: "${f}" must be a non-empty string`);
    }
    if (!POS.includes(w.pos)) errors.push(`${where}: "pos" must be one of ${POS.join(', ')}`);
    if (w.alternates != null && !(Array.isArray(w.alternates) && w.alternates.every(isStr)))
      errors.push(`${where}: "alternates" must be a list of strings`);
    if (!isStr(w.word)) return;
    if (!/^[A-Za-z][A-Za-z' -]*$/.test(w.word)) errors.push(`${where}: word has characters a speller can't type`);
    const key = w.word.toLowerCase();
    if (seenWords.has(key)) errors.push(`${where}: already in ${seenWords.get(key)}`);
    seenWords.set(key, file);
    if (isStr(w.sentence) && !contains(w.sentence, w.word)) errors.push(`${where}: sentence must use the word`);
    if (isStr(w.definition) && contains(w.definition, w.word)) errors.push(`${where}: definition gives the word away`);
  });
}

if (errors.length) {
  console.error(`Content has ${errors.length} problem(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Content OK: ${files.length} levels, ${seenWords.size} words.`);
