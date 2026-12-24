// render.js — Bramblewick drawn alive: wind combing the grass, pollen on
// the air, laundry and chimney smoke, a river that glints, and twelve
// neighbours whose faces (and speech bubbles) give the game away.

import { G, dist } from './state.js';
import { BUILDINGS, PROPS, WORLD } from './data.js';
import { VEHICLES } from './actions.js';

// Deterministic scatter so the town looks the same for everyone.
let seed = 1234567;
const rnd = ()=>{ seed=(seed*1103515245+12345)%2147483648; return seed/2147483648; };
const GRASS=[], FLOWERS=[], TREES=[], ROCKS=[];
for (let i=0;i<3200;i++) GRASS.push([rnd()*WORLD.w, rnd()*WORLD.h, rnd()*6.28]);
for (let i=0;i<800;i++) FLOWERS.push([rnd()*WORLD.w, rnd()*WORLD.h, ['#fff3b0','#ffb7c5','#ffffff','#cdb4db'][i%4], rnd()*6.28]);
for (let i=0;i<190;i++) {
  const x=80+rnd()*(WORLD.w-160), y=80+rnd()*(WORLD.h-160);
  if (dist(x,y,1300,850)<360 || (x>800&&x<1880&&y>280&&y<1380)) continue;
  TREES.push([x,y,0.55+rnd()*0.45,rnd()*6.28]);
}
for (let i=0;i<70;i++) ROCKS.push([rnd()*WORLD.w,rnd()*WORLD.h,6+rnd()*16]);
const POLLEN = Array.from({length:90},(_,i)=>({x:rnd(),y:rnd(),s:0.4+rnd(),p:rnd()*6.28}));

const ROADS = [
  [[430,850],[820,850],[1300,850],[1750,880],[2060,900]],
  [[1300,850],[1300,640],[1300,470]],
  [[1300,850],[1300,1040],[1310,1180]],
  [[820,850],[820,1140],[880,1310]],
  [[1300,640],[1030,640],[760,520],[700,400]],
  [[1300,640],[1620,630],[1950,700],[2200,720]],
  [[2060,900],[2060,1180],[2050,1300]],
  [[430,850],[520,1080],[620,1300]],
  [[1750,880],[2050,600],[2330,400]],
];

export function view(W,H){ const s=G.cam.zoom; return {s, x:G.cam.x-W/2/s, y:G.cam.y-H/2/s, w:W/s, h:H/s}; }

