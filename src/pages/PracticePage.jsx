import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getLevel, getLevels } from '../content/index.js';
import { useProgress } from '../hooks/useProgress.js';
import { pickWords } from '../lib/srs.js';
import PracticeRound from '../components/PracticeRound.jsx';
import { recommendedLevel } from '../lib/levels.js';

export default function PracticePage() {
  const levels = getLevels();
  const { progress } = useProgress();
  const [params] = useSearchParams();
  const [levelId, setLevelId] = useState(() =>
    getLevel(params.get('level')) ? params.get('level') : recommendedLevel(levels, progress).id,
  );
  const [count, setCount] = useState(10);
  const [words, setWords] = useState(null);
  const [round, setRound] = useState(0);

  function start() {
    const level = getLevel(levelId);
    setWords(pickWords(level.words, progress, count).map((w) => ({ ...w, levelName: `${level.icon} ${level.name}` })));
    setRound((r) => r + 1);
  }

  if (words) {
    return (
      <PracticeRound key={round} words={words} mode="practice" levelId={levelId} onAgain={start} onExit={() => setWords(null)} />
    );
  }

  return (
    <div className="setup">
      <h1>Practice</h1>
      <p className="lead">
        Listen to the word, ask for hints just like at a real bee, then type the spelling. You get two tries. New and tricky
        words come up first.
      </p>
      <fieldset>
        <legend>Pick a level</legend>
        <div className="level-picker">
          {levels.map((l) => (
            <label key={l.id} className={levelId === l.id ? 'pick on' : 'pick'}>
              <input type="radio" name="level" checked={levelId === l.id} onChange={() => setLevelId(l.id)} />
              <span className="pick-icon" aria-hidden="true">{l.icon}</span>
              <span className="pick-name">{l.name}</span>
              <span className="pick-grade">{l.grade}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>How many words?</legend>
        <div className="chip-row">
          {[5, 10, 20].map((n) => (
            <label key={n} className={count === n ? 'pick-chip on' : 'pick-chip'}>
              <input type="radio" name="count" checked={count === n} onChange={() => setCount(n)} /> {n}
            </label>
          ))}
        </div>
      </fieldset>
      <button type="button" className="big-button" onClick={start}>
        Start practicing <span aria-hidden="true">🐝</span>
      </button>
    </div>
  );
}
