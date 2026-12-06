import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Meter from '../components/Meter.jsx';
import WordStatus from '../components/WordStatus.jsx';
import { getLevel } from '../content/index.js';
import { useProgress } from '../hooks/useProgress.js';
import { levelStats } from '../lib/srs.js';
import { speak } from '../lib/speech.js';
import NotFound from './NotFound.jsx';

export default function LevelPage() {
  const { levelId } = useParams();
  const level = getLevel(levelId);
  const { progress } = useProgress();
  if (!level) return <NotFound />;
  const s = levelStats(progress, level.words);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Levels', to: '/' }, { label: level.name }]} />
      <header className="page-header">
        <p className="eyebrow">{level.grade}</p>
        <h1>
          <span aria-hidden="true">{level.icon}</span> {level.name}
        </h1>
        <p>{level.description}</p>
        <p>
          Learned <Meter value={s.learned} total={s.total} label="words learned" /> · Mastered {s.mastered}
        </p>
      </header>

      <div className="actions">
        <Link to={`/practice?level=${level.id}`} className="big-button">Practice these words <span aria-hidden="true">✏️</span></Link>
        <Link to={`/bee?level=${level.id}`} className="big-button secondary">Start a bee here <span aria-hidden="true">🔔</span></Link>
      </div>

      <h2>Study list</h2>
      <p className="muted">
        Tap a word to see what it means. Press 🔊 to hear it. Key: ○ new · • practicing · ✓ learned · ⭐ mastered
      </p>
      <ul className="study-list">
        {level.words.map((w) => (
          <li key={w.id}>
            <details className="card study-card">
              <summary>
                <WordStatus entry={progress.words[w.id]} />
                <span className="study-word">{w.word}</span>
                <span className="pos">{w.pos}</span>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Hear ${w.word}`}
                  onClick={(e) => {
                    e.preventDefault();
                    speak(w.word, { rate: 0.8 });
                  }}
                >
                  🔊
                </button>
              </summary>
              <dl className="study-details">
                <dt>Definition</dt>
                <dd>{w.definition}</dd>
                <dt>Sentence</dt>
                <dd>{w.sentence}</dd>
                <dt>Origin</dt>
                <dd>{w.origin}</dd>
                {w.alternates && (
                  <>
                    <dt>Also accepted</dt>
                    <dd>{w.alternates.join(', ')}</dd>
                  </>
                )}
              </dl>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
