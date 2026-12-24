// actions.js — what you can actually do: take and steal things, talk and
// be confronted, lie, return, gift, trade, use the town's props, ride the
// bicycle, row the boat, and stumble into surprises on the road.

import { G, npcById, dist, toast, banner, say, recordDeed, witnessesNear, attitudeWord, clamp } from './state.js';
import { PROPS } from './data.js';
import { sfx } from './audio.js';

export const VEHICLES = [
  { id:'bike', name:'the red bicycle', icon:'🚲', x:1180, y:980 },
  { id:'boat', name:'Tomas’s rowboat', icon:'🛶', x:1900, y:1260 },
];
export function resetVehicles() {
  VEHICLES[0].x=1180; VEHICLES[0].y=980; VEHICLES[1].x=1900; VEHICLES[1].y=1260;
}

// ---- taking, stealing, using, selling ------------------------------------
export function takeThing(thing) {
  const p = G.player, owner = thing.owner ? npcById(thing.owner) : null;
  const watchers = witnessesNear(thing.x, thing.y, 240);
  thing.taken = true; G.bag.push(thing.id);
  if (!owner) {
    G.deeds.found++; sfx.pickup();
    toast(`Picked up ${thing.icon} ${thing.name}. Nobody's, until now — yours.`);
    return;
  }
  thing.stolen = true; G.deeds.stolen++;
  const deed = { key:`steal-${thing.id}`, type:'steal', item:thing.id, victim:owner.id,
    text:`someone stole ${owner.name.split(' ')[0]}'s ${thing.name}.` };
  if (watchers.length) {
    recordDeed(deed, watchers);
    const w = watchers[0];
    say(w, w===owner ? `HEY! That's my ${thing.name}! I SAW that!`
      : `I saw that! That's ${owner.name.split(' ')[0]}'s ${thing.name}!`, 5);
    sfx.gasp();
    toast(`👀 Seen! ${watchers.map(n=>n.name.split(' ')[0]).join(', ')} will remember this — and tell.`, 6);
  } else {
    thing.discoverAt = G.time + 18 + Math.random()*14;   // owner notices later
    sfx.steal();
    toast(`🤫 Nobody saw you take ${owner.name.split(' ')[0]}'s ${thing.name}… yet. They will notice it's gone.`, 6);
  }
}

export function checkDiscoveries() {
  for (const t of G.things) {
    if (!t.stolen || t.discovered || !t.discoverAt || G.time < t.discoverAt) continue;
    t.discovered = true;
    const owner = npcById(t.owner);
    const suspects = dist(G.player.x,G.player.y,t.x,t.y) < 700;
    recordDeed({ key:`steal-${t.id}`, type:'steal', item:t.id, victim:t.owner,
      text:`${owner.name.split(' ')[0]}'s ${t.name} vanished${suspects?' — right after the newcomer was seen nearby':''}.` },
      suspects ? [owner] : []);
    if (dist(owner.x,owner.y,G.player.x,G.player.y)<520) say(owner, `My ${t.name}! It's GONE!`, 5);
    toast(`🔎 ${owner.name.split(' ')[0]} has noticed the missing ${t.name}. The town starts asking questions.`, 6);
  }
}

export function useThing(thing) {
  if (thing.kind==='food' || thing.kind==='herbs') {
    removeFromBag(thing); G.energy = clamp(G.energy+34,0,100); sfx.eat();
    toast(`You ${thing.kind==='herbs'?'brew':'eat'} the ${thing.icon} ${thing.name}. Energy restored.`);
    if (thing.stolen) toast(`…it tastes faintly of guilt. ${npcById(thing.owner)?.name.split(' ')[0]} would have opinions.`,5);
    return;
  }
  const lines = {
    'brass key':'It fits Marta’s pantry. It also fits the story she will tell about you.',
    'storm lantern':'You light it. Moths arrive from three streets away, impressed.',
    'spyglass':'Through it: Nils, watching you back. You both pretend not to.',
    'paper kite':'It catches the wind, dances, and nearly takes you to the next village.',
    'fishing lure':'The pond fish regard it as a tiny, shiny celebrity.',
    'storybook':'Chapter one: “The town remembered everything.” You close it slowly.',
    'violin bow':'You air-play. Wren, somewhere, feels a disturbance.',
    'brass compass':'The needle points at the nearest person you have wronged. Handy.',
    'lost wedding ring':'Someone in Bramblewick is looking for this. Returning it would be remembered too.',
  };
  sfx.pickup();
  toast(lines[thing.name] || `You turn the ${thing.icon} ${thing.name} over in your hands. Worth about ${thing.value} coins — more, to its owner.`, 5);
}

