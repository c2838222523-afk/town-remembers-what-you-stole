// hud.js — everything the town tells you at a glance: the task, the clock
// to the festival, your reputation, the minimap, dialogue with receipts,
// your bag of (possibly stolen) things, and the full map of Bramblewick.

import { G, reputation, attitudeWord, npcById } from './state.js';
import { LANDMARKS, WORLD } from './data.js';
import { dialogueChoices, tradeChoices, bagThings, useThing, removeFromBag } from './actions.js';
import { rr, circle, label } from './render.js';

export function currentTask() {
  const d=G.deeds, rep=reputation();
  if (G.festivalDone) return 'A new day in Bramblewick. The town still remembers — choose who you are today.';
  if (!G.rumours.length) return 'Meet the neighbours — or rob them blind. Either way, the town will remember. Festival bell at dusk.';
  if (d.stolen>0 && d.returned===0) return 'Word is spreading. Return something, gift something — or lean in and become the legend.';
  if (rep.known<8) return `Only ${rep.known} of 12 neighbours have an opinion of you yet. Wander. Notice things. Be noticed.`;
  return 'The festival bell rings at dusk, and the town will say what it thinks of you. Make it a good story.';
}

export function drawHud(ctx,W,H) {
  G.uiRects = [];
  if (G.mode==='title') return drawTitle(ctx,W,H);
  if (G.mode==='ending') return drawEnding(ctx,W,H);

  // top bar: task, clock, coins, reputation
  panel(ctx,14,12,Math.min(620,W-330),74);
  ctx.fillStyle='#7c4a21'; ctx.font='800 15px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('✦ THE TOWN REMEMBERS WHAT YOU STOLE',30,36);
  ctx.fillStyle='#2b2d42'; ctx.font='16px Georgia,serif';
  wrap(ctx,currentTask(),30,58,Math.min(590,W-360),19,2);
  const rep=reputation();
  panel(ctx,W-306,12,292,74);
  ctx.fillStyle='#2b2d42'; ctx.font='700 17px Georgia,serif';
  const hh=Math.floor(G.clock), mm=Math.floor((G.clock%1)*60);
  ctx.fillText(`🕰️ Day ${G.day} · ${hh}:${String(mm).padStart(2,'0')}  🔔 dusk`,W-288,38);
  ctx.font='16px Georgia,serif';
  ctx.fillText(`🪙 ${G.coins}   🎒 ${G.bag.length}   ⚡ ${Math.round(G.energy)}`,W-288,62);
  ctx.fillStyle=rep.avg>10?'#2f7d32':rep.avg<-18?'#b91c1c':'#7c4a21';
  ctx.font='italic 700 15px Georgia,serif';
  ctx.fillText(`♥ ${rep.label} (${rep.known}/12 know)`,W-288,80);

  drawMinimap(ctx,W,H);

  // controls footer
  ctx.fillStyle='rgba(43,45,66,.72)'; rr(ctx,14,H-40,640,28,9); ctx.fill();
  ctx.fillStyle='#fff7e0'; ctx.font='600 14.5px Georgia,serif';
  ctx.fillText('WASD walk · Shift run · E interact / steal / talk · Click: go & use · I bag · M map · Q route · N sound',26,H-21);

  if (G.prompt && !G.overlay) {
    ctx.font='700 19px Georgia,serif';
    const w=ctx.measureText(G.prompt).width+44;
    ctx.fillStyle='rgba(43,45,66,.92)'; rr(ctx,W/2-w/2,H-104,w,42,13); ctx.fill();
    ctx.fillStyle='#ffd166'; ctx.textAlign='center';
    ctx.fillText('E — '+G.prompt,W/2,H-76); ctx.textAlign='left';
  }
  if (G.toastT>0 && G.toast) {
    ctx.font='600 17px Georgia,serif';
    const w=Math.min(W-120,ctx.measureText(G.toast).width+40);
    ctx.fillStyle='rgba(255,252,240,.95)'; rr(ctx,W/2-w/2,100,w,40,12); ctx.fill();
    ctx.strokeStyle='#d9a441'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='#2b2d42'; ctx.textAlign='center';
    ctx.fillText(fit(ctx,G.toast,w-28),W/2,126); ctx.textAlign='left';
  }
  if (G.bannerT>0 && G.banner) {
    ctx.font='800 40px Georgia,serif'; ctx.textAlign='center';
    ctx.fillStyle='rgba(43,45,66,.55)'; ctx.fillText(G.banner,W/2+3,H*0.24+3);
    ctx.fillStyle='#fff7e0'; ctx.fillText(G.banner,W/2,H*0.24); ctx.textAlign='left';
  }
  if (G.overlay==='dialogue') drawDialogue(ctx,W,H);
  if (G.overlay==='inventory') drawInventory(ctx,W,H);
  if (G.overlay==='map') drawMap(ctx,W,H);
  if (G.overlay==='board') drawBoard(ctx,W,H);
}

