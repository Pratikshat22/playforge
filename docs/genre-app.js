'use strict';
/* PLAYFORGE Genre Universe + Character Portals.
   Each genre has its own mascot character; clicking the character opens
   that game's own app shell: unique identity, HUD, controls, rules, tools. */
const G=window.PlayForgeGenres, $g=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let stageTimer=null,stageRaf=null,stageCleanup=null,current=null;

const MASCOTS={
 hunting:{name:'Ranger Asha',role:'Wild Hunt tracker',c1:'#365314',c2:'#a3e635',gear:'bow',world:'Emerald Wilds'},
 aim:{name:'Agent Zero',role:'Range marksman',c1:'#111827',c2:'#f43f5e',gear:'scope',world:'The Range'},
 shooter:{name:'Nova Prime',role:'Arena champion',c1:'#312e81',c2:'#22d3ee',gear:'blaster',world:'Neon Arena'},
 fashion:{name:'Mira Vale',role:'Style icon',c1:'#831843',c2:'#f9a8d4',gear:'crown',world:'Runway City'},
 brain:{name:'Professor Loop',role:'Mind master',c1:'#164e63',c2:'#67e8f9',gear:'glasses',world:'Mind Lab'},
 quiz:{name:'Quiz Queen Zara',role:'Knowledge champion',c1:'#713f12',c2:'#facc15',gear:'crown',world:'Hall of Answers'},
 racing:{name:'Kai Velocity',role:'Midnight racer',c1:'#450a0a',c2:'#fb7185',gear:'helmet',world:'Midnight GP'},
 platform:{name:'Sky Pip',role:'Skybound runner',c1:'#1e3a8a',c2:'#7dd3fc',gear:'cape',world:'Sky Isles'},
 horror:{name:'Wren Hollow',role:'Page seeker',c1:'#022c22',c2:'#a7f3d0',gear:'torch',world:'Hollow House'},
 cooking:{name:'Chef Remy-9',role:'Master kitchen robot',c1:'#7c2d12',c2:'#fdba74',gear:'chef',world:'Master Kitchen'},
 farming:{name:'Farmer Jo',role:'Golden acres grower',c1:'#3f6212',c2:'#fde047',gear:'hat',world:'Golden Acres'},
 music:{name:'DJ Pulse',role:'Beat dropper',c1:'#4c1d95',c2:'#e879f9',gear:'phones',world:'Beat District'},
 sports:{name:'Captain Leo',role:'Penalty king',c1:'#14532d',c2:'#4ade80',gear:'ball',world:'Glory Stadium'},
 tower:{name:'General Bastion',role:'Last defender',c1:'#1e293b',c2:'#93c5fd',gear:'shield',world:'Last Bastion'},
 city:{name:'Mayor Mina',role:'Empire builder',c1:'#78350f',c2:'#fbbf24',gear:'tie',world:'Empire City'},
 cards:{name:'Vegas Vi',role:'Card shark',c1:'#111111',c2:'#ef4444',gear:'cards',world:'Velvet Table'},
 drawing:{name:'Pico Palette',role:'Colour forger',c1:'#581c87',c2:'#f0abfc',gear:'brush',world:'Colour Forge'},
 breakout:{name:'Brick Buster Bo',role:'Wall breaker',c1:'#7f1d1d',c2:'#fca5a5',gear:'ball',world:'Brick Kingdom'},
 fighting:{name:'Ryu Storm',role:'Duel master',c1:'#111827',c2:'#f97316',gear:'belt',world:'Storm Dojo'},
 stealth:{name:'Shadow Nia',role:'Unseen infiltrator',c1:'#030712',c2:'#34d399',gear:'mask',world:'Silent Compound'},
 dungeon:{name:'Sir Loot',role:'Dungeon crawler',c1:'#451a03',c2:'#f59e0b',gear:'sword',world:'Deep Dungeon'},
 monster:{name:'Tamer Tara',role:'Monster friend',c1:'#831843',c2:'#fda4af',gear:'orb',world:'Monster Meadows'},
 tilematch:{name:'Gemma Match',role:'Tile matcher',c1:'#134e4a',c2:'#5eead4',gear:'gem',world:'Gem Gardens'},
 hidden:{name:'Detective Dot',role:'Clue finder',c1:'#292524',c2:'#fde68a',gear:'lens',world:'Mystery Manor'},
 physics:{name:'Dr. Bounce',role:'Physics wizard',c1:'#172554',c2:'#93c5fd',gear:'glasses',world:'Bounce Lab'},
 code:{name:'Robo Byte',role:'Command robot',c1:'#052e16',c2:'#4ade80',gear:'antenna',world:'Code Grid'},
 reveal:{name:'Artist Una',role:'Picture revealer',c1:'#500724',c2:'#f9a8d4',gear:'brush',world:'Hidden Gallery'},
 shmup:{name:'Captain Starfire',role:'Star pilot',c1:'#020617',c2:'#38bdf8',gear:'helmet',world:'Star Front'},
 royale:{name:'Last One Lux',role:'Zone survivor',c1:'#3b0764',c2:'#c084fc',gear:'crown',world:'The Shrinking Zone'},
 story:{name:'Storyteller Sol',role:'Choice weaver',c1:'#422006',c2:'#fde68a',gear:'book',world:'Story Realms'},
 sandbox:{name:'Builder Bree',role:'World maker',c1:'#164e63',c2:'#22d3ee',gear:'hat',world:'Sandbox World'},
 mmo:{name:'Guildmaster Gia',role:'Hero of heroes',c1:'#312e81',c2:'#a5b4fc',gear:'sword',world:'Shared Realms'}
};
function mascot(engine){return MASCOTS[engine]||MASCOTS.platform;}
let mascotSeq=0;
function mascotSVG(engine,size){
 const m=mascot(engine);size=size||120;const uid=engine+'-'+(++mascotSeq);
 const gear={
  bow:'<path d="M78 30 Q96 60 78 92" stroke="#fde68a" stroke-width="5" fill="none"/><line x1="78" y1="30" x2="78" y2="92" stroke="#fff" stroke-width="2"/>',
  scope:'<circle cx="76" cy="52" r="16" fill="none" stroke="'+m.c2+'" stroke-width="5"/><line x1="76" y1="36" x2="76" y2="68" stroke="'+m.c2+'" stroke-width="3"/><line x1="60" y1="52" x2="92" y2="52" stroke="'+m.c2+'" stroke-width="3"/>',
  blaster:'<rect x="70" y="58" width="30" height="10" rx="4" fill="'+m.c2+'"/><rect x="92" y="54" width="8" height="18" rx="3" fill="#fff"/>',
  crown:'<path d="M38 26 L46 10 L56 24 L66 10 L74 26 Z" fill="#facc15" stroke="#a16207" stroke-width="2"/>',
  glasses:'<circle cx="46" cy="48" r="10" fill="none" stroke="#fff" stroke-width="4"/><circle cx="68" cy="48" r="10" fill="none" stroke="#fff" stroke-width="4"/><line x1="56" y1="48" x2="58" y2="48" stroke="#fff" stroke-width="4"/>',
  helmet:'<path d="M34 44 A24 24 0 0 1 82 44 Z" fill="'+m.c2+'"/><rect x="52" y="38" width="30" height="9" rx="4" fill="#111827"/>',
  cape:'<path d="M38 62 Q14 84 22 112 Q44 100 48 76Z" fill="#f43f5e"/>',
  torch:'<rect x="76" y="62" width="9" height="24" rx="3" fill="#facc15"/><circle cx="80" cy="56" r="12" fill="#fef9c3" opacity=".9"/>',
  chef:'<ellipse cx="58" cy="24" rx="24" ry="15" fill="#fff"/><rect x="40" y="28" width="36" height="12" fill="#fff"/>',
  hat:'<ellipse cx="58" cy="34" rx="34" ry="9" fill="#facc15"/><path d="M42 34 A16 14 0 0 1 74 34Z" fill="#eab308"/>',
  phones:'<path d="M34 52 A24 24 0 0 1 82 52" fill="none" stroke="'+m.c2+'" stroke-width="7"/><rect x="28" y="48" width="13" height="24" rx="6" fill="'+m.c2+'"/><rect x="75" y="48" width="13" height="24" rx="6" fill="'+m.c2+'"/>',
  ball:'<circle cx="82" cy="92" r="16" fill="#fff"/><path d="M82 80 L90 88 L86 98 L78 98 L74 88Z" fill="#111827"/>',
  shield:'<path d="M74 52 L96 60 V84 Q96 102 85 110 Q74 102 74 84Z" fill="'+m.c2+'" stroke="#fff" stroke-width="3"/>',
  tie:'<path d="M58 66 L64 78 L58 104 L52 78Z" fill="#dc2626"/>',
  cards:'<rect x="72" y="62" width="22" height="32" rx="4" fill="#fff" transform="rotate(12 83 78)"/><text x="80" y="84" font-size="16" fill="#dc2626" font-weight="900">A</text>',
  brush:'<rect x="78" y="52" width="7" height="34" rx="3" fill="#f59e0b" transform="rotate(24 82 70)"/><circle cx="90" cy="92" r="8" fill="'+m.c2+'"/>',
  belt:'<rect x="40" y="86" width="36" height="9" fill="#111827"/><rect x="53" y="86" width="10" height="9" fill="#facc15"/>',
  mask:'<rect x="36" y="40" width="44" height="17" rx="8" fill="#030712"/><circle cx="48" cy="48" r="4" fill="#fff"/><circle cx="68" cy="48" r="4" fill="#fff"/>',
  sword:'<line x1="76" y1="96" x2="98" y2="52" stroke="#e5e7eb" stroke-width="6" stroke-linecap="round"/><line x1="70" y1="88" x2="84" y2="96" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>',
  orb:'<circle cx="84" cy="84" r="16" fill="#fff"/><path d="M68 84 A16 16 0 0 1 100 84Z" fill="#ef4444"/><circle cx="84" cy="84" r="5" fill="#111827" stroke="#fff" stroke-width="2"/>',
  gem:'<path d="M84 58 L98 76 L84 98 L70 76Z" fill="'+m.c2+'" stroke="#fff" stroke-width="2"/>',
  lens:'<circle cx="80" cy="66" r="17" fill="rgba(255,255,255,.18)" stroke="#fde68a" stroke-width="5"/><line x1="92" y1="80" x2="104" y2="96" stroke="#fde68a" stroke-width="7" stroke-linecap="round"/>',
  antenna:'<line x1="58" y1="28" x2="58" y2="10" stroke="'+m.c2+'" stroke-width="4"/><circle cx="58" cy="9" r="6" fill="'+m.c2+'"/>',
  book:'<path d="M66 66 Q82 58 98 66 V96 Q82 88 66 96Z" fill="#fde68a" stroke="#92400e" stroke-width="3"/>'
 }[m.gear]||'';
 return `<svg viewBox="0 0 116 122" width="${size}" height="${size}" role="img" aria-label="${esc(m.name)}">
  <defs><linearGradient id="mg${uid}" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="${m.c2}"/><stop offset="1" stop-color="${m.c1}"/></linearGradient></defs>
  <ellipse cx="58" cy="114" rx="30" ry="6" fill="rgba(0,0,0,.45)"/>
  <path d="M36 118 L44 72 Q58 62 72 72 L80 118Z" fill="url(#mg${uid})"/>
  <circle cx="58" cy="46" r="25" fill="#f2c49b"/>
  <path d="M33 44 A25 25 0 0 1 83 44 L83 34 A25 18 0 0 0 33 34Z" fill="${m.c1}"/>
  <circle cx="49" cy="48" r="3.4" fill="#111827"/><circle cx="67" cy="48" r="3.4" fill="#111827"/>
  <path d="M50 59 Q58 65 66 59" stroke="#9a3412" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <circle cx="41" cy="56" r="4.5" fill="#f9a8d4" opacity=".75"/><circle cx="75" cy="56" r="4.5" fill="#f9a8d4" opacity=".75"/>
  ${gear}</svg>`;
}
/* Rich cover art per genre: layered SVG scene, no emoji, no external assets */
function coverArt(g){
 const h=g.hue,m=mascot(g.id);
 return `<svg class="coverArt" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs><linearGradient id="cv${g.id}" x1="0" y1="0" x2="1" y2="1">
 <stop offset="0" stop-color="hsl(${h},72%,16%)"/><stop offset=".55" stop-color="hsl(${h},78%,30%)"/>
 <stop offset="1" stop-color="hsl(${(h+70)%360},85%,42%)"/></linearGradient>
 <radialGradient id="gl${g.id}" cx=".78" cy=".18" r=".75">
 <stop offset="0" stop-color="hsla(${h},100%,78%,.85)"/><stop offset="1" stop-color="transparent"/></radialGradient></defs>
 <rect width="400" height="250" fill="url(#cv${g.id})"/><rect width="400" height="250" fill="url(#gl${g.id})"/>
 ${Array.from({length:26},(_,i)=>`<circle cx="${(i*67)%400}" cy="${(i*41)%150}" r="${1+(i%3)}" fill="#fff" opacity="${.25+(i%5)*.13}"/>`).join('')}
 <path d="M0 196 L70 132 L140 182 L215 112 L300 178 L400 124 V250 H0Z" fill="rgba(0,0,0,.42)"/>
 <path d="M0 224 L90 176 L190 216 L290 168 L400 210 V250 H0Z" fill="rgba(0,0,0,.62)"/>
 <circle cx="326" cy="52" r="27" fill="hsla(${h},100%,82%,.95)"/>
 <g transform="translate(238,58) scale(1.18)">${mascotSVG(g.id,116).replace(/<svg[^>]*>|<\/svg>/g,'')}</g>
 <text x="22" y="208" font-family="Arial Black,Arial" font-size="31" font-weight="900" fill="#fff" letter-spacing="1">${esc(g.title.toUpperCase().slice(0,19))}</text>
 <text x="23" y="232" font-family="Arial" font-size="14" font-weight="700" fill="hsla(${h},100%,86%,1)" letter-spacing="3">${esc(g.genre.toUpperCase())} · ${esc(m.world.toUpperCase())}</text>
 </svg>`;
}
function subCover(sub){
 const g=G.GENRES.find(x=>x.id===sub.engine)||{id:sub.engine,title:sub.name,genre:sub.major,hue:220};
 return coverArt({id:sub.engine+'-'+sub.id,title:sub.name,genre:sub.major,hue:(g.hue+sub.id.length*13)%360});
}

