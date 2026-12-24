// main.js — the loop that keeps Bramblewick alive: keyboard and mouse,
// a camera that breathes, a day that ends at the festival bell, and
// gossip that never stops moving even when you stand still.

import { G, resetWorld, dist, clamp, toast, banner, gossipTick } from './state.js';
import { BUILDINGS, WORLD } from './data.js';
import { drawWorld } from './render.js';
import { drawHud } from './hud.js';
import { updateNpcs, nearestInteract, doInteract, roadEvents, checkDiscoveries,
  dialogueChoices, tradeChoices, closeDialogue, resetVehicles } from './actions.js';
import { initAudio, musicTick, sfx } from './audio.js';
import { applyShot, runSelftest } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let W=1280, H=720;
function resize(){
  const dpr = Math.min(1.5, window.devicePixelRatio||1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W*dpr; canvas.height = H*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
window.addEventListener('resize', resize); resize();

G.hooks.start = ()=>{ initAudio(); resetWorld(); resetVehicles(); G.mode='play';
  banner('✦ Bramblewick — population 12, plus you');
  toast('WASD to walk. Talk to Marta at the bakery — or steal her spoon and see how fast word travels.',7); };
G.hooks.nextDay = ()=>{ G.day++; G.clock=9; G.festivalDone=false; G.mode='play';
  banner(`☀️ Day ${G.day} in Bramblewick`);
  toast('A new day. Same memories. That is the whole game.',6); };
G.hooks.tradeChoices = tradeChoices;

const keys = {};
window.addEventListener('keydown', e=>{
  const k = e.key.toLowerCase(); keys[k]=true; initAudio();
  if ([' ','arrowup','arrowdown'].includes(k)) e.preventDefault();
  if (G.mode==='title' && (k==='enter'||k===' ')) return G.hooks.start();
  if (G.mode==='ending' && k==='enter') return G.hooks.nextDay();
  if (G.overlay==='dialogue' && /^[1-9]$/.test(k)) {
    const list = G.dialogue.trade ? tradeChoices() : dialogueChoices();
    list[Number(k)-1]?.fn(); return;
  }
  if (k==='escape') { G.overlay=null; G.dialogue=null; return; }
  if (k==='e' || k===' ') {
    if (G.overlay==='board') { G.overlay=null; return; }
    if (!G.overlay) doInteract();
  }
  if (k==='i'||k==='tab') { e.preventDefault(); G.overlay = G.overlay==='inventory'?null:'inventory'; }
  if (k==='m') G.overlay = G.overlay==='map'?null:'map';
  if (k==='q') { G.routeOn=!G.routeOn; toast(G.routeOn?'Route shown. The town still prefers you look around.':'Route hidden. Navigate by landmarks and gossip.'); }
  if (k==='n') { G.muted=!G.muted; toast(G.muted?'Sound off. The gossip continues silently.':'Sound on.'); }
});
window.addEventListener('keyup', e=>{ keys[e.key.toLowerCase()]=false; });
window.addEventListener('wheel', e=>{
  G.cam.zoom = clamp(G.cam.zoom * (e.deltaY<0?1.1:0.9), 0.42, 1.5);
},{passive:true});

canvas.addEventListener('pointerdown', e=>{
  initAudio();
  const mx=e.clientX, my=e.clientY;
  for (const r of [...(G.uiRects||[])].reverse())
    if (mx>=r.x&&mx<=r.x+r.w&&my>=r.y&&my<=r.y+r.h) return r.fn();
  if (G.mode!=='play' || G.overlay) return;
  // click the world: walk there; click something near you: use it
  const wx = G.cam.x + (mx-W/2)/G.cam.zoom, wy = G.cam.y + (my-H/2)/G.cam.zoom;
  G.pin = {x:clamp(wx,40,WORLD.w-40), y:clamp(wy,40,WORLD.h-40)};
  if (G.near && dist(wx,wy,nearPos().x,nearPos().y)<90) return doInteract();
  G.player.target = G.pin;
});
function nearPos(){
  const n=G.near; if(!n) return {x:-999,y:-999};
  return n.npc||n.thing||n.prop||n.vehicle;
}

function collide(p){
  p.x=clamp(p.x,36,WORLD.w-36); p.y=clamp(p.y,50,WORLD.h-30);
  for(const b of BUILDINGS){
    const pad=10;
    if(p.x>b.x-pad&&p.x<b.x+b.w+pad&&p.y>b.y+26&&p.y<b.y+b.h+pad){
      const dl=p.x-(b.x-pad), dr=(b.x+b.w+pad)-p.x, dt2=p.y-(b.y+26), db=(b.y+b.h+pad)-p.y;
      const m=Math.min(dl,dr,dt2,db);
      if(m===dl)p.x=b.x-pad; else if(m===dr)p.x=b.x+b.w+pad;
      else if(m===dt2)p.y=b.y+26; else p.y=b.y+b.h+pad;
    }
  }
  // the river is crossable at the bridge, or by boat on the pond
  if(!G.player.ride && p.x>345&&p.x<505&&!(p.y>795&&p.y<905))
    p.x = p.x<425?345:505;
}

let stepT=0;
function update(dt){
  G.time+=dt;
  if(G.toastT>0)G.toastT-=dt;
  if(G.bannerT>0)G.bannerT-=dt;
  if(G.mode!=='play' || G.shot) return; // screenshot scenes hold still
  // a day: 09:00 to the 18:00 festival bell, about seven minutes
  if(!G.shot){
    G.clock += dt/45;
    if(G.clock>=18 && !G.festivalDone){
      G.festivalDone=true; G.mode='ending'; G.overlay=null; sfx.bell();
    }
  }
  const p=G.player;
  let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
  let dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  if(dx||dy) p.target=null;
  else if(p.target){
    const d=dist(p.x,p.y,p.target.x,p.target.y);
    if(d<16) p.target=null;
    else { dx=(p.target.x-p.x)/d; dy=(p.target.y-p.y)/d; }
  }
  const run = keys.shift && G.energy>2;
  const speed = p.ride ? (p.ride.id==='bike'?430:250) : run?330:205;
  p.moving = !!(dx||dy) && !G.overlay;
  if(p.moving){
    const m=Math.hypot(dx,dy);
    p.x+=dx/m*speed*dt; p.y+=dy/m*speed*dt;
    p.face = dx<0?-1:dx>0?1:p.face;
    p.walk += dt*(run||p.ride?13:9);
    if(run) G.energy=clamp(G.energy-dt*3.2,0,100);
    stepT-=dt; if(stepT<=0&&!p.ride){stepT=run?0.26:0.38;sfx.step();}
    collide(p);
  }
  G.energy=clamp(G.energy+dt*0.55,0,100);
  // camera follows with a little lookahead
  const tx=p.x+(dx*70), ty=p.y-30+(dy*40);
  G.cam.x += (tx-G.cam.x)*Math.min(1,dt*4.2);
  G.cam.y += (ty-G.cam.y)*Math.min(1,dt*4.2);
  G.cam.x=clamp(G.cam.x,W/2/G.cam.zoom-160,WORLD.w-W/2/G.cam.zoom+160);
  G.cam.y=clamp(G.cam.y,H/2/G.cam.zoom-140,WORLD.h-H/2/G.cam.zoom+140);

  updateNpcs(dt); gossipTick(dt); checkDiscoveries(); roadEvents(dt);
  G.near = G.overlay? null : nearestInteract();
  G.prompt = p.ride ? `Get off ${p.ride.name}` : G.near?.label ?? null;
  musicTick(dt);
}

let last=performance.now();
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  update(dt);
  drawWorld(ctx,W,H);
  drawHud(ctx,W,H);
  requestAnimationFrame(frame);
}

const params=new URLSearchParams(location.search);
if(params.has('shot')) applyShot(Number(params.get('shot'))||1);
if(params.has('selftest')) runSelftest();
requestAnimationFrame(frame);
