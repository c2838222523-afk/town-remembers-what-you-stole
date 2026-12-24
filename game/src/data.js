// data.js — the town of Bramblewick on paper: 12 neighbours with homes,
// friends and tempers, 44 takeable things (most of them owned), the
// buildings, landmarks and clickable props of one small dense open world.

export const WORLD = { w: 2600, h: 1700 };

// Every neighbour: where they live, who they gossip with first, what they
// sell, and how they talk when they like you, barely know you, or remember.
export const NEIGHBOURS = [
  { id:'marta', name:'Marta the Baker', x:1030,y:640, home:[1030,600], colour:'#e07a5f', hair:'#5b3a29', role:'baker', friends:['ines','greta'], temper:0.7, sells:'food',
    hello:["Morning! The ovens have been up longer than either of us.","You smell like someone who hasn't had breakfast. Fix that."],
    warm:["There's a warm roll with your name on it. Well, not literally. I ate the literal one."],
    cold:["Ovens are hot. So am I, when people take things."] },
  { id:'bram', name:'Bram the Smith', x:1620,y:620, home:[1620,580], colour:'#4a4e69', hair:'#22223b', role:'smith', friends:['nils','odell'], temper:1.2, sells:'tools',
    hello:["Mind the sparks. Mind your manners more.","Iron remembers every hammer blow. So do I."],
    warm:["You'd make a decent apprentice. Decent. Don't push it."],
    cold:["Hands where I can see them. Both of them."] },
  { id:'ines', name:'Ines the Innkeeper', x:1300,y:1060, home:[1300,1100], colour:'#9b5de5', hair:'#2b2d42', role:'innkeeper', friends:['marta','wren','felix'], temper:0.5, sells:'food',
    hello:["The Gossiping Goose Inn. Rooms, soup, and everything anyone said yesterday.","Sit. Someone's bound to say something worth repeating."],
    warm:["Your usual corner is free. I told two travellers it was haunted so they'd leave it."],
    cold:["I hear things, you know. Lately I hear them about you."] },
  { id:'tomas', name:'Old Tomas', x:520,y:1120, home:[560,1160], colour:'#588157', hair:'#dad7cd', role:'fisher', friends:['casper','pippa'], temper:0.3, sells:null,
    hello:["Fish are biting. People are talking. Both need patience.","Sixty years on this river. It keeps secrets better than the town."],
    warm:["Saved you the good spot by the reeds. Don't tell the heron."],
    cold:["River saw what you did. Rivers tell old men things."] },
  { id:'pippa', name:'Pippa', x:1180,y:900, home:[1420,1180], colour:'#f2cc8f', hair:'#bc6c25', role:'kid', friends:['tomas','rosa'], temper:0.2, sells:null,
    hello:["I saw a frog with TWO shadows. Or one frog twice. Investigating.","Grown-ups think I don't hear. I hear EVERYTHING."],
    warm:["You're my favourite grown-up. Don't tell the others, they'll get jealous and weird."],
    cold:["I'm not supposed to talk to you. Mum said. Everyone said."] },
  { id:'odell', name:'Mayor Odell', x:1420,y:470, home:[1420,430], colour:'#6d597a', hair:'#e5e5e5', role:'mayor', friends:['bram','rosa'], temper:0.9, sells:null,
    hello:["Bramblewick: population twelve, plus you, plus whatever you've done.","The festival bell rings at dusk. The town will say what it thinks of you then."],
    warm:["The town speaks well of you. I checked. Twice. It's my job."],
    cold:["The town speaks of you. I shall leave it at that."] },
  { id:'sana', name:'Sana the Herbalist', x:820,y:1180, home:[820,1220], colour:'#43aa8b', hair:'#17301f', role:'herbalist', friends:['greta','casper'], temper:0.4, sells:'herbs',
    hello:["Everything here heals something. Even gossip, in small doses.","Smell that? Rain coming, or Bram's cooking."],
    warm:["I put aside the good mint for you. The bees approved."],
    cold:["Some plants close up when touched. People too."] },
  { id:'felix', name:'Felix the Peddler', x:1300,y:820, home:[1300,820], colour:'#f28482', hair:'#6a040f', role:'merchant', friends:['ines','wren'], temper:0.1, sells:'anything',
    hello:["Felix Fennel, purveyor of fine things and finer prices!","I buy anything. I ask nothing. It's a gift and a business model."],
    warm:["For you? The honest price. Don't tell my other customers I have one."],
    cold:["Even I have standards. They're low, but you've found them."] },
  { id:'greta', name:'Greta the Farmer', x:2050,y:900, home:[2050,860], colour:'#90a955', hair:'#774936', role:'farmer', friends:['marta','sana'], temper:0.8, sells:'food',
    hello:["Eggs, milk, and opinions. All fresh, all mine.","Mind the geese. They hold grudges longer than I do."],
    warm:["Take an apple. The tree likes you, it told me."],
    cold:["Counted my eggs this morning. Funny how numbers change around you."] },
  { id:'nils', name:'Nils the Miller', x:700,y:330, home:[700,300], colour:'#577590', hair:'#8d6e63', role:'miller', friends:['bram','greta'], temper:0.6, sells:'food',
    hello:["Wind's good today. Mill's happy, I'm happy, flour's everywhere.","From up here I see the whole town. Everything. Just saying."],
    warm:["Best view in Bramblewick, and you're welcome to it."],
    cold:["I see a lot from the mill, friend. A lot."] },
  { id:'rosa', name:'Rosa the Librarian', x:1120,y:430, home:[1120,400], colour:'#b56576', hair:'#355070', role:'librarian', friends:['odell','pippa'], temper:0.5, sells:null,
    hello:["Every book here is catalogued. Every rumour too, unofficially.","Shh. Not you. The building. It likes quiet."],
    warm:["I kept the new atlas aside for you. The maps in it are wrong in interesting ways."],
    cold:["There's a new entry in the town ledger. Under your name."] },
  { id:'wren', name:'Wren the Musician', x:1450,y:930, home:[1500,1240], colour:'#277da1', hair:'#f9c74f', role:'musician', friends:['ines','felix'], temper:0.3, sells:null,
    hello:["I'm writing a song about this town. Verses keep arriving uninvited.","Everybody here is a chorus waiting to happen."],
    warm:["You get the good verse. The one with the key change."],
    cold:["There's a verse about you now. It is not the good verse."] },
];

