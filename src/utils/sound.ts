/** Kleine Töne per WebAudio – keine Audiodateien, funktioniert offline. */
let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

function audio(): AudioContext | null {
  if (!enabled) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18) {
  const c = audio();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = c.currentTime + start;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sound = {
  tap: () => tone(660, 0, 0.08, 'triangle', 0.08),
  success: () => {
    tone(523, 0, 0.15);
    tone(659, 0.1, 0.15);
    tone(784, 0.2, 0.3);
  },
  fail: () => {
    tone(330, 0, 0.18, 'triangle');
    tone(262, 0.15, 0.3, 'triangle');
  },
  tick: () => tone(880, 0, 0.05, 'square', 0.05),
  alarm: () => {
    for (let i = 0; i < 3; i++) tone(988, i * 0.25, 0.18, 'square', 0.12);
  },
  fanfare: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.25));
    tone(1047, 0.5, 0.6);
  },
};

export function vibrate(pattern: number | number[]) {
  if (enabled && 'vibrate' in navigator) navigator.vibrate(pattern);
}
