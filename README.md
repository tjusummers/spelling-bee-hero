# Spelling Bee Hero

A practice app for young spellers, built to take a first grader up to school and regional spelling bee level. It
follows a seven-level road, from first-grade words to regional bee words, about 40 words per level.

- **Levels**: study lists for each level. Tap a word to see its meaning, sentence and origin, and hear it read aloud.
- **Practice**: the app reads a word aloud like a bee pronouncer. Ask for the definition, a sentence, the part of
  speech or the word origin, then type the spelling. Two tries; after a miss you see exactly which letters to fix
  and type the word once correctly.
- **Spelling bee**: one try per word, like a real bee, and the words get harder every 3 words spelled right.
- **Review**: missed and newly learned words come back on a spaced schedule (1, 2, 4, 8 days). A word spelled right
  on 3 different days counts as learned, and on 5 different days as mastered.
- **My progress**: day streak, words learned and mastered per level, tricky words and recent rounds.

Words are read with the browser's built-in speech (Web Speech API), so no account or server is needed. Chrome, Edge
and Safari all work. Progress is saved in the browser.

## Run it locally

Requires Node 20 or newer.

```bash
npm install
npm run dev        # start the dev server at http://localhost:5173/spelling-bee-hero/
npm test           # run unit tests
npm run validate   # check the word lists
npm run build      # validate + production build into dist/
```

## Adding words

Each level is one JSON file in `src/content/levels/`. See [docs/CONTENT_FORMAT.md](docs/CONTENT_FORMAT.md).

## Deploying

`.github/workflows/deploy.yml` builds and tests every pull request, and deploys `main` to GitHub Pages.
One-time setup: in the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.
The site will then be at `https://<owner>.github.io/spelling-bee-hero/`.

## Project layout

```
src/
  content/      levels/<level>.json word lists + index.js loader
  components/   shared UI (layout, word player, letter diff, meters)
  pages/        Home, LevelPage, Practice, Bee, Review, Progress
  hooks/        useProgress (saved progress)
  lib/          answer checking, review boxes (srs), progress, speech
scripts/        validate-content.mjs
```
