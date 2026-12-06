// The Last Light of Gullrock — tiny WebAudio sounds, made on the spot.
// No sound files are loaded: every bleep is an oscillator, so the game
// stays a plain folder of static files with no network request.

let audioCtx = null;

/** Lazily create the audio context (browsers need a user gesture first). */
function context() {
  if (!audioCtx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

/** One short tone: frequency, seconds, shape and volume. */
function tone(freq, seconds, type, volume, when = 0) {
  const ctx = context();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

/** Play the named sound: 'click' (a tap), 'use' (a success chime), 'win' (a chord). */
export function playSound(name) {
  try {
    if (name === 'click') tone(660, 0.07, 'sine', 0.08);
    else if (name === 'use') {
      tone(523, 0.12, 'sine', 0.1);
      tone(784, 0.18, 'sine', 0.1, 0.09);
    } else if (name === 'win') {
      tone(523, 0.5, 'triangle', 0.12);
      tone(659, 0.5, 'triangle', 0.12, 0.12);
      tone(784, 0.7, 'triangle', 0.12, 0.24);
      tone(1047, 0.9, 'sine', 0.1, 0.36);
    }
  } catch {
    // Sound is garnish: a browser without audio never breaks the game.
  }
}
