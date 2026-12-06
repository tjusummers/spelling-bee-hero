import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getLevel, getWord } from '../content/index.js';
import { useProgress } from '../hooks/useProgress.js';
import { dueWordIds, shuffle } from '../lib/srs.js';
import PracticeRound from '../components/PracticeRound.jsx';

const MAX_REVIEW = 20;

export default function ReviewPage() {
  const { progress } = useProgress();
  const [words, setWords] = useState(null);
  const [now] = useState(() => Date.now());
  const due = dueWordIds(progress, now).map(getWord).filter(Boolean);

  function start() {
    setWords(
      shuffle(due.slice(0, MAX_REVIEW)).map((w) => {
        const l = getLevel(w.levelId);
        return { ...w, levelName: `${l.icon} ${l.name}` };
      }),
    );
  }

  if (words) return <PracticeRound words={words} mode="review" onExit={() => setWords(null)} />;

  const upcoming = Object.values(progress.words)
    .filter((e) => e.due != null && e.due > now)
    .map((e) => e.due)
    .sort((a, b) => a - b)[0];

  return (
    <div className="setup">
      <h1>Review</h1>
      <p className="lead">
        Words come back on a schedule: tomorrow, then in 2 days, 4 days and 8 days. Each time you spell one right it waits
        longer. Spell it right 5 times and it's mastered! <span aria-hidden="true">⭐</span>
      </p>
      {due.length > 0 ? (
        <>
          <p className="big-score">
            {due.length} {due.length === 1 ? 'word is' : 'words are'} ready for review today.
          </p>
          <button type="button" className="big-button" onClick={start}>
            Review {Math.min(due.length, MAX_REVIEW)} words <span aria-hidden="true">🔁</span>
          </button>
        </>
      ) : (
        <div className="notice">
          <p>
            <span aria-hidden="true">🎉</span> Nothing to review right now!
            {upcoming && ` The next word comes back ${new Date(upcoming).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}.`}
          </p>
          <p>
            <Link to="/practice">Practice new words</Link> to fill your review pile.
          </p>
        </div>
      )}
    </div>
  );
}