/* ---------- Library: world map, shelves, search, creator picker ---------- */
let activeMajor='All';
function cardHTML(item){
 const engine=item.engine||item.id,m=mascot(engine);
 const title=item.title||item.name,genre=item.genre||item.major;
 const art=item.featured===false||item.major&&!item.title?subCover(item):coverArt(item);
 return `<article class="gameCard" data-engine="${engine}" data-sub="${esc(item.id)}" tabindex="0" role="button"
   aria-label="Play ${esc(title)} with ${esc(m.name)}">
   <div class="coverWrap">${art}<span class="playBadge">PLAY</span>
   <span class="charChip">${mascotSVG(engine,44)}<b>${esc(m.name)}</b></span></div>
   <div class="cardBody"><p class="cardGenre">${esc(genre)}</p><h3>${esc(title)}</h3>
   <p>${esc(item.tag||item.desc||'')}</p>
   <span class="cardCta">Enter ${esc(m.world)} →</span></div></article>`;
}
function renderLibrary(){
 const q=($g('genreSearch').value||'').trim();
 const shelves=$g('shelves');
 if(q||activeMajor!=='All'){
  let items=G.searchGenres(q).map(x=>Object.assign({},x,{featured:!!x.featured}));
  if(activeMajor!=='All')items=items.filter(x=>x.major===activeMajor||
   (G.genreById(x.id)&&G.genreById(x.id).shelf===activeMajor));
  shelves.innerHTML=`<div class="shelf"><div class="shelfHead"><h3>${items.length} games found</h3></div>
   <div class="shelfRow wrapRow">${items.map(cardHTML).join('')||'<p class="note">No genre found. Try hunting, RPG, puzzle, fashion…</p>'}</div></div>`;
 }else{
  shelves.innerHTML=G.SHELVES.map(shelf=>{
   const feats=G.GENRES.filter(g=>g.shelf===shelf);
   return `<div class="shelf"><div class="shelfHead"><h3>${esc(shelf)}</h3><span>${feats.length} worlds</span></div>
   <div class="shelfRow">${feats.map(g=>cardHTML(Object.assign({featured:true},g))).join('')}</div></div>`;
  }).join('')+G.TAXONOMY.map(t=>`<div class="shelf"><div class="shelfHead"><h3>${esc(t.major)}</h3>
   <span>${t.subs.length} subgenres · all playable</span></div>
   <div class="shelfRow">${t.subs.map(s=>cardHTML(Object.assign({major:t.major,featured:false},s))).join('')}</div></div>`).join('');
 }
 shelves.querySelectorAll('.gameCard').forEach(card=>{
  const open=()=>openPortal(card.dataset.sub,card.dataset.engine);
  card.onclick=open;card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}};
 });
}
function renderWorldMap(){
 const portals=[...new Map(G.GENRES.map(g=>[g.id,g])).values()];
 $g('worldMap').innerHTML=portals.map((g,i)=>{const m=mascot(g.id);
  return `<button type="button" class="portal" style="--hue:${g.hue};--i:${i}" data-portal="${g.id}"
   aria-label="Enter ${esc(m.world)} with ${esc(m.name)}">
   <span class="portalRing">${mascotSVG(g.id,86)}</span>
   <b>${esc(m.name)}</b><small>${esc(m.world)}</small><em>${esc(g.genre)}</em></button>`;}).join('');
 $g('worldMap').querySelectorAll('[data-portal]').forEach(b=>
  b.onclick=()=>openPortal(b.dataset.portal,b.dataset.portal));
}
function renderPicker(){
 const majors=['All',...G.TAXONOMY.map(t=>t.major)];
 $g('majorChips').innerHTML=majors.map(m=>
  `<button type="button" class="majorChip${m===activeMajor?' on':''}" data-major="${esc(m)}">${esc(m)}</button>`).join('');
 $g('majorChips').querySelectorAll('[data-major]').forEach(b=>b.onclick=()=>{
  activeMajor=b.dataset.major;renderPicker();renderLibrary();});
 $g('pickMajor').innerHTML=G.TAXONOMY.map(t=>`<option>${esc(t.major)}</option>`).join('');
 $g('pickSetting').innerHTML=G.SETTINGS.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');
 const syncSubs=()=>{const t=G.TAXONOMY.find(x=>x.major===$g('pickMajor').value);
  $g('pickSub').innerHTML=t.subs.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');};
 $g('pickMajor').onchange=syncSubs;syncSubs();
 $g('pickPlay').onclick=()=>{
  const cfg=G.creatorConfig($g('pickMajor').value,$g('pickSub').value,
   $g('pickSetting').value,$g('genreDiff').value,Math.floor(Math.random()*99999)+1);
  openCreator(cfg);};
 $g('genreSearch').addEventListener('input',renderLibrary);
}

/* ---------- Dedicated game app shell ---------- */
function stopStage(){
 if(stageTimer)clearInterval(stageTimer);stageTimer=null;
 if(stageRaf)cancelAnimationFrame(stageRaf);stageRaf=null;
 if(stageCleanup){try{stageCleanup();}catch(e){}stageCleanup=null;}
}
function hud(score,time,state){$g('gScore').textContent='Score '+Math.round(score);
 $g('gTime').textContent=time==null?'—':Math.ceil(Math.max(0,time))+'s';
 $g('gState').textContent=state;}
function gmsg(t){$g('gMsg').textContent=t;}
function bestKey(id){return 'playforge-best-'+id;}
function finish(score,win,text){
 stopStage();hud(score,null,win?'YOU WIN':'GAME OVER');
 const key=bestKey(current.engine+'-'+current.sub);
 const best=Math.max(score,Number(localStorage.getItem(key)||0));
 localStorage.setItem(key,best);$g('gBest').textContent='Best '+Math.round(best);
 gmsg((win?'🏆 ':'')+text+' Score '+Math.round(score)+'. Restart, save or share your version.');
 const body=$g('stageBody');const banner=document.createElement('div');
 banner.className='endBanner '+(win?'win':'lose');
 banner.innerHTML=`<b>${win?'YOU WIN':'GAME OVER'}</b><span>${esc(text)}</span>`;
 body.appendChild(banner);
}
function openPortal(subId,engine){
 const feat=G.genreById(subId),sub=G.subById(subId);
 const diff=$g('genreDiff').value;
 if(feat)openStage({engine:feat.id,sub:feat.id,title:feat.title,genre:feat.genre,
  how:feat.how+' '+feat.win,difficulty:diff,seed:42,setting:'neon'});
 else if(sub)openCreator(G.creatorConfig(sub.major,sub.id,'neon',diff,42));
}
function openCreator(cfg){
 if(!cfg)return;const sub=G.subById(cfg.subgenre),m=mascot(cfg.engine);
 const setting=(G.SETTINGS.find(s=>s.id===cfg.setting)||{}).name||cfg.setting;
 openStage({engine:cfg.engine,sub:cfg.subgenre,title:sub.name,genre:cfg.major+' · '+setting,
  how:sub.desc+' Setting: '+setting+'. Genre is how it plays; setting is where it lives.',
  difficulty:cfg.difficulty,seed:cfg.seed,setting:cfg.setting,creator:cfg});
}
function openStage(opts){
 stopStage();current=opts;
 const m=mascot(opts.engine),stage=$g('genreStage');
 stage.hidden=false;stage.className='stage app-'+opts.engine;
 stage.style.setProperty('--app1',m.c1);stage.style.setProperty('--app2',m.c2);
 $g('stageGenre').textContent=(opts.genre+' · '+m.world).toUpperCase();
 $g('stageTitle').textContent=opts.title;
 $g('stageHow').textContent=opts.how;
 $g('stageChar').innerHTML=`<div class="charHero">${mascotSVG(opts.engine,132)}</div>
  <div><p class="eyebrow">YOUR CHARACTER</p><h3>${esc(m.name)}</h3>
  <p>${esc(m.role)} · ${esc(m.world)}</p>
  <p class="note">This is ${esc(m.name)}'s own game app inside PlayForge — its own look, HUD, controls and rules.</p></div>`;
 $g('stageTools').innerHTML=`<span class="toolTag">CREATOR TOOLS</span>
  <label>Difficulty <select id="toolDiff">
   ${['easy','normal','hard'].map(d=>`<option value="${d}"${d===opts.difficulty?' selected':''}>${d}</option>`).join('')}</select></label>
  <label>Setting <select id="toolSetting">
   ${G.SETTINGS.map(s=>`<option value="${s.id}"${s.id===opts.setting?' selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
  <label>Seed <input id="toolSeed" type="number" min="1" max="999999" value="${opts.seed}"></label>
  <button class="btn" id="toolApply" type="button">Apply rules &amp; restart</button>`;
 $g('toolApply').onclick=()=>openStage(Object.assign({},opts,{
  difficulty:$g('toolDiff').value,setting:$g('toolSetting').value,
  seed:Number($g('toolSeed').value)||42}));
 $g('gBest').textContent='Best '+(localStorage.getItem(bestKey(opts.engine+'-'+opts.sub))||0);
 hud(0,null,'Ready');gmsg('');
 if(!window.__pfEmbedded)stage.scrollIntoView({behavior:'smooth'});
 const fn=ENGINES[opts.engine]||ENGINES.platform;
 fn(opts);
}
$g('stageClose').onclick=()=>{stopStage();$g('genreStage').hidden=true;
 document.getElementById('genres').scrollIntoView({behavior:'smooth'});};
$g('gRestart').onclick=()=>{if(current)openStage(current);};
function currentShareCfg(){
 return current.creator||G.genreConfig(current.engine,current.difficulty,current.seed);}
$g('gShare').onclick=async()=>{
 const link=location.origin+location.pathname+'#genre='+G.encodeGenre(currentShareCfg());
 history.replaceState(null,'','#genre='+G.encodeGenre(currentShareCfg()));
 try{await navigator.clipboard.writeText(link);gmsg('Share link copied. Anyone in the world opening it enters this exact game.');}
 catch(e){prompt('Copy your PlayForge game link:',link);}};
$g('gSave').onclick=()=>{
 const lib=JSON.parse(localStorage.getItem('playforge-genre-games')||'[]');
 lib.unshift(Object.assign({},currentShareCfg(),{title:current.title,engine:current.engine}));
 localStorage.setItem('playforge-genre-games',JSON.stringify(lib.slice(0,40)));
 gmsg('Saved to My Games: '+current.title+' with '+mascot(current.engine).name+'.');};
$g('gExport').onclick=()=>{
 const blob=new Blob([JSON.stringify(currentShareCfg(),null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download=current.title.replace(/\W+/g,'-').toLowerCase()+'.playforge.json';a.click();
 gmsg('Exported game JSON. Import it anywhere in PlayForge.');};

/* Canvas helper */
function makeCanvas(){
 $g('stageBody').innerHTML='<canvas id="gCanvas" width="960" height="540" aria-label="Game screen"></canvas>';
 const cv=$g('gCanvas');return{cv,ctx:cv.getContext('2d')};
}
function canvasPos(cv,e){const r=cv.getBoundingClientRect();
 const src=e.touches?e.touches[0]:e;
 return{x:(src.clientX-r.left)*960/r.width,y:(src.clientY-r.top)*540/r.height};}
function bgScene(ctx,hue,t){
 const gr=ctx.createLinearGradient(0,0,0,540);
 gr.addColorStop(0,`hsl(${hue},70%,10%)`);gr.addColorStop(.6,`hsl(${hue},72%,22%)`);
 gr.addColorStop(1,`hsl(${(hue+60)%360},80%,30%)`);
 ctx.fillStyle=gr;ctx.fillRect(0,0,960,540);
 for(let i=0;i<70;i++){ctx.globalAlpha=.25+(i%5)*.14;ctx.fillStyle='#fff';
  ctx.fillRect((i*137+t*6)%960,(i*53)%300,2.4,2.4);}
 ctx.globalAlpha=1;ctx.fillStyle='rgba(0,0,0,.5)';
 ctx.beginPath();ctx.moveTo(0,540);ctx.lineTo(0,430);ctx.lineTo(180,360);
 ctx.lineTo(360,430);ctx.lineTo(560,340);ctx.lineTo(760,430);ctx.lineTo(960,370);
 ctx.lineTo(960,540);ctx.fill();
}
function platformLaunch(template,theme){
 /* Reuse the proven platform engine in app.js via its studio form. */
 const set=(id,v)=>{const el=document.getElementById(id);if(el){el.value=v;
  el.dispatchEvent(new Event('input',{bubbles:true}));}};
 set('f_template',template);if(theme)set('f_theme',theme);
 set('f_name',current.title);
 document.getElementById('startBtn').click();
 if(!window.__pfEmbedded)document.getElementById('play').scrollIntoView({behavior:'smooth'});
 hud(0,null,'Playing below');
 gmsg(mascot(current.engine).name+' launched '+current.title+' in the Play arena below. Arrows / touch to move, X to shoot.');
}

/* ================= Playable genre engines ================= */
const ENGINES={
 platform:o=>platformLaunch('runner',o.setting),
 shooter:o=>platformLaunch('arena',o.setting),
 racing:o=>platformLaunch('racing','racing'),

 hunting:o=>aimGame(o,96,'Wild Hunt'),
 aim:o=>aimGame(o,350,'Range'),
 horror:o=>horrorGame(o),
 sports:o=>penaltyGame(o),
 breakout:o=>breakoutGame(o),
 fighting:o=>fightingGame(o),
 stealth:o=>stealthGame(o),
 shmup:o=>shmupGame(o),
 royale:o=>royaleGame(o),
 mmo:o=>royaleGame(o,true),
 physics:o=>physicsGame(o),
 tower:o=>towerGame(o),
 music:o=>rhythmGame(o),
 drawing:o=>drawingGame(o),
 sandbox:o=>sandboxGame(o),
 fashion:o=>fashionGame(o),
 brain:o=>memoryGame(o),
 quiz:o=>quizGame(o),
 cooking:o=>cookingGame(o),
 farming:o=>farmingGame(o),
 city:o=>shopGame(o),
 cards:o=>cardsGame(o),
 dungeon:o=>dungeonGame(o),
 monster:o=>monsterGame(o),
 tilematch:o=>tileGame(o),
 hidden:o=>hiddenGame(o),
 code:o=>codeGame(o),
 reveal:o=>revealGame(o),
 story:o=>storyGame(o)
};

function aimGame(o,hue,label){
 const{cv,ctx}=makeCanvas(),d=G.diffOf(o.difficulty),rand=G.rng(o.seed);
 let score=0,time=45*d.time,ammo=30,mouse={x:480,y:270},last=performance.now(),t=0;
 const targets=Array.from({length:6},(_,i)=>({x:80+rand()*800,y:90+rand()*330,
  vx:(rand()>.5?1:-1)*(60+rand()*110)*d.speed,vy:(rand()-.5)*70,r:26+rand()*16,
  golden:i===0,ph:rand()*7}));
 const shoot=e=>{const p=canvasPos(cv,e);mouse=p;if(ammo<=0)return;ammo--;
  let hit=false;
  targets.forEach(tg=>{if(Math.hypot(p.x-tg.x,p.y-tg.y)<tg.r&&!hit){hit=true;
   score+=G.huntScore(true,tg.golden,time);
   tg.x=60+rand()*840;tg.y=80+rand()*340;tg.golden=rand()<.16;}});
  if(!hit)score=Math.max(0,score-25);
  hud(score,time,ammo+' shots left');};
 cv.addEventListener('pointermove',e=>mouse=canvasPos(cv,e));
 cv.addEventListener('pointerdown',shoot);
 const loop=now=>{const dt=Math.min(.033,(now-last)/1000);last=now;t+=dt;time-=dt;
  targets.forEach(tg=>{tg.x+=tg.vx*dt;tg.y+=tg.vy*dt+Math.sin(t*3+tg.ph)*.7;
   if(tg.x<40||tg.x>920)tg.vx*=-1;if(tg.y<60||tg.y>470)tg.vy*=-1;});
  bgScene(ctx,hue,t);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,470,960,70);
  targets.forEach(tg=>{ctx.save();ctx.translate(tg.x,tg.y);
   ctx.fillStyle=tg.golden?'#facc15':'#a3e635';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=22;
   ctx.beginPath();ctx.arc(0,0,tg.r,0,7);ctx.fill();ctx.shadowBlur=0;
   ctx.fillStyle='#14532d';ctx.beginPath();ctx.arc(-tg.r*.35,-4,4,0,7);ctx.arc(tg.r*.35,-4,4,0,7);ctx.fill();
   ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,tg.r*.62,0,7);ctx.stroke();
   ctx.restore();});
  ctx.strokeStyle='#fff';ctx.lineWidth=2.4;
  ctx.beginPath();ctx.arc(mouse.x,mouse.y,24,0,7);ctx.stroke();
  ctx.beginPath();ctx.moveTo(mouse.x-34,mouse.y);ctx.lineTo(mouse.x+34,mouse.y);
  ctx.moveTo(mouse.x,mouse.y-34);ctx.lineTo(mouse.x,mouse.y+34);ctx.stroke();
  hud(score,time,ammo+' shots left');
  if(time<=0||ammo<=0){finish(score,score>=600,label+' complete.');return;}
  stageRaf=requestAnimationFrame(loop);};
 stageRaf=requestAnimationFrame(loop);
}
function horrorGame(o){
 const{cv,ctx}=makeCanvas(),d=G.diffOf(o.difficulty),rand=G.rng(o.seed);
 let score=0,time=90*d.time,mouse={x:480,y:270},last=performance.now(),t=0,pages=0;
 const items=Array.from({length:5},()=>({x:70+rand()*820,y:70+rand()*400,got:false}));
 let ghost={x:850,y:90};
 cv.addEventListener('pointermove',e=>mouse=canvasPos(cv,e));
 cv.addEventListener('pointerdown',e=>mouse=canvasPos(cv,e));
 const loop=now=>{const dt=Math.min(.033,(now-last)/1000);last=now;t+=dt;time-=dt;
  const dx=mouse.x-ghost.x,dy=mouse.y-ghost.y,dist=Math.hypot(dx,dy)||1;
  ghost.x+=dx/dist*34*d.speed*dt;ghost.y+=dy/dist*34*d.speed*dt;
  items.forEach(it=>{if(!it.got&&Math.hypot(mouse.x-it.x,mouse.y-it.y)<46){
   it.got=true;pages++;score+=200;gmsg('Page '+pages+' of 5 found. Keep moving.');}});
  ctx.fillStyle='#020604';ctx.fillRect(0,0,960,540);
  ctx.fillStyle='#0a1f16';for(let i=0;i<12;i++)ctx.fillRect(i*86,300-((i*47)%90),44,300);
  const grad=ctx.createRadialGradient(mouse.x,mouse.y,10,mouse.x,mouse.y,190);
  grad.addColorStop(0,'rgba(254,249,195,.95)');grad.addColorStop(.55,'rgba(254,249,195,.28)');
  grad.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,960,540);
  items.forEach(it=>{if(it.got)return;const near=Math.hypot(mouse.x-it.x,mouse.y-it.y)<200;
   if(near){ctx.fillStyle='#fff7ed';ctx.fillRect(it.x-15,it.y-20,30,40);
    ctx.fillStyle='#991b1b';ctx.font='900 18px Arial';ctx.textAlign='center';ctx.fillText('?',it.x,it.y+6);}});
  ctx.save();ctx.translate(ghost.x,ghost.y+Math.sin(t*4)*6);
  ctx.fillStyle='rgba(226,232,240,.92)';ctx.shadowColor='#a7f3d0';ctx.shadowBlur=30;
  ctx.beginPath();ctx.arc(0,-18,26,Math.PI,0);ctx.lineTo(26,34);ctx.lineTo(12,22);
  ctx.lineTo(0,36);ctx.lineTo(-12,22);ctx.lineTo(-26,34);ctx.closePath();ctx.fill();
  ctx.shadowBlur=0;ctx.fillStyle='#020617';
  ctx.beginPath();ctx.arc(-9,-18,5,0,7);ctx.arc(9,-18,5,0,7);ctx.fill();
  ctx.beginPath();ctx.ellipse(0,-2,6,10,0,0,7);ctx.fill();ctx.restore();
  hud(score,time,'Pages '+pages+'/5');
  if(pages>=5){finish(score+Math.round(time)*3,true,'You escaped the Hollow House.');return;}
  if(dist<44){finish(score,false,'The ghost found your light.');return;}
  if(time<=0){finish(score,false,'Darkness took the house.');return;}
  stageRaf=requestAnimationFrame(loop);};
 stageRaf=requestAnimationFrame(loop);
}
function penaltyGame(o){
 const{cv,ctx}=makeCanvas();let score=0,shots=0,goals=0,mouse={x:480,y:220},anim=null;
 const draw=(kx,ky,ball,label)=>{
  bgScene(ctx,130,performance.now()/1000);
  ctx.fillStyle='#166534';ctx.fillRect(0,380,960,160);
  ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.strokeRect(230,90,500,290);
  ctx.lineWidth=2;for(let i=1;i<6;i++){ctx.beginPath();ctx.moveTo(230+i*83,90);ctx.lineTo(230+i*83,380);ctx.stroke();}
  for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(230,90+i*72);ctx.lineTo(730,90+i*72);ctx.stroke();}
  ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(kx,ky,30,0,7);ctx.fill();
  ctx.fillStyle='#111827';ctx.fillRect(kx-34,ky+26,68,74);
  ctx.strokeStyle='#facc15';ctx.lineWidth=10;ctx.beginPath();
  ctx.moveTo(kx-30,ky+44);ctx.lineTo(kx-72,ky+10);ctx.moveTo(kx+30,ky+44);ctx.lineTo(kx+72,ky+10);ctx.stroke();
  if(ball){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ball.x,ball.y,20,0,7);ctx.fill();
   ctx.fillStyle='#111827';ctx.beginPath();ctx.arc(ball.x,ball.y,7,0,7);ctx.fill();}
  ctx.strokeStyle='#fff';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(mouse.x,mouse.y,20,0,7);ctx.stroke();
  if(label){ctx.fillStyle='#fff';ctx.font='900 42px Arial';ctx.textAlign='center';ctx.fillText(label,480,470);}
  hud(score,null,'Goals '+goals+' · Shot '+(shots+1)+'/5');};
 draw(480,220,null,'Aim in the goal. Click to shoot.');
 cv.addEventListener('pointermove',e=>{mouse=canvasPos(cv,e);if(!anim)draw(480,220,null,'');});
 cv.addEventListener('pointerdown',e=>{if(anim||shots>=5)return;const p=canvasPos(cv,e);
  const nx=(p.x-230)/500,ny=(p.y-90)/290;
  const kx=.18+Math.random()*.64,ky=.15+Math.random()*.6;
  const r=G.penaltyScore(nx,ny,kx,ky);shots++;score+=r.points;if(r.goal)goals++;
  anim=true;draw(230+kx*500,90+ky*290,p,r.label);
  setTimeout(()=>{anim=null;
   if(shots>=5)finish(score,goals>=3,goals>=3?'Champions. '+goals+' of 5 scored.':'Only '+goals+' of 5. Train and return.');
   else draw(480,220,null,'Shot '+(shots+1)+' of 5');},1100);});
}
function breakoutGame(o){
 const{cv,ctx}=makeCanvas(),d=G.diffOf(o.difficulty);
 let score=0,lives=3,pad={x:400,w:160},ball={x:480,y:420,vx:260*d.speed,vy:-330*d.speed};
 let bricks=[];const cols=10,rows=5;
 const reset=()=>{bricks=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)
  bricks.push({x:36+c*90,y:56+r*34,w:80,h:24,hue:(r*52)%360,alive:true});};
 reset();let last=performance.now();
 const move=e=>{pad.x=G.clamp(canvasPos(cv,e).x-pad.w/2,0,960-pad.w);};
 cv.addEventListener('pointermove',move);cv.addEventListener('pointerdown',move);
 const keys={};const kd=e=>keys[e.key]=true,ku=e=>keys[e.key]=false;
 addEventListener('keydown',kd);addEventListener('keyup',ku);
 stageCleanup=()=>{removeEventListener('keydown',kd);removeEventListener('keyup',ku);};
 const loop=now=>{const dt=Math.min(.033,(now-last)/1000);last=now;
  if(keys.ArrowLeft)pad.x-=560*dt;if(keys.ArrowRight)pad.x+=560*dt;
  pad.x=G.clamp(pad.x,0,960-pad.w);
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
  if(ball.x<14||ball.x>946)ball.vx*=-1;if(ball.y<14)ball.vy=Math.abs(ball.vy);
  if(ball.y>492&&ball.y<522&&ball.x>pad.x&&ball.x<pad.x+pad.w){
   ball.vy=-Math.abs(ball.vy);ball.vx+=((ball.x-(pad.x+pad.w/2))/pad.w)*260;}
  bricks.forEach(b=>{if(b.alive&&ball.x>b.x&&ball.x<b.x+b.w&&ball.y>b.y&&ball.y<b.y+b.h){
   b.alive=false;ball.vy*=-1;score+=50;}});
  if(ball.y>556){lives--;ball={x:480,y:420,vx:260*d.speed,vy:-330*d.speed};}
  bgScene(ctx,350,now/1000);
  bricks.forEach(b=>{if(!b.alive)return;ctx.fillStyle=`hsl(${b.hue},85%,55%)`;
   ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=12;
   ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,7);ctx.fill();ctx.shadowBlur=0;});
  ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(pad.x,500,pad.w,18,9);ctx.fill();
  ctx.fillStyle='#facc15';ctx.shadowColor='#facc15';ctx.shadowBlur=20;
  ctx.beginPath();ctx.arc(ball.x,ball.y,13,0,7);ctx.fill();ctx.shadowBlur=0;
  hud(score,null,'Lives '+lives+' · Bricks '+bricks.filter(b=>b.alive).length);
  if(bricks.every(b=>!b.alive)){finish(score+500,true,'Every brick smashed.');return;}
  if(lives<=0){finish(score,false,'Out of balls.');return;}
  stageRaf=requestAnimationFrame(loop);};
 stageRaf=requestAnimationFrame(loop);
}
function fightingGame(o){
 const{cv,ctx}=makeCanvas(),d=G.diffOf(o.difficulty);
 let px=240,ex=700,php=100,ehp=100,score=0,time=60,last=performance.now(),punch=0,epunch=0;
 const keys={};const kd=e=>{keys[e.key]=true;
  if((e.key==='x'||e.key==='X'||e.key===' ')&&punch<=0){punch=.28;
   if(Math.abs(ex-px)<130){ehp-=9;score+=90;}}};
 const ku=e=>keys[e.key]=false;
 addEventListener('keydown',kd);addEventListener('keyup',ku);
 stageCleanup=()=>{removeEventListener('keydown',kd);removeEventListener('keyup',ku);};
 cv.addEventListener('pointerdown',e=>{const p=canvasPos(cv,e);
  if(p.x<480)px-=46;else if(Math.abs(ex-px)<150){ehp-=9;score+=90;punch=.28;}else px+=46;});
 const fighter=(x,hp,color,face,atk)=>{
  ctx.save();ctx.translate(x,400);ctx.scale(face,1);
  ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(0,104,52,12,0,0,7);ctx.fill();
  ctx.strokeStyle=color;ctx.lineWidth=17;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,20);ctx.lineTo(-26,96);ctx.moveTo(0,20);ctx.lineTo(30,96);ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(-27,-58,54,86,18);ctx.fill();
  ctx.fillStyle='#f2c49b';ctx.beginPath();ctx.arc(0,-82,27,0,7);ctx.fill();
  ctx.fillStyle='#111827';ctx.fillRect(-27,-112,54,22);
  ctx.strokeStyle='#f2c49b';ctx.lineWidth=14;
  ctx.beginPath();ctx.moveTo(18,-38);ctx.lineTo(atk>0?86:44,atk>0?-44:-12);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-18,-38);ctx.lineTo(-44,-6);ctx.stroke();
  ctx.restore();
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x-90,54,180,18);
  ctx.fillStyle=hp>35?'#22c55e':'#ef4444';ctx.fillRect(x-90,54,180*Math.max(0,hp)/100,18);};
 const loop=now=>{const dt=Math.min(.033,(now-last)/1000);last=now;time-=dt;
  punch-=dt;epunch-=dt;
  if(keys.ArrowLeft)px-=330*dt;if(keys.ArrowRight)px+=330*dt;
  px=G.clamp(px,80,880);
  const dir=Math.sign(px-ex);ex+=dir*105*d.speed*dt;
  if(Math.abs(ex-px)<105&&epunch<=0){epunch=.9;php-=Math.round(6*d.speed);}
  bgScene(ctx,24,now/1000);
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,492,960,48);
  fighter(px,php,'#2563eb',1,punch);fighter(ex,ehp,'#dc2626',-1,epunch);
  ctx.fillStyle='#fff';ctx.font='900 34px Arial';ctx.textAlign='center';
  ctx.fillText('VS',480,86);
  hud(score,time,'You '+Math.max(0,php)+' HP · Rival '+Math.max(0,ehp)+' HP · X = punch');
  if(ehp<=0){finish(score+500,true,'Knockout. Duel won.');return;}
  if(php<=0||time<=0){finish(score,php>ehp,php>ehp?'Won on points.':'Defeated. Train and rematch.');return;}
  stageRaf=requestAnimationFrame(loop);};
 stageRaf=requestAnimationFrame(loop);
}
function stealthGame(o){
 const{cv,ctx}=makeCanvas(),d=G.diffOf(o.difficulty);
 let p={x:70,y:470},score=0,time=75*d.time,last=performance.now(),caught=0;
 const guards=[{x:300,y:150,ph:0},{x:620,y:330,ph:2},{x:800,y:140,ph:4}];
 const walls=[[180,90,26,300],[430,200,26,300],[680,60,26,300]];
 const keys={};const kd=e=>keys[e.key]=true,ku=e=>keys[e.key]=false;
 addEventListener('keydown',kd);addEventListener('keyup',ku);
 stageCleanup=()=>{removeEventListener('keydown',kd);removeEventListener('keyup',ku);};
 cv.addEventListener('pointerdown',e=>{const t=canvasPos(cv,e);p.x=t.x;p.y=t.y;});
 const loop=now=>{const dt=Math.min(.033,(now-last)/1000);last=now;time-=dt;
  const sp=250*dt;
  if(keys.ArrowLeft)p.x-=sp;if(keys.ArrowRight)p.x+=sp;
  if(keys.ArrowUp)p.y-=sp;if(keys.ArrowDown)p.y+=sp;
  p.x=G.clamp(p.x,24,936);p.y=G.clamp(p.y,24,516);
  bgScene(ctx,160,now/1000);
  ctx.fillStyle='#0f172a';walls.forEach(w=>ctx.fillRect(...w));
  ctx.fillStyle='#22c55e';ctx.shadowColor='#22c55e';ctx.shadowBlur=24;
  ctx.fillRect(884,36,54,74);ctx.shadowBlur=0;
  ctx.fillStyle='#052e16';ctx.font='900 15px Arial';ctx.textAlign='center';ctx.fillText('EXIT',911,78);
  let seen=false;
  guards.forEach((gd,i)=>{const ang=Math.sin(now/1400+gd.ph)*1.1+(i%2?Math.PI:0);
   const gx=gd.x+Math.sin(now/900+gd.ph)*46;
   ctx.fillStyle='rgba(250,204,21,.24)';ctx.beginPath();ctx.moveTo(gx,gd.y);
   ctx.arc(gx,gd.y,190,ang-.42,ang+.42);ctx.closePath();ctx.fill();
   ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(gx,gd.y,22,0,7);ctx.fill();
   ctx.fillStyle='#111827';ctx.fillRect(gx-18,gd.y+18,36,44);
   const dx=p.x-gx,dy=p.y-gd.y,dist=Math.hypot(dx,dy);
   let da=Math.atan2(dy,dx)-ang;while(da>Math.PI)da-=7;while(da<-Math.PI)da+=7;
   if(dist<190&&Math.abs(da)<.42)seen=true;});
  caught=seen?caught+dt:Math.max(0,caught-dt*1.6);
  ctx.fillStyle='#34d399';ctx.shadowColor='#34d399';ctx.shadowBlur=18;
  ctx.beginPath();ctx.arc(p.x,p.y,20,0,7);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle='#022c22';ctx.fillRect(p.x-14,p.y-8,28,10);
  score=Math.round(p.x/2);
  hud(score,time,seen?'SEEN! Break line of sight':'Unseen · Arrows or tap to move');
  if(p.x>884&&p.y<120){finish(score+600,true,'Ghosted. Nobody saw you.');return;}
  if(caught>1.1){finish(score,false,'Caught by the guards.');return;}
  if(time<=0){finish(score,false,'Time ran out.');return;}
  stageRaf=requestAnimationFrame(loop);};
 stageRaf=requestAnimationFrame(loop);
}
function shmupGame(o){
 const{cv,ctx}=makeCanvas(),d=G.diffOf(o.difficulty),rand=G.rng(o.seed);
 let ship={x:480,y:470},bullets=[],foes=[],score=0,hp=3,time=60,last=performance.now(),shot=0,spawn=0;
 const keys={};const kd=e=>keys[e.key]=true,ku=e=>keys[e.key]=false;
 addEventListener('keydown',kd);addEventListener('keyup',ku);
 stageCleanup=()=>{removeEventListener('keydown',kd);removeEventListener('keyup',ku);};
 cv.addEventListener('pointermove',e=>{ship.x=canvasPos(cv,e).x;});
 cv.addEventListener('pointerdown',e=>{ship.x=canvasPos(cv,e).x;});
 const loop=now=>{const dt=Math.min(.033,(now-last)/1000);last=now;time-=dt;shot-=dt;spawn-=dt;
  if(keys.ArrowLeft)ship.x-=430*dt;if(keys.ArrowRight)ship.x+=430*dt;
  ship.x=G.clamp(ship.x,34,926);
  if(shot<=0){shot=.18;bullets.push({x:ship.x,y:ship.y-34});}
  if(spawn<=0){spawn=.75/d.speed;foes.push({x:50+rand()*860,y:-30,vy:(120+rand()*130)*d.speed,hp:2});}
  bullets.forEach(b=>b.y-=620*dt);foes.forEach(f=>f.y+=f.vy*dt);
  bullets=bullets.filter(b=>{let alive=b.y>-20;
   foes.forEach(f=>{if(alive&&Math.hypot(b.x-f.x,b.y-f.y)<34){f.hp--;alive=false;
    if(f.hp<=0)score+=100;}});return alive;});
  foes=foes.filter(f=>{if(f.hp<=0)return false;
   if(Math.hypot(ship.x-f.x,ship.y-f.y)<46){hp--;return false;}
   return f.y<580;});
  bgScene(ctx,230,now/1000);
  foes.forEach(f=>{ctx.save();ctx.translate(f.x,f.y);ctx.fillStyle='#e11d48';
   ctx.shadowColor='#fb7185';ctx.shadowBlur=18;
   ctx.beginPath();ctx.moveTo(0,30);ctx.lineTo(28,-18);ctx.lineTo(0,-6);ctx.lineTo(-28,-18);
   ctx.closePath();ctx.fill();ctx.restore();});
  ctx.fillStyle='#fef08a';bullets.forEach(b=>ctx.fillRect(b.x-3,b.y-14,6,18));
  ctx.save();ctx.translate(ship.x,ship.y);ctx.fillStyle='#38bdf8';
  ctx.shadowColor='#38bdf8';ctx.shadowBlur=24;
  ctx.beginPath();ctx.moveTo(0,-38);ctx.lineTo(30,28);ctx.lineTo(0,14);ctx.lineTo(-30,28);
  ctx.closePath();ctx.fill();ctx.fillStyle='#f97316';
  ctx.beginPath();ctx.moveTo(-9,28);ctx.lineTo(0,52+Math.random()*14);ctx.lineTo(9,28);ctx.fill();
  ctx.restore();
  hud(score,time,'Hull '+'♥'.repeat(Math.max(0,hp)));
  if(hp<=0){finish(score,false,'Ship destroyed.');return;}
  if(time<=0){finish(score,score>=800,score>=800?'Star front cleared.':'Survived the storm.');return;}
  stageRaf=requestAnimationFrame(loop);};
 stageRaf=requestAnimationFrame(loop);
}
function royaleGame(o,mmo){
 const{cv,ctx}=makeCanvas(),d=G.diffOf(o.difficulty),rand=G.rng(o.seed);
 const names=['Aarav','Zara','Kenji','Mia','Omar','Lena','Ravi','Sofia','Noah','Aisha','Leo','Yuki'];
 let p={x:480,y:270,hp:100},score=0,time=75,zone=430,last=performance.now(),shot=0;
 let bots=Array.from({length:11},(_,i)=>({x:70+rand()*820,y:60+rand()*420,hp:40,
  name:names[i],ph:rand()*7}));
 let bullets=[],feed=mmo?['Guild chat: Gia entered Shared Realms','Aarav: good luck heroes!']:[];
 const keys={};const kd=e=>keys[e.key]=true,ku=e=>keys[e.key]=false;
 addEventListener('keydown',kd);addEventListener('keyup',ku);
 stageCleanup=()=>{removeEventListener('keydown',kd);removeEventListener('keyup',ku);};
 cv.addEventListener('pointerdown',e=>{const t=canvasPos(cv,e);
  const dx=t.x-p.x,dy=t.y-p.y,dist=Math.hypot(dx,dy)||1;
  bullets.push({x:p.x,y:p.y,vx:dx/dist*520,vy:dy/dist*520,mine:true});});
 const loop=now=>{const dt=Math.min(.033,(now-last)/1000);last=now;time-=dt;shot-=dt;
  zone=Math.max(105,zone-dt*4.6*d.speed);
  const sp=255*dt;
  if(keys.ArrowLeft)p.x-=sp;if(keys.ArrowRight)p.x+=sp;
  if(keys.ArrowUp)p.y-=sp;if(keys.ArrowDown)p.y+=sp;
  p.x=G.clamp(p.x,24,936);p.y=G.clamp(p.y,24,516);
  if(Math.hypot(p.x-480,p.y-270)>zone)p.hp-=7*dt;
  bots.forEach(b=>{b.x+=Math.sin(now/700+b.ph)*62*dt;b.y+=Math.cos(now/830+b.ph)*62*dt;
   const dc=Math.hypot(b.x-480,b.y-270);
   if(dc>zone){b.x+=(480-b.x)*dt*.5;b.y+=(270-b.y)*dt*.5;b.hp-=5*dt;}
   if(Math.random()<dt*.35){const dx=p.x-b.x,dy=p.y-b.y,dist=Math.hypot(dx,dy)||1;
    bullets.push({x:b.x,y:b.y,vx:dx/dist*330,vy:dy/dist*330,mine:false});}});
  bullets.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(b.mine)bots.forEach(bot=>{if(bot.hp>0&&Math.hypot(b.x-bot.x,b.y-bot.y)<24){
     bot.hp-=22;b.dead=true;if(bot.hp<=0){score+=150;feed.unshift('You eliminated '+bot.name);}}});
   else if(Math.hypot(b.x-p.x,b.y-p.y)<22){p.hp-=8;b.dead=true;}});
  bullets=bullets.filter(b=>!b.dead&&b.x>-20&&b.x<980&&b.y>-20&&b.y<560);
  bots=bots.filter(b=>b.hp>0);
  bgScene(ctx,275,now/1000);
  ctx.strokeStyle='#e879f9';ctx.lineWidth=5;ctx.shadowColor='#e879f9';ctx.shadowBlur=20;
  ctx.beginPath();ctx.arc(480,270,zone,0,7);ctx.stroke();ctx.shadowBlur=0;
  bots.forEach(b=>{ctx.fillStyle='#c084fc';ctx.beginPath();ctx.arc(b.x,b.y,19,0,7);ctx.fill();
   ctx.fillStyle='#fff';ctx.font='700 12px Arial';ctx.textAlign='center';ctx.fillText(b.name,b.x,b.y-27);});
  ctx.fillStyle='#22d3ee';ctx.shadowColor='#22d3ee';ctx.shadowBlur=20;
  ctx.beginPath();ctx.arc(p.x,p.y,22,0,7);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle='#083344';ctx.font='900 13px Arial';ctx.textAlign='center';ctx.fillText('YOU',p.x,p.y+5);
  bullets.forEach(b=>{ctx.fillStyle=b.mine?'#fef08a':'#fb7185';
   ctx.beginPath();ctx.arc(b.x,b.y,5,0,7);ctx.fill();});
  if(mmo){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(16,16,330,86);
   ctx.fillStyle='#c7d2fe';ctx.font='700 14px Arial';ctx.textAlign='left';
   feed.slice(0,4).forEach((f,i)=>ctx.fillText(f.slice(0,44),28,40+i*19));}
  hud(score,time,'Alive '+(bots.length+1)+' · HP '+Math.ceil(Math.max(0,p.hp))+' · Click = shoot');
  if(!bots.length){finish(score+700,true,'Last one standing. Champion.');return;}
  if(p.hp<=0||time<=0){finish(score,false,'Eliminated with '+(bots.length+1)+' alive.');return;}
  stageRaf=requestAnimationFrame(loop);};
 stageRaf=requestAnimationFrame(loop);
}
function physicsGame(o){
 const{cv,ctx}=makeCanvas();let score=0,shots=10,ball=null,aim={x:180,y:120};
 const bins=[{x:620,w:90,pts:100,c:'#22c55e'},{x:725,w:90,pts:250,c:'#facc15'},{x:830,w:90,pts:500,c:'#e879f9'}];
 const draw=()=>{bgScene(ctx,205,performance.now()/1000);
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,500,960,40);
  bins.forEach(b=>{ctx.fillStyle=b.c;ctx.fillRect(b.x,452,b.w,52);
   ctx.fillStyle='#111827';ctx.font='900 22px Arial';ctx.textAlign='center';
   ctx.fillText(b.pts,b.x+b.w/2,486);});
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(110,452,26,0,7);ctx.fill();
  ctx.strokeStyle='#facc15';ctx.lineWidth=4;ctx.setLineDash([8,8]);
  ctx.beginPath();ctx.moveTo(110,452);ctx.lineTo(aim.x,aim.y);ctx.stroke();ctx.setLineDash([]);
  if(ball){ctx.fillStyle='#fb7185';ctx.shadowColor='#fb7185';ctx.shadowBlur=18;
   ctx.beginPath();ctx.arc(ball.x,ball.y,17,0,7);ctx.fill();ctx.shadowBlur=0;}
  hud(score,null,'Balls left '+shots+' · Aim, click to launch');};
 draw();
 cv.addEventListener('pointermove',e=>{aim=canvasPos(cv,e);if(!ball)draw();});
 cv.addEventListener('pointerdown',e=>{if(ball||shots<=0)return;const p=canvasPos(cv,e);
  ball={x:110,y:452,vx:(p.x-110)*1.55,vy:(p.y-452)*1.55};shots--;
  let last=performance.now();
  const loop=now=>{const dt=Math.min(.033,(now-last)/1000);last=now;
   ball.vy+=620*dt;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
   if(ball.y>486){const bin=bins.find(b=>ball.x>b.x&&ball.x<b.x+b.w);
    if(bin){score+=bin.pts;gmsg('+'+bin.pts+' points.');}
    ball=null;draw();
    if(shots<=0)finish(score,score>=900,score>=900?'Physics master.':'Good arcs. Aim higher.');
    return;}
   draw();stageRaf=requestAnimationFrame(loop);};
  stageRaf=requestAnimationFrame(loop);});
}
function towerGame(o){
 const{cv,ctx}=makeCanvas(),d=G.diffOf(o.difficulty);
 const st=G.tdNew(160,10);let wave=0,score=0,last=performance.now(),between=0;
 const cell=80,ox=0,oy=40;
 const startWave=()=>{wave++;G.tdSpawn(st,4+wave*2,Math.round((3+wave)*d.speed));
  gmsg('Wave '+wave+' incoming. Tap tiles to build towers (40 gold).');};
 startWave();
 cv.addEventListener('pointerdown',e=>{const p=canvasPos(cv,e);
  const x=Math.floor((p.x-ox)/cell),y=Math.floor((p.y-oy)/cell);
  if(y===3){gmsg('Cannot build on the enemy path.');return;}
  const r=G.tdPlace(st,x,y,40);gmsg(r.ok?'Tower built.':'⚠ '+r.why);});
 const loop=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;
  G.tdStep(st,dt*.62);score=st.kills*100+st.gold;
  if(!st.enemies.length&&!st.over){between+=dt;
   if(between>1.6){between=0;
    if(wave>=5){finish(score+500,true,'The Bastion stands. All waves defeated.');return;}
    startWave();}}
  bgScene(ctx,230,now/1000);
  for(let y=0;y<7;y++)for(let x=0;x<12;x++){
   ctx.fillStyle=y===3?'rgba(245,158,11,.5)':'rgba(255,255,255,.055)';
   ctx.fillRect(ox+x*cell+2,oy+y*cell-40+2,cell-4,cell-4);}
  st.towers.forEach(t=>{const x=ox+t.x*cell+40,y=oy+t.y*cell;
   ctx.fillStyle='#93c5fd';ctx.shadowColor='#60a5fa';ctx.shadowBlur=16;
   ctx.beginPath();ctx.arc(x,y,27,0,7);ctx.fill();ctx.shadowBlur=0;
   ctx.fillStyle='#1e3a8a';ctx.font='900 20px Arial';ctx.textAlign='center';ctx.fillText('♜',x,y+7);});
  st.enemies.forEach(e=>{const x=ox+e.pos*cell,y=oy+3*cell;
   ctx.fillStyle='#e11d48';ctx.shadowColor='#fb7185';ctx.shadowBlur=14;
   ctx.beginPath();ctx.arc(x,y,21,0,7);ctx.fill();ctx.shadowBlur=0;
   ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(x-24,y-34,48,7);
   ctx.fillStyle='#4ade80';ctx.fillRect(x-24,y-34,48*Math.max(0,e.hp)/e.maxHp,7);});
  hud(score,null,'Wave '+wave+'/5 · Gold '+st.gold+' · Lives '+st.lives);
  if(st.over){finish(score,false,'The swarm broke through.');return;}
  stageRaf=requestAnimationFrame(loop);};
 stageRaf=requestAnimationFrame(loop);
}
function rhythmGame(o){
 const{cv,ctx}=makeCanvas(),d=G.diffOf(o.difficulty),rand=G.rng(o.seed);
 let score=0,combo=0,time=45,last=performance.now(),spawn=0,notes=[],flash=[0,0,0,0];
 const laneX=[300,420,540,660],keysMap={d:0,f:1,j:2,k:3};
 const hit=lane=>{flash[lane]=.18;
  const note=notes.filter(n=>n.lane===lane&&!n.hit)
   .sort((a,b)=>Math.abs(a.y-452)-Math.abs(b.y-452))[0];
  if(note){const off=(note.y-452)/.62,j=G.rhythmJudge(off);
   if(j.points){note.hit=true;score+=j.points+combo*2;combo++;gmsg(j.label+' · combo '+combo);}
   else{combo=0;gmsg('MISS');}}};
 const kd=e=>{const l=keysMap[e.key.toLowerCase()];if(l!=null)hit(l);};
 addEventListener('keydown',kd);
 stageCleanup=()=>removeEventListener('keydown',kd);
 cv.addEventListener('pointerdown',e=>{const p=canvasPos(cv,e);
  let best=0,bd=1e9;laneX.forEach((x,i)=>{const dd=Math.abs(p.x-x);if(dd<bd){bd=dd;best=i;}});
  hit(best);});
 const loop=now=>{const dt=Math.min(.033,(now-last)/1000);last=now;time-=dt;spawn-=dt;
  flash=flash.map(f=>Math.max(0,f-dt));
  if(spawn<=0){spawn=.52/d.speed;notes.push({lane:Math.floor(rand()*4),y:-30,hit:false});}
  notes.forEach(n=>n.y+=430*d.speed*dt);
  notes=notes.filter(n=>{if(!n.hit&&n.y>520){combo=0;return false;}return !n.hit;});
  bgScene(ctx,285,now/1000);
  laneX.forEach((x,i)=>{ctx.fillStyle=flash[i]>0?'rgba(232,121,249,.4)':'rgba(255,255,255,.07)';
   ctx.fillRect(x-52,0,104,540);
   ctx.strokeStyle=['#22d3ee','#a3e635','#facc15','#e879f9'][i];ctx.lineWidth=4;
   ctx.beginPath();ctx.arc(x,452,42,0,7);ctx.stroke();
   ctx.fillStyle='#fff';ctx.font='900 24px Arial';ctx.textAlign='center';
   ctx.fillText('DFJK'[i],x,461);});
  notes.forEach(n=>{ctx.fillStyle=['#22d3ee','#a3e635','#facc15','#e879f9'][n.lane];
   ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=20;
   ctx.beginPath();ctx.arc(laneX[n.lane],n.y,30,0,7);ctx.fill();ctx.shadowBlur=0;});
  hud(score,time,'Combo '+combo+' · D F J K or tap lanes');
  if(time<=0){finish(score,score>=800,score>=800?'Hit record. DJ Pulse approves.':'The beat goes on.');return;}
  stageRaf=requestAnimationFrame(loop);};
 stageRaf=requestAnimationFrame(loop);
}
function drawingGame(o){
 const{cv,ctx}=makeCanvas();
 let color='#e879f9',brush=16,painted=new Set(),drawing=false,score=0;
 ctx.fillStyle='#0b0620';ctx.fillRect(0,0,960,540);
 ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=5;
 ctx.beginPath();ctx.arc(480,250,150,0,7);ctx.stroke();
 ctx.beginPath();ctx.moveTo(330,430);ctx.lineTo(480,120);ctx.lineTo(630,430);ctx.closePath();ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='800 26px Arial';ctx.textAlign='center';
 ctx.fillText('Paint the sun-mountain. Fill it with colour.',480,52);
 const bar=document.createElement('div');bar.className='toolBar';
 bar.innerHTML=['#e879f9','#22d3ee','#a3e635','#facc15','#fb7185','#fff','#8b5cf6']
  .map(c=>`<button type="button" class="swatch" data-c="${c}" style="background:${c}" aria-label="colour ${c}"></button>`).join('')+
  `<label>Brush <input id="brushSize" type="range" min="4" max="46" value="16"></label>
   <button class="btn primary" id="artDone" type="button">Finish art</button>`;
 $g('stageBody').appendChild(bar);
 bar.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>color=b.dataset.c);
 bar.querySelector('#brushSize').oninput=e=>brush=Number(e.target.value);
 const paint=e=>{if(!drawing)return;const p=canvasPos(cv,e);
  ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=12;
  ctx.beginPath();ctx.arc(p.x,p.y,brush,0,7);ctx.fill();ctx.shadowBlur=0;
  painted.add(Math.floor(p.x/48)+':'+Math.floor(p.y/48));
  score=painted.size*12;hud(score,null,'Coverage '+painted.size+' zones');};
 cv.addEventListener('pointerdown',e=>{drawing=true;paint(e);});
 cv.addEventListener('pointermove',paint);
 const up=()=>drawing=false;addEventListener('pointerup',up);
 stageCleanup=()=>removeEventListener('pointerup',up);
 bar.querySelector('#artDone').onclick=()=>
  finish(score,painted.size>=45,painted.size>=45?'Gallery-worthy colour forge.':'More colour, more glory.');
 hud(0,null,'Pick colour, paint with finger or mouse');
}
function sandboxGame(o){
 $g('stageBody').innerHTML='<div class="sandboxGrid" id="sandboxGrid"></div>'+
  '<div class="toolBar" id="sandboxBar"></div>';
 let tool='block',score=0;const cells=[];
 const tools={block:['⬛ Block','#38bdf8'],tree:['🌲 Tree','#22c55e'],house:['🏠 House','#f59e0b'],
  water:['💧 Water','#2563eb'],flower:['🌸 Flower','#f472b6'],erase:['🧹 Erase','transparent']};
 $g('sandboxBar').innerHTML=Object.entries(tools).map(([k,v])=>
  `<button type="button" class="btn${k===tool?' primary':''}" data-tool="${k}">${v[0]}</button>`).join('')+
  '<button type="button" class="btn primary" id="sandboxDone">Finish world</button>';
 $g('sandboxBar').querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{
  tool=b.dataset.tool;
  $g('sandboxBar').querySelectorAll('[data-tool]').forEach(x=>
   x.classList.toggle('primary',x===b));});
 const grid=$g('sandboxGrid');
 for(let i=0;i<96;i++){const c=document.createElement('button');c.className='sandCell';
  c.type='button';c.onclick=()=>{c.style.background=tools[tool][1];
   c.textContent=tool==='erase'?'':tools[tool][0].split(' ')[0];
   cells[i]=tool;score=cells.filter(Boolean).length*15;
   hud(score,null,'Built '+cells.filter(Boolean).length+' pieces');};
  grid.appendChild(c);}
 $g('sandboxDone').onclick=()=>finish(score,cells.filter(Boolean).length>=30,
  cells.filter(Boolean).length>=30?'A living world, built by you.':'Build more of your world.');
 hud(0,null,'Tap cells to build your world');
}

/* ---------- DOM genre games ---------- */
function domStage(html){$g('stageBody').innerHTML='<div class="domGame">'+html+'</div>';
 return $g('stageBody').firstElementChild;}
function fashionGame(o){
 const rand=G.rng(o.seed);
 const theme=G.FASHION.themes[Math.floor(rand()*G.FASHION.themes.length)];
 const look={outfit:'gown',hair:'waves',makeup:'natural',extra:'bag'};
 const root=domStage(`<div class="fashionWrap">
  <div class="runway"><div id="avatar"></div><div class="runwayFloor"></div></div>
  <div class="fashionTools">
   <p class="eyebrow">STYLE CHALLENGE</p><h3>${esc(theme.name)}</h3>
   <p class="note">Match the theme: outfit, hair, makeup and accessory. Hints are in the names — trust your eye.</p>
   ${['outfit','hair','makeup','extra'].map(k=>`<h4>${k[0].toUpperCase()+k.slice(1)}</h4>
    <div class="optRow">${G.FASHION[k].map(it=>
     `<button type="button" class="opt${look[k]===it.id?' on':''}" data-k="${k}" data-v="${it.id}">${esc(it.name)}</button>`).join('')}</div>`).join('')}
   <button class="btn primary big" id="runwayBtn" type="button">Walk the Runway</button>
   <p id="styleMsg" class="note" aria-live="polite"></p>
  </div></div>`);
 const draw=()=>{
  const outfit=G.FASHION.outfit.find(x=>x.id===look.outfit);
  const hair=G.FASHION.hair.find(x=>x.id===look.hair);
  const mk=G.FASHION.makeup.find(x=>x.id===look.makeup);
  const extra={crown:'<path d="M86 34 L96 12 L110 30 L124 12 L134 34Z" fill="#facc15"/>',
   hat:'<ellipse cx="110" cy="42" rx="52" ry="12" fill="#fde68a"/>',
   glasses:'<rect x="84" y="62" width="52" height="16" rx="8" fill="#111827"/>',
   jewels:'<circle cx="110" cy="118" r="7" fill="#67e8f9"/><circle cx="94" cy="110" r="5" fill="#f9a8d4"/><circle cx="126" cy="110" r="5" fill="#f9a8d4"/>',
   mic:'<rect x="158" y="128" width="9" height="44" rx="4" fill="#111827"/><circle cx="162" cy="120" r="14" fill="#374151"/>',
   bag:'<rect x="150" y="168" width="42" height="34" rx="8" fill="#92400e"/><path d="M160 168 Q171 146 182 168" fill="none" stroke="#92400e" stroke-width="5"/>'}[look.extra]||'';
  root.querySelector('#avatar').innerHTML=`<svg viewBox="0 0 220 330" class="avatarSvg" role="img" aria-label="Styled character">
   <ellipse cx="110" cy="316" rx="58" ry="10" fill="rgba(0,0,0,.45)"/>
   <path d="M78 316 L92 150 Q110 138 128 150 L142 316Z" fill="${outfit.color}"/>
   <path d="M92 150 Q110 172 128 150 L122 316 L98 316Z" fill="rgba(255,255,255,.16)"/>
   <circle cx="110" cy="82" r="38" fill="#f2c49b"/>
   <path d="M72 80 A38 38 0 0 1 148 80 L148 58 A38 30 0 0 0 72 58Z" fill="${hair.color}"/>
   ${look.hair==='waves'?`<path d="M72 70 Q60 150 78 190 L94 190 Q84 120 88 78Z" fill="${hair.color}"/><path d="M148 70 Q160 150 142 190 L126 190 Q136 120 132 78Z" fill="${hair.color}"/>`:''}
   ${look.hair==='pony'?`<path d="M132 44 Q168 90 152 170 L134 170 Q146 100 124 58Z" fill="${hair.color}"/>`:''}
   ${look.hair==='bun'?`<circle cx="110" cy="36" r="17" fill="${hair.color}"/>`:''}
   <ellipse cx="96" cy="76" rx="10" ry="6" fill="${mk.shadow}" opacity=".8"/>
   <ellipse cx="124" cy="76" rx="10" ry="6" fill="${mk.shadow}" opacity=".8"/>
   <circle cx="96" cy="84" r="4" fill="#111827"/><circle cx="124" cy="84" r="4" fill="#111827"/>
   <ellipse cx="110" cy="104" rx="10" ry="5" fill="${mk.lip}"/>
   <circle cx="84" cy="96" r="7" fill="#f9a8d4" opacity=".8"/><circle cx="136" cy="96" r="7" fill="#f9a8d4" opacity=".8"/>
   ${extra}</svg>`;
  const s=G.fashionScore(theme.id,look);
  hud(s.score,null,'Style score · '+theme.name);
 };
 root.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
  look[b.dataset.k]=b.dataset.v;
  root.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x=>
   x.classList.toggle('on',x===b));draw();});
 root.querySelector('#runwayBtn').onclick=()=>{
  const s=G.fashionScore(theme.id,look);
  root.querySelector('#styleMsg').textContent=s.verdict;
  finish(s.score*10,s.score>=70,s.verdict+' Theme: '+theme.name+'.');};
 draw();
}
function memoryGame(o){
 const pairs=o.difficulty==='easy'?6:o.difficulty==='hard'?10:8;
 const deck=G.memoryDeck(pairs,o.seed);let open=[],moves=0,matched=0,seconds=0,lock=false;
 const root=domStage('<div class="memoryGrid"></div>');
 const grid=root.querySelector('.memoryGrid');
 grid.style.gridTemplateColumns=`repeat(${pairs>8?5:4},minmax(0,1fr))`;
 deck.forEach(card=>{const b=document.createElement('button');b.type='button';
  b.className='memCard';b.textContent='?';b.setAttribute('aria-label','memory card');
  b.onclick=()=>{if(lock||card.open||card.done)return;
   card.open=true;b.textContent=card.face;b.classList.add('open');open.push({card,b});
   if(open.length===2){moves++;lock=true;
    setTimeout(()=>{const[a,c]=open;
     if(a.card.face===c.card.face){a.card.done=c.card.done=true;
      a.b.classList.add('done');c.b.classList.add('done');matched++;}
     else{a.card.open=c.card.open=false;a.b.textContent=c.b.textContent='?';
      a.b.classList.remove('open');c.b.classList.remove('open');}
     open=[];lock=false;
     hud(G.memoryScore(moves,seconds,pairs),null,'Pairs '+matched+'/'+pairs+' · Moves '+moves);
     if(matched===pairs)finish(G.memoryScore(moves,seconds,pairs),true,
      'Mind Forge complete in '+moves+' moves.');},620);}};
  grid.appendChild(b);});
 stageTimer=setInterval(()=>{seconds++;
  hud(G.memoryScore(moves,seconds,pairs),null,'Pairs '+matched+'/'+pairs+' · Moves '+moves);},1000);
 hud(0,null,'Match every pair');
}
function quizGame(o){
 const qs=G.quizRound(o.seed,10);let i=0,correct=0,score=0,timeLeft=15,life=true;
 const root=domStage('<div class="quizBox"></div>');const box=root.querySelector('.quizBox');
 const show=()=>{if(i>=qs.length){
   finish(score,correct>=7,correct+' of 10 correct. '+(correct>=7?'Knowledge champion.':'Keep learning, champion.'));
   return;}
  const q=qs[i];timeLeft=15;
  box.innerHTML=`<p class="eyebrow">${esc(q.cat).toUpperCase()} · QUESTION ${i+1}/10</p>
   <h3 class="quizQ">${esc(q.q)}</h3>
   <div class="quizOpts">${q.options.map((op,j)=>
    `<button type="button" class="quizOpt" data-j="${j}">${'ABCD'[j]} · ${esc(op)}</button>`).join('')}</div>
   <button type="button" class="btn" id="lifeBtn" ${life?'':'disabled'}>50:50 lifeline</button>`;
  hud(score,timeLeft,'Correct '+correct);
  box.querySelector('#lifeBtn').onclick=()=>{if(!life)return;life=false;
   let removed=0;box.querySelectorAll('.quizOpt').forEach(b=>{
    if(Number(b.dataset.j)!==q.correct&&removed<2){b.disabled=true;b.classList.add('gone');removed++;}});
   box.querySelector('#lifeBtn').disabled=true;};
  box.querySelectorAll('.quizOpt').forEach(b=>b.onclick=()=>{
   const ok=Number(b.dataset.j)===q.correct;
   b.classList.add(ok?'right':'wrong');
   box.querySelectorAll('.quizOpt')[q.correct].classList.add('right');
   if(ok){correct++;score+=100+timeLeft*4;}
   setTimeout(()=>{i++;show();},900);});};
 stageTimer=setInterval(()=>{timeLeft--;
  if(timeLeft<0){i++;show();}else hud(score,timeLeft,'Correct '+correct);},1000);
 show();
}
function cookingGame(o){
 const rand=G.rng(o.seed);let dish=0,chosen=[],score=0,time=75*G.diffOf(o.difficulty).time;
 const root=domStage('<div class="cookBox"></div>');const box=root.querySelector('.cookBox');
 const all=[...new Set(G.RECIPES.flatMap(r=>r.steps))];
 const show=()=>{const recipe=G.RECIPES[dish%G.RECIPES.length];chosen=[];
  box.innerHTML=`<p class="eyebrow">ORDER ${dish+1}/3</p><h3>${esc(recipe.name)}</h3>
   <p class="note">Tap in order: <b>${recipe.steps.join(' → ')}</b></p>
   <p class="cookProgress" id="cookProg">Plate is empty</p>
   <div class="optRow">${G.shuffle(all,rand).map(ing=>
    `<button type="button" class="opt" data-ing="${esc(ing)}">${esc(ing)}</button>`).join('')}</div>`;
  box.querySelectorAll('[data-ing]').forEach(b=>b.onclick=()=>{
   chosen.push(b.dataset.ing);
   if(!G.cookingCheck(recipe,chosen)){score=Math.max(0,score-60);
    gmsg('Wrong ingredient. Dish restarted.');show();return;}
   score+=80;box.querySelector('#cookProg').textContent='On plate: '+chosen.join(' + ');
   hud(score,time,'Dish '+(dish+1)+'/3');
   if(chosen.length===recipe.steps.length){dish++;score+=200;
    if(dish>=3)finish(score,true,'Master Kitchen: 3 perfect dishes.');
    else{gmsg(recipe.name+' served. Next order!');show();}}});};
 stageTimer=setInterval(()=>{time--;hud(score,time,'Dish '+(dish+1)+'/3');
  if(time<=0)finish(score,false,'Kitchen closed.');},1000);
 show();
}
function farmingGame(o){
 let coins=60,score=0,time=90;const plots=Array(12).fill(0); /*0 empty 1 seed 2 growing 3 ready*/
 const root=domStage('<div class="farmGrid"></div>');const grid=root.querySelector('.farmGrid');
 const labels=['Tap: plant (10)','Tap: water','Growing…','HARVEST +45'];
 const draw=()=>{grid.innerHTML=plots.map((s,i)=>
  `<button type="button" class="plot s${s}" data-i="${i}">${['🟫','🌱','🌿','🌾'][s]}<small>${labels[s]}</small></button>`).join('');
  grid.querySelectorAll('.plot').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.i);
   if(plots[i]===0&&coins>=10){coins-=10;plots[i]=1;}
   else if(plots[i]===1){plots[i]=2;setTimeout(()=>{if(plots[i]===2){plots[i]=3;draw();}},2600);}
   else if(plots[i]===3){plots[i]=0;coins+=45;score+=45;}
   hud(score,time,'Coins '+coins+' · Goal 300');
   if(coins>=300)finish(score+coins,true,'Golden season. Farm empire built.');
   draw();});};
 stageTimer=setInterval(()=>{time--;hud(score,time,'Coins '+coins+' · Goal 300');
  if(time<=0)finish(score,coins>=300,'Season over with '+coins+' coins.');},1000);
 draw();hud(0,time,'Coins 60 · Goal 300');
}
function shopGame(o){
 const rand=G.rng(o.seed);const state={coins:500,day:1,happy:70};let score=0;
 const root=domStage(`<div class="shopBox">
  <p class="eyebrow">EMPIRE SHOP · 10 DAYS · GOAL 2,000 COINS</p>
  <div class="grid2">
   <label>Price per item (5–60)<input id="shopPrice" type="number" value="25" min="5" max="60"></label>
   <label>Stock to buy (cost 8 each)<input id="shopStock" type="number" value="40" min="0" max="100"></label>
   <label>Ads spend (0–50)<input id="shopAds" type="number" value="10" min="0" max="50"></label>
  </div>
  <button class="btn primary big" id="shopDay" type="button">Open Shop — Day 1</button>
  <div id="shopLog" class="answer">Coins 500. Price near 25 makes customers happy. Ads bring crowds.</div></div>`);
 root.querySelector('#shopDay').onclick=()=>{
  const r=G.shopDay(state,{price:Number(root.querySelector('#shopPrice').value),
   stock:Number(root.querySelector('#shopStock').value),
   ads:Number(root.querySelector('#shopAds').value)},rand);
  score=Math.max(0,state.coins);
  root.querySelector('#shopLog').innerHTML=
   `Day ${r.day-1}: demand ${r.demand}, sold ${r.sold}, revenue ${r.revenue}, costs ${r.cost}, `+
   `<b>profit ${r.profit}</b>, happiness ${r.happy}%. Coins now <b>${r.coins}</b>.`;
  hud(score,null,'Day '+Math.min(state.day,10)+'/10 · Coins '+state.coins);
  root.querySelector('#shopDay').textContent='Open Shop — Day '+state.day;
  if(state.coins>=2000)finish(score,true,'Empire built in '+(state.day-1)+' days.');
  else if(state.day>10)finish(score,false,'10 days done with '+state.coins+' coins.');
  else if(state.coins<0)finish(0,false,'Bankrupt. Lower stock and ads.');};
 hud(500,null,'Day 1/10 · Coins 500');
}
function cardsGame(o){
 let wins=0,score=0;
 const root=domStage('<div class="cardsBox"></div>');const box=root.querySelector('.cardsBox');
 const hand=()=>{const deck=G.cardDeck(o.seed+wins*17+score);
  let player=[deck.pop(),deck.pop()],dealer=[deck.pop(),deck.pop()];
  const show=done=>{box.innerHTML=`<p class="eyebrow">TWENTY-ONE · WIN 3 HANDS · WINS ${wins}/3</p>
   <h3>Dealer ${done?G.handValue(dealer):'?'}</h3>
   <div class="hand">${dealer.map((c,i)=>`<span class="playingCard${done||i===0?'':' back'}">${done||i===0?c.rank+c.suit:'?'}</span>`).join('')}</div>
   <h3>You ${G.handValue(player)}</h3>
   <div class="hand">${player.map(c=>`<span class="playingCard">${c.rank}${c.suit}</span>`).join('')}</div>
   ${done?'':'<div class="btnRow"><button class="btn primary big" id="hitBtn" type="button">Hit</button><button class="btn big" id="standBtn" type="button">Stand</button></div>'}`;
   if(!done){box.querySelector('#hitBtn').onclick=()=>{player.push(deck.pop());
     if(G.handValue(player)>21){show(true);setTimeout(()=>endHand(false,'Bust! Over 21.'),900);}
     else show(false);};
    box.querySelector('#standBtn').onclick=()=>{G.dealerPlay(deck,dealer);show(true);
     const pv=G.handValue(player),dv=G.handValue(dealer);
     setTimeout(()=>endHand(dv>21||pv>dv,dv>21?'Dealer busts. You win.':pv>dv?'You beat the dealer.':pv===dv?'Push. Tie hand.':'Dealer wins.'),900);};}
   hud(score,null,'Wins '+wins+'/3');};
  const endHand=(won,text)=>{if(won){wins++;score+=300;}gmsg(text);
   if(wins>=3)finish(score,true,'Table champion. 3 hands won.');
   else setTimeout(hand,700);};
  show(false);};
 hand();
}
function dungeonGame(o){
 const rand=G.rng(o.seed),N=9;
 let px=0,py=8,hp=30,loot=0,score=0,turns=0;
 const foes=Array.from({length:6},()=>({x:1+Math.floor(rand()*8),y:Math.floor(rand()*8),hp:8}));
 const gems=Array.from({length:5},()=>({x:Math.floor(rand()*9),y:Math.floor(rand()*9),got:false}));
 const boss={x:8,y:0,hp:22};
 const root=domStage('<div class="dungeonWrap"><div class="dungeonGrid"></div>'+
  '<div class="padGrid"><span></span><button data-m="up" type="button">▲</button><span></span>'+
  '<button data-m="left" type="button">◀</button><button data-m="down" type="button">▼</button>'+
  '<button data-m="right" type="button">▶</button></div></div>');
 const grid=root.querySelector('.dungeonGrid');
 const draw=()=>{let html='';
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   let cell='',cls='';
   if(x===px&&y===py){cell='🧙';cls='hero';}
   else if(x===boss.x&&y===boss.y&&boss.hp>0){cell='👹';cls='boss';}
   else if(foes.some(f=>f.hp>0&&f.x===x&&f.y===y)){cell='💀';cls='foe';}
   else if(gems.some(g=>!g.got&&g.x===x&&g.y===y)){cell='💎';cls='gem';}
   html+=`<span class="dCell ${cls}">${cell}</span>`;}
  grid.innerHTML=html;
  hud(score,null,'HP '+hp+' · Gems '+loot+'/5 · Boss HP '+Math.max(0,boss.hp));};
 const move=(dx,dy)=>{const nx=G.clamp(px+dx,0,N-1),ny=G.clamp(py+dy,0,N-1);turns++;
  const foe=foes.find(f=>f.hp>0&&f.x===nx&&f.y===ny);
  const isBoss=nx===boss.x&&ny===boss.y&&boss.hp>0;
  if(foe||isBoss){const target=isBoss?boss:foe;target.hp-=6;score+=60;
   hp-=isBoss?7:4;gmsg(isBoss?'You strike the boss!':'You strike the foe!');
   if(target.hp<=0){score+=isBoss?600:150;px=nx;py=ny;}}
  else{px=nx;py=ny;}
  gems.forEach(g=>{if(!g.got&&g.x===px&&g.y===py){g.got=true;loot++;score+=120;hp=Math.min(30,hp+4);}});
  foes.forEach(f=>{if(f.hp>0&&Math.random()<.55){
   f.x+=Math.sign(px-f.x);if(Math.random()<.5)f.y+=Math.sign(py-f.y);}});
  draw();
  if(boss.hp<=0)finish(score+loot*50,true,'Boss defeated. Dungeon conquered.');
  else if(hp<=0)finish(score,false,'Fallen in the dungeon. Roguelike rules: try a new seed.');};
 root.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{
  const m={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[b.dataset.m];move(m[0],m[1]);});
 const kd=e=>{const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(m){e.preventDefault();move(m[0],m[1]);}};
 addEventListener('keydown',kd);
 stageCleanup=()=>removeEventListener('keydown',kd);
 draw();gmsg('Reach the boss at top-right. Collect gems, fight foes. Arrows or pad.');
}
function monsterGame(o){
 const rand=G.rng(o.seed);let caught=0,score=0,balls=8;
 const species=[['Embercub','🔥'],['Aquafin','💧'],['Leafling','🌿'],['Voltkit','⚡'],['Moonowl','🌙']];
 const root=domStage('<div class="monsterBox"></div>');const box=root.querySelector('.monsterBox');
 const encounter=()=>{const[name,icon]=species[Math.floor(rand()*species.length)];
  let hp=30+Math.floor(rand()*40);
  const show=()=>{box.innerHTML=`<p class="eyebrow">WILD MONSTER · CAUGHT ${caught}/3 · ORBS ${balls}</p>
   <div class="monsterArt">${icon}</div><h3>${name}</h3>
   <div class="meter"><i style="width:${hp}%"></i></div><p class="note">Energy ${hp}. Weaken it, then throw a catch orb. Too weak and it flees.</p>
   <div class="btnRow"><button class="btn primary big" id="atkBtn" type="button">Battle move</button>
   <button class="btn big" id="catchBtn" type="button">Throw catch orb</button></div>`;
   hud(score,null,'Caught '+caught+'/3 · Orbs '+balls);
   box.querySelector('#atkBtn').onclick=()=>{hp-=12+Math.floor(rand()*16);
    if(hp<=0){gmsg(name+' fainted and fled.');setTimeout(encounter,800);}
    else show();};
   box.querySelector('#catchBtn').onclick=()=>{if(balls<=0){finish(score,false,'Out of catch orbs.');return;}
    balls--;const chance=hp<35?.85:hp<60?.5:.22;
    if(rand()<chance){caught++;score+=300;gmsg('Caught '+name+'!');
     if(caught>=3)finish(score,true,'Monster team complete. Tamer Tara is proud.');
     else setTimeout(encounter,800);}
    else{gmsg(name+' broke free!');show();}};};
  show();};
 encounter();
}
function tileGame(o){
 const rand=G.rng(o.seed),N=6,faces=['◆','●','▲','★','♥','✦'];
 let grid=Array.from({length:N*N},()=>Math.floor(rand()*faces.length));
 let sel=null,score=0,time=90;
 const root=domStage('<div class="tileGrid"></div>');const el=root.querySelector('.tileGrid');
 const matches=()=>{const hit=new Set();
  for(let y=0;y<N;y++)for(let x=0;x<N-2;x++){const i=y*N+x;
   if(grid[i]===grid[i+1]&&grid[i]===grid[i+2])[i,i+1,i+2].forEach(j=>hit.add(j));}
  for(let y=0;y<N-2;y++)for(let x=0;x<N;x++){const i=y*N+x;
   if(grid[i]===grid[i+N]&&grid[i]===grid[i+2*N])[i,i+N,i+2*N].forEach(j=>hit.add(j));}
  return hit;};
 const cascade=()=>{let hit=matches(),guard=0;
  while(hit.size&&guard++<12){score+=hit.size*40;
   hit.forEach(i=>grid[i]=-1);
   for(let x=0;x<N;x++){const col=[];
    for(let y=N-1;y>=0;y--)if(grid[y*N+x]>=0)col.push(grid[y*N+x]);
    while(col.length<N)col.push(Math.floor(rand()*faces.length));
    for(let y=N-1,i=0;y>=0;y--,i++)grid[y*N+x]=col[i];}
   hit=matches();}};
 cascade();score=0;
 const draw=()=>{el.innerHTML=grid.map((v,i)=>
  `<button type="button" class="tile t${v}${sel===i?' sel':''}" data-i="${i}">${faces[v]}</button>`).join('');
  el.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.i);
   if(sel===null){sel=i;draw();return;}
   const a=sel;sel=null;
   const adjacent=Math.abs(a-i)===1||Math.abs(a-i)===N;
   if(!adjacent){sel=i;draw();return;}
   [grid[a],grid[i]]=[grid[i],grid[a]];
   if(!matches().size){[grid[a],grid[i]]=[grid[i],grid[a]];gmsg('No match. Swap back.');}
   else cascade();
   hud(score,time,'Match 3 to score · Goal 1200');draw();
   if(score>=1200)finish(score,true,'Gem Gardens champion.');});
  hud(score,time,'Swap neighbours, match 3');};
 stageTimer=setInterval(()=>{time--;hud(score,time,'Goal 1200');
  if(time<=0)finish(score,score>=1200,'Time up with '+score+' points.');},1000);
 draw();
}
function hiddenGame(o){
 const rand=G.rng(o.seed);
 const items=['Golden Key','Red Gem','Old Map','Magic Lamp','Silver Coin','Tiny Crown','Blue Feather','Secret Scroll'];
 const spots=items.map(name=>({name,x:4+rand()*88,y:8+rand()*78,found:false}));
 let score=0,time=90;
 const root=domStage(`<div class="hiddenScene">${spots.map((s,i)=>
  `<button type="button" class="hiddenItem" data-i="${i}" style="left:${s.x}%;top:${s.y}%"
   aria-label="hidden item">✦</button>`).join('')}
  <div class="sceneDecor">🏰 🌲 🌙 ⭐ 🏮 🪟 📚 🕯️</div></div>
  <p class="note" id="findList"></p>`);
 const list=()=>root.querySelector('#findList').innerHTML='Find: '+
  spots.map(s=>s.found?'<s>'+esc(s.name)+'</s>':'<b>'+esc(s.name)+'</b>').join(' · ');
 root.querySelectorAll('.hiddenItem').forEach(b=>b.onclick=()=>{
  const s=spots[Number(b.dataset.i)];if(s.found)return;
  s.found=true;score+=150;b.classList.add('found');b.textContent='✓';list();
  hud(score,time,'Found '+spots.filter(x=>x.found).length+'/8');
  if(spots.every(x=>x.found))finish(score+Math.round(time)*2,true,'Detective Dot solves the manor.');});
 stageTimer=setInterval(()=>{time--;hud(score,time,'Find all 8 clues');
  if(time<=0)finish(score,false,'The manor keeps its secrets.');},1000);
 list();hud(0,time,'Find all 8 clues');
}
function codeGame(o){
 const target={x:4,y:0};let pos={x:0,y:4},program=[],score=0;
 const root=domStage(`<div class="codeWrap"><div class="codeGrid" id="codeGrid"></div>
  <div><p class="eyebrow">PROGRAMMING PUZZLE</p>
  <p class="note">Build a program with arrow commands. Guide Robo Byte 🤖 to the star ⭐. Avoid walls 🧱.</p>
  <div class="optRow">${['⬆','⬇','⬅','➡'].map((a,i)=>
   `<button type="button" class="opt bigOpt" data-cmd="${i}">${a}</button>`).join('')}</div>
  <p class="answer" id="programView">Program: (empty)</p>
  <div class="btnRow"><button class="btn primary big" id="runBtn" type="button">Run program</button>
  <button class="btn big" id="clearBtn" type="button">Clear</button></div></div></div>`);
 const walls=new Set(['1:1','1:2','3:3','3:2']);
 const draw=()=>{let html='';
  for(let y=0;y<5;y++)for(let x=0;x<5;x++){
   const k=x+':'+y;let cell='';
   if(pos.x===x&&pos.y===y)cell='🤖';
   else if(x===target.x&&y===target.y)cell='⭐';
   else if(walls.has(k))cell='🧱';
   html+=`<span class="dCell">${cell}</span>`;}
  root.querySelector('#codeGrid').innerHTML=html;
  root.querySelector('#programView').textContent='Program: '+
   (program.length?program.map(c=>'⬆⬇⬅➡'[c]).join(' '):'(empty)');
  hud(score,null,'Commands '+program.length);};
 root.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>{
  program.push(Number(b.dataset.cmd));draw();});
 root.querySelector('#clearBtn').onclick=()=>{program=[];pos={x:0,y:4};draw();};
 root.querySelector('#runBtn').onclick=()=>{pos={x:0,y:4};let i=0;
  const step=()=>{if(i>=program.length){draw();
    if(pos.x===target.x&&pos.y===target.y){
     score=Math.max(200,1000-program.length*60);
     finish(score,true,'Program perfect. Robo Byte reached the star.');}
    else gmsg('Program ended. Robot is not on the star. Edit and run again.');
    return;}
   const[dx,dy]=[[0,-1],[0,1],[-1,0],[1,0]][program[i++]];
   const nx=pos.x+dx,ny=pos.y+dy;
   if(nx<0||nx>4||ny<0||ny>4||walls.has(nx+':'+ny)){gmsg('Blocked! Robot stopped.');draw();return;}
   pos={x:nx,y:ny};draw();setTimeout(step,420);};
  step();};
 draw();
}
function revealGame(o){
 let cleared=0,score=0,time=60;
 const root=domStage('<div class="revealWrap"><div class="revealArt">🌈🏰🦄</div>'+
  '<div class="revealGrid"></div></div>');
 const grid=root.querySelector('.revealGrid');
 for(let i=0;i<48;i++){const b=document.createElement('button');b.type='button';
  b.className='revealTile';b.textContent='?';
  b.onclick=()=>{if(b.classList.contains('open'))return;
   b.classList.add('open');b.textContent='';cleared++;score+=25;
   hud(score,time,'Revealed '+cleared+'/48');
   if(cleared>=40)finish(score+200,true,'Picture revealed. Artist Una applauds.');};
  grid.appendChild(b);}
 stageTimer=setInterval(()=>{time--;hud(score,time,'Reveal 40 tiles');
  if(time<=0)finish(score,cleared>=40,'Time up. '+cleared+' tiles revealed.');},1000);
 hud(0,time,'Tap tiles to reveal the picture');
}
function storyGame(o){
 let score=0,node='start';
 const STORY={
  start:{text:'You wake in Story Realms. A golden door and a forest path wait. Storyteller Sol watches.',
   choices:[['Open the golden door','door',100],['Take the forest path','forest',100]]},
  door:{text:'Inside: a sleeping dragon on a mountain of books. One book glows.',
   choices:[['Take the glowing book quietly','book',200],['Wake the dragon politely','dragon',150]]},
  forest:{text:'Fireflies form an arrow. A river sings your name.',
   choices:[['Follow the fireflies','fireflies',200],['Cross the singing river','river',150]]},
  book:{text:'The book shows your future: you, building games for the whole world.',
   choices:[['Write your name in the book','end1',300]]},
  dragon:{text:'The dragon yawns. "Finally, a polite hero. Take one treasure."',
   choices:[['Choose the compass of courage','end2',300]]},
  fireflies:{text:'The fireflies crown you Keeper of Light.',
   choices:[['Accept the crown','end3',300]]},
  river:{text:'The river gives you a pearl that remembers every story.',
   choices:[['Keep the pearl','end4',300]]},
  end1:{text:'ENDING: The Author of Worlds. Your games reach every country.',choices:[]},
  end2:{text:'ENDING: Friend of Dragons. Courage is your compass.',choices:[]},
  end3:{text:'ENDING: Keeper of Light. No one is left in the dark.',choices:[]},
  end4:{text:'ENDING: Pearl of Stories. Every voice is heard.',choices:[]}
 };
 const root=domStage('<div class="storyBox"></div>');const box=root.querySelector('.storyBox');
 const show=()=>{const n=STORY[node];
  box.innerHTML=`<p class="eyebrow">ADVENTURE · YOUR CHOICES, YOUR ENDING</p>
   <p class="storyText">${esc(n.text)}</p>
   <div class="btnRow">${n.choices.map((c,i)=>
    `<button type="button" class="btn primary big" data-i="${i}">${esc(c[0])}</button>`).join('')}</div>`;
  hud(score,null,'Story score');
  box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{
   const c=n.choices[Number(b.dataset.i)];score+=c[2];node=c[1];show();
   if(!STORY[node].choices.length)
    setTimeout(()=>finish(score,true,'Story complete. Replay for another ending.'),600);});};
 show();
}

/* ---------- Init ---------- */
renderPicker();renderWorldMap();renderLibrary();
(function(){
 const fromHash=location.hash.startsWith('#genre=')?G.decodeGenre(location.hash.slice(7)):null;
 if(fromHash){
  if(fromHash.kind==='creator')openCreator(fromHash);
  else openPortal(fromHash.genre,fromHash.genre);
 }
})();

/* Keyword Forge hook: open any engine inside a generated game page. */
window.PlayForgePortal={openPortal,openCreator,openStage,mascotSVG,coverArt,mascot,stopStage};