export function removeFromBag(thing) {
  G.bag = G.bag.filter(id=>id!==thing.id);
}
export const bagThings = ()=>G.bag.map(id=>G.things[id]);

// ---- dialogue: neighbours talk back, with receipts ------------------------
export function openDialogue(npc) {
  G.overlay = 'dialogue';
  const carried = bagThings().find(t=>t.stolen && t.owner===npc.id);
  const knows = npc.memory.filter(m=>m.type==='steal');
  let line;
  if (carried) line = `Wait. WAIT. That ${carried.icon} ${carried.name} in your bag — that's MINE. I'd know it anywhere.`;
  else if (knows.length && npc.attitude < 0) {
    const m = knows[knows.length-1];
    line = m.victim===npc.id
      ? `You. My ${G.things[m.item].name} is still missing, and somehow you are still here.`
      : `Word travels, friend. ${cap(m.text)} People are watching their pockets around you.`;
  } else if (npc.attitude > 34) line = pick(npc.warm);
  else if (npc.attitude < -18) line = pick(npc.cold);
  else line = pick(npc.hello);
  G.dialogue = { npc, line, carried: carried?.id ?? null };
  sfx.talk();
}

export function dialogueChoices() {
  const d = G.dialogue; if (!d) return [];
  const npc = d.npc, out = [];
  out.push({ label:'💬 Chat', fn:()=>chat(npc) });
  if (npc.helpedDay !== G.day) out.push({ label:'🤝 Offer a hand', fn:()=>helpNeighbour(npc) });
  out.push({ label:'🗞️ Ask what the town is saying', fn:()=>askRumours(npc) });
  if (d.carried!=null) out.push({ label:`↩️ Give back the ${G.things[d.carried].name}`, fn:()=>returnThing(npc, G.things[d.carried]) });
  const giftable = bagThings().find(t=>!t.stolen || t.owner!==npc.id);
  if (giftable) out.push({ label:`🎁 Give ${giftable.icon} ${giftable.name}`, fn:()=>giftThing(npc, giftable) });
  if (npc.sells) out.push({ label:'🪙 Trade', fn:()=>tradeMenu(npc) });
  if (npc.memory.some(m=>m.type==='steal'))
    out.push({ label:'🤥 “I never stole anything.”', fn:()=>lie(npc) });
  out.push({ label:'👋 Leave', fn:closeDialogue });
  return out;
}

function setLine(line) { if (G.dialogue) G.dialogue.line = line; sfx.talk(); }
export function closeDialogue() { G.overlay = null; G.dialogue = null; }

function chat(npc) {
  const topics = {
    baker:'The secret is yesterday’s dough and today’s confidence.',
    smith:'A good hinge outlives the door. Remember that.',
    innkeeper:'Room 3’s key went missing once. The whole town knew by lunch. That’s Bramblewick.',
    fisher:'The heron owes me three fish and an apology.',
    kid:'If you find a frog with two shadows, it’s mine. I named both shadows.',
    mayor:'Twelve neighbours, one bell, zero secrets. That is our constitution.',
    herbalist:'Bees remember faces, you know. So do I, but bees are politer about it.',
    merchant:'Buy low, sell high, leave before the questions start.',
    farmer:'Geese: nature’s burglar alarm, with feathers and spite.',
    miller:'Wind from the west means gossip by evening. Science.',
    librarian:'I catalogue the rumours too. Volume four is mostly about one person lately.',
    musician:'Every deed becomes a verse here. Choose your genre carefully.',
  };
  npc.attitude = clamp(npc.attitude+2,-100,100);
  setLine(topics[npc.role] || pick(npc.hello));
}

