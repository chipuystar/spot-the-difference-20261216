// Synthesised sound: no audio files, everything is WebAudio oscillators.
// A soft music-box loop under chimes for finds, a dull thud for misses.
let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 783.99, 659.25];
const BASS = [130.81, 98, 110, 98];

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slide = 0) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function unlockAudio() {
  if (ensure() && ctx.state === 'suspended') ctx.resume();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

export function startMusic() {
  if (musicTimer || !ensure()) return;
  musicTimer = setInterval(() => {
    if (muted) return;
    const note = SCALE[step % SCALE.length];
    tone(note, 0.9, 'sine', 0.055);
    tone(note * 2, 0.5, 'triangle', 0.018);
    if (step % 4 === 0) tone(BASS[(step / 4) % BASS.length | 0], 1.6, 'sine', 0.07);
    step++;
  }, 430);
}

export function sfxFind(combo = 1) {
  const base = 660 + Math.min(combo, 8) * 55;
  tone(base, 0.35, 'sine', 0.22);
  tone(base * 1.5, 0.45, 'sine', 0.18, 0.07);
  tone(base * 2, 0.6, 'triangle', 0.12, 0.14);
}

export function sfxMiss() {
  tone(160, 0.28, 'sawtooth', 0.10, 0, -70);
  tone(82, 0.34, 'sine', 0.16, 0, -30);
}

export function sfxHint() {
  tone(1174.66, 0.5, 'sine', 0.14);
  tone(1567.98, 0.7, 'sine', 0.11, 0.12);
}

export function sfxWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.8, 'triangle', 0.18, i * 0.13));
}

export function sfxLose() {
  [392, 329.63, 261.63, 196].forEach((f, i) => tone(f, 0.7, 'sine', 0.16, i * 0.18));
}

export function sfxClick() {
  tone(880, 0.12, 'triangle', 0.08);
}