export function drawWorld(ctx,W,H) {
  const v=view(W,H), t=G.time;
  ctx.fillStyle='#79a85b'; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.scale(v.s,v.s); ctx.translate(-v.x,-v.y);
  const inView=(x,y,m=120)=>x>v.x-m&&x<v.x+v.w+m&&y>v.y-m&&y<v.y+v.h+m;

  // meadows, fields, plaza
  patch(ctx,500,350,700,420,'#86b364'); patch(ctx,2100,350,760,460,'#8fbc67');
  patch(ctx,600,1350,900,480,'#7cab58'); patch(ctx,2150,1350,700,420,'#84b262');
  field(ctx,1820,240,520,300); field(ctx,240,1180,420,300);
  ctx.fillStyle='#e8d8ae'; circle(ctx,1300,850,205);
  ctx.strokeStyle='#d9c48f'; ctx.lineWidth=3;
  for(let r=45;r<205;r+=40){ctx.beginPath();ctx.arc(1300,850,r,0,6.29);ctx.stroke();}
  for(let i=0;i<24;i++){const a=i/24*6.28;line(ctx,1300+Math.cos(a)*40,850+Math.sin(a)*40,1300+Math.cos(a)*200,850+Math.sin(a)*200);}

  // river, bridge, pond
  ctx.strokeStyle='#5ea8c9'; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(330,-40);
  ctx.bezierCurveTo(470,350,350,650,430,900); ctx.bezierCurveTo(500,1150,380,1450,460,1760);
  ctx.lineWidth=118; ctx.stroke();
  ctx.strokeStyle='#8fd0e8'; ctx.lineWidth=70; ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=3;
  for(let i=0;i<26;i++){const y=(i*137+t*26)%1700,x=400+Math.sin(y*0.01)*38;line(ctx,x-26,y,x+26,y);}
  ctx.fillStyle='#b08968'; rr(ctx,330,812,210,76,10); ctx.fill();
  ctx.strokeStyle='#7f5539'; ctx.lineWidth=4;
  for(let x=345;x<535;x+=24) line(ctx,x,814,x,886);
  ctx.fillStyle='#6fb7d6'; ellipse(ctx,2050,1360,300,150);
  ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=3;
  for(let i=0;i<7;i++){ctx.beginPath();ctx.ellipse(2050,1360,60+i*34+Math.sin(t*2+i)*5,28+i*16,0,0,6.29);ctx.stroke();}

  // roads — the route across the world, worn by twelve pairs of feet
  for(const road of ROADS){
    ctx.strokeStyle='#e3cf9f'; ctx.lineWidth=54; ctx.lineJoin='round';
    ctx.beginPath(); road.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke();
    ctx.strokeStyle='#d6bd84'; ctx.lineWidth=40; ctx.stroke();
  }
  if (G.routeOn) drawRoute(ctx,t);

  // grass that the wind combs, flowers nodding in it
  const gust = Math.sin(t*0.7)*0.5+Math.sin(t*1.9)*0.25; G.wind=gust;
  ctx.lineWidth=2.4;
  for(const [x,y,p] of GRASS){ if(!inView(x,y,30)) continue;
    const sway=Math.sin(t*2.4+p+x*0.012)*(4+gust*7);
    ctx.strokeStyle = (x+y)%3<1.5?'#5d9247':'#6da454';
    ctx.beginPath(); ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+sway*0.4,y-9,x+sway,y-17); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+5,y); ctx.quadraticCurveTo(x+5+sway*0.3,y-7,x+8+sway*0.8,y-13); ctx.stroke();
  }
  for(const [x,y,c,p] of FLOWERS){ if(!inView(x,y,30)) continue;
    const sway=Math.sin(t*2.2+p)*(3+gust*5);
    ctx.strokeStyle='#4e7d3a'; ctx.lineWidth=1.6; line(ctx,x,y,x+sway,y-10);
    ctx.fillStyle=c; circle(ctx,x+sway,y-12,4.2);
    ctx.fillStyle='#f4a261'; circle(ctx,x+sway,y-12,1.8);
  }
  ctx.fillStyle='#9a958c';
  for(const [x,y,r] of ROCKS) if(inView(x,y)) { ellipse(ctx,x,y,r,r*0.62); }

  // everything standing up, sorted so the town overlaps like a real place
  const ents=[];
  for(const b of BUILDINGS) ents.push({y:b.y+b.h, fn:()=>drawBuilding(ctx,b,t)});
  for(const [x,y,s,p] of TREES) if(inView(x,y,160)) ents.push({y, fn:()=>drawTree(ctx,x,y,s,p,t,gust)});
  for(const pr of PROPS) ents.push({y:pr.y, fn:()=>drawProp(ctx,pr,t)});
  for(const th of G.things) if(!th.taken) ents.push({y:th.y, fn:()=>drawThing(ctx,th,t)});
  for(const veh of VEHICLES) if(G.player.ride!==veh) ents.push({y:veh.y, fn:()=>drawVehicle(ctx,veh)});
  for(const n of G.npcs) ents.push({y:n.y, fn:()=>drawPerson(ctx,n.x,n.y,n.colour,n.hair,n.face,n.walk,n.name,n,t)});
  if (G.cat) ents.push({y:G.cat.y, fn:()=>drawCat(ctx,G.cat.x,G.cat.y,t)});
  if (G.goose) ents.push({y:G.goose.y, fn:()=>drawGoose(ctx,G.goose.x,G.goose.y,t)});
  const p=G.player;
  ents.push({y:p.y+1, fn:()=>{
    if(p.ride) drawVehicle(ctx,{...p.ride,x:p.x,y:p.y+16});
    drawPerson(ctx,p.x,p.y,'#0f766e','#3b2314',p.face,p.walk,'You',null,t,true);
  }});
  ents.sort((a,b)=>a.y-b.y).forEach(e=>e.fn());

  drawLaundry(ctx,t,gust);
  drawBirds(ctx,t,v);
  // speech bubbles above the sorting, where they can be read
  for(const n of G.npcs) if(n.bubbleT>0 && n.bubble) bubble(ctx,n.x,n.y-86,n.bubble);
  ctx.restore();

  drawAir(ctx,W,H,t,gust);
  // dusk settles toward the festival
  const dusk = Math.max(0,(G.clock-15.5)/2.5);
  if (dusk>0){ ctx.fillStyle=`rgba(64,38,92,${Math.min(0.34,dusk*0.34)})`; ctx.fillRect(0,0,W,H); }
  if (G.rain>0){ ctx.strokeStyle='rgba(190,225,255,.65)'; ctx.lineWidth=2;
    for(let i=0;i<130;i++){const x=(i*97+t*420)%W,y=(i*61+t*760)%H;line(ctx,x,y,x-7,y+22);} }
  const vg=ctx.createRadialGradient(W/2,H/2,H*0.42,W/2,H/2,H*0.95);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(20,40,20,.28)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
}

