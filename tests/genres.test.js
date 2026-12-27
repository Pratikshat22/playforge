const assert=require('assert');const fs=require('fs');const path=require('path');
const G=require('../docs/genres.js');

/* Featured genres: at least 12, all required families present */
assert.ok(G.GENRES.length>=12,'at least 12 featured genres');
['hunting','shooter','fashion','brain','quiz','racing','platform','horror',
 'cooking','farming','music','sports','tower','city','cards','drawing']
 .forEach(id=>assert.ok(G.genreById(id),'featured genre '+id));
assert.deepStrictEqual([...new Set(G.GENRES.map(g=>g.id))].length,G.GENRES.length);

/* Full taxonomy: majors + subgenres, genre = gameplay not setting */
const majors=G.TAXONOMY.map(t=>t.major);
['Action','Action-Adventure','Adventure','Puzzle','Role-Playing (RPG)',
 'Simulation','Strategy','Sports','MMO-style','Creative & Life']
 .forEach(m=>assert.ok(majors.includes(m),'major '+m));
const subs=G.allSubgenres();
assert.ok(subs.length>=50,'54 subgenres, got '+subs.length);
['platformer','fps','tps','hero-shooter','light-gun','shmup','fighting',
 'beat-em-up','stealth','battle-royale','breakout','logic','physics-puzzle',
 'programming','puzzle-platform','hidden-object','reveal-picture','tile-matching',
 'action-rpg','crpg','mmorpg','roguelike','tactical-rpg','sandbox-rpg',
 'dungeon-crawl','monster-taming','tower-defence','fashion']
 .forEach(id=>assert.ok(G.subById(id),'subgenre '+id));
subs.forEach(s=>{assert.ok(s.engine&&s.desc&&s.major,'subgenre fields '+s.id);});
assert.ok(G.SETTINGS.length>=6);
assert.ok(G.searchGenres('hunting').length>=2);
assert.ok(G.searchGenres('rpg').length>=5);
assert.ok(G.searchGenres('zzzz-nothing').length===0);
const cc=G.creatorConfig('Puzzle','tile-matching','forest','hard',9);
assert.strictEqual(cc.engine,'tilematch');assert.strictEqual(cc.setting,'forest');
assert.strictEqual(G.creatorConfig('Puzzle','nope','forest','hard',9),null);
assert.strictEqual(G.decodeGenre(G.encodeGenre(cc)).subgenre,'tile-matching');
assert.strictEqual(G.decodeGenre('!!!bad!!!'),null);

/* Quiz */
const round=G.quizRound(42,10);
assert.strictEqual(round.length,10);
round.forEach(q=>{assert.strictEqual(q.options.length,4);
 assert.ok(q.correct>=0&&q.correct<4);assert.ok(q.q.length>5);});
assert.deepStrictEqual(G.quizRound(42,10),round,'quiz deterministic');
assert.ok(G.quizScore(10,10,'hard')>G.quizScore(10,10,'easy'));

/* Brain memory puzzle */
const deck=G.memoryDeck(8,7);
assert.strictEqual(deck.length,16);
const counts={};deck.forEach(c=>counts[c.face]=(counts[c.face]||0)+1);
Object.values(counts).forEach(n=>assert.strictEqual(n,2,'each face twice'));
assert.ok(G.memoryScore(8,20,8)>G.memoryScore(30,120,8));

/* Fashion dress-up state/score */
const perfect=G.fashionScore('redcarpet',
 {outfit:'gown',hair:'waves',makeup:'glam',extra:'jewels'});
assert.strictEqual(perfect.score,100);assert.strictEqual(perfect.hits.length,4);
assert.ok(G.fashionScore('redcarpet',
 {outfit:'summer',hair:'bob',makeup:'natural',extra:'bag'}).score<70);
assert.ok(G.FASHION.themes.length>=5);

/* Cooking order */
assert.strictEqual(G.cookingCheck(G.RECIPES[0],['Bun']),true);
assert.strictEqual(G.cookingCheck(G.RECIPES[0],['Cheese']),false);

/* Tower defence sim */
const td=G.tdNew(160,10);
assert.strictEqual(G.tdPlace(td,5,2,40).ok,true);
assert.strictEqual(G.tdPlace(td,5,2,40).ok,false,'no stacking');
assert.strictEqual(td.gold,120);
G.tdSpawn(td,3,2);
for(let i=0;i<400&&td.enemies.length;i++)G.tdStep(td,.1);
assert.ok(td.kills+td.leaked===3,'wave resolved kills='+td.kills+' leaked='+td.leaked);

/* Shop sim deterministic with seeded rand */
const shop={coins:500,day:1};
const day=G.shopDay(shop,{price:25,stock:40,ads:10},()=>.5);
assert.ok(day.sold>0&&day.sold<=40);assert.strictEqual(shop.day,2);

/* Cards */
assert.strictEqual(G.cardDeck(3).length,52);
assert.strictEqual(G.handValue([{rank:'A',value:11},{rank:'K',value:10}]),21);
assert.strictEqual(G.handValue([{rank:'A',value:11},{rank:'9',value:9},{rank:'5',value:5}]),15);

/* Rhythm / penalty / hunting scoring */
assert.strictEqual(G.rhythmJudge(0).label,'PERFECT');
assert.strictEqual(G.rhythmJudge(500).points,0);
assert.strictEqual(G.penaltyScore(.05,.1,.5,.5).goal,true);
assert.strictEqual(G.penaltyScore(.5,.5,.5,.5).goal,false);
assert.strictEqual(G.penaltyScore(1.4,.5,.5,.5).goal,false);
assert.ok(G.huntScore(true,true,10)>G.huntScore(true,false,10));

/* Genre save/share config */
const cfg=G.genreConfig('fashion','hard',123);
assert.strictEqual(G.decodeGenre(G.encodeGenre(cfg)).genre,'fashion');
assert.strictEqual(G.genreConfig('nope','easy',1),null);

/* Structure: character portals, shelves, search, picker, stage shell */
const html=fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8');
const app=fs.readFileSync(path.join(__dirname,'../docs/genre-app.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'../docs/styles.css'),'utf8');
['worldMap','shelves','genreSearch','majorChips','pickMajor','pickSub','pickSetting',
 'genreStage','stageChar','stageTools','gRestart','gSave','gShare','gExport']
 .forEach(id=>assert.ok(html.includes('id="'+id+'"'),'html id '+id));
assert.ok(html.includes('genres.js')&&html.includes('genre-app.js'));
assert.ok(app.includes('MASCOTS')&&app.includes('mascotSVG')&&app.includes('openPortal'));
assert.ok(app.includes('Back to Hub')||html.includes('Back to Hub'));
/* every taxonomy engine has a playable implementation */
const engines=new Set(subs.map(s=>s.engine));
engines.forEach(e=>assert.ok(app.includes(e+':')||app.includes("'"+e+"'"),
 'engine implemented: '+e));
G.GENRES.forEach(g=>assert.ok(app.includes(g.id+':'),'featured engine '+g.id));
/* alignment / no-overflow guards */
assert.ok(css.includes('overflow-x:hidden'));
assert.ok(css.includes('.shelfRow')&&css.includes('scroll-snap-type'));
assert.ok(css.includes('.portal')&&css.includes('.gameCard:hover'));
assert.ok(css.includes('@media(max-width:920px)'));
const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
assert.strictEqual(new Set(ids).size,ids.length,'no duplicate ids in index.html');

console.log('genres.test.js: all passed —',G.GENRES.length,'featured genres,',
 subs.length,'subgenres,',majors.length,'majors,',engines.size,'engines');