// A small favour, done in person. In Bramblewick that is a headline:
// it is remembered by the neighbour and repeated like everything else.
function helpNeighbour(npc) {
  const favours = {
    baker:'You carry two sacks of flour in from the cart. Marta pretends it was nothing and tells Ines it was everything.',
    smith:'You work the bellows for an hour. Bram grunts. From Bram, that is a speech.',
    innkeeper:'You stack chairs and sweep the inn yard. Ines pays you in soup and one excellent rumour.',
    fisher:'You untangle Tomas’s nets, knot by knot. The heron watches, learning nothing.',
    kid:'You rescue Pippa’s marble from the fountain drain. You are now, officially, a hero.',
    mayor:'You straighten every notice on the board. Odell calls it “civic virtue” and writes it down.',
    herbalist:'You weed the herb garden and only pull up one wrong plant. Sana forgives the plant.',
    merchant:'You help Felix re-stack his stall. He checks your pockets afterwards, out of habit.',
    farmer:'You collect eggs while the goose is elsewhere. Greta is impressed and slightly suspicious.',
    miller:'You haul grain up the mill steps. Nils shows you the whole town from the top.',
    librarian:'You reshelve a tower of books. Rosa stamps your hand like a due date.',
    musician:'You hold Wren’s songbook against the wind. A verse improves on the spot.',
  };
  npc.helpedDay = G.day; G.deeds.helped++;
  G.energy = clamp(G.energy-8,0,100);
  recordDeed({ key:`help-${npc.id}-${G.day}`, type:'help', victim:npc.id,
    text:`the newcomer lent ${npc.name.split(' ')[0]} a hand, unasked.` },
    witnessesNear(npc.x,npc.y,240));
  sfx.good();
  setLine(favours[npc.role] || 'You help. It is noticed. Everything here is.');
}

function askRumours(npc) {
  if (!G.rumours.length) return setLine('Nothing yet. A quiet town… which, frankly, makes me nervous. Give it time.');
  const r = G.rumours[G.rumours.length-1];
  setLine(`Latest? They say ${r.text} ${npc.memory.some(m=>m.key===r.key)?'I heard it myself.':'It reached me third-hand, so it must be true.'}`);
}

function returnThing(npc, thing) {
  removeFromBag(thing); thing.stolen=false; thing.taken=false;
  thing.x = npc.x+26; thing.y = npc.y+18; G.deeds.returned++;
  recordDeed({ key:`return-${thing.id}-${G.deeds.returned}`, type:'return', item:thing.id, victim:npc.id,
    text:`the newcomer gave ${npc.name.split(' ')[0]} back the ${thing.name}. In person.` },
    witnessesNear(npc.x,npc.y,260));
  sfx.good(); G.dialogue.carried = null;
  setLine(`…You brought it back. Hm. The town will hear about this too, you know. The good version.`);
}

function giftThing(npc, thing) {
  removeFromBag(thing); G.deeds.gifts++;
  const recognised = thing.stolen && thing.owner && thing.owner!==npc.id;
  recordDeed({ key:`gift-${thing.id}-${G.deeds.gifts}`, type:'gift', item:thing.id, victim:npc.id,
    text:`the newcomer gave ${npc.name.split(' ')[0]} a ${thing.name}.` }, witnessesNear(npc.x,npc.y,240));
  if (recognised) {
    const owner = npcById(thing.owner);
    recordDeed({ key:`steal-${thing.id}`, type:'steal', item:thing.id, victim:thing.owner,
      text:`the newcomer was carrying ${owner.name.split(' ')[0]}'s stolen ${thing.name} — and tried to gift it.` }, [npc]);
    sfx.bad();
    return setLine(`This is ${owner.name.split(' ')[0]}'s ${thing.name}! You can't gift me someone else's property. Bold. Noted. Told.`);
  }
  thing.stolen=false; sfx.good();
  setLine(`For me? The ${thing.name}? …Well. That will be remembered, and kindly.`);
}

