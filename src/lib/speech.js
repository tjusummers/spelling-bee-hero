// Reads words and hints aloud with the browser's built-in speech (Web Speech API),
// like the pronouncer at a spelling bee.

const SETTING_KEY = 'spellingbee.voiceSpeed.v1';

// Voice speeds kids can pick. Words are always read a little slower than hints.
export const SPEEDS = { slow: 0.7, normal: 0.9 };

export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function loadSpeed(storage = globalThis.localStorage) {
  try {
    const v = storage?.getItem(SETTING_KEY);
    return v in SPEEDS ? v : 'normal';
  } catch {
    return 'normal';
  }
}

export function saveSpeed(speed, storage = globalThis.localStorage) {
  try {
    storage?.setItem(SETTING_KEY, speed);
  } catch {
    /* ignore */
  }
}

let cachedVoice;
function pickVoice() {
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null; // not loaded yet; try again next time
  const english = voices.filter((v) => /^en[-_]/i.test(v.lang));
  cachedVoice =
    english.find((v) => /en[-_]US/i.test(v.lang) && v.localService) ??
    english.find((v) => /en[-_]US/i.test(v.lang)) ??
    english[0] ??
    null;
  return cachedVoice;
}

if (speechSupported()) {
  // Some browsers load voices late; warm the list so the first word uses a good voice.
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    cachedVoice = undefined;
    pickVoice();
  });
}

/**
 * Speaks text, stopping anything already being said. rate is the voice speed
 * (1 is normal). Calls onEnd when done. Returns a stop() function.
 */
export function speak(text, { rate = 1, onEnd } = {}) {
  if (!speechSupported() || !text) {
    onEnd?.();
    return () => {};
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice();
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'en-US';
  u.rate = rate;
  let stopped = false;
  u.onend = () => !stopped && onEnd?.();
  u.onerror = () => !stopped && onEnd?.();
  synth.speak(u);
  if (synth.paused) synth.resume();
  return () => {
    stopped = true;
    synth.cancel();
  };
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
}