function drawMinimap(ctx,W,H){
  const mw=196,mh=128,x=W-mw-14,y=96;
  panel(ctx,x-6,y-6,mw+12,mh+30);
  ctx.save(); rr(ctx,x,y,mw,mh,9); ctx.clip();
  ctx.fillStyle='#8fbc67'; ctx.fillRect(x,y,mw,mh);
  const sx=mw/WORLD.w, sy=mh/WORLD.h;
  ctx.strokeStyle='#5ea8c9'; ctx.lineWidth=9;
  ctx.beginPath();ctx.moveTo(x+400*sx,y);ctx.bezierCurveTo(x+430*sx,y+mh*0.4,x+400*sx,y+mh*0.7,x+450*sx,y+mh);ctx.stroke();
  ctx.strokeStyle='#e3cf9f'; ctx.lineWidth=5;
  ctx.beginPath();ctx.moveTo(x+430*sx,y+850*sy);ctx.lineTo(x+1300*sx,y+850*sy);ctx.lineTo(x+2060*sx,y+900*sy);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+1300*sx,y+430*sy);ctx.lineTo(x+1300*sx,y+1180*sy);ctx.stroke();
  ctx.fillStyle='#6fb7d6'; ctx.beginPath();ctx.ellipse(x+2050*sx,y+1360*sy,24,12,0,0,6.29);ctx.fill();
  for(const [name,lx,ly] of LANDMARKS){ ctx.fillStyle='#7c4a21'; circle(ctx,x+lx*sx,y+ly*sy,3); }
  for(const n of G.npcs){ ctx.fillStyle=n.attitude<-25?'#d62828':n.attitude>30?'#2f7d32':'#f4a261';
    circle(ctx,x+n.x*sx,y+n.y*sy,3.6); }
  ctx.fillStyle='#0f766e'; circle(ctx,x+G.player.x*sx,y+G.player.y*sy,5.5);
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+G.player.x*sx,y+G.player.y*sy,5.5,0,6.29);ctx.stroke();
  ctx.restore();
  ctx.fillStyle='#7c4a21';ctx.font='700 13px Georgia,serif';
  ctx.fillText('BRAMBLEWICK',x,y+mh+18);
}

function drawDialogue(ctx,W,H){
  const d=G.dialogue, npc=d.npc;
  ctx.fillStyle='rgba(30,35,30,.35)'; ctx.fillRect(0,0,W,H);
  const bw=Math.min(860,W-60), bx=W/2-bw/2, by=H-348;
  panel(ctx,bx,by,bw,332);
  ctx.fillStyle=npc.colour; circle(ctx,bx+58,by+58,40);
  ctx.fillStyle='#f2c49b'; circle(ctx,bx+58,by+48,24);
  ctx.fillStyle=npc.hair; ctx.beginPath();ctx.arc(bx+58,by+42,25,Math.PI,6.29);ctx.fill();
  ctx.fillStyle='#2b2d42'; circle(ctx,bx+50,by+50,3); circle(ctx,bx+66,by+50,3);
  ctx.font='800 23px Georgia,serif'; ctx.fillStyle='#2b2d42';
  ctx.fillText(npc.name,bx+116,by+44);
  ctx.font='italic 600 16px Georgia,serif';
  ctx.fillStyle=npc.attitude>15?'#2f7d32':npc.attitude<-18?'#b91c1c':'#7c4a21';
  ctx.fillText(`${attitudeWord(npc)} · remembers ${npc.memory.length} thing${npc.memory.length===1?'':'s'} about you`,bx+116,by+68);
  ctx.fillStyle='#2b2d42'; ctx.font='20px Georgia,serif';
  wrap(ctx,'“'+d.line+'”',bx+116,by+102,bw-150,26,3);
  const choices = d.trade ? tradeChoices() : dialogueChoices();
  choices.slice(0,7).forEach((c,i)=>{
    const cx=bx+28+(i%2)*((bw-56)/2+8), cy=by+178+Math.floor(i/2)*38, cw=(bw-72)/2;
    ctx.fillStyle='#fff3d6'; rr(ctx,cx,cy,cw,32,10); ctx.fill();
    ctx.strokeStyle='#d9a441'; ctx.lineWidth=1.6; ctx.stroke();
    ctx.fillStyle='#2b2d42'; ctx.font='600 16.5px Georgia,serif';
    ctx.fillText(`${i+1}. ${fit(ctx,c.label,cw-20)}`,cx+12,cy+22);
    G.uiRects.push({x:cx,y:cy,w:cw,h:32,fn:c.fn});
  });
}

