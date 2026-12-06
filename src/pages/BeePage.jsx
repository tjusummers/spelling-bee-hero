import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getLevel, getLevels } from '../content/index.js';
import { useProgress } from '../hooks/useProgress.js';
import { shuffle } from '../lib/srs.js';
import { recommendedLevel } from '../lib/levels.js';
import { BEE_STEP, beeLevelIndex } from '../lib/bee.js';
import WordPlayer from '../components/WordPlayer.jsx';

export default function BeePage() {
  const levels = getLevels();
  const { progress, record, addBee } = useProgress();
  const [params] = useSearchParams();
  const [startId, setStartId] = useState(() =>
    getLevel(params.get('level')) ? params.get('level') : recommendedLevel(levels, progress).id,
  );
  const [lives, setLives] = useState(1);
  const [run, setRun] = useState(null);

  const startIndex = levels.findIndex((l) => l.id === startId);
  const best = progress.bees.reduce((m, b) => Math.max(m, b.score), 0);

  function start() {
    setRun({
      n: (run?.n ?? 0) + 1,
      score: 0,
      livesLeft: lives,
      used: new Set(),
      word: null,
      over: false,
      missed: [],
      ...drawWord(0, new Set()),
    });
  }

  // Next word: from a higher level after every BEE_STEP correct words.
  function drawWord(score, used) {
    for (let i = beeLevelIndex(startIndex, score, levels.length); i < levels.length; i++) {
      const fresh = levels[i].words.filter((w) => !used.has(w.id));
      if (fresh.length) {
        const word = shuffle(fresh)[0];
        return { word: { ...word, levelName: `${levels[i].icon} ${levels[i].name}` }, levelIndex: i };
      }
    }
    return { word: null, levelIndex: levels.length - 1 };
  }

  function handleResult({ correct }) {
    record(run.word, correct);
    setRun((r) => ({
      ...r,
      score: r.score + (correct ? 1 : 0),
      livesLeft: r.livesLeft - (correct ? 0 : 1),
      missed: correct ? r.missed : [...r.missed, r.word],
      decided: true,
    }));
  }

  function handleNext() {
    const used = new Set(run.used).add(run.word.id);
    const next = run.livesLeft > 0 ? drawWord(run.score, used) : { word: null, levelIndex: run.levelIndex };
    if (!next.word) {
      addBee({ startLevel: startId, reachedLevel: levels[run.levelIndex].id, score: run.score });
      setRun((r) => ({ ...r, used, over: true, word: null, allDone: run.livesLeft > 0 }));
    } else {
      setRun((r) => ({ ...r, used, ...next, decided: false }));
    }
  }

  if (run && run.over) {
    const reached = levels[run.levelIndex];
    const newBest = run.score > 0 && run.score >= best;
    return (
      <div className="round-summary">
        <h1>{run.allDone ? 'You spelled every word! 🏆' : 'Great bee!'}</h1>
        <p className="big-score">
          <span aria-hidden="true">🐝</span> {run.score} {run.score === 1 ? 'word' : 'words'} spelled
        </p>
        {newBest && <p className="new-best">New personal best! <span aria-hidden="true">🎉</span></p>}
        <p>
          You made it to <strong>{reached.icon} {reached.name}</strong> ({reached.grade}) words.
        </p>
        {run.missed.length > 0 && (
          <p>
            Tricky {run.missed.length === 1 ? 'word' : 'words'}:{' '}
            {run.missed.map((w) => w.word).join(', ')}. {run.missed.length === 1 ? 'It goes' : 'They go'} into your review pile.
          </p>
        )}
        <div className="actions">
          <button type="button" className="big-button" onClick={start}>Try again</button>
          <button type="button" className="secondary" onClick={() => setRun(null)}>Change settings</button>
          <Link to="/review">Go to review</Link>
        </div>
      </div>
    );
  }

  if (run) {
    const level = levels[run.levelIndex];
    return (
      <div className="round">
        <div className="scoreboard bee-board" aria-label="Spelling bee">
          <span>Score <strong>{run.score}</strong></span>
          <span>Level {level.icon} {level.grade}</span>
          <span aria-label={`${run.livesLeft} lives left`}>
            {'❤️'.repeat(Math.max(run.livesLeft, 0))}
            {'🤍'.repeat(Math.max(lives - run.livesLeft, 0))}
          </span>
          <button type="button" className="link-button" onClick={() => setRun(null)}>Quit</button>
        </div>
        <WordPlayer
          key={`${run.n}-${run.word.id}`}
          word={run.word}
          mode="bee"
          label={run.word.levelName}
          onResult={handleResult}
          onNext={handleNext}
        />
      </div>
    );
  }

  return (
    <div className="setup">
      <h1>Spelling bee</h1>
      <p className="lead">
        Just like the real thing: one try per word, and the words get harder every {BEE_STEP} words you spell right. How far
        can you climb? <span aria-hidden="true">🧗</span>
      </p>
      {best > 0 && (
        <p className="notice">
          Your best bee so far: <strong>{best}</strong> words spelled.
        </p>
      )}
      <fieldset>
        <legend>Start at</legend>
        <div className="level-picker">
          {levels.map((l) => (
            <label key={l.id} className={startId === l.id ? 'pick on' : 'pick'}>
              <input type="radio" name="start" checked={startId === l.id} onChange={() => setStartId(l.id)} />
              <span className="pick-icon" aria-hidden="true">{l.icon}</span>
              <span className="pick-name">{l.name}</span>
              <span className="pick-grade">{l.grade}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Lives</legend>
        <div className="chip-row">
          <label className={lives === 1 ? 'pick-chip on' : 'pick-chip'}>
            <input type="radio" name="lives" checked={lives === 1} onChange={() => setLives(1)} /> ❤️ 1 (real bee)
          </label>
          <label className={lives === 3 ? 'pick-chip on' : 'pick-chip'}>
            <input type="radio" name="lives" checked={lives === 3} onChange={() => setLives(3)} /> ❤️❤️❤️ 3 (warm-up)
          </label>
        </div>
      </fieldset>
      <button type="button" className="big-button" onClick={start}>
        Start the bee <span aria-hidden="true">🔔</span>
      </button>
    </div>
  );
}
