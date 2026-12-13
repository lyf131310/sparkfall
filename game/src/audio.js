// Sparkfall — tiny synthesized sounds. No audio files: every sound is a
// WebAudio oscillator shaped in code, so the game needs no network and no
// assets. Sounds are best-effort: if the browser blocks audio, the game
// plays on silently.

let ctx = null;
let muted = false;

function audioCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // Audio is decoration; never let it break the game.
  }
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.06); },
  playCard() { tone(440, 0.09, 'triangle', 0.1); tone(660, 0.12, 'triangle', 0.08, 0.05); },
  hit() { tone(180, 0.12, 'sawtooth', 0.12, 0, 90); },
  hurt() { tone(140, 0.18, 'sawtooth', 0.14, 0, 70); },
  block() { tone(320, 0.08, 'square', 0.05); },
  coin() { tone(880, 0.07, 'sine', 0.09); tone(1320, 0.1, 'sine', 0.07, 0.06); },
  heal() { tone(523, 0.12, 'sine', 0.08); tone(784, 0.16, 'sine', 0.07, 0.08); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, i * 0.09)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.2, 'triangle', 0.09, i * 0.12)); },
  turn() { tone(520, 0.07, 'triangle', 0.07); },
  relic() { tone(784, 0.1, 'sine', 0.09); tone(1046, 0.14, 'sine', 0.08, 0.07); },
};

export function setMuted(value) {
  muted = !!value;
}

export function isMuted() {
  return muted;
}
