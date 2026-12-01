// Frostbite Ridge — tiny WebAudio sound effects, no audio files.
// One clear job: bleeps and howls made with oscillators only.

let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, vol, slideTo) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur);
}

function playChop()  { tone(180, 0.09, 'square', 0.10, 90); }
function playPick()  { tone(660, 0.12, 'sine', 0.12, 990); }
function playEat()   { tone(420, 0.10, 'triangle', 0.12, 300); tone(520, 0.10, 'triangle', 0.10, 380); }
function playBuild() { tone(220, 0.15, 'triangle', 0.12, 330); tone(330, 0.18, 'triangle', 0.10, 440); }
function playHurt()  { tone(140, 0.25, 'sawtooth', 0.14, 70); }
function playHowl()  { tone(520, 0.9, 'sine', 0.07, 780); tone(780, 0.7, 'sine', 0.05, 520); }
function playWin()   { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.12), i * 160)); }
function playLose()  { tone(220, 0.8, 'sawtooth', 0.10, 55); }