function drawRoute(ctx,t){
  const p=G.player, target=G.pin||{x:1300,y:545};
  ctx.save(); ctx.strokeStyle='rgba(255,209,102,.9)'; ctx.lineWidth=5;
  ctx.setLineDash([2,16]); ctx.lineDashOffset=-t*36; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(p.x,p.y-8);
  ctx.quadraticCurveTo((p.x+target.x)/2, Math.min(p.y,target.y)-70, target.x,target.y); ctx.stroke();
  ctx.setLineDash([]); ctx.fillStyle='#ffd166';
  ctx.beginPath(); ctx.arc(target.x,target.y-16+Math.sin(t*3)*4,9,0,6.29); ctx.fill();
  ctx.restore();
}

function drawBuilding(ctx,b,t){
  shadow(ctx,b.x+b.w/2,b.y+b.h+8,b.w*0.56,16);
  ctx.fillStyle=b.wall; rr(ctx,b.x,b.y+34,b.w,b.h-34,8); ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.08)'; rr(ctx,b.x,b.y+b.h-26,b.w,26,8); ctx.fill();
  // roof
  ctx.fillStyle=b.roof; ctx.beginPath();
  ctx.moveTo(b.x-16,b.y+44); ctx.lineTo(b.x+b.w/2,b.y-(b.tower?26:34)); ctx.lineTo(b.x+b.w+16,b.y+44);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.16)'; ctx.lineWidth=3;
  for(let i=1;i<5;i++){const y=b.y+44-i*15; line(ctx,b.x-8+i*8,y,b.x+b.w+8-i*8,y);}
  if (b.mill){ // sails turning in the same wind that bends the grass
    ctx.save(); ctx.translate(b.x+b.w/2,b.y+8); ctx.rotate(t*0.55);
    ctx.fillStyle='#fff7e0';
    for(let i=0;i<4;i++){ctx.rotate(Math.PI/2); ctx.beginPath();
      ctx.moveTo(0,0); ctx.lineTo(16,-86); ctx.lineTo(40,-80); ctx.lineTo(10,0); ctx.fill();}
    ctx.restore(); ctx.fillStyle='#7f5539'; circle(ctx,b.x+b.w/2,b.y+8,10);
  }
  if (b.tower){ // the festival clock, honest about the hour
    ctx.fillStyle='#fffaf0'; circle(ctx,b.x+b.w/2,b.y+58,30);
    ctx.strokeStyle='#355070'; ctx.lineWidth=4; ctx.beginPath();ctx.arc(b.x+b.w/2,b.y+58,30,0,6.29);ctx.stroke();
    const ha=(G.clock%12)/12*6.283-1.57, ma=(G.clock%1)*6.283-1.57;
    ctx.lineWidth=5; line(ctx,b.x+b.w/2,b.y+58,b.x+b.w/2+Math.cos(ha)*16,b.y+58+Math.sin(ha)*16);
    ctx.lineWidth=3; line(ctx,b.x+b.w/2,b.y+58,b.x+b.w/2+Math.cos(ma)*23,b.y+58+Math.sin(ma)*23);
  }
  // door, windows, sign, chimney smoke
  ctx.fillStyle='#7f5539'; rr(ctx,b.x+b.w/2-17,b.y+b.h-58,34,58,14); ctx.fill();
  ctx.fillStyle='#ffd166'; circle(ctx,b.x+b.w/2+9,b.y+b.h-28,3.4);
  for(const wx of [b.x+26,b.x+b.w-58]){
    ctx.fillStyle=G.clock>16.4?'#ffe29a':'#bfe3f2'; rr(ctx,wx,b.y+62,32,36,5); ctx.fill();
    ctx.strokeStyle='#7f5539'; ctx.lineWidth=3; ctx.strokeRect(wx,b.y+62,32,36);
    line(ctx,wx+16,b.y+62,wx+16,b.y+98);
    ctx.fillStyle='#e07a5f'; rr(ctx,wx-3,b.y+98,38,10,4); ctx.fill(); // flower box
  }
  ctx.font='25px serif'; ctx.textAlign='center';
  ctx.fillText(b.sign,b.x+b.w/2,b.y+30);
  label(ctx,b.name,b.x+b.w/2,b.y+b.h+26,15,'rgba(43,45,66,.92)');
  const sx=b.x+b.w-30;
  for(let i=0;i<4;i++){const ph=(t*0.35+i/4)%1;
    ctx.fillStyle=`rgba(255,255,255,${0.5*(1-ph)})`;
    circle(ctx,sx+Math.sin(ph*7+i)*8+ph*26,b.y-26-ph*64,7+ph*15);}
}

