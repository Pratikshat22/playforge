(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;root.PlayForgeGenres=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
/* PLAYFORGE Genre Universe — every genre, playable in the browser.
   Pure logic here (testable in Node); rendering/input in genre-app.js.
   Honest scope: rich 2.5D browser games, not GTA-level 3D realism. */
const GENRES=[
 {id:'hunting',title:'Wild Hunt',genre:'Hunting',shelf:'Action',tag:'Track. Aim. One clean shot.',hue:96,art:'forest',how:'Move to aim, click / tap to shoot. Hit moving targets before time runs out. Golden target = bonus.',win:'Score 600+ to win the hunt.'},
 {id:'shooter',title:'Neon Arena',genre:'Shooting',shelf:'Action',tag:'Waves of enemies. Hold the arena.',hue:265,art:'arena',how:'Move with arrows / touch, X or ● to shoot, stomp enemies, collect coins.',win:'Reach the win score before health or time ends.'},
 {id:'fashion',title:'Style Studio',genre:'Girls · Fashion',shelf:'Creative',tag:'Dress-up, makeup and runway styling.',hue:330,art:'runway',how:'Pick outfit, hair, makeup and accessory to match the style challenge, then walk the runway.',win:'Style score 70+ wins the show.'},
 {id:'brain',title:'Mind Forge',genre:'Brain Puzzle',shelf:'Brain & Knowledge',tag:'Memory, pattern and logic under pressure.',hue:190,art:'mind',how:'Flip cards and match every pair. Fewer moves and faster time = higher score.',win:'Match all pairs to win.'},
 {id:'quiz',title:'Knowledge Clash',genre:'Knowledge Quiz',shelf:'Brain & Knowledge',tag:'World, science, sport and history.',hue:42,art:'quiz',how:'Answer 10 questions. Fast correct answers score more. One 50:50 lifeline.',win:'7+ correct answers wins.'},
 {id:'racing',title:'Midnight GP',genre:'Racing',shelf:'Action',tag:'Dodge traffic at full speed.',hue:350,art:'road',how:'Steer with arrows / touch, grab coins, avoid traffic.',win:'Reach the win score before time ends.'},
 {id:'platform',title:'Skybound',genre:'Platform Adventure',shelf:'Adventure',tag:'Run, leap, collect, survive.',hue:210,art:'sky',how:'Run and double-jump across platforms, collect coins, stomp enemies.',win:'Reach the win score.'},
 {id:'horror',title:'The Hollow House',genre:'Survival Horror',shelf:'Adventure',tag:'A flashlight. Five pages. Something in the dark.',hue:160,art:'house',how:'Move the light with mouse / finger. Find 5 pages. If the ghost touches your light, run.',win:'Collect all 5 pages to escape.'},
 {id:'cooking',title:'Master Kitchen',genre:'Cooking',shelf:'Life & Sim',tag:'Cook the order. Beat the clock.',hue:18,art:'kitchen',how:'Tap ingredients in the exact recipe order. Wrong ingredient breaks the dish.',win:'Serve 3 dishes to win.'},
 {id:'farming',title:'Golden Acres',genre:'Farming',shelf:'Life & Sim',tag:'Plant, water, harvest, grow rich.',hue:80,art:'farm',how:'Tap a plot to plant, tap again to water, wait for gold, tap to harvest and sell.',win:'Earn 300 coins to win the season.'},
 {id:'music',title:'Beat Drop',genre:'Music Rhythm',shelf:'Creative',tag:'Hit the beat. Ride the drop.',hue:285,art:'beat',how:'Notes fall in 4 lanes. Press D F J K or tap the lane when the note hits the line.',win:'Score 800+ for a hit record.'},
 {id:'sports',title:'Penalty Kings',genre:'Sports',shelf:'Action',tag:'Five penalties. One keeper. Glory.',hue:130,art:'stadium',how:'Aim inside the goal and click / tap to shoot. Corners score more, keeper reads you.',win:'Score 3 of 5 to lift the cup.'},
 {id:'tower',title:'Last Bastion',genre:'Strategy · Tower Defence',shelf:'Brain & Knowledge',tag:'Build towers. Stop the swarm.',hue:230,art:'castle',how:'Tap tiles to build towers with gold. Towers shoot enemies walking the path.',win:'Survive all waves with lives left.'},
 {id:'city',title:'Empire Shop',genre:'Simulation · City & Shop',shelf:'Life & Sim',tag:'Run a shop. Grow an empire.',hue:36,art:'city',how:'Each day choose price, stock and ads. Happy customers and profit grow your empire.',win:'Reach 2,000 coins in 10 days.'},
 {id:'cards',title:'Twenty-One',genre:'Card Game',shelf:'Brain & Knowledge',tag:'Beat the dealer. Do not bust.',hue:0,art:'cards',how:'Hit for another card, stand to hold. Closest to 21 without going over wins the hand.',win:'Win 3 hands to take the table.'},
 {id:'drawing',title:'Colour Forge',genre:'Drawing & Colour',shelf:'Creative',tag:'Paint the challenge. Make it yours.',hue:300,art:'paint',how:'Pick a colour and brush, paint inside the canvas to complete the art challenge.',win:'Cover the canvas with colour to win.'}
];
const SHELVES=['Action','Adventure','Brain & Knowledge','Creative','Life & Sim'];
function genreById(id){return GENRES.find(g=>g.id===id)||null;}
function clamp(v,a,b){v=Number(v);if(!isFinite(v))v=a;return Math.min(b,Math.max(a,v));}
const DIFF={easy:{label:'Easy',speed:.7,time:1.35,score:1},normal:{label:'Normal',speed:1,time:1,score:1},hard:{label:'Hard',speed:1.45,time:.75,score:1.5}};
function diffOf(d){return DIFF[d]||DIFF.normal;}
/* Deterministic RNG so games/tests are reproducible */
function rng(seed){let x=(seed>>>0)||1;return()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648;};}
function shuffle(arr,rand){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

/* ---- Knowledge quiz ---- */
const QUIZ=[
 {q:'Which planet is called the Red Planet?',a:['Venus','Mars','Jupiter','Mercury'],c:1,cat:'Science'},
 {q:'What is 15% of 200?',a:['20','25','30','35'],c:2,cat:'Maths'},
 {q:'Which is the largest ocean on Earth?',a:['Atlantic','Indian','Arctic','Pacific'],c:3,cat:'World'},
 {q:'Water is made of hydrogen and…?',a:['Carbon','Oxygen','Nitrogen','Helium'],c:1,cat:'Science'},
 {q:'How many players of one football team are on the pitch?',a:['9','10','11','12'],c:2,cat:'Sport'},
 {q:'Which country is home to the kangaroo?',a:['India','Australia','Brazil','Kenya'],c:1,cat:'World'},
 {q:'What gas do plants absorb from the air?',a:['Oxygen','Hydrogen','Carbon dioxide','Nitrogen'],c:2,cat:'Science'},
 {q:'In which year did humans first land on the Moon?',a:['1959','1969','1979','1989'],c:1,cat:'History'},
 {q:'What is the square root of 144?',a:['11','12','13','14'],c:1,cat:'Maths'},
 {q:'Which instrument measures temperature?',a:['Barometer','Thermometer','Altimeter','Speedometer'],c:1,cat:'Science'},
 {q:'The Great Wall is in which country?',a:['Japan','Korea','China','Mongolia'],c:2,cat:'World'},
 {q:'How many sides does a hexagon have?',a:['5','6','7','8'],c:1,cat:'Maths'},
 {q:'Which organ pumps blood around the body?',a:['Liver','Brain','Heart','Lung'],c:2,cat:'Science'},
 {q:'Olympic rings: how many are there?',a:['4','5','6','7'],c:1,cat:'Sport'},
 {q:'Which is the longest river in the world?',a:['Amazon','Nile','Ganga','Mississippi'],c:1,cat:'World'},
 {q:'What do bees collect from flowers to make honey?',a:['Pollen only','Nectar','Sap','Dew'],c:1,cat:'Nature'}
];
function quizRound(seed,count){const rand=rng(seed||7);
 return shuffle(QUIZ,rand).slice(0,count||10).map(item=>{
  const order=shuffle(item.a.map((t,i)=>({t,ok:i===item.c})),rand);
  return{q:item.q,cat:item.cat,options:order.map(o=>o.t),correct:order.findIndex(o=>o.ok)};});}
function quizScore(correct,secondsLeft,difficulty){return Math.round((correct*100+Math.max(0,secondsLeft)*2)*diffOf(difficulty).score);}

/* ---- Brain memory puzzle ---- */
const MEMORY_FACES=['◆','●','▲','■','★','♥','✦','⬟','⬢','✚','◐','♞'];
function memoryDeck(pairs,seed){const rand=rng(seed||11);const faces=MEMORY_FACES.slice(0,clamp(pairs,4,12));
 return shuffle(faces.concat(faces),rand).map((face,i)=>({id:i,face,open:false,done:false}));}
function memoryScore(moves,seconds,pairs){return Math.max(0,pairs*200-moves*15-seconds*2);}

/* ---- Fashion / dress-up studio (creative styling, respectful) ---- */
const FASHION={
 themes:[
  {id:'redcarpet',name:'Red Carpet Night',want:{outfit:'gown',hair:'waves',makeup:'glam',extra:'jewels'}},
  {id:'garden',name:'Garden Party',want:{outfit:'floral',hair:'braid',makeup:'natural',extra:'hat'}},
  {id:'popstar',name:'Pop Star Stage',want:{outfit:'sparkle',hair:'pony',makeup:'bold',extra:'mic'}},
  {id:'royal',name:'Royal Ball',want:{outfit:'royal',hair:'bun',makeup:'classic',extra:'crown'}},
  {id:'beach',name:'Beach Sunset',want:{outfit:'summer',hair:'waves',makeup:'natural',extra:'glasses'}}
 ],
 outfit:[{id:'gown',name:'Velvet Gown',color:'#7f1d3a'},{id:'floral',name:'Floral Dress',color:'#f472b6'},{id:'sparkle',name:'Sparkle Set',color:'#8b5cf6'},{id:'royal',name:'Royal Gown',color:'#1d4ed8'},{id:'summer',name:'Summer Dress',color:'#f59e0b'},{id:'suit',name:'Power Suit',color:'#111827'}],
 hair:[{id:'waves',name:'Long Waves',color:'#3b2314'},{id:'braid',name:'Braid',color:'#111111'},{id:'pony',name:'High Ponytail',color:'#6d28d9'},{id:'bun',name:'Elegant Bun',color:'#1f2937'},{id:'bob',name:'Chic Bob',color:'#b45309'}],
 makeup:[{id:'glam',name:'Glam',lip:'#be123c',shadow:'#7c3aed'},{id:'natural',name:'Natural Glow',lip:'#f9a8d4',shadow:'#fde68a'},{id:'bold',name:'Bold Stage',lip:'#dc2626',shadow:'#06b6d4'},{id:'classic',name:'Classic',lip:'#991b1b',shadow:'#d6c7a8'}],
 extra:[{id:'jewels',name:'Jewellery'},{id:'hat',name:'Sun Hat'},{id:'mic',name:'Star Mic'},{id:'crown',name:'Crown'},{id:'glasses',name:'Sunglasses'},{id:'bag',name:'Designer Bag'}]
};
function fashionScore(themeId,look){const th=FASHION.themes.find(t=>t.id===themeId)||FASHION.themes[0];
 let score=20;const hits=[];
 ['outfit','hair','makeup','extra'].forEach(k=>{if(look&&look[k]===th.want[k]){score+=20;hits.push(k);}});
 return{score,theme:th.name,hits,verdict:score>=90?'Iconic. Front page.':score>=70?'Runway ready.':score>=50?'Lovely, tweak one piece.':'Bold choice — check the theme hints.'};}

/* ---- Cooking ---- */
const RECIPES=[
 {name:'Masala Burger',steps:['Bun','Patty','Cheese','Tomato','Sauce','Bun top']},
 {name:'Fruit Salad',steps:['Apple','Banana','Mango','Grapes','Mint']},
 {name:'Veg Pizza',steps:['Base','Sauce','Cheese','Pepper','Onion','Bake']},
 {name:'Rainbow Cake',steps:['Flour','Sugar','Egg','Cocoa','Cream','Cherry']}
];
function cookingCheck(recipe,chosen){return recipe.steps[chosen.length-1]===chosen[chosen.length-1];}

/* ---- Tower defence sim (pure step, used by canvas + tests) ---- */
function tdNew(gold,lives){return{gold:gold||120,lives:lives||10,wave:0,kills:0,leaked:0,towers:[],enemies:[],over:false,won:false};}
function tdPlace(state,x,y,cost){cost=cost||40;
 if(state.gold<cost)return{ok:false,why:'Not enough gold'};
 if(state.towers.some(t=>t.x===x&&t.y===y))return{ok:false,why:'Tower already there'};
 state.gold-=cost;state.towers.push({x,y,range:2.6,dmg:1,cool:0});return{ok:true};}
function tdSpawn(state,count,hp){for(let i=0;i<count;i++)state.enemies.push({pos:-i*1.4,hp:hp||3,maxHp:hp||3,speed:.55});return state;}
/* Path is a straight lane y=3 across a 12x7 grid; towers shoot nearest in range. */
function tdStep(state,dt){if(state.over)return state;
 state.enemies.forEach(e=>{e.pos+=e.speed*dt;});
 state.towers.forEach(t=>{t.cool-=dt;if(t.cool>0)return;
  const target=state.enemies.filter(e=>e.hp>0&&Math.hypot(e.pos-t.x,3-t.y)<=t.range)
   .sort((a,b)=>b.pos-a.pos)[0];
  if(target){target.hp-=t.dmg;t.cool=.55;}});
 state.enemies=state.enemies.filter(e=>{
  if(e.hp<=0){state.kills++;state.gold+=12;return false;}
  if(e.pos>=12){state.leaked++;state.lives--;return false;}
  return true;});
 if(state.lives<=0){state.over=true;state.won=false;}
 return state;}

/* ---- Shop simulation ---- */
function shopDay(state,choice,rand){rand=rand||Math.random;
 const price=clamp(choice.price,5,60),stock=clamp(choice.stock,0,100),ads=clamp(choice.ads,0,50);
 const demand=Math.max(0,Math.round((70-price)*(.7+rand()*.6)+ads*1.2));
 const sold=Math.min(stock,demand);
 const revenue=sold*price,cost=stock*8+ads*4,profit=revenue-cost;
 const happy=clamp(Math.round(100-Math.abs(price-25)*2+(sold>=demand?10:-15)),0,100);
 state.coins+=profit;state.day++;state.happy=happy;
 return{demand,sold,revenue,cost,profit,happy,coins:state.coins,day:state.day};}

/* ---- Cards: Twenty-One ---- */
function cardDeck(seed){const rand=rng(seed||5);const suits=['♠','♥','♦','♣'],ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
 const deck=[];suits.forEach(s=>ranks.forEach(r=>deck.push({rank:r,suit:s,
  value:r==='A'?11:['J','Q','K'].includes(r)?10:Number(r)})));
 return shuffle(deck,rand);}
function handValue(cards){let total=cards.reduce((s,c)=>s+c.value,0);
 let aces=cards.filter(c=>c.rank==='A').length;
 while(total>21&&aces>0){total-=10;aces--;}return total;}
function dealerPlay(deck,hand){while(handValue(hand)<17&&deck.length)hand.push(deck.pop());return hand;}

/* ---- Rhythm / penalty / hunting scoring ---- */
function rhythmJudge(offsetMs){const a=Math.abs(offsetMs);
 return a<=60?{label:'PERFECT',points:100}:a<=130?{label:'GREAT',points:70}:a<=220?{label:'GOOD',points:40}:{label:'MISS',points:0};}
function penaltyScore(x,y,keeperX,keeperY){ /* goal box 0..1 x, 0..1 y */
 if(x<0||x>1||y<0||y>1)return{goal:false,points:0,label:'Wide!'};
 const dist=Math.hypot(x-keeperX,y-keeperY);
 if(dist<.22)return{goal:false,points:0,label:'Saved by the keeper!'};
 const corner=(x<.18||x>.82)&&(y<.3);
 return{goal:true,points:corner?200:120,label:corner?'Top corner. Unstoppable!':'Goal!'};}
function huntScore(hit,golden,secondsLeft){return hit?(golden?250:100)+Math.max(0,Math.round(secondsLeft)):0;}

/* ---- Genre save/share config ---- */
function genreConfig(id,difficulty,seed){const g=genreById(id);
 return g?{kind:'genre',genre:id,title:g.title,difficulty:DIFF[difficulty]?difficulty:'normal',
  seed:Math.round(clamp(seed||42,1,999999)),createdAt:new Date().toISOString()}:null;}
function encodeGenre(cfg){const s=JSON.stringify(cfg);
 const b=typeof Buffer!=='undefined'?Buffer.from(s,'utf8').toString('base64'):btoa(unescape(encodeURIComponent(s)));
 return b.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function decodeGenre(code){try{code=String(code||'').trim().replace(/^.*#genre=/,'');
 code=code.replace(/-/g,'+').replace(/_/g,'/');while(code.length%4)code+='=';
 const s=typeof Buffer!=='undefined'?Buffer.from(code,'base64').toString('utf8'):decodeURIComponent(escape(atob(code)));
 const obj=JSON.parse(s);if(obj.kind==='creator')return creatorConfig(obj.major,obj.subgenre,obj.setting,obj.difficulty,obj.seed);return genreById(obj.genre)?genreConfig(obj.genre,obj.difficulty,obj.seed):null;
 }catch(e){return null;}}


/* ---- Full genre taxonomy: genre = gameplay interaction, NOT setting.
   Setting/theme (neon city, forest, space...) is chosen separately.
   Every subgenre maps to a playable engine in genre-app.js. ---- */
const TAXONOMY=[
 {major:'Action',subs:[
  {id:'platformer',name:'Platformer',engine:'platform',desc:'Run, jump, climb through levels.'},
  {id:'fps',name:'First-Person Shooter',engine:'aim',desc:'Aim down the range, fast targets.'},
  {id:'tps',name:'Third-Person Shooter',engine:'shooter',desc:'Arena combat, cover and waves.'},
  {id:'hero-shooter',name:'Hero Shooter',engine:'shooter',desc:'Hero powers in arena battles.'},
  {id:'light-gun',name:'Light-Gun / Hunting',engine:'hunting',desc:'Point, track and shoot targets.'},
  {id:'shmup',name:"Shoot 'em Up",engine:'shmup',desc:'Vertical bullet storm, dodge and blast.'},
  {id:'fighting',name:'Fighting',engine:'fighting',desc:'1v1 duels, health bars, combos.'},
  {id:'beat-em-up',name:"Beat 'em Up",engine:'fighting',desc:'Brawl through waves of foes.'},
  {id:'stealth',name:'Stealth',engine:'stealth',desc:'Stay unseen, reach the exit.'},
  {id:'survival-action',name:'Survival',engine:'horror',desc:'Darkness, scarce light, stay alive.'},
  {id:'rhythm',name:'Rhythm / Music',engine:'music',desc:'Hit notes on the beat.'},
  {id:'battle-royale',name:'Battle Royale',engine:'royale',desc:'Shrinking zone, last one standing.'}]},
 {major:'Action-Adventure',subs:[
  {id:'action-adventure',name:'Action-Adventure',engine:'platform',desc:'Explore, fight, collect, unlock.'},
  {id:'survival-horror',name:'Survival Horror',engine:'horror',desc:'Fear, flashlight, escape.'},
  {id:'metroidvania',name:'Metroidvania',engine:'platform',desc:'Interconnected world, new powers open paths.'}]},
 {major:'Adventure',subs:[
  {id:'point-click',name:'Point & Click Adventure',engine:'story',desc:'Choices, clues and story branches.'},
  {id:'visual-novel',name:'Visual Novel',engine:'story',desc:'Your choices write the ending.'},
  {id:'hidden-object-adv',name:'Hidden Object Adventure',engine:'hidden',desc:'Find clues hidden in the scene.'}]},
 {major:'Puzzle',subs:[
  {id:'breakout',name:'Breakout / Brick Breaker',engine:'breakout',desc:'Paddle, ball, smash every brick.'},
  {id:'logic',name:'Logic Puzzle',engine:'brain',desc:'Memory and pattern reasoning.'},
  {id:'physics-puzzle',name:'Physics Puzzle',engine:'physics',desc:'Drop, bounce, land in the target.'},
  {id:'programming',name:'Programming Puzzle',engine:'code',desc:'Give commands, guide the robot.'},
  {id:'puzzle-platform',name:'Puzzle-Platform',engine:'platform',desc:'Jump and solve to progress.'},
  {id:'hidden-object',name:'Hidden Object',engine:'hidden',desc:'Spot every hidden item.'},
  {id:'reveal-picture',name:'Reveal the Picture',engine:'reveal',desc:'Clear tiles, reveal the art.'},
  {id:'tile-matching',name:'Tile-Matching / Match-3',engine:'tilematch',desc:'Swap tiles, match three, cascade.'},
  {id:'brain-training',name:'Brain Training',engine:'brain',desc:'Train memory and focus.'},
  {id:'knowledge',name:'Knowledge / Trivia',engine:'quiz',desc:'Questions from every world.'}]},
 {major:'Role-Playing (RPG)',subs:[
  {id:'action-rpg',name:'Action RPG',engine:'dungeon',desc:'Fight, loot, level up in real time.'},
  {id:'crpg',name:'Classic CRPG',engine:'dungeon',desc:'Turn-based party adventure.'},
  {id:'mmorpg',name:'MMORPG-style',engine:'mmo',desc:'Shared-world arena with other heroes (simulated).'},
  {id:'roguelike',name:'Roguelike',engine:'dungeon',desc:'Permadeath dungeon, every run new.'},
  {id:'tactical-rpg',name:'Tactical RPG',engine:'dungeon',desc:'Grid tactics, plan every move.'},
  {id:'sandbox-rpg',name:'Sandbox / Open-World RPG',engine:'sandbox',desc:'Build your world, your rules.'},
  {id:'dungeon-crawl',name:'Dungeon Crawl',engine:'dungeon',desc:'Descend, fight, grab the treasure.'},
  {id:'monster-taming',name:'Monster-Taming',engine:'monster',desc:'Battle wild monsters, catch them all.'}]},
 {major:'Simulation',subs:[
  {id:'city-shop',name:'City / Shop Sim',engine:'city',desc:'Prices, stock, customers, empire.'},
  {id:'farming-sim',name:'Farming Sim',engine:'farming',desc:'Plant, water, harvest, sell.'},
  {id:'cooking-sim',name:'Cooking Sim',engine:'cooking',desc:'Recipes against the clock.'},
  {id:'life-sim',name:'Life / Fashion Sim',engine:'fashion',desc:'Style, dress-up, runway life.'},
  {id:'vehicle-sim',name:'Vehicle / Racing Sim',engine:'racing',desc:'Speed, traffic, reflex.'}]},
 {major:'Strategy',subs:[
  {id:'tower-defence',name:'Tower Defence',engine:'tower',desc:'Build towers, stop the swarm.'},
  {id:'tactical-strategy',name:'Tactical Strategy',engine:'dungeon',desc:'Position, plan, outsmart.'},
  {id:'card-strategy',name:'Card Strategy',engine:'cards',desc:'Risk, odds, twenty-one.'}]},
 {major:'Sports',subs:[
  {id:'football',name:'Football / Penalty',engine:'sports',desc:'Beat the keeper from the spot.'},
  {id:'racing-sport',name:'Racing Sport',engine:'racing',desc:'Grand prix reflex racing.'}]},
 {major:'MMO-style',subs:[
  {id:'mmo-arena',name:'MMO Arena',engine:'mmo',desc:'Many heroes, one arena, live feed (simulated).'},
  {id:'mmo-royale',name:'MMO Battle Royale',engine:'royale',desc:'Crowd battle, shrinking zone.'}]},
 {major:'Creative & Life',subs:[
  {id:'fashion',name:'Girls Fashion & Makeup',engine:'fashion',desc:'Dress-up, makeup, runway.'},
  {id:'drawing',name:'Drawing & Colour',engine:'drawing',desc:'Paint the challenge.'},
  {id:'cooking',name:'Cooking',engine:'cooking',desc:'Master kitchen orders.'},
  {id:'farming',name:'Farming',engine:'farming',desc:'Golden acres season.'},
  {id:'music',name:'Music & Rhythm',engine:'music',desc:'Beat drop lanes.'},
  {id:'hunting-life',name:'Hunting',engine:'hunting',desc:'Wild hunt tracking.'}]}
];
const SETTINGS=[
 {id:'neon',name:'Neon City'},{id:'forest',name:'Mystic Forest'},
 {id:'desert',name:'Cyber Desert'},{id:'space',name:'Space Station'},
 {id:'racing',name:'Racing Highway'},{id:'castle',name:'Royal Castle'},
 {id:'ocean',name:'Ocean World'},{id:'school',name:'School / Home'}];
function allSubgenres(){const out=[];TAXONOMY.forEach(t=>t.subs.forEach(s=>
 out.push(Object.assign({major:t.major},s))));return out;}
function subById(id){return allSubgenres().find(s=>s.id===id)||null;}
function searchGenres(q){q=String(q||'').toLowerCase().trim();
 const subs=allSubgenres(),feats=GENRES.map(g=>({id:g.id,name:g.title+' · '+g.genre,
  major:g.shelf,engine:g.id,desc:g.tag,featured:true}));
 const all=feats.concat(subs);
 if(!q)return all;
 return all.filter(x=>(x.name+' '+x.major+' '+x.desc+' '+x.engine).toLowerCase().includes(q));}
function creatorConfig(major,subId,setting,difficulty,seed){
 const sub=subById(subId);if(!sub)return null;
 return{kind:'creator',major:major||sub.major,subgenre:sub.id,engine:sub.engine,
  setting:SETTINGS.some(s=>s.id===setting)?setting:'neon',
  difficulty:DIFF[difficulty]?difficulty:'normal',
  seed:Math.round(clamp(seed||42,1,999999)),createdAt:new Date().toISOString()};}

return{GENRES,SHELVES,genreById,DIFF,diffOf,rng,shuffle,clamp,TAXONOMY,SETTINGS,allSubgenres,subById,searchGenres,creatorConfig,
 QUIZ,quizRound,quizScore,MEMORY_FACES,memoryDeck,memoryScore,
 FASHION,fashionScore,RECIPES,cookingCheck,
 tdNew,tdPlace,tdSpawn,tdStep,shopDay,
 cardDeck,handValue,dealerPlay,rhythmJudge,penaltyScore,huntScore,
 genreConfig,encodeGenre,decodeGenre};
});
