import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '../hooks/useProgress.js';
import WordPlayer from './WordPlayer.jsx';

export function starsFor(correct, total) {
  if (!total) return 0;
  const r = correct / total;
  return r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.4 ? 1 : 0;
}

/** Plays a list of words in practice mode, then shows a summary. */
export default function PracticeRound({ words, mode, levelId, onAgain, onExit }) {
  const { record, addRound } = useProgress();
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState([]);

  function handleResult(r) {
    const word = words[index];
    record(word, r.correct);
    const next = [...results, { word, ...r }];
    setResults(next);
    if (next.length === words.length) {
      addRound({ mode, levelId, total: words.length, correct: next.filter((x) => x.correct).length });
    }
  }

  const correct = results.filter((r) => r.correct).length;

  if (index >= words.length) {
    const stars = starsFor(correct, words.length);
    const missed = results.filter((r) => !r.correct);
    return (
      <div className="round-summary">
        <h1>Round complete!</h1>
        <p className="stars" aria-label={`${stars} of 3 stars`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < stars ? 'star on' : 'star'} aria-hidden="true">★</span>
          ))}
        </p>
        <p className="big-score">
          {correct} / {words.length} right on the first try
        </p>
        {missed.length > 0 ? (
          <>
            <p>These words go into your review pile. They'll come back tomorrow so you can beat them!</p>
            <ul className="word-chips">
              {missed.map(({ word }) => (
                <li key={word.id} className="chip miss">{word.word}</li>
              ))}
            </ul>
          </>
        ) : (
          <p>Perfect round! <span aria-hidden="true">🏆</span></p>
        )}
        <div className="actions">
          {onAgain && <button type="button" className="big-button" onClick={onAgain}>Play again</button>}
          <button type="button" className="secondary" onClick={onExit}>Change settings</button>
          <Link to="/progress">See my progress</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="round">
      <div className="scoreboard" aria-label="Score">
        <span>Word <strong>{index + 1}</strong> of {words.length}</span>
        <span>✅ {correct}</span>
        <span>🔁 {results.length - correct}</span>
        <button type="button" className="link-button" onClick={onExit}>Quit</button>
      </div>
      <WordPlayer
        key={words[index].id + index}
        word={words[index]}
        mode="practice"
        label={words[index].levelName}
        onResult={handleResult}
        onNext={() => setIndex((i) => i + 1)}
      />
    </div>
  );
}