function drawTree(ctx,x,y,s,p,t,gust){
  shadow(ctx,x,y+8,34*s,10*s);
  ctx.fillStyle='#7f5539'; rr(ctx,x-6*s,y-44*s,12*s,48*s,5); ctx.fill();
  const sway=Math.sin(t*1.6+p)*(2.5+gust*4)*s;
  const greens=['#4e7d3a','#5d9247','#6da454','#86b364'];
  [[0,-86,46],[-34,-62,34],[34,-62,34],[0,-52,38]].forEach(([dx,dy,r],i)=>{
    ctx.fillStyle=greens[i%4]; circle(ctx,x+dx*s+sway*(1+i*0.22),y+dy*s,r*s);});
  ctx.fillStyle='rgba(255,255,255,.16)'; circle(ctx,x-16*s+sway,y-96*s,20*s);
}
function drawProp(ctx,pr,t){
  shadow(ctx,pr.x,pr.y+8,26,8);
  if(pr.id==='fountain'){
    ctx.fillStyle='#cbd5e1'; circle(ctx,pr.x,pr.y,52);
    ctx.fillStyle='#7cc4e4'; circle(ctx,pr.x,pr.y,42);
    ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=3;
    for(let i=0;i<8;i++){const a=i/8*6.28+t*0.8;
      ctx.beginPath();ctx.moveTo(pr.x,pr.y-34);
      ctx.quadraticCurveTo(pr.x+Math.cos(a)*26,pr.y-52,pr.x+Math.cos(a)*40,pr.y-4);ctx.stroke();}
    ctx.fillStyle='#94a3b8'; rr(ctx,pr.x-8,pr.y-42,16,42,6);ctx.fill();
  } else if(pr.id==='board'){
    ctx.fillStyle='#7f5539'; rr(ctx,pr.x-42,pr.y-62,84,64,6);ctx.fill();
    ctx.fillStyle='#f6e7c8'; rr(ctx,pr.x-34,pr.y-54,68,48,4);ctx.fill();
    ctx.fillStyle='#b56576';
    for(let i=0;i<5;i++) circle(ctx,pr.x-22+(i%3)*22,pr.y-40+Math.floor(i/3)*22,4);
  } else if(pr.id==='stall'){
    ctx.fillStyle='#a9714b'; rr(ctx,pr.x-66,pr.y-24,132,34,6);ctx.fill();
    for(let i=0;i<6;i++){ctx.fillStyle=i%2?'#f28482':'#fff3e0';
      ctx.beginPath();ctx.moveTo(pr.x-76+i*26,pr.y-58);ctx.lineTo(pr.x-63+i*26,pr.y-88);
      ctx.lineTo(pr.x-50+i*26,pr.y-58);ctx.fill();}
    ctx.font='24px serif';ctx.textAlign='center';
    ctx.fillText('🧭 👛 🍯 🧀',pr.x,pr.y+2);
  } else {
    ctx.font='34px serif'; ctx.textAlign='center';
    ctx.fillText(pr.icon,pr.x,pr.y+Math.sin(t*2+pr.x)*1.5);
  }
  if (dist(pr.x,pr.y,G.player.x,G.player.y)<210)
    label(ctx,pr.name,pr.x,pr.y+34,14,'rgba(43,45,66,.85)');
}
function drawThing(ctx,th,t){
  const bob=Math.sin(t*3+th.id)*3;
  ctx.fillStyle='rgba(255,250,220,.92)'; circle(ctx,th.x,th.y+bob,17);
  ctx.strokeStyle=th.owner?'#e0a458':'#8fbc67'; ctx.lineWidth=2.4;
  ctx.beginPath();ctx.arc(th.x,th.y+bob,17,0,6.29);ctx.stroke();
  ctx.font='20px serif'; ctx.textAlign='center'; ctx.fillText(th.icon,th.x,th.y+7+bob);
  ctx.fillStyle=`rgba(255,209,102,${0.5+Math.sin(t*5+th.id)*0.4})`;
  ctx.font='13px serif'; ctx.fillText('✦',th.x+16,th.y-12+bob);
}
function drawVehicle(ctx,v){
  shadow(ctx,v.x,v.y+12,34,9);
  ctx.font='40px serif'; ctx.textAlign='center'; ctx.fillText(v.icon,v.x,v.y+12);
}
function drawPerson(ctx,x,y,colour,hair,face,walk,name,npc,t,isPlayer=false){
  const moving = npc ? dist(npc.x,npc.y,npc.tx,npc.ty)>14 : G.player.moving;
  const bob = moving ? Math.abs(Math.sin(walk))*4 : Math.sin(t*2+x)*1.2;
  shadow(ctx,x,y+16,22,7);
  // cloak / dress, swinging with the walk
  const sway = moving ? Math.sin(walk)*4 : Math.sin(t*1.8+x*0.05)*2;
  ctx.fillStyle=colour; ctx.beginPath();
  ctx.moveTo(x-15,y+16); ctx.quadraticCurveTo(x-13+sway,y-16,x,y-24);
  ctx.quadraticCurveTo(x+13+sway,y-16,x+15,y+16);
  ctx.quadraticCurveTo(x,y+22,x-15,y+16); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.85)'; rr(ctx,x-13,y-2,26,7,3); ctx.fill(); // sash
  if(isPlayer){ ctx.fillStyle='#b08968'; rr(ctx,x+10,y-8-bob*0.3,15,18,5); ctx.fill(); } // satchel
  // head, hair, face
  ctx.fillStyle='#f2c49b'; circle(ctx,x,y-36-bob,14);
  ctx.fillStyle=hair; ctx.beginPath(); ctx.arc(x,y-40-bob,14.5,Math.PI*0.95,Math.PI*2.05); ctx.fill();
  rr(ctx,x-14,y-42-bob,6,20,3); ctx.fill(); rr(ctx,x+8,y-42-bob,6,20,3); ctx.fill();
  ctx.fillStyle='#2b2d42';
  circle(ctx,x+face*4-4,y-35-bob,1.9); circle(ctx,x+face*4+4,y-35-bob,1.9);
  ctx.strokeStyle='#2b2d42'; ctx.lineWidth=1.8; ctx.beginPath();
  const mood = npc? npc.attitude : 30;
  if(mood<-20) ctx.arc(x+face*4,y-24-bob,5,Math.PI*1.15,Math.PI*1.85);
  else ctx.arc(x+face*4,y-31-bob,5,Math.PI*0.15,Math.PI*0.85);
  ctx.stroke();
  if(npc && npc.attitude<-34){ ctx.font='16px serif';ctx.textAlign='center';ctx.fillText('👀',x+20,y-52-bob); }
  if(npc && npc.attitude>42){ ctx.font='15px serif';ctx.textAlign='center';ctx.fillText('♥',x+20,y-52-bob); }
  if(isPlayer || dist(x,y,G.player.x,G.player.y)<320)
    label(ctx,name,x,y+38,15,isPlayer?'#0f766e':'rgba(43,45,66,.92)');
}
function drawCat(ctx,x,y,t){
  shadow(ctx,x,y+8,18,6); ctx.font='30px serif';ctx.textAlign='center';
  ctx.fillText('🐈',x,y+6+Math.sin(t*6)*1.5);
}
function drawGoose(ctx,x,y,t){
  shadow(ctx,x,y+8,20,6); ctx.font='36px serif';ctx.textAlign='center';
  ctx.fillText('🪿',x,y+8+Math.abs(Math.sin(t*9))*4);
  label(ctx,'HONK',x,y-34,15,'#b91c1c');
}
// Washing strung between the inn and Wren's cottage, snapping in the wind.
function drawLaundry(ctx,t,gust){
  const x1=1425,y1=1085,x2=1560,y2=1175;
  ctx.strokeStyle='rgba(90,70,50,.7)';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(x1,y1);
  ctx.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+26,x2,y2);ctx.stroke();
  const cols=['#f28482','#fff3e0','#90caf9','#f9c74f','#b7e4c7'];
  for(let i=0;i<5;i++){
    const f=0.12+i*0.19, x=x1+(x2-x1)*f, y=y1+(y2-y1)*f+Math.sin(f*Math.PI)*24;
    const flap=Math.sin(t*5+i*1.7)*(4+gust*7);
    ctx.fillStyle=cols[i];ctx.beginPath();
    ctx.moveTo(x-15,y);ctx.lineTo(x+15,y+3);
    ctx.lineTo(x+13+flap,y+34);ctx.lineTo(x-13+flap*0.6,y+32);ctx.closePath();ctx.fill();
  }
}
// A loose flock crosses the town now and then, gossiping in bird.
function drawBirds(ctx,t,v){
  const cycle=(t%47)/47;
  if(cycle>0.42)return;
  const bx=v.x-120+cycle/0.42*(v.w+240), by=v.y+90+Math.sin(t*0.9)*26;
  ctx.strokeStyle='rgba(43,45,66,.75)';ctx.lineWidth=2.6;ctx.lineCap='round';
  for(let i=0;i<7;i++){
    const x=bx-(i%4)*44-Math.floor(i/4)*22, y=by+((i*37)%56)-26;
    const flap=Math.sin(t*9+i*1.3)*6;
    ctx.beginPath();ctx.moveTo(x-11,y+flap);ctx.quadraticCurveTo(x,y-5,x+2,y);
    ctx.quadraticCurveTo(x+6,y-5,x+14,y+flap);ctx.stroke();
  }
}
function bubble(ctx,x,y,text){
  ctx.font='600 16px Georgia,serif';
  const words=text.split(' '), lines=[]; let cur='';
  for(const w of words){ if((cur+' '+w).length>34){lines.push(cur);cur=w;} else cur=cur?cur+' '+w:w; }
  lines.push(cur);
  const w=Math.max(...lines.map(l=>ctx.measureText(l).width))+24, h=lines.length*21+16;
  ctx.fillStyle='rgba(255,252,240,.96)'; rr(ctx,x-w/2,y-h,w,h,12); ctx.fill();
  ctx.beginPath();ctx.moveTo(x-8,y-2);ctx.lineTo(x+8,y-2);ctx.lineTo(x,y+12);ctx.fill();
  ctx.fillStyle='#2b2d42'; ctx.textAlign='center';
  lines.forEach((l,i)=>ctx.fillText(l,x,y-h+24+i*21));
}
// pollen and petals riding the same wind through the air
function drawAir(ctx,W,H,t,gust){
  for(const p of POLLEN){
    const x=((p.x + t*0.012*p.s + gust*0.01)%1)*W;
    const y=((p.y + Math.sin(t*p.s+p.p)*0.02 + t*0.004*p.s)%1)*H;
    ctx.fillStyle=`rgba(255,244,180,${0.35+0.3*Math.sin(t*2+p.p)})`;
    circle(ctx,x,y,2.2*p.s);
  }
  ctx.fillStyle='rgba(255,183,197,.75)';
  for(let i=0;i<22;i++){
    const x=((i*0.173+t*0.02*(1+i%3*0.3))%1)*W, y=((i*0.311+t*0.013)%1)*H;
    ctx.save();ctx.translate(x,y);ctx.rotate(t*2+i);
    ctx.beginPath();ctx.ellipse(0,0,6,3.4,0,0,6.29);ctx.fill();ctx.restore();
  }
}
function shadow(ctx,x,y,rx,ry){ctx.fillStyle='rgba(30,50,25,.22)';ellipse(ctx,x,y,rx,ry);}
function patch(ctx,x,y,w,h,c){ctx.fillStyle=c;ellipse(ctx,x,y,w/2,h/2);}
function field(ctx,x,y,w,h){
  ctx.fillStyle='#c9a959'; rr(ctx,x,y,w,h,18);ctx.fill();
  ctx.strokeStyle='#a98842';ctx.lineWidth=5;
  for(let i=18;i<w;i+=34) line(ctx,x+i,y+8,x+i-24,y+h-8);
}
export function label(ctx,text,x,y,size=15,colour='#2b2d42'){
  ctx.font=`700 ${size}px Georgia,serif`; ctx.textAlign='center';
  const w=ctx.measureText(text).width+16;
  ctx.fillStyle='rgba(255,252,240,.88)'; rr(ctx,x-w/2,y-size-4,w,size+11,8);ctx.fill();
  ctx.fillStyle=colour; ctx.fillText(text,x,y+2);
}
export function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
export function circle(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,6.29);ctx.fill();}
export function ellipse(ctx,x,y,rx,ry){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,6.29);ctx.fill();}
export function line(ctx,x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
