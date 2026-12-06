import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getLevels } from '../content/index.js';
import { useProgress } from '../hooks/useProgress.js';
import { dueWordIds, levelStats } from '../lib/srs.js';
import { levelDone, recommendedLevel } from '../lib/levels.js';
import { streak, wordsToday } from '../lib/progress.js';
import Meter from '../components/Meter.jsx';

export const DAILY_GOAL = 10;

export default function Home() {
  const levels = getLevels();
  const { progress } = useProgress();
  const [now] = useState(() => Date.now());
  const next = recommendedLevel(levels, progress);
  const today = wordsToday(progress, now);
  const days = streak(progress, now);
  const due = dueWordIds(progress, now).length;

  return (
    <>
      <section className="hero">
        <h1>Become a spelling bee champion! <span aria-hidden="true">🐝</span></h1>
        <p>
          Climb from first-grade words all the way to the regional bee. Listen to each word, ask for its meaning, a
          sentence and where it comes from, then spell it. A little practice every day adds up fast!
        </p>
      </section>

      <section className="today card" aria-label="Today">
        <div className="today-stats">
          <div>
            <span className="today-value">🔥 {days}</span>
            <span className="today-label">{days === 1 ? 'day' : 'days'} in a row</span>
          </div>
          <div>
            <span className="today-value">{Math.min(today, DAILY_GOAL)} / {DAILY_GOAL}</span>
            <span className="today-label">words today {today >= DAILY_GOAL && '✅'}</span>
          </div>
          <div>
            <span className="today-value">🔁 {due}</span>
            <span className="today-label">to review</span>
          </div>
        </div>
        <div className="today-actions">
          {due > 0 && <Link to="/review" className="big-button">Review {due} {due === 1 ? 'word' : 'words'}</Link>}
          <Link to={`/practice?level=${next.id}`} className={due > 0 ? 'big-button secondary' : 'big-button'}>
            Practice {next.icon} {next.name}
          </Link>
        </div>
      </section>

      <h2 className="path-title">Your road to the big bee</h2>
      <ol className="level-path">
        {levels.map((l) => {
          const s = levelStats(progress, l.words);
          const done = levelDone(s);
          return (
            <li key={l.id}>
              <Link to={`/level/${l.id}`} className={`card level-card${l.id === next.id ? ' current' : ''}${done ? ' done' : ''}`}>
                <span className="level-icon" aria-hidden="true">{l.icon}</span>
                <span className="level-body">
                  <span className="level-grade">{l.grade}</span>
                  <span className="level-name">
                    {l.name} {done && <span aria-label="done">✅</span>}
                  </span>
                  <span className="level-desc">{l.description}</span>
                  <Meter value={s.learned} total={s.total} label="words learned" />
                </span>
                {l.id === next.id && <span className="you-are-here">You are here</span>}
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