// 44 things you can pick up. owner:null is fair game; anything owned that
// you take is stealing, and the owner — and whoever they tell — remembers.
export const THINGS = [
  ['brass key','🗝️',1010,700,'marta',18,'tool'],['warm loaf','🍞',1060,690,'marta',6,'food'],
  ['jar of plum jam','🍯',980,720,'marta',9,'food'],['silver spoon','🥄',1090,730,'marta',14,'treasure'],
  ['horseshoe','🧲',1580,690,'bram',8,'tool'],['good hammer','🔨',1660,700,'bram',22,'tool'],
  ['storm lantern','🏮',1700,640,'bram',20,'tool'],['iron bell clapper','🔔',1540,650,'bram',16,'treasure'],
  ['bottle of grape fizz','🍾',1240,1010,'ines',15,'food'],['inn ledger','📕',1360,1020,'ines',25,'treasure'],
  ['wooden tankard','🍺',1200,1080,'ines',7,'tool'],['room key No.3','🔑',1330,1120,'ines',12,'tool'],
  ['fishing lure','🎣',480,1080,'tomas',10,'tool'],['smoked fish','🐟',580,1090,'tomas',8,'food'],
  ['glass marble','🔮',1150,860,'pippa',5,'treasure'],['paper kite','🪁',1230,940,'pippa',11,'tool'],
  ['mayor’s pocket watch','⏱️',1380,520,'odell',40,'treasure'],['festival ribbon','🎀',1470,520,'odell',13,'treasure'],
  ['pouch of seeds','🌱',780,1140,'sana',9,'herbs'],['bundle of mint','🌿',870,1150,'sana',7,'herbs'],
  ['pot of honey','🍯',760,1260,'sana',16,'food'],['dried mushrooms','🍄',900,1240,null,10,'food'],
  ['brass compass','🧭',1260,780,'felix',28,'treasure'],['velvet coin purse','👛',1350,790,'felix',35,'treasure'],
  ['basket of eggs','🧺',2000,960,'greta',12,'food'],['bottle of milk','🥛',2100,950,'greta',6,'food'],
  ['cheese wheel','🧀',1980,830,'greta',24,'food'],['red apple','🍎',2200,760,null,4,'food'],
  ['sack of flour','🌾',660,400,'nils',14,'food'],['spyglass','🔭',750,380,'nils',30,'treasure'],
  ['storybook','📖',1080,480,'rosa',15,'treasure'],['reading spectacles','👓',1170,470,'rosa',19,'tool'],
  ['violin bow','🎻',1410,980,'wren',26,'treasure'],['songbook','🎼',1500,900,'wren',17,'treasure'],
  ['wild strawberries','🍓',300,500,null,6,'food'],['smooth river stone','🪨',380,950,null,3,'treasure'],
  ['lost wedding ring','💍',1290,760,null,45,'treasure'],['bunch of daisies','🌼',950,900,null,5,'herbs'],
  ['carved toy boat','⛵',620,1300,null,12,'tool'],['amber pendant','📿',2320,420,null,38,'treasure'],
  ['old coin hoard','🪙',240,1420,null,50,'treasure'],['feather quill','🪶',1150,380,'rosa',9,'tool'],
  ['striped scarf','🧣',1520,1180,'wren',13,'tool'],['jar of pickles','🥒',2140,1020,'greta',8,'food'],
].map(([name,icon,x,y,owner,value,kind],i)=>({id:i,name,icon,x,y,owner,value,kind,taken:false,stolen:false,discovered:false}));

