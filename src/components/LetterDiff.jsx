import { diffLetters } from '../lib/answer.js';

// Shows the kid's spelling and the right spelling, one letter per tile, with
// the letters to fix highlighted.
export default function LetterDiff({ typed, correct }) {
  const steps = diffLetters(typed, correct);
  return (
    <div className="letter-diff">
      <div className="diff-row">
        <span className="diff-label">You spelled</span>
        <span className="tiles">
          {steps
            .filter((s) => s.type !== 'missing')
            .map((s, i) => (
              <span key={i} className={`tile ${s.type === 'same' ? 'ok' : 'bad'}`}>
                {s.typed === ' ' ? ' ' : s.typed}
              </span>
            ))}
        </span>
      </div>
      <div className="diff-row">
        <span className="diff-label">Correct</span>
        <span className="tiles">
          {steps
            .filter((s) => s.type !== 'extra')
            .map((s, i) => (
              <span key={i} className={`tile ${s.type === 'same' ? 'ok' : 'fix'}`}>
                {s.expected === ' ' ? ' ' : s.expected}
              </span>
            ))}
        </span>
      </div>
    </div>
  );
}
