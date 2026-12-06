import { isLearned, isMastered } from '../lib/srs.js';

export default function WordStatus({ entry }) {
  if (isMastered(entry)) return <span className="status mastered" title="Mastered">⭐<span className="visually-hidden"> mastered</span></span>;
  if (isLearned(entry)) return <span className="status learned" title="Learned">✓<span className="visually-hidden"> learned</span></span>;
  if (entry) return <span className="status seen" title="Practicing">•<span className="visually-hidden"> practicing</span></span>;
  return <span className="status new" title="New">○<span className="visually-hidden"> new</span></span>;
}
