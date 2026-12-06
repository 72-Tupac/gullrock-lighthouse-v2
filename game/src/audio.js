// Synthesised sound: no audio files, just the Web Audio API. The context is created on the
// first user gesture (a browser will not let a page play sound before one), so every call
// before that is a quiet no-op.

/** Every sound the game makes, as a small list of notes: [frequency, seconds, type, gain]. */
const SOUNDS = {
  click: [[660, 0.06, 'triangle', 0.12]],
  pickup: [[523, 0.09, 'sine', 0.14], [784, 0.12, 'sine', 0.12]],
  wrong: [[196, 0.16, 'sawtooth', 0.06]],
  success: [[523, 0.1, 'sine', 0.14], [659, 0.1, 'sine', 0.14], [784, 0.18, 'sine', 0.14]],
  win: [[392, 0.16, 'sine', 0.14], [523, 0.16, 'sine', 0.14], [659, 0.16, 'sine', 0.14], [784, 0.4, 'sine', 0.16]],
  step: [[220, 0.04, 'triangle', 0.05]],
};

export function createAudio() {
  let context = null;

  /** Build the context on a user gesture; called from the first pointer or key press. */
  function unlock() {
    if (context !== null) return;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext();
    } catch {
      context = null;
    }
  }

  /** Play one note: an oscillator that starts, holds, then fades out. */
  function note(frequency, seconds, type, gain) {
    if (context === null) return;
    try {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      envelope.gain.setValueAtTime(gain, context.currentTime);
      envelope.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + seconds);
      oscillator.connect(envelope);
      envelope.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + seconds + 0.02);
    } catch {
      // Sound is garnish: a failed note never stops the game.
    }
  }

  return {
    unlock,
    /** Play a named sound; unknown names are ignored. */
    play(name) {
      const notes = SOUNDS[name];
      if (!notes) return;
      let delay = 0;
      for (const [frequency, seconds, type, gain] of notes) {
        window.setTimeout(() => note(frequency, seconds, type, gain), delay * 1000);
        delay += seconds * 0.8;
      }
    },
  };
}
