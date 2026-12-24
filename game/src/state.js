// state.js — one shared world state, and the town's memory: who saw what,
// who told whom, and how each neighbour feels about you because of it.

import { NEIGHBOURS, THINGS } from './data.js';

export const G = {
  mode: 'title',            // title | play | ending
  overlay: null,            // dialogue | inventory | map | board | null
  time: 0, clock: 9,        // clock = hour of day; festival bell at 18:00
  day: 1, festivalDone: false,
  cam: { x: 1300, y: 850, zoom: 1 },
  player: { x: 1300, y: 960, vx: 0, vy: 0, face: 1, walk: 0, moving: false, ride: null, target: null },
  coins: 12, energy: 100,
  bag: [],                  // thing ids you carry
  npcs: [], things: [],
  rumours: [],              // every deed the town knows about, in order
  deeds: { helped: 0, stolen: 0, lies: 0, gifts: 0, returned: 0, sold: 0, found: 0 },
  toast: null, toastT: 0, banner: null, bannerT: 0,
  prompt: null, near: null, dialogue: null, boardLines: [],
  routeOn: true, pin: null, muted: false, shot: 0,
  eventsFired: {}, cat: null, goose: null, rain: 0, wind: 0,
  hooks: {},                // main.js registers cross-module actions here
};

export function resetWorld() {
  G.mode = 'play'; G.overlay = null; G.time = 0; G.clock = 9; G.day = 1;
  G.festivalDone = false; G.coins = 12; G.energy = 100; G.bag = [];
  G.rumours = []; G.deeds = { helped:0, stolen:0, lies:0, gifts:0, returned:0, sold:0, found:0 };
  G.toast = null; G.banner = null; G.dialogue = null; G.eventsFired = {};
  G.cat = null; G.goose = null; G.rain = 0; G.pin = null;
  G.player = { x:1300, y:960, vx:0, vy:0, face:1, walk:0, moving:false, ride:null, target:null };
  G.cam = { x:1300, y:880, zoom:1 };
  G.npcs = NEIGHBOURS.map((n,i)=>({ ...n, hx:n.x, hy:n.y, tx:n.x, ty:n.y,
    wait: i*1.7, face: i%2?1:-1, walk: i, attitude: 8, memory: [], bubble:null, bubbleT:0,
    gossipCd: 4+i*2, discoverCd: 0 }));
  G.things = THINGS.map(t=>({ ...t }));
}
resetWorld(); G.mode = 'title';

export const npcById = id => G.npcs.find(n=>n.id===id);
export const dist = (ax,ay,bx,by)=>Math.hypot(ax-bx, ay-by);
export function toast(msg, secs=4) { G.toast = msg; G.toastT = secs; }
export function banner(msg) { G.banner = msg; G.bannerT = 3.2; }
export function say(npc, line, secs=4) { npc.bubble = line; npc.bubbleT = secs; }

// ---- the memory of the town ---------------------------------------------
// A deed is remembered by everyone who saw it, then travels: neighbours
// who meet swap what they know, friends first, and attitudes move with it.
export function remember(npc, deed) {
  if (npc.memory.some(m=>m.key===deed.key)) return false;
  npc.memory.push(deed);
  const swing = { steal:-26, lie:-16, caught:-20, return:22, gift:16, help:14, found:6, sell:-8 }[deed.type] ?? 0;
  npc.attitude = clamp(npc.attitude + swing * (deed.victim===npc.id ? 1.4 : 0.65) * (npc.temper??0.6), -100, 100);
  return true;
}

export function recordDeed(deed, witnesses=[]) {
  // deed: {key,type,item?,victim?,text} — text is how the town tells it.
  if (!G.rumours.some(r=>r.key===deed.key)) G.rumours.push(deed);
  for (const w of witnesses) remember(w, deed);
  if (deed.victim) { const v = npcById(deed.victim); if (v) remember(v, deed); }
}

export function witnessesNear(x, y, radius=230, exceptId=null) {
  return G.npcs.filter(n=>n.id!==exceptId && dist(n.x,n.y,x,y)<radius);
}

// When two neighbours meet, each may learn one thing the other knows.
// Friends believe it fully; everyone else still repeats it.
export function gossipTick(dt) {
  for (const a of G.npcs) {
    a.gossipCd -= dt;
    if (a.gossipCd > 0) continue;
    a.gossipCd = 5 + Math.random()*6;
    const b = G.npcs.find(n=>n!==a && dist(n.x,n.y,a.x,a.y)<150);
    if (!b) continue;
    const fresh = a.memory.filter(m=>!b.memory.some(x=>x.key===m.key));
    if (!fresh.length) continue;
    const deed = fresh[Math.floor(Math.random()*fresh.length)];
    if (remember(b, deed) && dist(b.x,b.y,G.player.x,G.player.y)<420) {
      say(b, gossipLine(b, deed), 4.5);
      toast(`💬 Word travels: ${b.name.split(' ')[0]} just heard — ${deed.text}`, 5);
    }
  }
}

export function gossipLine(npc, deed) {
  const first = npc.name.split(' ')[0];
  if (deed.type==='steal') return `Did you hear? ${deed.text}`;
  if (deed.type==='return') return `Well — ${deed.text} There's hope yet.`;
  if (deed.type==='gift') return `${deed.text} Sweet, really.`;
  if (deed.type==='lie') return `Hmm. ${deed.text}`;
  return deed.text;
}

export function reputation() {
  const avg = G.npcs.reduce((s,n)=>s+n.attitude,0)/G.npcs.length;
  const known = G.npcs.filter(n=>n.memory.length).length;
  return { avg: Math.round(avg), known,
    label: avg>38 ? 'Beloved of Bramblewick' : avg>16 ? 'A welcome face'
      : avg>-8 ? 'Barely a rumour' : avg>-34 ? 'Watched wherever you go' : 'The town locks its doors' };
}

export const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
export function attitudeWord(npc) {
  return npc.attitude>45?'adores you':npc.attitude>20?'likes you':npc.attitude>-5?'is sizing you up'
    :npc.attitude>-35?'does not trust you':'would chase you with a broom';
}