function lie(npc) {
  G.deeds.lies++;
  const proof = bagThings().some(t=>t.stolen) || npc.memory.some(m=>m.type==='steal' && m.victim===npc.id);
  recordDeed({ key:`lie-${npc.id}-${G.deeds.lies}`, type:'lie', victim:npc.id,
    text:`the newcomer looked ${npc.name.split(' ')[0]} in the eye and denied everything.` },
    witnessesNear(npc.x,npc.y,220));
  sfx.bad();
  setLine(proof ? 'You are a terrible liar and this is a small town. Both facts will travel.'
    : 'Hmm. Say it again at the festival, in front of everyone. We shall see.');
}

function tradeMenu(npc) {
  const d = G.dialogue;
  const sellable = bagThings();
  d.line = npc.id==='felix'
    ? 'I buy anything, no questions — well, one question: is it hot? Prices reflect the answer.'
    : `I’ll buy honest goods at a fair price. You have ${G.coins} coins.`;
  d.trade = true;
}
export function tradeChoices() {
  const npc = G.dialogue.npc, out = [];
  for (const t of bagThings()) {
    const hot = t.stolen, known = npc.memory.some(m=>m.key===`steal-${t.id}`);
    let price = Math.max(1, Math.round(t.value * (npc.id==='felix' ? (hot?0.55:0.8) : 0.7)));
    if (known && t.owner!==npc.id) price = Math.max(1, Math.round(price*0.5));
    out.push({ label:`Sell ${t.icon} ${t.name} — ${price}🪙${hot?' (stolen)':''}`, fn:()=>sellThing(npc,t,price) });
  }
  if (npc.sells && npc.id!=='felix') out.push({ label:`Buy a snack — 5🪙`, fn:()=>{
    if (G.coins<5) return setLine('Five coins. Even my kindness has a price list.');
    G.coins-=5; G.energy=clamp(G.energy+40,0,100); sfx.coin(); setLine('Eat. You look like a rumour that hasn’t eaten.'); } });
  out.push({ label:'↩️ Back', fn:()=>{ G.dialogue.trade=false; setLine(pick(npc.hello)); } });
  return out;
}
function sellThing(npc, thing, price) {
  if (thing.stolen && thing.owner===npc.id) {
    recordDeed({ key:`steal-${thing.id}`, type:'steal', item:thing.id, victim:npc.id,
      text:`the newcomer tried to SELL ${npc.name.split(' ')[0]} their own stolen ${thing.name}.` }, [npc]);
    sfx.bad();
    return setLine(`You are selling me MY OWN ${thing.name}?! The nerve. The whole town will hear this one.`);
  }
  removeFromBag(thing); G.coins+=price; G.deeds.sold++; sfx.coin();
  if (thing.stolen) recordDeed({ key:`sell-${thing.id}`, type:'sell', item:thing.id, victim:thing.owner,
    text:`${npc.name.split(' ')[0]} was seen buying a suspicious ${thing.name}.` }, []);
  setLine(`${price} coins. Pleasure doing business${thing.stolen?', whatever this was':''}.`);
}