// Buildings are drawn from these boxes; doors face the street, signs name them.
export const BUILDINGS = [
  {name:'Marta’s Bakery',x:930,y:540,w:210,h:130,wall:'#f6e3c5',roof:'#c1666b',sign:'🍞'},
  {name:'Bram’s Smithy',x:1520,y:520,w:220,h:130,wall:'#d8d3c3',roof:'#4a4e69',sign:'⚒️'},
  {name:'The Gossiping Goose Inn',x:1180,y:1040,w:260,h:140,wall:'#f2d8a7',roof:'#7f5539',sign:'🪿'},
  {name:'Clock Tower',x:1255,y:330,w:90,h:190,wall:'#e8dcc4',roof:'#355070',sign:'🕰️',tower:true},
  {name:'Mayor’s House',x:1330,y:380,w:190,h:120,wall:'#e6ccb2',roof:'#6d597a',sign:'🏛️'},
  {name:'Rosa’s Library',x:1020,y:340,w:190,h:120,wall:'#f4e1d2',roof:'#b56576',sign:'📚'},
  {name:'Sana’s Herb Cottage',x:730,y:1160,w:180,h:120,wall:'#e9f5db',roof:'#43aa8b',sign:'🌿'},
  {name:'Greta’s Farmhouse',x:1960,y:780,w:200,h:130,wall:'#fef3c7',roof:'#90a955',sign:'🐄'},
  {name:'Nils’s Windmill',x:630,y:190,w:140,h:190,wall:'#f1fa8c',roof:'#577590',sign:'🌾',mill:true},
  {name:'Tomas’s Hut',x:480,y:1140,w:150,h:110,wall:'#e7cba9',roof:'#588157',sign:'🎣'},
  {name:'Wren’s Cottage',x:1430,y:1180,w:170,h:115,wall:'#dbeafe',roof:'#277da1',sign:'🎵'},
  {name:'Pippa’s House',x:1360,y:1120,w:150,h:110,wall:'#ffe5d9',roof:'#f28482',sign:'🪁'},
];

// Clickable, usable pieces of the map itself — the world is not scenery.
export const PROPS = [
  {id:'well',name:'the old well',icon:'🪣',x:1300,y:700,verb:'Drink from'},
  {id:'board',name:'the notice board',icon:'📌',x:1210,y:720,verb:'Read'},
  {id:'fountain',name:'the fountain',icon:'⛲',x:1300,y:850,verb:'Toss a coin in'},
  {id:'bell',name:'the festival bell rope',icon:'🔔',x:1300,y:545,verb:'Ring'},
  {id:'hive',name:'Sana’s beehive',icon:'🐝',x:700,y:1300,verb:'Peek into'},
  {id:'tree',name:'the apple tree',icon:'🍎',x:2210,y:720,verb:'Shake'},
  {id:'shrine',name:'the hill shrine',icon:'🕯️',x:2330,y:360,verb:'Light a candle at'},
  {id:'pond',name:'the pond',icon:'🎣',x:2050,y:1330,verb:'Fish in'},
  {id:'garden',name:'the herb garden',icon:'🌿',x:880,y:1310,verb:'Pick herbs in'},
  {id:'cart',name:'Greta’s cart',icon:'🛒',x:1900,y:1010,verb:'Search'},
  {id:'oven',name:'the bakery oven',icon:'🔥',x:990,y:660,verb:'Warm your hands at'},
  {id:'anvil',name:'Bram’s anvil',icon:'⚒️',x:1610,y:670,verb:'Tap'},
  {id:'stall',name:'Felix’s market stall',icon:'🎪',x:1300,y:800,verb:'Browse'},
  {id:'kite-tree',name:'the kite tree',icon:'🌳',x:1050,y:1250,verb:'Look up'},
];

export const LANDMARKS = [
  ['Clock Tower',1300,430],['Windmill Hill',700,280],['Market Plaza',1300,850],
  ['The Gossiping Goose',1310,1110],['Greta’s Farm',2060,900],['Hill Shrine',2330,360],
  ['Tomas’s Dock',520,1120],['Sana’s Garden',820,1220],['Mirror Pond',2050,1330],
  ['Old Stone Bridge',430,850],
];