function drawInventory(ctx,W,H){
  ctx.fillStyle='rgba(30,35,30,.45)'; ctx.fillRect(0,0,W,H);
  const bw=680,bh=470,bx=W/2-bw/2,by=H/2-bh/2;
  panel(ctx,bx,by,bw,bh);
  ctx.fillStyle='#7c4a21';ctx.font='800 26px Georgia,serif';
  ctx.fillText('🎒 Your bag',bx+30,by+44);
  ctx.font='italic 16px Georgia,serif';ctx.fillStyle='#555';
  ctx.fillText('Click a thing to use it. Stolen goods are marked — their owners can tell.',bx+30,by+70);
  const things=bagThings();
  if(!things.length){ ctx.font='19px Georgia,serif';ctx.fillStyle='#2b2d42';
    ctx.fillText('Empty. The town is full of other people’s things, though…',bx+30,by+130); }
  things.slice(0,12).forEach((t,i)=>{
    const cx=bx+28+(i%2)*322, cy=by+92+Math.floor(i/2)*58;
    ctx.fillStyle=t.stolen?'#fde8e8':'#f3f8e8'; rr(ctx,cx,cy,308,50,11);ctx.fill();
    ctx.strokeStyle=t.stolen?'#d62828':'#90a955';ctx.lineWidth=1.8;ctx.stroke();
    ctx.font='26px serif';ctx.fillText(t.icon,cx+12,cy+35);
    ctx.fillStyle='#2b2d42';ctx.font='700 17px Georgia,serif';
    ctx.fillText(fit(ctx,t.name,180),cx+52,cy+24);
    ctx.font='14.5px Georgia,serif';ctx.fillStyle=t.stolen?'#b91c1c':'#555';
    ctx.fillText(t.stolen?`stolen from ${npcById(t.owner)?.name.split(' ')[0]} · ${t.value}🪙`:`yours · ${t.value}🪙 · ${t.kind}`,cx+52,cy+43);
    G.uiRects.push({x:cx,y:cy,w:308,h:50,fn:()=>{useThing(t);}});
    ctx.fillStyle='#888';ctx.font='700 15px Georgia,serif';ctx.fillText('drop',cx+262,cy+30);
    G.uiRects.push({x:cx+252,y:cy+8,w:50,h:34,fn:()=>{
      removeFromBag(t);t.taken=false;t.x=G.player.x+34;t.y=G.player.y+20;
      G.toast=`Dropped the ${t.name}. ${t.stolen?'Still stolen. Still remembered.':''}`;G.toastT=4;}});
  });
  ctx.fillStyle='#7c4a21';ctx.font='600 15px Georgia,serif';
  ctx.fillText('I / Esc to close · sell to Felix at the market stall, or gift things in conversation',bx+30,by+bh-22);
}

