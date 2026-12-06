// All sound is made here, from oscillators only — no audio files.
// A click, a pickup, a door, a match strike and the lamp's first chord.

/** Lazily built on the first user gesture, so browsers allow it. */
export function createAudio() {
  const audio = { context: null, muted: false };

  function context() {
    if (!audio.context) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      audio.context = new Ctor();
    }
    if (audio.context.state === 'suspended') void audio.context.resume();
    return audio.context;
  }

  /** One short tone: frequency, how long, how loud, and its shape. */
  function tone(freq, seconds, gain, type = 'sine', when = 0) {
    if (audio.muted) return;
    const ctx = context();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  return {
    get muted() {
      return audio.muted;
    },
    setMuted(value) {
      audio.muted = value;
    },
    /** Warm up the context on a real click; silent if the browser says no. */
    unlock() {
      context();
    },
    click() {
      tone(660, 0.07, 0.08, 'triangle');
    },
    step() {
      tone(190, 0.05, 0.03, 'sine');
    },
    pickup() {
      tone(523, 0.09, 0.09, 'triangle');
      tone(784, 0.14, 0.09, 'triangle', 0.08);
    },
    door() {
      tone(140, 0.22, 0.1, 'sawtooth');
      tone(98, 0.3, 0.08, 'sawtooth', 0.08);
    },
    wrong() {
      tone(220, 0.12, 0.06, 'square');
      tone(185, 0.16, 0.05, 'square', 0.1);
    },
    matchStrike() {
      tone(1200, 0.05, 0.06, 'sawtooth');
      tone(880, 0.1, 0.05, 'triangle', 0.05);
    },
    /** The lamp catches: a low chord that opens into a bright one. */
    lampLit() {
      tone(262, 0.9, 0.08, 'sine');
      tone(330, 0.9, 0.07, 'sine', 0.12);
      tone(392, 1.1, 0.08, 'sine', 0.24);
      tone(523, 1.3, 0.06, 'triangle', 0.36);
    },
  };
}
