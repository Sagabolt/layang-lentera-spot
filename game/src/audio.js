// Tiny WebAudio synth — no audio files. Muted by default; the player
// opts in with the sound button (autoplay policies stay happy).
let ctx = null;
let enabled = false;

export function setSound(on) {
  enabled = on;
  if (on && !ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return enabled && !!ctx;
}
export function soundOn() { return enabled; }

function tone(freq, dur = 0.14, type = 'sine', gain = 0.16, when = 0) {
  if (!enabled || !ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  found(streak = 1) { tone(660 + Math.min(streak, 8) * 60, .16, 'triangle', .2); tone(990 + Math.min(streak, 8) * 60, .2, 'sine', .14, .07); },
  wrong() { tone(180, .22, 'sawtooth', .08); tone(140, .26, 'sawtooth', .07, .05); },
  ai() { tone(392, .13, 'square', .05); tone(330, .16, 'square', .045, .08); },
  hint() { tone(880, .12, 'sine', .12); tone(1174, .16, 'sine', .1, .09); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .24, 'triangle', .18, i * .12)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, .26, 'triangle', .14, i * .15)); },
  click() { tone(520, .06, 'sine', .07); },
};