function drawMap(ctx,W,H){
  ctx.fillStyle='rgba(30,35,30,.5)';ctx.fillRect(0,0,W,H);
  const mh=Math.min(H-176,640),mw=mh*WORLD.w/WORLD.h,bx=W/2-mw/2,by=H/2-mh/2+8;
  panel(ctx,bx-14,by-46,mw+28,mh+86);
  ctx.fillStyle='#7c4a21';ctx.font='800 27px Georgia,serif';ctx.textAlign='center';
  ctx.fillText('🗺️ Bramblewick — twelve neighbours, no secrets',W/2,by-14);ctx.textAlign='left';
  ctx.save();rr(ctx,bx,by,mw,mh,12);ctx.clip();
  ctx.fillStyle='#8fbc67';ctx.fillRect(bx,by,mw,mh);
  const sx=mw/WORLD.w,sy=mh/WORLD.h;
  ctx.strokeStyle='#5ea8c9';ctx.lineWidth=34;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(bx+330*sx,by);ctx.bezierCurveTo(bx+470*sx,by+350*sy,bx+350*sx,by+650*sy,bx+430*sx,by+900*sy);
  ctx.bezierCurveTo(bx+500*sx,by+1150*sy,bx+380*sx,by+1450*sy,bx+460*sx,by+mh);ctx.stroke();
  ctx.fillStyle='#6fb7d6';ctx.beginPath();ctx.ellipse(bx+2050*sx,by+1360*sy,300*sx,150*sy,0,0,6.29);ctx.fill();
  ctx.strokeStyle='#e3cf9f';ctx.lineWidth=17;ctx.lineJoin='round';
  const roads=[[[430,850],[1300,850],[2060,900]],[[1300,430],[1300,1180]],[[820,850],[880,1310]],
    [[700,400],[1030,640],[1620,630],[2200,720]],[[2060,900],[2050,1300]],[[1750,880],[2330,400]]];
  for(const r of roads){ctx.beginPath();r.forEach(([x,y],i)=>i?ctx.lineTo(bx+x*sx,by+y*sy):ctx.moveTo(bx+x*sx,by+y*sy));ctx.stroke();}
  ctx.fillStyle='#e8d8ae';circle(ctx,bx+1300*sx,by+850*sy,205*sx);
  for(const [name,lx,ly] of LANDMARKS){
    ctx.fillStyle='#b91c1c';circle(ctx,bx+lx*sx,by+ly*sy,5);
    label(ctx,name,bx+lx*sx,by+ly*sy-14,16,'#2b2d42');
  }
  for(const n of G.npcs){ctx.fillStyle=n.attitude<-25?'#d62828':n.attitude>30?'#2f7d32':'#f4a261';
    circle(ctx,bx+n.x*sx,by+n.y*sy,6);}
  ctx.fillStyle='#0f766e';circle(ctx,bx+G.player.x*sx,by+G.player.y*sy,9);
  ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(bx+G.player.x*sx,by+G.player.y*sy,9,0,6.29);ctx.stroke();
  label(ctx,'YOU',bx+G.player.x*sx,by+G.player.y*sy+30,16,'#0f766e');
  ctx.restore();
  ctx.fillStyle='#555';ctx.font='italic 600 15.5px Georgia,serif';ctx.textAlign='center';
  ctx.fillText('No quest markers. Landmarks, neighbours, and your own eyes. M / Esc to close.',W/2,by+mh+30);
  ctx.textAlign='left';
}

function drawBoard(ctx,W,H){
  ctx.fillStyle='rgba(30,35,30,.45)';ctx.fillRect(0,0,W,H);
  const bw=700,bh=430,bx=W/2-bw/2,by=H/2-bh/2;
  ctx.fillStyle='#8a5a33';rr(ctx,bx-12,by-12,bw+24,bh+24,16);ctx.fill();
  ctx.fillStyle='#f6e7c8';rr(ctx,bx,by,bw,bh,12);ctx.fill();
  ctx.fillStyle='#7c4a21';ctx.font='800 28px Georgia,serif';ctx.textAlign='center';
  ctx.fillText('📌 THE NOTICE BOARD',W/2,by+48);
  ctx.font='italic 17px Georgia,serif';ctx.fillStyle='#555';
  ctx.fillText('Everything the town knows, pinned where everyone can read it.',W/2,by+76);
  ctx.textAlign='left';ctx.fillStyle='#2b2d42';ctx.font='19px Georgia,serif';
  G.boardLines.forEach((l,i)=>wrap(ctx,l,bx+44,by+126+i*42,bw-88,24,2));
  ctx.font='600 15px Georgia,serif';ctx.fillStyle='#7c4a21';
  ctx.fillText('E / Esc to step away',bx+44,by+bh-24);
}

