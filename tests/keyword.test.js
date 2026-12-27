'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path');
const K=require('../docs/keyword.js');
const G=require('../docs/genres.js');

/* Keyword routing: user examples first */
const cases=[
 ['makeup dress','fashion'],['girl makeup','fashion'],['sajna kapde','fashion'],
 ['car racing','racing'],['gadi race','racing'],
 ['knowledge science puzzles','quiz'],['science quiz','quiz'],
 ['brain puzzle','brain'],['hunting','hunting'],['shikar','hunting'],
 ['space shooter','shooter'],['rocket alien','shmup'],
 ['cooking food','cooking'],['farming village','farming'],
 ['ghost horror','horror'],['football penalty','sports'],
 ['dragon monster','monster'],['ninja stealth','stealth'],
 ['candy match','tilematch'],['detective mystery','hidden'],
 ['castle tower defence','tower'],['shop business money','city'],
 ['music dance','music'],['drawing colour','drawing']];
cases.forEach(([kw,engine])=>{
 const g=K.buildGame(kw);
 assert.strictEqual(g.engine,engine,kw+' -> '+engine+' got '+g.engine);
 assert.ok(g.title&&g.character.name&&g.how&&g.win,kw+' page fields');
 assert.strictEqual(g.kind,'keyword');
});

/* Every generated engine exists in the genre universe */
const genreApp=fs.readFileSync(path.join(__dirname,'../docs/genre-app.js'),'utf8');
K.INTENTS.forEach(it=>{
 assert.ok(new RegExp('\\b'+it.engine+':').test(genreApp)||
  genreApp.includes(it.engine+':'), 'engine implemented: '+it.engine);
});

/* Modifiers: setting, difficulty, colour, numbers */
const mod=K.buildGame('hard pink car racing in space, 120 seconds, 5 health');
assert.strictEqual(mod.difficulty,'hard');
assert.strictEqual(mod.hue,330);
assert.strictEqual(mod.rules.time,120);
assert.strictEqual(mod.rules.health,5);
assert.strictEqual(K.buildGame('easy makeup dress').difficulty,'easy');
assert.strictEqual(K.buildGame('ocean adventure').setting,'ocean');

/* Unknown keyword still builds a sensible custom game, deterministically */
const u1=K.buildGame('zorblax quantum wobble');
const u2=K.buildGame('zorblax quantum wobble');
assert.strictEqual(u1.custom,true);
assert.strictEqual(u1.engine,u2.engine);
assert.strictEqual(u1.seed,u2.seed);
assert.ok(u1.title.includes('Zorblax'));
assert.ok(K.coverSVG(u1).includes('<svg'));

/* Page generation: unique cover/title/character per keyword */
const a=K.buildGame('makeup dress'),b=K.buildGame('car racing');
assert.notStrictEqual(a.title,b.title);
assert.notStrictEqual(a.character.name,b.character.name);
assert.notStrictEqual(K.coverSVG(a),K.coverSVG(b));
assert.ok(K.coverSVG(a).includes(a.title.toUpperCase().slice(0,10)));
assert.ok(a.imagePrompt.includes('photorealistic')&&a.imagePrompt.includes(a.title));

/* Share route encode/decode round-trip */
[a,b,u1,mod].forEach(g=>{
 const route=K.routeFor(g);
 assert.ok(route.startsWith('#/g/'+g.slug+'/'),'route '+route);
 const back=K.parseRoute(route);
 assert.strictEqual(back.engine,g.engine);
 assert.strictEqual(back.title,g.title);
 assert.strictEqual(back.seed,g.seed);
 assert.deepStrictEqual(back.rules,g.rules);
});
assert.strictEqual(K.parseRoute('#genres'),null);
assert.strictEqual(K.decodeGame('!!!bad!!!'),null);
assert.strictEqual(K.decodeGame(''),null);

/* Creator-rule rebuild keeps keyword, changes rules */
const rebuilt=K.buildGame(a.keyword,Object.assign({},a,
 {difficulty:'hard',rules:Object.assign({},a.rules,{time:180,target:900})}));
assert.strictEqual(rebuilt.engine,'fashion');
assert.strictEqual(rebuilt.rules.time,180);
assert.strictEqual(K.parseRoute(K.routeFor(rebuilt)).rules.target,900);

/* Standalone export is a complete playable website */
const html=K.standaloneHTML(b);
assert.ok(html.startsWith('<!doctype html>'));
assert.ok(html.includes(b.title)&&html.includes('<canvas')&&html.includes('PLAY'));
assert.ok(html.includes('requestAnimationFrame'));
assert.ok(!/src="http/.test(html),'standalone has no external assets');

/* Structure: gate first, generated page, scripts wired, no duplicate ids */
const index=fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8');
assert.ok(index.indexOf('id="forge"')<index.indexOf('id="genres"'),'keyword gate is first');
assert.ok(index.includes('What game')&&index.includes('kwInput')&&index.includes('kwChips'));
assert.ok(index.includes('id="kwPage"')&&index.includes('id="kwCover"'));
assert.ok(index.includes('keyword.js')&&index.includes('keyword-app.js'));
assert.ok(index.includes('kwImageImport')&&index.includes('kwDeployBtn'));
const ids=[...index.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
assert.strictEqual(new Set(ids).size,ids.length,'duplicate ids');
const app=fs.readFileSync(path.join(__dirname,'../docs/keyword-app.js'),'utf8');
assert.ok(app.includes('parseRoute')&&app.includes('SpeechRecognition'));
assert.ok(app.includes('standaloneHTML')&&app.includes('openStage'));
const sw=fs.readFileSync(path.join(__dirname,'../docs/sw.js'),'utf8');
assert.ok(sw.includes('keyword.js')&&sw.includes('keyword-app.js'));

console.log('keyword.test.js: all passed —',cases.length,'keyword routes,',
 K.INTENTS.length,'intents, page generation, share routes, standalone export');