// ---- props: the map itself answers back -----------------------------------
export function useProp(prop) {
  const p = G.player;
  switch (prop.id) {
    case 'well': G.energy=clamp(G.energy+18,0,100); sfx.splash();
      return toast('🪣 Cold, sweet water. Somewhere below, a coin from 1962 glints back.');
    case 'board': G.overlay='board';
      G.boardLines = G.rumours.length ? G.rumours.slice(-7).map(r=>'• '+cap(r.text))
        : ['• Nothing yet. The board is blank.','• The town is watching, though. It always is.'];
      return;
    case 'fountain':
      if (G.coins<1) return toast('⛲ No coin, no wish. The fountain respects the rules.');
      G.coins--; sfx.splash();
      return toast(pick(['⛲ You wish for forgiveness. The fountain says: try returning things.',
        '⛲ You wish to be rich. The fountain points at Felix. Then at the notice board.',
        '⛲ You wish nobody remembered. Twelve neighbours sneeze at once.']));
    case 'bell': sfx.bell(); banner('🔔 The bell rolls over Bramblewick');
      G.npcs.forEach(n=>{ if (dist(n.x,n.y,p.x,p.y)<700) say(n,'The bell? Already?',3); });
      return toast('Every head in town turns. That is what bells are for.');
    case 'hive':
      if (!G.eventsFired.bees) { G.eventsFired.bees=1; sfx.gasp();
        return toast('🐝 The bees know your face now. Sana warned you: they remember, like everyone here.',6); }
      return toast('🐝 The bees hum in a key that means “we are watching.”');
    case 'tree': {
      const apple = G.things.find(t=>t.name==='red apple' && t.taken);
      sfx.pickup(); G.energy=clamp(G.energy+10,0,100);
      return toast('🍎 You shake the tree. An apple bonks you, then breakfast is served.'); }
    case 'shrine': sfx.good();
      return toast('🕯️ You light a candle for whoever you have wronged. It burns suspiciously bright.');
    case 'pond':
      if (Math.random()<0.55) { G.coins+=3; sfx.splash(); return toast('🎣 A fish! Tomas applauds from somewhere. You sell it for 3 coins.'); }
      sfx.splash(); return toast('🎣 The fish are in a meeting. About you, probably.');
    case 'garden': G.energy=clamp(G.energy+12,0,100); sfx.pickup();
      return toast('🌿 Mint, thyme, and one herb Sana refuses to name. You feel better.');
    case 'cart': return toast('🛒 Under the sacks: a horseshoe, three feathers, and Greta’s shopping list. “Eggs. Milk. Watch newcomer.”');
    case 'oven': return toast('🔥 Warmth, cinnamon, and Marta pretending not to count her spoons.');
    case 'anvil': sfx.coin(); return toast('⚒️ Ting. Bram nods, once. That is a whole conversation, for Bram.');
    case 'stall': { const f=npcById('felix'); f.x=1300; f.y=845; return openDialogue(f); }
    case 'kite-tree': return toast('🌳 High above: three lost kites and Pippa’s respect, if you ever get one down.');
  }
}

// ---- surprises on the road -------------------------------------------------
export function roadEvents(dt) {
  const p = G.player, e = G.eventsFired;
  if (!e.cat && G.time>25 && dist(p.x,p.y,1000,1000)<260) {
    e.cat=1; G.cat={x:p.x+40,y:p.y+30}; sfx.cat();
    toast('🐈 A grey cat has adopted you. It follows, judging nothing. The town notices: cats are character witnesses.',6);
  }
  if (!e.goose && dist(p.x,p.y,2050,1050)<240) {
    e.goose=1; G.goose={x:2080,y:1080,t:0}; sfx.goose();
    toast('🪿 GRETA’S GOOSE. It has seen your soul and found it wanting. RUN (Shift).',6);
  }
  if (!e.purse && dist(p.x,p.y,1600,1000)<200) {
    e.purse=1; const ring=G.things.find(t=>t.name==='lost wedding ring');
    toast('💍 Something glints in the grass — a lost wedding ring. Someone here is missing it. (It’s by the plaza.)',7);
  }
  if (!e.rain && G.clock>13.5 && G.clock<14.2) {
    e.rain=1; G.rain=26; toast('🌦️ A warm shower sweeps the town — pollen, petals and everyone running for awnings.',6);
  }
  if (G.rain>0) G.rain-=dt;
  if (G.cat) { const c=G.cat, d=dist(c.x,c.y,p.x,p.y);
    if (d>70){ c.x+=(p.x-c.x)/d*150*dt; c.y+=(p.y-c.y)/d*150*dt; } }
  if (G.goose) { const g=G.goose; g.t+=dt; const d=dist(g.x,g.y,p.x,p.y);
    if (d>46){ g.x+=(p.x-g.x)/d*205*dt; g.y+=(p.y-g.y)/d*205*dt; }
    if (g.t>9){ G.goose=null; toast('🪿 The goose declares victory and waddles home. Greta will hear of your cowardice. Fondly.'); } }
}

