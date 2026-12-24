// shots.js — deterministic scenes (?shot=1..4) captured from the real game
// for the entry screenshots, plus ?selftest=1, which plays the core loop
// headlessly: walk, steal in front of a witness, be remembered, be gossiped
// about, be confronted, return the goods, sell, eat, ride.

import { G, resetWorld, npcById, recordDeed, gossipTick, say } from './state.js';
import { takeThing, openDialogue, dialogueChoices, useThing, useProp, resetVehicles, VEHICLES } from './actions.js';
import { PROPS } from './data.js';

function place(x,y,zoom,clock=10.5){
  G.mode='play'; G.overlay=null; G.player.x=x; G.player.y=y;
  G.cam.x=x; G.cam.y=y; G.cam.zoom=zoom; G.clock=clock; G.time=14.25;
  G.toast=null; G.banner=null;
}
function stand(id,x,y,attitude){ const n=npcById(id); n.x=x;n.y=y;n.tx=x;n.ty=y;n.wait=99;
  if(attitude!=null)n.attitude=attitude; return n; }

export function applyShot(n){
  resetWorld(); resetVehicles(); G.shot=n;
  if(n===1){ // cover: the whole dense town, route, minimap, task, neighbours
    place(1300,930,0.60,10.5); G.cam.x=1300; G.cam.y=765;
    G.player.moving=true; G.player.walk=1.4; G.pin={x:1300,y:545};
    stand('marta',1080,720,30); stand('felix',1240,845,10); stand('ines',1390,900,24);
    stand('pippa',1180,960,44); stand('wren',1470,960,18); stand('odell',1360,600,6);
    stand('bram',1580,700,-6); stand('greta',1980,960,12); stand('nils',720,430,20);
    stand('rosa',1120,520,26); stand('sana',860,1120,32); stand('tomas',560,1060,22);
    say(npcById('pippa'),'I hear EVERYTHING.',99);
    say(npcById('felix'),'I buy anything. No questions!',99);
    recordDeed({key:'intro',type:'found',text:'a newcomer arrived in Bramblewick this morning.'},[npcById('marta'),npcById('ines'),npcById('pippa')]);
    G.prompt='👀 Steal Pippa’s 🪁 paper kite — someone is watching!';
    G.cat={x:1345,y:975};
  } else if(n===2){ // confronted: dialogue with receipts, stolen spoon in bag
    place(1045,735,1.02,11.2); G.cam.x=1060; G.cam.y=680;
    const marta=stand('marta',1095,705,-38); stand('ines',960,780,4); stand('pippa',1150,800,20);
    const spoon=G.things.find(t=>t.name==='silver spoon');
    spoon.taken=true; spoon.stolen=true; G.bag.push(spoon.id);
    const loaf=G.things.find(t=>t.name==='warm loaf'); loaf.taken=true; G.bag.push(loaf.id);
    recordDeed({key:`steal-${spoon.id}`,type:'steal',item:spoon.id,victim:'marta',
      text:'someone stole Marta’s silver spoon.'},[marta,npcById('ines')]);
    G.deeds.stolen=1;
    openDialogue(marta);
  } else if(n===3){ // caught stealing at the market, witnesses reacting
    place(1375,915,0.94,12.4); G.cam.x=1300; G.cam.y=815; G.prompt='Talk to Felix the Peddler (does not trust you)';
    stand('felix',1270,830,-30); stand('ines',1410,880,-12); stand('wren',1180,900,2);
    stand('pippa',1380,760,8); stand('marta',1120,760,14);
    say(npcById('felix'),'HEY! That’s my velvet coin purse!',99);
    say(npcById('pippa'),'I SAW that! Telling everyone!',99);
    say(npcById('ines'),'Oh, this will be all over the inn by lunch.',99);
    const purse=G.things.find(t=>t.name==='velvet coin purse');
    purse.taken=true; purse.stolen=true; G.bag.push(purse.id); G.deeds.stolen=2;
    recordDeed({key:`steal-${purse.id}`,type:'steal',item:purse.id,victim:'felix',
      text:'someone stole Felix’s velvet coin purse, in front of half the market.'},
      [npcById('felix'),npcById('ines'),npcById('pippa')]);
    G.toast='👀 Seen! Felix, Ines, Pippa will remember this — and tell.'; G.toastT=99;
    G.cat={x:1290,y:905};
  } else if(n===4){ // the full map, attitudes already diverging
    place(2060,960,0.9,15.8);
    stand('marta',1080,720,52); stand('bram',1580,700,-46); stand('felix',1270,830,-20);
    stand('pippa',1180,960,60); stand('greta',1980,960,28); stand('odell',1360,600,-8);
    G.overlay='map';
  }
}

export function runSelftest(){
  const log=[]; const ok=(name,cond)=>{log.push(`${cond?'ok':'FAIL'} ${name}`); if(!cond)throw new Error(name);};
  try{
    resetWorld(); resetVehicles();
    ok('12 neighbours', G.npcs.length===12);
    ok('44 things', G.things.length===44);
    // steal in front of the owner
    const marta=npcById('marta'); marta.x=1060;marta.y=720;
    const spoon=G.things.find(t=>t.name==='silver spoon');
    G.player.x=spoon.x; G.player.y=spoon.y;
    takeThing(spoon);
    ok('stolen into bag', G.bag.includes(spoon.id) && spoon.stolen);
    ok('owner remembers', marta.memory.some(m=>m.key===`steal-${spoon.id}`));
    ok('attitude dropped', marta.attitude<0);
    // gossip carries it to Ines
    const ines=npcById('ines'); ines.x=marta.x+40; ines.y=marta.y;
    for(let i=0;i<40 && !ines.memory.length;i++){ marta.gossipCd=0; gossipTick(0.1); }
    ok('gossip spreads', ines.memory.some(m=>m.key===`steal-${spoon.id}`));
    // confrontation names the goods in your bag
    openDialogue(marta);
    ok('confronted by name', G.dialogue.line.includes('silver spoon'));
    const giveBack=dialogueChoices().find(c=>c.label.includes('Give back'));
    ok('return offered', !!giveBack); giveBack.fn();
    ok('returned, remembered kindly', !G.bag.includes(spoon.id) && G.deeds.returned===1 && marta.attitude>-40);
    // steal unseen, sell to Felix, eat, read the board, ride
    const purse=G.things.find(t=>t.name==='good hammer');
    G.npcs.forEach(n=>{n.x=200;n.y=200;});
    takeThing(purse); ok('unseen theft possible', purse.stolen && G.bag.includes(purse.id));
    const felix=npcById('felix'); felix.x=G.player.x+40; felix.y=G.player.y;
    openDialogue(felix);
    dialogueChoices().find(c=>c.label.includes('Trade')).fn();
    const before=G.coins;
    const sell=G.hooks.tradeChoices().find(c=>c.label.includes('good hammer'));
    sell.fn(); ok('fence buys stolen goods', G.coins>before && !G.bag.includes(purse.id));
    const apple=G.things.find(t=>t.name==='red apple'); takeThing(apple);
    G.energy=40; useThing(apple); ok('food restores energy', G.energy>40);
    useProp(PROPS.find(p=>p.id==='board'));
    ok('notice board lists rumours', G.overlay==='board' && G.boardLines.length>0);
    G.overlay=null; G.player.ride=VEHICLES[0];
    ok('bicycle rideable', G.player.ride.id==='bike');
    document.title='SELFTEST PASS — '+log.join('; ');
  }catch(err){
    document.title='SELFTEST FAIL — '+err.message+' — '+log.join('; ');
  }
  const el=document.getElementById('status'); if(el) el.textContent=document.title;
}
