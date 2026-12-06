import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getLevel, getLevels, getWord } from '../content/index.js';
import { useProgress } from '../hooks/useProgress.js';
import { dueWordIds, levelStats } from '../lib/srs.js';
import { streak } from '../lib/progress.js';
import Meter from '../components/Meter.jsx';

const pct = (x) => (x == null ? '–' : `${Math.round(x * 100)}%`);
const date = (ms) => new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const MODE = { practice: 'Practice', review: 'Review' };

export default function ProgressPage() {
  const { progress, reset } = useProgress();
  const levels = getLevels();
  const [now] = useState(() => Date.now());
  const [confirm, setConfirm] = useState(false);

  const rows = levels.map((l) => ({ level: l, ...levelStats(progress, l.words) }));
  const total = rows.reduce(
    (t, r) => ({ seen: t.seen + r.seen, learned: t.learned + r.learned, mastered: t.mastered + r.mastered, attempts: t.attempts + r.attempts, correct: t.correct + r.correct }),
    { seen: 0, learned: 0, mastered: 0, attempts: 0, correct: 0 },
  );
  const best = progress.bees.reduce((m, b) => Math.max(m, b.score), 0);
  const days = Object.keys(progress.days).length;

  const tricky = Object.entries(progress.words)
    .map(([id, e]) => ({ word: getWord(id), misses: e.attempts - e.correct, e }))
    .filter((x) => x.word && x.misses > 0)
    .sort((a, b) => b.misses - a.misses || b.e.lastSeen - a.e.lastSeen)
    .slice(0, 12);

  const recent = [
    ...progress.rounds.map((r) => ({ ...r, kind: 'round' })),
    ...progress.bees.map((b) => ({ ...b, kind: 'bee' })),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 10);

  return (
    <div className="progress-page">
      <h1>My progress <span aria-hidden="true">📈</span></h1>
      <p className="muted">Progress is saved in this browser.</p>

      <div className="stat-tiles">
        <Tile value={`🔥 ${streak(progress, now)}`} label="Days in a row" />
        <Tile value={days} label="Days practiced" />
        <Tile value={total.seen} label="Words tried" />
        <Tile value={total.learned} label="Words learned" />
        <Tile value={`⭐ ${total.mastered}`} label="Words mastered" />
        <Tile value={pct(total.attempts ? total.correct / total.attempts : null)} label="Spelled right" />
        <Tile value={best || '–'} label="Best spelling bee" />
        <Tile value={dueWordIds(progress, now).length} label="Due for review" />
      </div>

      <h2>Levels</h2>
      <div className="table-wrap">
        <table className="progress-table">
          <thead>
            <tr>
              <th>Level</th>
              <th>Learned</th>
              <th>Mastered</th>
              <th>Spelled right</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.level.id}>
                <td>
                  <Link to={`/level/${r.level.id}`}>
                    <span aria-hidden="true">{r.level.icon}</span> {r.level.name}
                  </Link>{' '}
                  <span className="muted">({r.level.grade})</span>
                </td>
                <td><Meter value={r.learned} total={r.total} label="learned" /></td>
                <td>{r.mastered}</td>
                <td>{pct(r.attempts ? r.correct / r.attempts : null)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Tricky words</h2>
      {tricky.length === 0 ? (
        <p className="muted">No tricky words yet. Words you miss will show up here.</p>
      ) : (
        <ul className="word-chips">
          {tricky.map(({ word, misses }) => (
            <li key={word.id} className="chip miss" title={`Missed ${misses} ${misses === 1 ? 'time' : 'times'}`}>
              {word.word} <span className="chip-count">×{misses}</span>
            </li>
          ))}
        </ul>
      )}

      <h2>Recent rounds</h2>
      {recent.length === 0 ? (
        <p>
          No rounds yet. <Link to="/practice">Start practicing</Link> and your rounds will show up here.
        </p>
      ) : (
        <div className="table-wrap">
          <table className="progress-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Kind</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((r) => (
                <tr key={`${r.kind}-${r.at}`}>
                  <td>{date(r.at)}</td>
                  <td>
                    {r.kind === 'bee'
                      ? '🔔 Spelling bee'
                      : `${MODE[r.mode] ?? r.mode}${r.levelId ? ` · ${getLevel(r.levelId)?.name ?? ''}` : ''}`}
                  </td>
                  <td>
                    {r.kind === 'bee'
                      ? `${r.score} words, reached ${getLevel(r.reachedLevel)?.grade ?? ''}`
                      : `${r.correct} / ${r.total} right`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="actions reset">
        {confirm ? (
          <>
            <span>Erase all progress on this browser? This can't be undone.</span>
            <button type="button" className="danger" onClick={() => { reset(); setConfirm(false); }}>Yes, erase</button>
            <button type="button" className="secondary" onClick={() => setConfirm(false)}>Cancel</button>
          </>
        ) : (
          <button type="button" className="secondary" onClick={() => setConfirm(true)}>Start over</button>
        )}
      </div>
    </div>
  );
}

function Tile({ value, label }) {
  return (
    <div className="stat-tile">
      <span className="value">{value}</span>
      <span className="label">{label}</span>
    </div>
  );
}
