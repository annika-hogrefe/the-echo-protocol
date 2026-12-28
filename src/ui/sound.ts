/**
 * Every sound in the game is made here, in the browser, so there are no audio files to licence.
 * Nothing plays before the player's first click or key press, and nothing is told by sound alone.
 */
export const SOUND_KEY = 'echo-protocol/sound';
export type Effect = 'click' | 'type' | 'roll' | 'collect';

let ctx: AudioContext | null = null;
let on = localStorage.getItem(SOUND_KEY) !== 'off';
const listeners = new Set<() => void>();
export const isSoundOn = () => on;
export const onSoundChange = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

function note(freq: number, { at = 0, length = 0.1, level = 0.1, type = 'sine' as OscillatorType } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(level, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

/** A low drone that slowly opens and closes, with a distant bell now and then. */
function startMusic(c: AudioContext) {
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const level = c.createGain();
  level.gain.setValueAtTime(0, c.currentTime);
  level.gain.linearRampToValueAtTime(0.09, c.currentTime + 4);
  filter.connect(level).connect(c.destination);
  // A, E and a slightly sour A an octave up, which makes a slow uneasy beat.
  for (const [freq, type] of [[55, 'sawtooth'], [82.4, 'triangle'], [110.7, 'sine']] as const) {
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(filter);
    osc.start();
  }
  const sweep = c.createOscillator();
  const depth = c.createGain();
  sweep.frequency.value = 0.04;
  depth.gain.value = 180;
  sweep.connect(depth).connect(filter.frequency);
  sweep.start();

  // A fixed tune, not chance: the dice are the only thing that rolls.
  const bells = [440, 659.3, 523.3, 880, 587.3, 392];
  let n = 0;
  setInterval(() => {
    if (c.state !== 'running') return;
    const freq = bells[n++ % bells.length];
    note(freq, { length: 4, level: 0.025 });
    note(freq * 1.005, { at: 0.35, length: 3.5, level: 0.012 });
  }, 7300);
}

/** Call from a click or key press: browsers only allow sound to start from one. */
export function wake() {
  if (!on || document.hidden) return;
  if (!ctx) { ctx = new AudioContext(); startMusic(ctx); }
  if (ctx.state !== 'running') void ctx.resume();
}

export function setSound(value: boolean) {
  on = value;
  try { localStorage.setItem(SOUND_KEY, value ? 'on' : 'off'); } catch { /* the choice lasts for this visit */ }
  if (value) wake(); else void ctx?.suspend();
  listeners.forEach((fn) => fn());
}

export function play(effect: Effect) {
  if (!on || ctx?.state !== 'running') return;
  if (effect === 'click') note(620, { length: 0.07, level: 0.07, type: 'triangle' });
  if (effect === 'type') note(1900, { length: 0.02, level: 0.012, type: 'square' });
  if (effect === 'roll') [210, 340, 260, 400, 230, 310, 520].forEach((f, i) => note(f, { at: i * 0.06, length: 0.07, level: 0.07, type: 'square' }));
  if (effect === 'collect') [523.3, 784, 1046.5].forEach((f, i) => note(f, { at: i * 0.11, length: 0.6, level: 0.06 }));
}

/** Starts sound on the first gesture, clicks on every control, and rests while the tab is hidden. */
export function listenForSound() {
  const press = (e: Event) => {
    const control = (e.target as Element).closest?.('button, input[type="radio"], summary');
    // The sound switch looks after itself.
    if (!control || control.hasAttribute('data-sound-switch')) return;
    wake();
    play(control.getAttribute('data-sound') === 'roll' ? 'roll' : 'click');
  };
  const hide = () => { if (document.hidden) void ctx?.suspend(); else if (on && ctx) void ctx.resume(); };
  document.addEventListener('click', press);
  document.addEventListener('visibilitychange', hide);
  return () => { document.removeEventListener('click', press); document.removeEventListener('visibilitychange', hide); };
}
