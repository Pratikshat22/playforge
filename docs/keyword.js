(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;root.PlayForgeKeyword=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
/* PLAYFORGE Keyword Forge — type/speak/tap a keyword, get a whole game page.
   Pure logic (Node-testable). Honest art: layered local SVG/canvas cinematic
   scenes; photoreal covers come from the user's connected image AI import. */

function norm(s){return String(s||'').toLowerCase().normalize('NFKD')
 .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u0900-\u097f ]+/g,' ')
 .replace(/\s+/g,' ').trim();}
function slug(s){return norm(s).replace(/ /g,'-').slice(0,48)||'my-game';}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function clamp(v,a,b){v=Number(v);if(!isFinite(v))v=a;return Math.min(b,Math.max(a,v));}
function titleCase(s){return norm(s).split(' ').filter(Boolean)
 .map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Intent table: engine must exist in genre-app ENGINES.
   words include simple English, Hinglish and common world-language terms. */
const INTENTS=[
 {engine:'fashion',genre:'Girls · Fashion & Makeup',hue:330,icon:'👗',hero:'Mira Vale',role:'Style icon',gear:'crown',
  words:['makeup','make up','dress','fashion','girl','girls','lipstick','salon','beauty','outfit','runway','princess','sajna','kapde','ladki','vestido','maquillaje','robe','moda','beleza'],
  titles:['Style Studio','Runway Queen','Makeup Magic','Dress Dream'],how:'Pick outfit, hair, makeup and accessory to match the style challenge, then walk the runway.',win:'Style score 70+ wins the show.'},
 {engine:'racing',genre:'Racing',hue:350,icon:'🏎️',hero:'Kai Velocity',role:'Midnight racer',gear:'helmet',
  words:['car racing','car race','racing','race','car','bike race','driving','drive','gadi','gaadi','coche','carrera','voiture','corrida','carro'],
  titles:['Midnight GP','Turbo Streets','Golden Hour GP','Velocity Kings'],how:'Steer with arrows or touch, grab coins, dodge traffic at full speed.',win:'Reach the win score before time ends.'},
 {engine:'quiz',genre:'Knowledge · Science Quiz',hue:42,icon:'🧪',hero:'Quiz Queen Zara',role:'Knowledge champion',gear:'crown',
  words:['knowledge','science','quiz','trivia','gk','general knowledge','question','questions','padhai','vigyan','ciencia','pregunta','connaissance'],
  titles:['Science Clash','Knowledge Arena','Brain of the World','Quiz Kingdom'],how:'Answer science and world questions. Fast correct answers score more.',win:'7+ correct answers wins.'},
 {engine:'brain',genre:'Brain Puzzle',hue:190,icon:'🧠',hero:'Professor Loop',role:'Mind master',gear:'glasses',
  words:['brain','puzzle','memory','logic','mind','sudoku','dimag','dimaag','rompecabezas','cerveau'],
  titles:['Mind Forge','Brain Labyrinth','Memory Master','Puzzle Planet'],how:'Flip cards and match every pair. Fewer moves, faster time, higher score.',win:'Match all pairs to win.'},
 {engine:'hunting',genre:'Hunting',hue:96,icon:'🏹',hero:'Ranger Asha',role:'Wild tracker',gear:'bow',
  words:['hunting','hunt','deer','jungle hunt','shikar','caza','chasse'],
  titles:['Wild Hunt','Golden Savannah','Emerald Tracker','One Clean Shot'],how:'Move to aim, tap to shoot moving targets before time runs out. Golden target = bonus.',win:'Score 600+ to win the hunt.'},
 {engine:'shooter',genre:'Shooting · Arena',hue:265,icon:'🔫',hero:'Nova Prime',role:'Arena champion',gear:'blaster',
  words:['shooting','shooter','gun','arena','battle','space shooter','war','goli','disparo','tir'],
  titles:['Neon Arena','Starfire Arena','Blaster Kings','Arena of Legends'],how:'Move with arrows or touch, shoot waves of enemies, collect coins.',win:'Reach the win score before health ends.'},
 {engine:'shmup',genre:'Shoot-em-up · Space',hue:205,icon:'🚀',hero:'Captain Starfire',role:'Star pilot',gear:'helmet',
  words:['space','rocket','alien','spaceship','galaxy','antariksh','espacio','espace'],
  titles:['Star Front','Galaxy Defender','Rocket Storm','Alien Wave'],how:'Pilot your ship, blast alien waves, dodge their fire.',win:'Survive the waves with the highest score.'},
 {engine:'cooking',genre:'Cooking',hue:18,icon:'🍳',hero:'Chef Remy-9',role:'Master kitchen robot',gear:'chef',
  words:['cooking','cook','kitchen','food','chef','recipe','khana','cocina','cuisine'],
  titles:['Master Kitchen','Golden Spoon','Recipe Rush','Chef of the World'],how:'Tap ingredients in the exact recipe order before the clock ends.',win:'Serve 3 dishes to win.'},
 {engine:'farming',genre:'Farming',hue:80,icon:'🌾',hero:'Farmer Jo',role:'Golden grower',gear:'hat',
  words:['farming','farm','crop','village','kheti','kisan','granja','ferme'],
  titles:['Golden Acres','Harvest Empire','Green Village','Season of Gold'],how:'Plant, water, wait for gold, harvest and sell.',win:'Earn 300 coins to win the season.'},
 {engine:'music',genre:'Music Rhythm',hue:285,icon:'🎵',hero:'DJ Pulse',role:'Beat dropper',gear:'phones',
  words:['music','song','dance','beat','rhythm','gana','gaana','musica','danse'],
  titles:['Beat Drop','Rhythm City','Dance Fever','Golden Beat'],how:'Notes fall in 4 lanes. Tap the lane when the note hits the line.',win:'Score 800+ for a hit record.'},
 {engine:'sports',genre:'Sports · Football',hue:130,icon:'⚽',hero:'Captain Leo',role:'Penalty king',gear:'ball',
  words:['football','soccer','sports','penalty','cricket','goal','khel','futbol','deporte'],
  titles:['Penalty Kings','Glory Stadium','Golden Goal','Cup Final'],how:'Aim inside the goal and tap to shoot. Corners score more.',win:'Score 3 of 5 to lift the cup.'},
 {engine:'horror',genre:'Survival Horror',hue:160,icon:'👻',hero:'Wren Hollow',role:'Page seeker',gear:'torch',
  words:['horror','ghost','scary','haunted','bhoot','dar','terror','fantasma'],
  titles:['The Hollow House','Ghost Light','Midnight Pages','House of Whispers'],how:'Move the flashlight. Find 5 pages. Do not let the ghost touch your light.',win:'Collect all 5 pages to escape.'},
 {engine:'platform',genre:'Platform Adventure',hue:210,icon:'🦸',hero:'Sky Pip',role:'Skybound runner',gear:'cape',
  words:['adventure','jump','platform','hero','superhero','run','coin','khazana','aventura'],
  titles:['Skybound','Coin Kingdom','Hero Leap','Sky Isles Quest'],how:'Run, double-jump, collect coins, stomp enemies.',win:'Reach the win score.'},
 {engine:'tower',genre:'Strategy · Tower Defence',hue:230,icon:'🏰',hero:'General Bastion',role:'Last defender',gear:'shield',
  words:['strategy','tower','defence','defense','castle war','kingdom war','estrategia'],
  titles:['Last Bastion','Castle Defence','Tower Kings','Wall of Heroes'],how:'Build towers with gold. Towers shoot enemies walking the path.',win:'Survive all waves with lives left.'},
 {engine:'city',genre:'Simulation · Shop Empire',hue:36,icon:'🏙️',hero:'Mayor Mina',role:'Empire builder',gear:'tie',
  words:['shop','business','city','empire','money','dukaan','paisa','negocio','tienda'],
  titles:['Empire Shop','City of Gold','Business Tycoon','Market Kings'],how:'Each day choose price, stock and ads. Happy customers grow your empire.',win:'Reach 2,000 coins in 10 days.'},
 {engine:'cards',genre:'Card Game',hue:0,icon:'🃏',hero:'Vegas Vi',role:'Card shark',gear:'cards',
  words:['cards','card','poker','blackjack','taash','cartas'],
  titles:['Twenty-One','Velvet Table','Card Kings','Golden Hand'],how:'Hit for another card, stand to hold. Closest to 21 wins.',win:'Win 3 hands to take the table.'},
 {engine:'drawing',genre:'Drawing & Colour',hue:300,icon:'🎨',hero:'Pico Palette',role:'Colour forger',gear:'brush',
  words:['drawing','draw','colour','color','paint','art','rang','dibujo','dessin'],
  titles:['Colour Forge','Rainbow Studio','Paint the World','Art Kingdom'],how:'Pick a colour and brush. Paint the challenge your way.',win:'Cover the canvas with colour to win.'},
 {engine:'monster',genre:'Monster-Taming RPG',hue:340,icon:'🐉',hero:'Tamer Tara',role:'Monster friend',gear:'orb',
  words:['monster','pokemon','dragon','creature','janwar','monstruo'],
  titles:['Monster Meadows','Dragon Friend','Creature Quest','Tamer Legends'],how:'Battle wild monsters and catch them to build your team.',win:'Catch the strongest team.'},
 {engine:'dungeon',genre:'RPG · Dungeon',hue:35,icon:'⚔️',hero:'Sir Loot',role:'Dungeon crawler',gear:'sword',
  words:['rpg','dungeon','knight','sword','treasure','quest','talwar'],
  titles:['Deep Dungeon','Knight of Gold','Treasure Below','Legend Quest'],how:'Descend, fight, loot, level up. Every run is new.',win:'Grab the treasure and escape.'},
 {engine:'stealth',genre:'Stealth',hue:150,icon:'🥷',hero:'Shadow Nia',role:'Unseen infiltrator',gear:'mask',
  words:['stealth','ninja','spy','sneak','chupke','espia'],
  titles:['Silent Compound','Shadow Mission','Unseen','Night Infiltrator'],how:'Stay out of vision cones. Reach the goal unseen.',win:'Finish without being caught.'},
 {engine:'fighting',genre:'Fighting',hue:20,icon:'🥊',hero:'Ryu Storm',role:'Duel master',gear:'belt',
  words:['fighting','fight','boxing','karate','duel','ladai','pelea'],
  titles:['Storm Dojo','Duel Kings','Fist of Legends','Arena Duel'],how:'Punch, kick and block. First to empty the rival health bar wins.',win:'Win the duel.'},
 {engine:'royale',genre:'Battle Royale',hue:275,icon:'👑',hero:'Last One Lux',role:'Zone survivor',gear:'crown',
  words:['battle royale','royale','last man','zone','free fire','pubg'],
  titles:['Last One Standing','Shrinking Zone','Royale Kings','Final Circle'],how:'Loot, fight, stay inside the shrinking zone.',win:'Be the last one standing.'},
 {engine:'sandbox',genre:'Sandbox · Build World',hue:190,icon:'🧱',hero:'Builder Bree',role:'World maker',gear:'hat',
  words:['build','building','sandbox','blocks','minecraft','banana','construir'],
  titles:['Sandbox World','Build Anything','Block Kingdom','World Maker'],how:'Place blocks, build your world, your rules.',win:'Build the challenge structure.'},
 {engine:'hidden',genre:'Hidden Object',hue:45,icon:'🔍',hero:'Detective Dot',role:'Clue finder',gear:'lens',
  words:['hidden','find','search','detective','mystery','dhundo','buscar'],
  titles:['Mystery Manor','Hidden Clues','Detective Dot','Secret Scene'],how:'Spot every hidden item in the scene.',win:'Find all clues before time ends.'},
 {engine:'tilematch',genre:'Tile-Matching',hue:170,icon:'💎',hero:'Gemma Match',role:'Tile matcher',gear:'gem',
  words:['match','candy','gems','tiles','match 3'],
  titles:['Gem Gardens','Candy Cascade','Match Kingdom','Jewel Storm'],how:'Swap tiles, match three, trigger cascades.',win:'Reach the score target.'},
 {engine:'story',genre:'Story Adventure',hue:40,icon:'📖',hero:'Storyteller Sol',role:'Choice weaver',gear:'book',
  words:['story','kahani','fairy','magic story','cuento','histoire'],
  titles:['Story Realms','The Glowing Book','Choice Kingdom','Tale of Worlds'],how:'Your choices write the ending. Replay for other endings.',win:'Reach an ending.'}
];
const SETTING_WORDS=[
 ['space',['space','rocket','alien','galaxy','moon','star']],
 ['ocean',['ocean','sea','beach','underwater','samundar','playa']],
 ['forest',['forest','jungle','tree','village','jangal']],
 ['castle',['castle','royal','king','queen','princess','mahal']],
 ['desert',['desert','sand','sahara','registhan']],
 ['school',['school','home','class','padhai']],
 ['racing',['racing','highway','road','car']],
 ['neon',['city','neon','night','miami','sheher']]];
const SETTING_NAMES={neon:'Neon City',forest:'Mystic Forest',desert:'Cyber Desert',space:'Space Station',racing:'Racing Highway',castle:'Royal Castle',ocean:'Ocean World',school:'School / Home'};
const COLORS={pink:330,red:0,blue:215,green:130,gold:45,purple:275,orange:25,black:260,white:210,gulabi:330,laal:0,neela:215,hara:130};

function parseKeyword(raw){
 const text=norm(raw),words=text.split(' ').filter(Boolean);
 let best=null,bestScore=0;
 INTENTS.forEach(it=>{let s=0;
  it.words.forEach(w=>{const nw=norm(w);
   if(text===nw)s+=10;else if((' '+text+' ').includes(' '+nw+' '))s+=nw.includes(' ')?6:4;
   else if(words.some(x=>x.length>3&&nw.startsWith(x)))s+=1;});
  if(s>bestScore){bestScore=s;best=it;}});
 /* science+puzzle together = knowledge first (user example) */
 if(/\b(science|knowledge|quiz)\b/.test(text)&&best&&best.engine==='brain')
  best=INTENTS.find(i=>i.engine==='quiz');
 let setting=null;
 SETTING_WORDS.forEach(([id,ws])=>{if(!setting&&ws.some(w=>words.includes(w)))setting=id;});
 let difficulty='normal';
 if(/\b(easy|simple|bachon|kids|kid)\b/.test(text))difficulty='easy';
 if(/\b(hard|difficult|mushkil|boss|hardcore)\b/.test(text))difficulty='hard';
 let hue=null;Object.keys(COLORS).forEach(c=>{if(words.includes(c))hue=COLORS[c];});
 const num=(re,d)=>{const m=text.match(re);return m?Number(m[1]):d;};
 return{text,intent:bestScore>0?best:null,score:bestScore,setting,difficulty,hue,
  rules:{time:clamp(num(/(\d+)\s*(second|sec|seconds)/,90),30,300),
   target:clamp(num(/(\d+)\s*(point|points|score|coin|coins)/,600),100,5000),
   enemies:Math.round(clamp(num(/(\d+)\s*(enemy|enemies|monster|monsters)/,6),0,24)),
   health:Math.round(clamp(num(/(\d+)\s*(health|life|lives|heart|hearts)/,3),1,9))}};
}

const CUSTOM_ENGINES=['platform','quiz','brain','sandbox','story','tilematch','hidden'];
function buildGame(raw,opts){
 opts=opts||{};
 const keyword=String(raw||'').trim().slice(0,80)||'my game';
 const p=parseKeyword(keyword);
 const seed=opts.seed?Math.round(clamp(opts.seed,1,999999)):(hash(norm(keyword))%999999)+1;
 const it=p.intent||null;
 const engine=opts.engine||(it?it.engine:CUSTOM_ENGINES[seed%CUSTOM_ENGINES.length]);
 const base=INTENTS.find(i=>i.engine===engine)||it||INTENTS[12];
 const hue=opts.hue!=null?opts.hue:(p.hue!=null?p.hue:(base.hue+seed%40-20+360)%360);
 const setting=opts.setting||p.setting||(engine==='racing'?'racing':engine==='fashion'?'castle':'neon');
 const difficulty=opts.difficulty||p.difficulty;
 const pretty=titleCase(keyword.replace(/\b(game|please|make|banao|banana)\b/g,'').trim())||'My Game';
 const title=opts.title||(it?base.titles[seed%base.titles.length]:pretty+' World');
 const cfg={kind:'keyword',version:1,keyword,slug:slug(keyword),title,
  subtitle:pretty+' · '+(it?base.genre:'Custom Game')+' · '+SETTING_NAMES[setting],
  engine,genre:it?base.genre:'Custom · '+pretty,setting,settingName:SETTING_NAMES[setting],
  difficulty,seed,hue,icon:base.icon,
  character:{name:opts.character||base.hero,role:base.role,gear:base.gear},
  rules:Object.assign({},p.rules,opts.rules||{}),
  how:base.how,win:base.win,custom:!it,
  cover:{scene:setting,prop:engine,hue},
  createdAt:new Date().toISOString()};
 cfg.imagePrompt=imagePrompt(cfg);
 return cfg;
}
function imagePrompt(cfg){
 return 'Cinematic AAA video game cover art for "'+cfg.title+'", a '+cfg.genre+
 ' game set in '+cfg.settingName+', hero character '+cfg.character.name+
 ' ('+cfg.character.role+'), golden-hour light, photorealistic next-gen game graphics, '+
 'rich detail, shallow depth of field, 16:9 widescreen, no text, no logos, original characters';
}

/* Layered local cinematic cover: sky, sun, skyline/mountains, prop, character. */
function propSVG(engine,hue){
 const c='hsl('+hue+',90%,65%)',d='hsl('+hue+',70%,28%)';
 const P={
  fashion:'<path d="M0-70 L26-18 L52 66 L-52 66 L-26-18Z" fill="'+c+'"/><circle cx="0" cy="-86" r="17" fill="#f2c49b"/><path d="M-20-92 A20 20 0 0 1 20-92 L16-70 Q0-82-16-70Z" fill="#2a1608"/><circle cx="0" cy="-34" r="8" fill="#fff"/>',
  racing:'<path d="M-105 34 Q-96-6-44-14 L-18-44 Q44-52 76-16 L108-4 Q118 22 104 34Z" fill="'+c+'"/><rect x="-30" y="-42" width="58" height="26" rx="9" fill="#0b1026"/><circle cx="-58" cy="38" r="21" fill="#0a0a14"/><circle cx="-58" cy="38" r="9" fill="#e5e7eb"/><circle cx="66" cy="38" r="21" fill="#0a0a14"/><circle cx="66" cy="38" r="9" fill="#e5e7eb"/><rect x="-104" y="8" width="26" height="9" rx="4" fill="#fef9c3"/>',
  quiz:'<path d="M-16 62 L-10-6 L-44-34 L-20-66 L22-52 L44-78 L58-34 L26-12 L34 62Z" fill="#67e8f9" opacity=".9"/><circle cx="-52" cy="-58" r="13" fill="#facc15"/><circle cx="66" cy="8" r="10" fill="#f472b6"/><text x="-14" y="34" font-size="64" font-weight="900" fill="#fff">?</text>',
  brain:'<circle cx="-30" cy="-30" r="42" fill="'+c+'"/><circle cx="32" cy="-34" r="46" fill="'+d+'"/><circle cx="0" cy="22" r="48" fill="'+c+'" opacity=".85"/><path d="M-58-20 Q-24-48 2-18 Q30-52 60-20" stroke="#fff" stroke-width="6" fill="none"/>',
  hunting:'<path d="M-70 58 L-38-30 L-58-58 M-38-30 L-14-64 M-38-30 L-70-44" stroke="#3f2a12" stroke-width="11" fill="none" stroke-linecap="round"/><ellipse cx="6" cy="6" rx="66" ry="38" fill="#92400e"/><circle cx="-62" cy="-34" r="24" fill="#b45309"/><path d="M58-8 L92-34" stroke="#92400e" stroke-width="12" stroke-linecap="round"/><rect x="-38" y="34" width="12" height="52" fill="#78350f"/><rect x="34" y="34" width="12" height="52" fill="#78350f"/>',
  shooter:'<rect x="-90" y="-14" width="150" height="30" rx="12" fill="'+d+'"/><rect x="52" y="-26" width="52" height="16" rx="7" fill="'+c+'"/><rect x="-24" y="14" width="26" height="52" rx="8" fill="#111827"/><circle cx="-58" cy="1" r="10" fill="'+c+'"/>',
  shmup:'<path d="M0-92 L34 30 L86 76 L30 62 L18 92 L-18 92 L-30 62 L-86 76 L-34 30Z" fill="'+c+'"/><circle cx="0" cy="-30" r="17" fill="#0b1026"/><path d="M-14 92 Q0 128 14 92Z" fill="#f59e0b"/>',
  cooking:'<ellipse cx="0" cy="46" rx="92" ry="24" fill="#e5e7eb"/><path d="M-78 42 A78 58 0 0 1 78 42Z" fill="'+c+'"/><circle cx="0" cy="-24" r="13" fill="#facc15"/>',
  farming:'<path d="M0 76 Q-6 10-44-44 M0 76 Q2 0 0-70 M0 76 Q10 8 48-40" stroke="#65a30d" stroke-width="10" fill="none"/><ellipse cx="-48" cy="-52" rx="17" ry="30" fill="#facc15" transform="rotate(-24 -48 -52)"/><ellipse cx="0" cy="-82" rx="18" ry="34" fill="#fde047"/><ellipse cx="52" cy="-48" rx="17" ry="30" fill="#facc15" transform="rotate(24 52 -48)"/>',
  music:'<circle cx="-36" cy="48" r="30" fill="'+c+'"/><rect x="-10" y="-78" width="14" height="126" fill="'+c+'"/><path d="M4-78 Q66-62 54-6 Q38-40 4-34Z" fill="'+d+'"/><circle cx="44" cy="58" r="24" fill="'+d+'"/>',
  sports:'<circle cx="0" cy="0" r="74" fill="#fff"/><path d="M0-34 L32-10 L20 28 L-20 28 L-32-10Z" fill="#111827"/><path d="M0-74 L0-34 M70-24 L32-10 M44 60 L20 28 M-44 60 L-20 28 M-70-24 L-32-10" stroke="#111827" stroke-width="6"/>',
  horror:'<path d="M-74 76 V-26 L0-84 L74-26 V76Z" fill="#0b1220"/><rect x="-22" y="8" width="44" height="68" fill="#facc15" opacity=".9"/><circle cx="-44" cy="-18" r="11" fill="#fef9c3"/><circle cx="44" cy="-18" r="11" fill="#fef9c3"/>',
  monster:'<ellipse cx="0" cy="8" rx="72" ry="66" fill="'+c+'"/><circle cx="-26" cy="-18" r="15" fill="#fff"/><circle cx="28" cy="-18" r="15" fill="#fff"/><circle cx="-26" cy="-18" r="7" fill="#111"/><circle cx="28" cy="-18" r="7" fill="#111"/><path d="M-34 34 Q0 58 36 30" stroke="#111" stroke-width="7" fill="none"/><path d="M-52-58 L-34-88 L-16-60 M20-62 L42-90 L54-56" fill="'+d+'"/>',
  dungeon:'<path d="M-12 78 L28-70 L48-84 L40-52 L8 66Z" fill="#e5e7eb"/><rect x="-34" y="48" width="62" height="14" rx="7" fill="#f59e0b" transform="rotate(-18 -3 55)"/><circle cx="-30" cy="74" r="14" fill="#facc15"/>',
  drawing:'<circle cx="-38" cy="-24" r="34" fill="#f43f5e"/><circle cx="34" cy="-30" r="34" fill="#38bdf8"/><circle cx="0" cy="36" r="38" fill="#facc15"/><rect x="46" y="-72" width="13" height="92" rx="6" fill="#92400e" transform="rotate(28 52 -26)"/>'
 };
 return P[engine]||'<circle cx="0" cy="-6" r="66" fill="'+c+'"/><path d="M-66 58 Q0-96 66 58Z" fill="'+d+'" opacity=".8"/><text x="-24" y="30" font-size="76" font-weight="900" fill="#fff">★</text>';
}
function coverSVG(cfg,w,h){
 w=w||1200;h=h||675;const hue=cfg.hue,seed=cfg.seed;
 const stars=Array.from({length:70},(_,i)=>{
  const x=(i*173+seed)%1200,y=(i*97+seed)%360;
  return '<circle cx="'+x+'" cy="'+y+'" r="'+(1+i%3)+'" fill="#fff" opacity="'+(.25+(i%5)*.14)+'"/>';}).join('');
 const skyline=cfg.setting==='neon'||cfg.setting==='racing'||cfg.setting==='school'
  ?Array.from({length:16},(_,i)=>{const bw=70,bh=120+((i*67+seed)%230);
    return '<rect x="'+(i*bw-10)+'" y="'+(560-bh)+'" width="'+(bw-12)+'" height="'+bh+'" fill="rgba(5,6,24,.72)"/>'+
    Array.from({length:8},(_,j)=>'<rect x="'+(i*bw+6+(j%3)*18)+'" y="'+(575-bh+Math.floor(j/3)*34)+'" width="9" height="12" fill="#fde68a" opacity=".85"/>').join('');}).join('')
  :'<path d="M0 560 L170 390 L330 520 L520 350 L720 530 L920 380 L1200 520 V675 H0Z" fill="rgba(4,8,20,.62)"/>'+
   '<path d="M0 620 L240 500 L470 600 L760 480 L1200 600 V675 H0Z" fill="rgba(2,4,14,.85)"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="'+w+'" height="'+h+'" role="img" aria-label="'+esc(cfg.title)+' cover">'
 +'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
 +'<stop offset="0" stop-color="hsl('+hue+',72%,12%)"/><stop offset=".52" stop-color="hsl('+hue+',78%,30%)"/>'
 +'<stop offset=".82" stop-color="hsl('+((hue+55)%360)+',92%,55%)"/><stop offset="1" stop-color="hsl(32,96%,62%)"/></linearGradient>'
 +'<radialGradient id="sun" cx=".76" cy=".3" r=".55"><stop offset="0" stop-color="#fff7cc"/>'
 +'<stop offset=".28" stop-color="hsla(42,100%,72%,.9)"/><stop offset="1" stop-color="transparent"/></radialGradient></defs>'
 +'<rect width="1200" height="675" fill="url(#sky)"/><rect width="1200" height="675" fill="url(#sun)"/>'+stars
 +'<circle cx="912" cy="202" r="72" fill="#fff3c4"/>'+skyline
 +'<g transform="translate(842,430) scale(1.55)">'+propSVG(cfg.engine,hue)+'</g>'
 +'<rect x="0" y="548" width="1200" height="127" fill="rgba(0,0,0,.38)"/>'
 +'<text x="56" y="612" font-family="Arial Black,Arial" font-size="58" font-weight="900" fill="#fff" letter-spacing="1">'+esc(cfg.title.toUpperCase().slice(0,30))+'</text>'
 +'<text x="58" y="648" font-family="Arial" font-size="21" font-weight="700" fill="hsl('+hue+',100%,86%)" letter-spacing="4">'+esc((cfg.genre+' · '+cfg.settingName).toUpperCase().slice(0,58))+'</text>'
 +'</svg>';
}

/* Share route: #/g/<slug>/<code> — whole game page rebuilds from code. */
function encodeGame(cfg){
 const s=JSON.stringify(cfg);
 const b=typeof Buffer!=='undefined'?Buffer.from(s,'utf8').toString('base64')
  :btoa(unescape(encodeURIComponent(s)));
 return b.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function decodeGame(code){
 try{code=String(code||'').trim();
  const m=code.match(/#\/g\/[^/]+\/([A-Za-z0-9_-]+)/);if(m)code=m[1];
  code=code.replace(/-/g,'+').replace(/_/g,'/');
  while(code.length%4)code+='=';
  const s=typeof Buffer!=='undefined'?Buffer.from(code,'base64').toString('utf8')
   :decodeURIComponent(escape(atob(code)));
  const o=JSON.parse(s);
  if(!o||o.kind!=='keyword'||!o.keyword)return null;
  return buildGame(o.keyword,o);
 }catch(e){return null;}
}
function routeFor(cfg){return '#/g/'+cfg.slug+'/'+encodeGame(cfg);}
function parseRoute(hash){
 const m=String(hash||'').match(/^#\/g\/([^/]+)\/([A-Za-z0-9_-]+)/);
 return m?decodeGame(m[2]):null;
}

/* Standalone exported game website: one HTML file, playable anywhere. */
function standaloneHTML(cfg){
 const cover=coverSVG(cfg,1200,675);
 return '<!doctype html><html lang="en"><head><meta charset="utf-8">'
 +'<meta name="viewport" content="width=device-width,initial-scale=1">'
 +'<title>'+esc(cfg.title)+' — made with PlayForge</title><style>'
 +'*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif;background:#07071a;color:#fff}'
 +'.cover{width:100%;height:auto;display:block}main{max-width:960px;margin:auto;padding:22px}'
 +'h1{font-size:clamp(34px,7vw,64px);margin:8px 0;text-transform:uppercase}'
 +'canvas{width:100%;height:auto;background:#0b1026;border-radius:18px;touch-action:none}'
 +'button{font-size:20px;font-weight:900;padding:16px 26px;border:0;border-radius:999px;'
 +'background:hsl('+cfg.hue+',90%,58%);color:#fff;cursor:pointer}.hud{font-weight:900;font-size:20px;margin:12px 0}'
 +'</style></head><body><div class="cover">'+cover+'</div><main>'
 +'<p>'+esc(cfg.genre)+' · '+esc(cfg.settingName)+' · with '+esc(cfg.character.name)+'</p>'
 +'<h1>'+esc(cfg.title)+'</h1><p>'+esc(cfg.how)+' '+esc(cfg.win)+'</p>'
 +'<div class="hud" id="hud">Score 0 · Tap / arrows to move · Collect ★ · Avoid ●</div>'
 +'<canvas id="c" width="960" height="540"></canvas>'
 +'<p><button onclick="start()">▶ PLAY</button></p>'
 +'<p>Made with PLAYFORGE — keyword: '+esc(cfg.keyword)+'. Ages 5 to 110.</p></main>'
 +'<script>const cv=document.getElementById("c"),x=cv.getContext("2d");'
 +'let px=480,score=0,items=[],run=false,t=0;'
 +'function spawn(){items.push({x:60+Math.random()*840,y:-30,good:Math.random()<.7,s:2+Math.random()*3})}'
 +'function start(){score=0;items=[];run=true;t=0;loop()}'
 +'addEventListener("keydown",e=>{if(e.key==="ArrowLeft")px-=34;if(e.key==="ArrowRight")px+=34});'
 +'cv.addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect();px=(e.clientX-r.left)*960/r.width});'
 +'function loop(){if(!run)return;t++;if(t%28===0)spawn();'
 +'const g=x.createLinearGradient(0,0,0,540);g.addColorStop(0,"hsl('+cfg.hue+',70%,14%)");'
 +'g.addColorStop(1,"hsl('+((cfg.hue+60)%360)+',80%,34%)");x.fillStyle=g;x.fillRect(0,0,960,540);'
 +'x.font="54px Arial";x.fillText("'+cfg.icon+'",px-27,505);'
 +'items=items.filter(i=>{i.y+=i.s;x.font="40px Arial";x.fillText(i.good?"★":"●",i.x-20,i.y);'
 +'if(i.y>455&&i.y<520&&Math.abs(i.x-px)<55){score+=i.good?50:-40;return false}return i.y<570});'
 +'document.getElementById("hud").textContent="Score "+score+" · Target '+cfg.rules.target+'";'
 +'if(score>='+cfg.rules.target+'){run=false;document.getElementById("hud").textContent="🏆 YOU WIN · Score "+score;return}'
 +'requestAnimationFrame(loop)}start();<\/script></body></html>';
}

return{INTENTS,SETTING_NAMES,norm,slug,hash,parseKeyword,buildGame,imagePrompt,
 coverSVG,propSVG,encodeGame,decodeGame,routeFor,parseRoute,standaloneHTML};
});
