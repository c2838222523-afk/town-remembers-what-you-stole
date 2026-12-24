// audio.js — every sound synthesised: footsteps on grass, a coin's clink,
// the festival bell, gossip murmurs and a lazy village music-box loop.

import { G } from './state.js';

let ctx = null, master = null, musicT = 0, noteI = 0;
const SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
const TUNE = [0,2,4,2, 5,4,2,1, 0,2,4,7, 5,4,2,-1, 0,2,4,2, 1,2,0,-1];

export function initAudio() {
  if (ctx) { ctx.resume?.(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  } catch { ctx = null; }
}

function tone(freq, dur=0.18, type='sine', vol=0.16, slide=0) {
  if (!ctx || G.muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40,freq+slide), t+dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t+dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+0.02);
}

export const sfx = {
  step:  ()=>tone(90+Math.random()*40, 0.07, 'triangle', 0.05),
  pickup:()=>{ tone(660,0.1,'sine',0.14); setTimeout(()=>tone(990,0.14,'sine',0.12),60); },
  steal: ()=>{ tone(880,0.09,'square',0.05); setTimeout(()=>tone(1174,0.12,'square',0.05),70); },
  coin:  ()=>{ tone(1568,0.08,'sine',0.14); setTimeout(()=>tone(2093,0.16,'sine',0.12),55); },
  talk:  ()=>tone(420+Math.random()*180, 0.09, 'triangle', 0.09),
  gasp:  ()=>tone(720, 0.22, 'sine', 0.16, 320),
  bell:  ()=>{ tone(523,1.6,'sine',0.22); tone(784,1.2,'sine',0.1); tone(1046,0.8,'sine',0.06); },
  splash:()=>tone(300,0.3,'sine',0.12,-180),
  eat:   ()=>{ tone(240,0.1,'triangle',0.14); setTimeout(()=>tone(200,0.12,'triangle',0.12),110); },
  goose: ()=>tone(540,0.16,'sawtooth',0.1,-260),
  cat:   ()=>tone(840,0.28,'sine',0.1,240),
  good:  ()=>{ [523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,0.22,'sine',0.13),i*90)); },
  bad:   ()=>{ [392,330,262].forEach((f,i)=>setTimeout(()=>tone(f,0.26,'triangle',0.13),i*110)); },
};

export function musicTick(dt) {
  if (!ctx || G.muted || G.mode!=='play') return;
  musicT -= dt;
  if (musicT > 0) return;
  musicT = 0.46;
  const n = TUNE[noteI++ % TUNE.length];
  if (n >= 0) tone(SCALE[n], 0.5, 'sine', 0.045);
  if (noteI % 8 === 0) tone(130.8, 1.4, 'triangle', 0.04);
}
