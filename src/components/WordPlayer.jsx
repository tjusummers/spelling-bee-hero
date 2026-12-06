import { useEffect, useRef, useState } from 'react';
import { blankWord, isCorrect } from '../lib/answer.js';
import { loadSpeed, saveSpeed, speak, speechSupported, SPEEDS, stopSpeaking } from '../lib/speech.js';
import LetterDiff from './LetterDiff.jsx';

const PRAISE = ['Amazing!', 'You got it!', 'Super speller!', 'Bee-autiful!', 'Fantastic!', 'Nailed it!', 'Way to go!'];
const CHEER = ['🎉', '🌟', '🐝', '🏆', '🚀', '💯'];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// What a speller can ask the pronouncer for at a real bee.
const HINTS = [
  { key: 'definition', icon: '📖', label: 'Definition', say: (w) => w.definition, show: (w) => w.definition },
  { key: 'sentence', icon: '💬', label: 'Use it in a sentence', say: (w) => w.sentence, show: (w) => w.sentence },
  { key: 'pos', icon: '🏷️', label: 'Part of speech', say: (w) => `It is a ${w.pos}.`, show: (w) => w.pos },
  { key: 'origin', icon: '🌍', label: 'Word origin', say: (w) => w.origin, show: (w) => w.origin },
];

/**
 * One word, asked like a spelling bee pronouncer would.
 * mode "practice": two tries, then the right spelling is shown and typed once.
 * mode "bee": one try, like the real thing.
 * onResult({ correct, secondTry }) fires once when the word is decided;
 * onNext() when the speller moves on.
 */
export default function WordPlayer({ word, mode = 'practice', label, onResult, onNext }) {
  const [speed, setSpeed] = useState(loadSpeed);
  const [typed, setTyped] = useState('');
  const [tries, setTries] = useState([]);
  const [phase, setPhase] = useState('asking'); // asking | retry | right | wrong
  const [hints, setHints] = useState([]);
  const [copy, setCopy] = useState('');
  const [praise] = useState(() => [pick(PRAISE), pick(CHEER)]);
  const inputRef = useRef(null);
  const nextRef = useRef(null);

  const rate = SPEEDS[speed];
  const sayWord = (slow = false) => speak(word.word, { rate: slow ? 0.5 : rate });

  useEffect(() => {
    const t = setTimeout(() => speak(`Your word is: ${word.word}.`, { rate }), 350);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
    // Only when a new word appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word.id]);

  useEffect(() => {
    if (phase === 'asking' || phase === 'retry') inputRef.current?.focus();
    if (phase === 'right' || (phase === 'wrong' && mode === 'bee')) nextRef.current?.focus();
  }, [phase, mode]);

  function changeSpeed(s) {
    setSpeed(s);
    saveSpeed(s);
  }

  function askHint(h) {
    if (!hints.includes(h.key)) setHints((list) => [...list, h.key]);
    speak(h.say(word), { rate });
  }

  function submit(e) {
    e.preventDefault();
    if (!typed.trim()) return;
    const right = isCorrect(typed, word);
    const all = [...tries, typed];
    setTries(all);
    if (right) {
      setPhase('right');
      speak(all.length === 1 ? praise[0] : 'Correct!', { rate: 1 });
      onResult?.({ correct: all.length === 1, secondTry: all.length > 1 });
    } else if (mode === 'practice' && all.length === 1) {
      setPhase('retry');
      setTyped('');
      speak(`Not quite. Listen again: ${word.word}.`, { rate });
    } else {
      setPhase('wrong');
      speak(`The correct spelling is: ${[...word.word].join(', ')}.`, { rate: 0.8 });
      onResult?.({ correct: false, secondTry: false });
    }
  }

  const copied = isCorrect(copy, word);
  const done = phase === 'right' || phase === 'wrong';

  return (
    <div className="word-player card">
      <div className="player-top">
        <span className="player-label">{label}</span>
        <span className="speed-toggle" role="group" aria-label="Voice speed">
          {Object.keys(SPEEDS).map((s) => (
            <button key={s} type="button" aria-pressed={speed === s} onClick={() => changeSpeed(s)}>
              {s === 'slow' ? '🐢 Slow voice' : '🐇 Normal voice'}
            </button>
          ))}
        </span>
      </div>

      {!speechSupported() && (
        <p className="notice">
          This browser can't read words aloud. Try Chrome, Edge or Safari, or ask a grown-up to read the word.
        </p>
      )}

      <div className="hear-row">
        <button type="button" className="hear-button" onClick={() => sayWord()}>
          <span aria-hidden="true">🔊</span> Hear the word
        </button>
        <button type="button" className="hear-button slow" onClick={() => sayWord(true)}>
          <span aria-hidden="true">🐌</span> Say it slowly
        </button>
      </div>

      <div className="hint-row" aria-label="Ask the pronouncer">
        {HINTS.map((h) => (
          <button key={h.key} type="button" className="hint-button" onClick={() => askHint(h)}>
            <span aria-hidden="true">{h.icon}</span> {h.label}
          </button>
        ))}
      </div>

      {hints.length > 0 && (
        <dl className="hint-box">
          {HINTS.filter((h) => hints.includes(h.key)).map((h) => (
            <div key={h.key}>
              <dt>
                <span aria-hidden="true">{h.icon}</span> {h.label}
              </dt>
              <dd>{blankWord(h.show(word), word)}</dd>
            </div>
          ))}
        </dl>
      )}

      {!done && (
        <form className="spell-form" onSubmit={submit}>
          {phase === 'retry' && (
            <p className="retry-note" role="status">
              <span aria-hidden="true">🤔</span> Not quite. Listen again and try one more time!
            </p>
          )}
          <label htmlFor="spell-input" className="visually-hidden">
            Type the word
          </label>
          <input
            id="spell-input"
            ref={inputRef}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="Type the word here"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
          />
          <button type="submit" className="big-button" disabled={!typed.trim()}>
            Spell it! <span aria-hidden="true">✨</span>
          </button>
        </form>
      )}

      {phase === 'right' && (
        <div className="result result-right" role="status">
          <p className="result-head">
            <span className="cheer" aria-hidden="true">{praise[1]}</span>{' '}
            {tries.length === 1 ? praise[0] : 'Got it on the second try!'}
          </p>
          <p className="answer-word">{word.word}</p>
          <button type="button" ref={nextRef} className="big-button" onClick={onNext}>
            Next word →
          </button>
        </div>
      )}

      {phase === 'wrong' && (
        <div className="result result-wrong" role="status">
          <p className="result-head">
            {mode === 'bee' ? (
              <>
                <span aria-hidden="true">🔔</span> Ding! That's not right.
              </>
            ) : (
              <>
                <span aria-hidden="true">💪</span> Good try! Here's how to spell it.
              </>
            )}
          </p>
          <LetterDiff typed={tries[tries.length - 1]} correct={word.word} />
          {mode === 'practice' ? (
            <form
              className="spell-form copy-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (copied) onNext();
              }}
            >
              <label htmlFor="copy-input">Type it the right way once to lock it in:</label>
              <input
                id="copy-input"
                autoFocus
                value={copy}
                onChange={(e) => setCopy(e.target.value)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className={copied ? 'copied' : ''}
              />
              <button type="submit" className="big-button" disabled={!copied}>
                {copied ? 'Next word →' : 'Type it to continue'}
              </button>
              <button type="button" className="link-button" onClick={onNext}>
                Skip
              </button>
            </form>
          ) : (
            <button type="button" ref={nextRef} className="big-button" onClick={onNext}>
              Continue →
            </button>
          )}
        </div>
      )}
    </div>
  );
}