// ---- movement, neighbours living their day --------------------------------
const SPOTS = [[1300,850],[1210,720],[1300,700],[1450,930],[1180,900],[1030,700],[1620,690],[2050,960],[820,1140],[700,400],[520,1080],[1120,480]];
export function updateNpcs(dt) {
  for (const n of G.npcs) {
    if (n.bubbleT>0) n.bubbleT-=dt;
    if (G.overlay==='dialogue' && G.dialogue?.npc===n) { n.face = G.player.x>=n.x?1:-1; continue; }
    n.wait-=dt;
    const d = dist(n.x,n.y,n.tx,n.ty);
    if (d<14) {
      if (n.wait<=0) {
        n.wait = 3+Math.random()*7;
        const home = Math.random()<0.45;
        const s = home ? [n.hx+(Math.random()*160-80), n.hy+(Math.random()*120-40)]
          : SPOTS[Math.floor(Math.random()*SPOTS.length)];
        n.tx=s[0]+(Math.random()*120-60); n.ty=s[1]+(Math.random()*90-45);
      }
    } else {
      const sp = 62*dt; n.x+=(n.tx-n.x)/d*sp; n.y+=(n.ty-n.y)/d*sp;
      n.face = n.tx>=n.x?1:-1; n.walk += dt*7;
    }
    // Recognising stolen goods on sight, no conversation needed.
    if (n.bubbleT<=0 && dist(n.x,n.y,G.player.x,G.player.y)<150) {
      const mine = bagThings().find(t=>t.stolen && t.owner===n.id);
      if (mine && Math.random()<dt*0.5) say(n,`That’s my ${mine.name}!!`,4);
      else if (n.attitude<-40 && Math.random()<dt*0.25) say(n,'I’m watching you.',3.5);
      else if (n.attitude>45 && Math.random()<dt*0.2) say(n,'There’s my favourite neighbour!',3.5);
    }
  }
}

export function nearestInteract() {
  const p=G.player; let best=null, bd=95;
  for (const n of G.npcs) { const d=dist(p.x,p.y,n.x,n.y); if(d<bd){bd=d;best={kind:'npc',npc:n,label:`Talk to ${n.name} (${attitudeWord(n)})`};} }
  for (const t of G.things) { if(t.taken) continue; const d=dist(p.x,p.y,t.x,t.y);
    if(d<bd){ bd=d; const owner=t.owner?npcById(t.owner):null;
      const watched = owner && witnessesNear(t.x,t.y,240).length;
      best={kind:'thing',thing:t,label: owner
        ? `${watched?'👀 Steal':'🤫 Steal'} ${owner.name.split(' ')[0]}'s ${t.icon} ${t.name}${watched?' — someone is watching!':''}`
        : `Take ${t.icon} ${t.name}`}; } }
  for (const pr of PROPS) { const d=dist(p.x,p.y,pr.x,pr.y);
    if(d<bd){bd=d;best={kind:'prop',prop:pr,label:`${pr.verb} ${pr.icon} ${pr.name}`};} }
  for (const v of VEHICLES) { const d=dist(p.x,p.y,v.x,v.y);
    if(d<bd && !p.ride){bd=d;best={kind:'vehicle',vehicle:v,label:`Ride ${v.icon} ${v.name}`};} }
  return best;
}

export function doInteract() {
  if (G.player.ride) { const v=G.player.ride; G.player.ride=null; v.x=G.player.x+30; v.y=G.player.y+16;
    return toast(`You leave ${v.name} here. It will remember where. Everything does.`); }
  const n = G.near; if (!n) return;
  if (n.kind==='npc') openDialogue(n.npc);
  else if (n.kind==='thing') takeThing(n.thing);
  else if (n.kind==='prop') useProp(n.prop);
  else if (n.kind==='vehicle') { G.player.ride=n.vehicle; sfx.pickup();
    toast(n.vehicle.id==='bike'?'🚲 The red bicycle! Fast — and everyone sees where you go.'
      :'🛶 You row out. The pond is small; the gossip reaches it anyway.'); }
}

export const pick = a=>a[Math.floor(Math.random()*a.length)];
export const cap = s=>s.charAt(0).toUpperCase()+s.slice(1);
