// Every sound is synthesized with WebAudio — soft chimes, floury thumps and
// the little oven ding. No audio files, no network. Starts on first gesture.
let ctx = null;
let muted = false;
try { muted = localStorage.getItem('midnight-crumb-muted') === '1'; } catch { /* private mode */ }

export function isMuted() { return muted; }
export function toggleMute() {
  muted = !muted;
  try { localStorage.setItem('midnight-crumb-muted', muted ? '1' : '0'); } catch { /* ignore */ }
  return muted;
}

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

// One soft voice: oscillator + gentle lowpass + exponential decay.
function tone(freq, { type = 'sine', dur = 0.25, gain = 0.12, slide = 0, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 2600;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(filter).connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A puff of filtered noise — flour, paper, a card sliding off the counter.
function puff({ dur = 0.18, gain = 0.08, freq = 900, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]; // C major pentatonic-ish

export const sfx = {
  click() { tone(660, { type: 'triangle', dur: 0.08, gain: 0.05 }); },
  card() { puff({ dur: 0.14, gain: 0.07, freq: 1400 }); tone(PENTA[Math.floor(Math.random() * 4)], { type: 'triangle', dur: 0.16, gain: 0.05, delay: 0.02 }); },
  draw() { puff({ dur: 0.1, gain: 0.045, freq: 2000 }); },
  hit(big = false) {
    puff({ dur: big ? 0.3 : 0.16, gain: big ? 0.16 : 0.1, freq: 500 });
    tone(big ? 130 : 180, { type: 'triangle', dur: big ? 0.35 : 0.2, gain: 0.14, slide: -70 });
  },
  block() { tone(340, { type: 'triangle', dur: 0.14, gain: 0.08 }); tone(510, { type: 'sine', dur: 0.18, gain: 0.05, delay: 0.03 }); },
  heal() { [659.25, 783.99, 987.77].forEach((f, i) => tone(f, { dur: 0.3, gain: 0.06, delay: i * 0.07 })); },
  ding() { tone(1567.98, { dur: 0.7, gain: 0.09 }); tone(2093, { dur: 0.5, gain: 0.04, delay: 0.01 }); }, // the oven timer
  hurt() { tone(220, { type: 'sawtooth', dur: 0.22, gain: 0.05, slide: -90 }); puff({ dur: 0.2, gain: 0.09, freq: 400 }); },
  coin() { tone(1318.5, { type: 'triangle', dur: 0.12, gain: 0.06 }); tone(1760, { type: 'triangle', dur: 0.22, gain: 0.06, delay: 0.06 }); },
  spiritDown() { tone(880, { dur: 0.5, gain: 0.07, slide: -520 }); puff({ dur: 0.4, gain: 0.06, freq: 700 }); },
  turn() { tone(440, { type: 'triangle', dur: 0.12, gain: 0.05 }); },
  victory() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.55, gain: 0.09, delay: i * 0.13 })); },
  defeat() { [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, { dur: 0.6, gain: 0.08, delay: i * 0.2 })); },
  power() { [783.99, 1046.5].forEach((f, i) => tone(f, { dur: 0.4, gain: 0.06, delay: i * 0.09 })); },
};
