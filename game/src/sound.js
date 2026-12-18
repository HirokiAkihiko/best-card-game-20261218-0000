// Synthesized harbour sounds: plucks for cards, a bell for evolution,
// a low wash for the clash. No audio files, everything is oscillators.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type, gain, when = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch (e) { /* sound is decoration */ }
}
export const sfx = {
  play: () => { tone(392, 0.12, 'triangle', 0.08); tone(587, 0.16, 'triangle', 0.06, 0.05); },
  select: () => tone(659, 0.07, 'sine', 0.05),
  clash: () => { tone(98, 0.4, 'sine', 0.16); tone(147, 0.35, 'triangle', 0.1, 0.04); },
  evolve: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'sine', 0.07, i * 0.09)),
  win: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.45, 'triangle', 0.09, i * 0.13)),
  lose: () => [330, 262, 196].forEach((f, i) => tone(f, 0.5, 'sine', 0.09, i * 0.18)),
};
