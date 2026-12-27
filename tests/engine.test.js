const assert=require('assert');const fs=require('fs');const path=require('path');
const E=require('../docs/engine.js');

/* Core (existing behaviour preserved) */
assert.strictEqual(E.TEMPLATES.length,5);
assert.strictEqual(Object.keys(E.THEMES).length,5);
const c=E.sanitize({name:'My Game',theme:'nope',enemyCount:999,layout:['1:2','bad','15:5']});
assert.strictEqual(c.theme,'neon');assert.strictEqual(c.enemyCount,24);
assert.deepStrictEqual(c.layout,['1:2','15:5']);
const code=E.encode(c);const back=E.decode(code);
assert.strictEqual(back.name,'My Game');assert.strictEqual(back.enemyCount,24);
assert.strictEqual(E.decode('https://x.test/#g='+code).name,'My Game');
assert.strictEqual(E.decode('!!!not-a-code!!!'),null);
const brutal=E.balance({enemyCount:24,enemySpeed:4,health:1,boss:true,hardcore:true,winScore:5000,coinCount:0});
assert.ok(brutal.score>62);assert.ok(brutal.warnings.length>=2);assert.ok(brutal.fixes.length>=1);
assert.ok(E.balance(E.TEMPLATES[0]).score>=0);
assert.strictEqual(E.guide(E.TEMPLATES[0]).length,6);

/* Global i18n: 9 languages, key parity, RTL */
const langs=Object.keys(E.LANGS);
assert.deepStrictEqual(langs.sort(),['ar','bn','en','es','fr','hi','pt','ur','zh']);
const enKeys=Object.keys(E.I18N.en).sort();
langs.forEach(l=>{
  assert.deepStrictEqual(Object.keys(E.I18N[l]).sort(),enKeys,'i18n parity '+l);
  enKeys.forEach(k=>assert.ok(E.I18N[l][k].length>0,l+' '+k));
});
assert.strictEqual(E.LANGS.ar.dir,'rtl');assert.strictEqual(E.LANGS.ur.dir,'rtl');
assert.strictEqual(E.LANGS.hi.dir,'ltr');
assert.ok(E.t('hi','play').includes('खेलो'));
assert.strictEqual(E.t('xx','play'),E.I18N.en.play);

/* AI idea parser (EN + Hindi + numbers) */
let r=E.parseIdea('forest game, many coins, big boss');
assert.strictEqual(r.config.theme,'forest');assert.strictEqual(r.config.boss,true);
assert.ok(r.why.length>=2);
r=E.parseIdea('जंगल गेम, बड़ा बॉस, आसान');
assert.strictEqual(r.config.theme,'forest');assert.strictEqual(r.config.boss,true);
r=E.parseIdea('space shooting with 10 enemies and 30 coins, 5 health, 120 seconds');
assert.strictEqual(r.config.theme,'space');assert.strictEqual(r.config.template,'arena');
assert.strictEqual(r.config.enemyCount,10);assert.strictEqual(r.config.coinCount,30);
assert.strictEqual(r.config.health,5);assert.strictEqual(r.config.timeLimit,120);
r=E.parseIdea('easy game for kids called Rainbow Run');
assert.strictEqual(r.config.name,'Rainbow Run');assert.strictEqual(r.config.difficulty,'easy');
r=E.parseIdea('');
assert.ok(r.config.name.length>0);assert.ok(r.balance.score>=0&&r.balance.score<=100);

/* Connect other AI: prompt export + JSON import */
const prompt=E.exportPrompt('forest boss game',E.TEMPLATES[0]);
assert.ok(prompt.includes('ONLY one JSON'));assert.ok(prompt.includes('forest boss game'));
assert.ok(prompt.includes('winScore'));
let g=E.importAIConfig('Here is your game!\n```json\n{"name":"AI Forest","theme":"forest","enemyCount":7}\n```');
assert.strictEqual(g.name,'AI Forest');assert.strictEqual(g.theme,'forest');assert.strictEqual(g.enemyCount,7);
g=E.importAIConfig('{"config":{"name":"Wrapped","theme":"space"}}');
assert.strictEqual(g.name,'Wrapped');
assert.strictEqual(E.importAIConfig('no json here'),null);
assert.strictEqual(E.importAIConfig('{"name": broken'),null);

/* RAG Game Brain */
assert.ok(E.KB.length>=12);
let a=E.ragSearch('how to make game not too hard for beginners');
assert.ok(a.sources.length>=1);assert.ok(a.answer.length>30);
a=E.ragSearch('boss fight tips');
assert.ok(a.sources.some(s=>s.id==='kb-boss'));
a=E.ragSearch('share deploy link worldwide');
assert.ok(a.sources.some(s=>s.id==='kb-share'));
a=E.ragSearch('zzzzqqqq unknownthing');
assert.strictEqual(a.sources.length,0);
const mine=[{id:'u1',section:'Your guides',title:'Rainbow trick',tags:'rainbow trick',text:'Rainbow coins make kids smile.'}];
a=E.ragSearch('rainbow trick',mine);
assert.strictEqual(a.sources[0].id,'u1');

/* Training JSONL export */
const jsonl=E.trainingJSONL([E.TEMPLATES[0]],mine);
const lines=jsonl.trim().split('\n').map(l=>JSON.parse(l));
assert.ok(lines.some(l=>l.type==='game'));
assert.ok(lines.some(l=>l.type==='guide'&&l.source==='u1'));
assert.ok(lines.length>=E.KB.length+2);

/* Alignment / structure checks on shipped files */
const docs=path.join(__dirname,'..','docs');
const html=fs.readFileSync(path.join(docs,'index.html'),'utf8');
const css=fs.readFileSync(path.join(docs,'styles.css'),'utf8');
['worldGrid','heroGrid','easyPlay','ideaText','brainQ','langSel','voiceBtn',
 'modeEasy','modePro','aiImportText','exportTrainBtn','templateGrid',
 'studio','play','libraryGrid','manifest.webmanifest'].forEach(id=>
  assert.ok(html.includes(id),'html has '+id));
assert.ok(!/https?:\/\/(?!api\.openai)/.test(html.replace(/placeholder="[^"]*"/g,'')),'no external assets in html');
assert.ok(css.includes('minmax(0,1fr)'),'aligned grid');
assert.ok(css.includes('overflow-x:hidden'),'no horizontal overflow');
assert.ok(/min-height:(5[26]|6[04]|7[26]|9[02])px/.test(css),'big touch targets');
assert.ok(css.includes('@media(max-width:520px)'),'mobile layout');
const manifest=JSON.parse(fs.readFileSync(path.join(docs,'manifest.webmanifest'),'utf8'));
assert.strictEqual(manifest.display,'standalone');assert.ok(manifest.icons.length>=1);
const sw=fs.readFileSync(path.join(docs,'sw.js'),'utf8');
assert.ok(sw.includes('caches.open')&&sw.includes('index.html'),'offline SW');
assert.ok(fs.existsSync(path.join(docs,'icon.svg')),'icon exists');

console.log('PlayForge tests: all passed (core, 9-lang i18n+RTL, AI parser, AI import/export, RAG, JSONL, alignment/PWA structure)');