function drawTitle(ctx,W,H){
  ctx.fillStyle='rgba(24,42,30,.42)';ctx.fillRect(0,0,W,H);
  const bw=Math.min(880,W-60),bx=W/2-bw/2,by=H/2-252;
  panel(ctx,bx,by,bw,504);
  ctx.textAlign='center';
  ctx.fillStyle='#7c4a21';ctx.font='800 21px Georgia,serif';
  ctx.fillText('✦  B R A M B L E W I C K  ✦',W/2,by+52);
  ctx.fillStyle='#2b2d42';ctx.font='900 52px Georgia,serif';
  wrap(ctx,'The Town Remembers What You Stole',W/2,by+112,bw-90,56,2,true);
  ctx.font='italic 600 20px Georgia,serif';ctx.fillStyle='#555';
  wrap(ctx,'12 neighbours who remember · 44 stealable things · 1 gossip mill · every deed travels',W/2,by+196,bw-110,27,2,true);
  ctx.font='19px Georgia,serif';ctx.fillStyle='#2b2d42';
  wrap(ctx,'Steal Marta’s spoon and by lunch the miller knows. Return it in person and that travels too. Lie, gift, trade, ring the bell — at dusk the festival says what the town thinks of you.',W/2,by+262,bw-130,27,3,true);
  ctx.font='700 17.5px Georgia,serif';ctx.fillStyle='#7c4a21';
  ctx.fillText('WASD walk · Shift run · E talk / steal / use · Click to go · I bag · M map',W/2,by+372);
  const btn={x:W/2-170,y:by+404,w:340,h:58};
  ctx.fillStyle='#0f766e';rr(ctx,btn.x,btn.y,btn.w,btn.h,16);ctx.fill();
  ctx.fillStyle='#fff7e0';ctx.font='800 24px Georgia,serif';
  ctx.fillText('▶  Arrive in Bramblewick',W/2,btn.y+38);
  G.uiRects.push({...btn,fn:()=>G.hooks.start?.()});
  ctx.textAlign='left';
}

function drawEnding(ctx,W,H){
  const rep=reputation(),d=G.deeds;
  ctx.fillStyle='rgba(43,30,66,.55)';ctx.fillRect(0,0,W,H);
  const bw=780,bx=W/2-bw/2,by=H/2-250;
  panel(ctx,bx,by,bw,500);
  ctx.textAlign='center';
  ctx.font='52px serif';ctx.fillText('🔔',W/2,by+72);
  ctx.fillStyle='#7c4a21';ctx.font='800 20px Georgia,serif';
  ctx.fillText('THE FESTIVAL BELL RINGS',W/2,by+112);
  ctx.fillStyle='#2b2d42';ctx.font='900 44px Georgia,serif';
  wrap(ctx,rep.label,W/2,by+168,bw-100,50,2,true);
  ctx.font='20px Georgia,serif';
  const verdict = rep.avg>25 ? 'They saved you a seat, a slice, and the good verse of Wren’s song.'
    : rep.avg>-12 ? 'Polite applause. A few raised eyebrows. Room to become someone here.'
    : 'Doors lock as you pass. Somewhere, a goose is told your name.';
  wrap(ctx,verdict,W/2,by+238,bw-140,28,2,true);
  ctx.font='700 19px Georgia,serif';ctx.fillStyle='#7c4a21';
  ctx.fillText(`stole ${d.stolen} · returned ${d.returned} · gifted ${d.gifts} · lied ${d.lies} · sold ${d.sold} · found ${d.found}`,W/2,by+318);
  ctx.font='italic 17px Georgia,serif';ctx.fillStyle='#555';
  wrap(ctx,G.rumours.length?('The town’s favourite story: '+G.rumours[G.rumours.length-1].text):'The town has no story about you. Yet.',W/2,by+356,bw-140,24,2,true);
  const btn={x:W/2-190,y:by+404,w:380,h:56};
  ctx.fillStyle='#0f766e';rr(ctx,btn.x,btn.y,btn.w,btn.h,16);ctx.fill();
  ctx.fillStyle='#fff7e0';ctx.font='800 22px Georgia,serif';
  ctx.fillText('▶  Stay another day (they remember)',W/2,btn.y+37);
  G.uiRects.push({...btn,fn:()=>G.hooks.nextDay?.()});
  ctx.textAlign='left';
}

export function panel(ctx,x,y,w,h){
  ctx.fillStyle='rgba(255,252,240,.94)';rr(ctx,x,y,w,h,16);ctx.fill();
  ctx.strokeStyle='rgba(160,110,50,.55)';ctx.lineWidth=2;ctx.stroke();
}
export function wrap(ctx,text,x,y,maxW,lh,maxLines=3,center=false){
  const words=text.split(' ');let line='',lines=[];
  for(const w of words){ if(ctx.measureText(line+' '+w).width>maxW&&line){lines.push(line);line=w;} else line=line?line+' '+w:w; }
  lines.push(line);
  lines.slice(0,maxLines).forEach((l,i)=>ctx.fillText(l,center?x:x,y+i*lh));
  return lines.length;
}
function fit(ctx,text,maxW){
  if(ctx.measureText(text).width<=maxW)return text;
  while(text.length>4&&ctx.measureText(text+'…').width>maxW)text=text.slice(0,-1);
  return text+'…';
}
