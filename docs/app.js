'use strict';
const E=window.PlayForgeEngine,$=id=>document.getElementById(id);
let cfg=E.sanitize(E.TEMPLATES[0]),game=null,keys={},raf=null,last=0;
const SLIDERS=[['gravity','Gravity',.2,1.4,.05],['speed','Hero speed',2,10,.5],['jump','Jump power',7,20,.5],['enemyCount','Enemies',0,24,1],['enemySpeed','Enemy speed',.4,4,.2],['coinCount','Coins',0,60,1],['health','Health',1,9,1],['timeLimit','Time limit (s)',30,300,5],['winScore','Win score',100,5000,50]];
const TOGGLES=[['doubleJump','Double jump'],['shield','Shield'],['boss','Boss'],['night','Night mode'],['hardcore','Hardcore']];
function msg(t){$('msg').textContent=t;}
function fillSelects(){$('f_theme').innerHTML=Object.entries(E.THEMES).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');
$('f_hero').innerHTML=Object.entries(E.HEROES).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');
$('sliders').innerHTML=SLIDERS.map(([k,l,a,b,s])=>`<div class="slider"><span>${l}</span><input type="range" id="s_${k}" min="${a}" max="${b}" step="${s}"><output id="o_${k}"></output></div>`).join('');
$('toggles').innerHTML=TOGGLES.map(([k,l])=>`<button class="toggle" data-t="${k}">${l}</button>`).join('');
$('painter').innerHTML=Array.from({length:96},(_,i)=>`<button class="cell" data-cell="${i%16}:${Math.floor(i/16)}" aria-label="platform cell"></button>`).join('');}
function syncForm(){$('f_name').value=cfg.name;$('f_template').value=cfg.template;$('f_theme').value=cfg.theme;$('f_hero').value=cfg.hero;$('f_accent').value=cfg.accent;
SLIDERS.forEach(([k])=>{$('s_'+k).value=cfg[k];$('o_'+k).textContent=cfg[k];});
document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',!!cfg[b.dataset.t]));
document.querySelectorAll('[data-cell]').forEach(b=>b.classList.toggle('on',cfg.layout.includes(b.dataset.cell)));
$('playTitle').textContent=cfg.name;$('heroTitle').textContent=cfg.name;renderCoach();drawPreview();if(window.syncPickers)syncPickers();}
function readForm(){cfg.name=$('f_name').value;cfg.template=$('f_template').value;cfg.theme=$('f_theme').value;cfg.hero=$('f_hero').value;cfg.accent=$('f_accent').value;
SLIDERS.forEach(([k])=>cfg[k]=Number($('s_'+k).value));cfg=E.sanitize(cfg);syncForm();}
function renderCoach(){const b=E.balance(cfg);$('balanceLabel').textContent=b.label+' · '+b.score+'/100';$('balanceBar').style.width=b.score+'%';
$('balanceText').textContent=b.warnings.join(' ');
$('fixes').innerHTML=b.fixes.map((f,i)=>`<button class="btn ghost" data-fix="${i}" style="margin:4px 4px 4px 0">Fix: ${f.label}</button>`).join('');
document.querySelectorAll('[data-fix]').forEach(btn=>btn.onclick=()=>{Object.assign(cfg,b.fixes[+btn.dataset.fix].patch);cfg=E.sanitize(cfg);syncForm();msg('Coach fix applied. Playtest it.');});
$('guide').innerHTML=E.guide(cfg).map(g=>`<div class="guideItem"><b>${g.title}</b><span>${g.text}</span></div>`).join('');}
function renderTemplates(){$('templateGrid').innerHTML=E.TEMPLATES.map((t,i)=>`<article class="card"><span class="pic">${E.THEMES[t.theme].icon}</span><span class="tag">${E.THEMES[t.theme].name.toUpperCase()}</span><h3>${t.name}</h3><p>${{runner:'Sprint, jump and collect through a neon city.',arena:'Shoot waves in a glowing space arena.',quest:'Explore a mystic forest and hunt every coin.',survival:'Desert waves, rising pressure, boss energy.',racing:'Dodge traffic on a neon highway.'}[t.template]}</p><p class="muted">Enemies ${t.enemyCount} · Coins ${t.coinCount} · Win ${t.winScore}</p><button class="btn primary" data-tpl="${i}">Play & remix</button></article>`).join('');
document.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=()=>{cfg=E.sanitize(JSON.parse(JSON.stringify(E.TEMPLATES[+b.dataset.tpl])));cfg.id='game-'+Date.now().toString(36);syncForm();startGame();document.getElementById('play').scrollIntoView({behavior:'smooth'});});}
function library(){try{return JSON.parse(localStorage.getItem('playforge-games')||'[]');}catch(e){return[];}}
function renderLibrary(){const lib=library();$('libraryGrid').innerHTML=lib.length?lib.map((g,i)=>`<article class="card"><span class="pic">${E.THEMES[g.theme].icon}</span><span class="tag">${E.THEMES[g.theme].name.toUpperCase()}</span><h3>${escapeHtml(g.name)}</h3><p class="muted">${g.template} · win ${g.winScore} · ${g.enemyCount} enemies</p><button class="btn primary" data-load="${i}">Load & play</button> <button class="btn ghost" data-del="${i}">Delete</button></article>`).join(''):'<article class="card"><h3>No games yet</h3><p>Create one in the studio and press Save game.</p></article>';
document.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>{cfg=E.sanitize(lib[+b.dataset.load]);syncForm();startGame();});
document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{lib.splice(+b.dataset.del,1);localStorage.setItem('playforge-games',JSON.stringify(lib));renderLibrary();});}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
/* ---------- Game engine ---------- */
function seeded(n){let x=n;return()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648;};}
function newGame(){const rnd=seeded(cfg.name.length*997+cfg.enemyCount*131+cfg.coinCount*17+42);
const platforms=[{x:0,y:500,w:960,h:40}];cfg.layout.forEach(s=>{const[a,b]=s.split(':').map(Number);platforms.push({x:a*60,y:150+b*55,w:60,h:14});});
if(!cfg.layout.length)[[120,410],[330,340],[560,410],[720,300],[220,250],[640,190]].forEach(([x,y])=>platforms.push({x,y,w:150,h:14}));
const coins=Array.from({length:cfg.coinCount},(_,i)=>({x:50+rnd()*860,y:120+rnd()*340,r:11,taken:false,ph:i}));
const enemies=Array.from({length:cfg.enemyCount},(_,i)=>({x:180+rnd()*720,y:452,w:38,h:48,dir:i%2?1:-1,hp:cfg.template==='survival'?3:2,ph:i*1.7}));
if(cfg.boss)enemies.push({x:800,y:390,w:76,h:110,dir:-1,hp:12,boss:true,ph:0});
return{state:'playing',t:0,time:cfg.timeLimit,score:0,health:cfg.health,shield:cfg.shield,inv:0,player:{x:70,y:430,w:36,h:54,vx:0,vy:0,face:1,jumps:0},platforms,coins,enemies,bullets:[],particles:[],cam:0,shake:0};}
function startGame(){game=newGame();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);updateHud();msg('Playing '+cfg.name+'. Reach '+cfg.winScore+' points.');}
function loop(now){const dt=Math.min(.033,(now-last)/1000);last=now;if(game&&game.state==='playing')step(dt);draw($('game').getContext('2d'),960,540,game);if(game)raf=requestAnimationFrame(loop);}
function step(dt){const p=game.player;game.t+=dt;game.time-=dt;game.inv=Math.max(0,game.inv-dt);
const left=keys.ArrowLeft||keys.left,right=keys.ArrowRight||keys.right;
p.vx=(right?cfg.speed:0)-(left?cfg.speed:0);if(p.vx)p.face=Math.sign(p.vx);
if((keys.ArrowUp||keys[' ']||keys.jump)&&!game.jumpHeld){game.jumpHeld=true;const max=cfg.doubleJump?2:1;if(p.jumps<max){p.vy=-cfg.jump;p.jumps++;burst(p.x+18,p.y+54,cfg.accent,10);}}
if(!(keys.ArrowUp||keys[' ']||keys.jump))game.jumpHeld=false;
if((keys.x||keys.X||keys.shoot)&&game.t-(game.lastShot||0)>.22){game.lastShot=game.t;game.bullets.push({x:p.x+18+p.face*24,y:p.y+24,vx:p.face*11});}
p.vy+=cfg.gravity;p.x+=p.vx;p.y+=p.vy;p.x=Math.max(0,Math.min(924,p.x));
let grounded=false;game.platforms.forEach(pl=>{if(p.x+p.w>pl.x&&p.x<pl.x+pl.w&&p.y+p.h>=pl.y&&p.y+p.h<=pl.y+28&&p.vy>=0){p.y=pl.y-p.h;p.vy=0;grounded=true;}});
if(grounded)p.jumps=0;if(p.y>560){hurt(1);p.x=70;p.y=420;p.vy=0;}
game.enemies.forEach(en=>{en.x+=en.dir*cfg.enemySpeed*(en.boss?.55:1);if(en.x<20||en.x>900)en.dir*=-1;
if(hit(p,en)&&game.inv<=0){if(p.vy>2&&p.y+p.h-en.y<24){en.hp-=2;p.vy=-10;game.score+=60;burst(en.x+19,en.y,'#ff2ea6',16);}else hurt(1);}});
game.enemies=game.enemies.filter(en=>{if(en.hp<=0){game.score+=en.boss?400:100;burst(en.x+19,en.y+20,'#ffd166',26);return false;}return true;});
game.bullets.forEach(b=>b.x+=b.vx);game.bullets=game.bullets.filter(b=>{let alive=b.x>-20&&b.x<980;game.enemies.forEach(en=>{if(alive&&b.x>en.x&&b.x<en.x+en.w&&b.y>en.y&&b.y<en.y+en.h){en.hp--;alive=false;burst(b.x,b.y,'#fff',8);}});return alive;});
game.coins.forEach(c=>{if(!c.taken&&Math.abs(p.x+18-c.x)<34&&Math.abs(p.y+27-c.y)<42){c.taken=true;game.score+=25;burst(c.x,c.y,'#ffd166',12);}});
game.particles.forEach(pt=>{pt.x+=pt.vx;pt.y+=pt.vy;pt.vy+=.12;pt.life-=dt;});game.particles=game.particles.filter(pt=>pt.life>0);
if(game.score>=cfg.winScore)end(true);else if(game.health<=0||game.time<=0)end(false);updateHud();}
function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function hurt(n){if(game.shield){game.shield=false;game.inv=1.2;msg('Shield saved you.');return;}game.health-=cfg.hardcore?2:n;game.inv=1;game.shake=8;burst(game.player.x+18,game.player.y+27,'#f43f5e',18);}
function burst(x,y,color,n){for(let i=0;i<n;i++)game.particles.push({x,y,vx:(Math.random()-.5)*6,vy:-Math.random()*5,life:.7,color});}
function end(win){game.state=win?'won':'lost';msg(win?'🏆 You win '+cfg.name+' with '+game.score+' points. Share it.':'Game over. Score '+game.score+'. Tune rules or restart.');updateHud();}
function updateHud(){if(!game)return;$('hudScore').textContent='Score '+game.score+' / '+cfg.winScore;$('hudHealth').textContent='♥'.repeat(Math.max(0,game.health))+(game.shield?' 🛡':'');$('hudTime').textContent=Math.ceil(Math.max(0,game.time))+'s';$('hudState').textContent=game.state;}
/* ---------- Rendering ---------- */
function draw(ctx,W,H,g){const th=E.THEMES[cfg.theme];const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,cfg.night?'#02020a':th.sky[0]);grad.addColorStop(.55,th.sky[1]);grad.addColorStop(1,th.sky[2]);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
const t=g?g.t:performance.now()/1000;ctx.save();if(g&&g.shake>0){ctx.translate((Math.random()-.5)*g.shake,(Math.random()-.5)*g.shake);g.shake*=.88;}
for(let i=0;i<90;i++){ctx.globalAlpha=.35+((i*37)%60)/100;ctx.fillStyle='#fff';ctx.fillRect((i*113+t*4)%W,(i*67)%300,2,2);}ctx.globalAlpha=1;
ctx.fillStyle=cfg.night?'#e2e8f0':'#fde68a';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=45;ctx.beginPath();ctx.arc(830,92,42,0,7);ctx.fill();ctx.shadowBlur=0;
layer(ctx,th.far,300,t*8,150);layer(ctx,th.mid,380,t*18,105);
const plats=g?g.platforms:[{x:0,y:500,w:960,h:40},{x:120,y:410,w:150,h:14},{x:420,y:330,w:150,h:14},{x:700,y:400,w:150,h:14}];
plats.forEach(pl=>{ctx.fillStyle=th.ground;round(ctx,pl.x,pl.y,pl.w,pl.h,7);ctx.fill();ctx.fillStyle=cfg.accent;ctx.shadowColor=cfg.accent;ctx.shadowBlur=14;ctx.fillRect(pl.x,pl.y,pl.w,3);ctx.shadowBlur=0;});
const coins=g?g.coins:Array.from({length:14},(_,i)=>({x:90+i*60,y:300+Math.sin(i)*55,r:11,ph:i}));
coins.forEach(c=>{if(c.taken)return;const y=c.y+Math.sin(t*3+c.ph)*5;ctx.fillStyle=th.coin;ctx.shadowColor=th.coin;ctx.shadowBlur=18;ctx.beginPath();ctx.ellipse(c.x,y,c.r*.65,c.r,0,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#92400e';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText('★',c.x,y+4);});
const enemies=g?g.enemies:[{x:650,y:452,w:38,h:48,ph:1},{x:760,y:452,w:38,h:48,ph:3}];
enemies.forEach(en=>drawEnemy(ctx,en,t,th));
if(g)g.bullets.forEach(b=>{ctx.fillStyle='#fff';ctx.shadowColor=cfg.accent;ctx.shadowBlur=16;round(ctx,b.x-8,b.y-3,16,6,3);ctx.fill();ctx.shadowBlur=0;});
const p=g?g.player:{x:180+Math.sin(t*1.4)*35,y:438-Math.abs(Math.sin(t*2.4))*46,w:36,h:54,face:1};
if(!(g&&g.inv>0&&Math.floor(t*14)%2))drawHero(ctx,p,t);
if(g)g.particles.forEach(pt=>{ctx.globalAlpha=Math.max(0,pt.life);ctx.fillStyle=pt.color;ctx.fillRect(pt.x,pt.y,4,4);});ctx.globalAlpha=1;
if(g&&(g.state==='won'||g.state==='lost'||g.state==='paused')){ctx.fillStyle='rgba(3,3,12,.62)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.font='900 58px system-ui';ctx.textAlign='center';ctx.fillText(g.state==='won'?'YOU WIN':g.state==='paused'?'PAUSED':'GAME OVER',W/2,H/2);ctx.font='600 20px system-ui';ctx.fillText('Score '+g.score+' · Press Start / Restart',W/2,H/2+42);}
ctx.restore();}
function layer(ctx,color,base,off,h){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,540);for(let x=0;x<=960;x+=60){const y=base-((Math.sin((x+off)*.012)+1)*h*.5)-((x*37)%43);ctx.lineTo(x,y);}ctx.lineTo(960,540);ctx.fill();
ctx.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<28;i++)ctx.fillRect((i*97-off)%980,base-40-((i*53)%90),5,8);}
function round(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function drawHero(ctx,p,t){const col=E.HEROES[cfg.hero].color;ctx.save();ctx.translate(p.x+18,p.y+27);ctx.scale(p.face,1);
ctx.shadowColor=cfg.accent;ctx.shadowBlur=24;ctx.fillStyle=col;round(ctx,-15,-8,30,34,11);ctx.fill();ctx.shadowBlur=0;
ctx.fillStyle='#0f172a';round(ctx,-13,-30,28,27,11);ctx.fill();ctx.fillStyle=cfg.accent;round(ctx,0,-21,13,7,4);ctx.fill();
ctx.strokeStyle=col;ctx.lineWidth=7;ctx.lineCap='round';const run=Math.sin(t*13)*11;ctx.beginPath();ctx.moveTo(-6,24);ctx.lineTo(-9+run,40);ctx.moveTo(8,24);ctx.lineTo(10-run,40);ctx.stroke();
ctx.fillStyle='#ff2ea6';ctx.beginPath();ctx.moveTo(-14,-4);ctx.lineTo(-34,8+Math.sin(t*7)*4);ctx.lineTo(-13,15);ctx.fill();ctx.restore();}
function drawEnemy(ctx,en,t,th){ctx.save();ctx.translate(en.x+en.w/2,en.y+en.h/2+Math.sin(t*5+en.ph)*3);ctx.shadowColor=th.accent2;ctx.shadowBlur=20;ctx.fillStyle=en.boss?'#7f1d1d':'#312e81';round(ctx,-en.w/2,-en.h/2,en.w,en.h,13);ctx.fill();ctx.shadowBlur=0;
ctx.fillStyle='#f43f5e';ctx.beginPath();ctx.arc(-8,-8,4,0,7);ctx.arc(9,-8,4,0,7);ctx.fill();ctx.strokeStyle='#fda4af';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,9,9,.15*Math.PI,.85*Math.PI);ctx.stroke();
ctx.fillStyle=th.accent2;ctx.beginPath();ctx.moveTo(-14,-en.h/2);ctx.lineTo(-6,-en.h/2-13);ctx.lineTo(0,-en.h/2);ctx.lineTo(8,-en.h/2-13);ctx.lineTo(15,-en.h/2);ctx.fill();ctx.restore();}
function drawPreview(){draw($('heroCanvas').getContext('2d'),960,540,null);if(!game)draw($('game').getContext('2d'),960,540,null);}
setInterval(()=>{if(!game||game.state!=='playing')drawPreview();},90);
/* ---------- Deploy ---------- */
function shareLink(){return location.origin+location.pathname+'#g='+E.encode(cfg);}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true;}catch(e){prompt('Copy your PlayForge link:',t);return false;}}
function exportHtml(){const code=E.encode(cfg);const html='<!doctype html><meta charset="utf-8"><title>'+escapeHtml(cfg.name)+'</title><style>body{margin:0;background:#05050d;color:#fff;font-family:system-ui;text-align:center}iframe{width:100vw;height:100vh;border:0}</style><h1>'+escapeHtml(cfg.name)+'</h1><p>Open PlayForge to play this exact game:</p><a style="color:#22d3ee" href="'+shareLink()+'">Play '+escapeHtml(cfg.name)+'</a><p>Share code: '+code+'</p>';
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=cfg.name.replace(/\W+/g,'-').toLowerCase()+'.html';a.click();msg('Exported standalone HTML game file.');}
/* ---------- Events ---------- */
fillSelects();renderTemplates();renderLibrary();
const fromHash=location.hash.startsWith('#g=')?E.decode(location.hash.slice(3)):null;if(fromHash)cfg=fromHash;
syncForm();
['f_name','f_template','f_theme','f_hero','f_accent'].forEach(id=>$(id).addEventListener('input',readForm));
SLIDERS.forEach(([k])=>$('s_'+k).addEventListener('input',readForm));
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{cfg[b.dataset.t]=!cfg[b.dataset.t];syncForm();});
document.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>{const c=b.dataset.cell;cfg.layout=cfg.layout.includes(c)?cfg.layout.filter(x=>x!==c):[...cfg.layout,c];syncForm();});
$('clearLayout').onclick=()=>{cfg.layout=[];syncForm();};
$('randomLayout').onclick=()=>{cfg.layout=[];for(let i=0;i<18;i++)cfg.layout.push(Math.floor(Math.random()*16)+':'+Math.floor(Math.random()*5));syncForm();};
$('startBtn').onclick=startGame;
$('pauseBtn').onclick=()=>{if(!game)return;game.state=game.state==='paused'?'playing':'paused';updateHud();};
$('saveBtn').onclick=()=>{const lib=library().filter(g=>g.id!==cfg.id);lib.unshift(cfg);localStorage.setItem('playforge-games',JSON.stringify(lib.slice(0,30)));renderLibrary();msg('Saved to My Games.');};
$('shareBtn').onclick=async()=>{history.replaceState(null,'','#g='+E.encode(cfg));await copyText(shareLink());msg('Share link copied. Anyone opening it gets your exact game rules.');};
$('exportBtn').onclick=exportHtml;
$('importBtn').onclick=()=>{const g=E.decode($('importCode').value);if(g){cfg=g;syncForm();startGame();msg('Imported game: '+cfg.name);}else msg('That code did not decode. Check and try again.');};
addEventListener('keydown',e=>{keys[e.key]=true;if([' ','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();if(e.key==='p'||e.key==='P')$('pauseBtn').click();});
addEventListener('keyup',e=>keys[e.key]=false);
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));});

/* ================= Age-free Easy mode + global + AI + RAG ================= */
let lang=localStorage.getItem('playforge-lang')||'en';
if(!E.LANGS[lang])lang='en';
function applyLang(){
 document.documentElement.lang=lang;
 document.documentElement.dir=E.LANGS[lang].dir;
 document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=E.t(lang,el.dataset.i18n);});
 document.querySelectorAll('[data-i18n-ph]').forEach(el=>{el.placeholder=E.t(lang,el.dataset.i18nPh);});
 $('langSel').value=lang;
 localStorage.setItem('playforge-lang',lang);
}
$('langSel').innerHTML=Object.entries(E.LANGS).map(([k,v])=>`<option value="${k}">🌍 ${v.name}</option>`).join('');
$('langSel').onchange=()=>{lang=$('langSel').value;applyLang();speak(E.t(lang,'voiceSteps'));};

/* Voice guide: tap speaker, steps are read aloud. No reading needed. */
function speak(text){
 try{const u=new SpeechSynthesisUtterance(text);u.lang=E.LANGS[lang].voice;u.rate=.92;
  speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){msg(text);}
}
$('voiceBtn').onclick=()=>speak(E.t(lang,'voiceSteps'));
document.querySelectorAll('[data-speak]').forEach(b=>b.onclick=()=>speak(E.t(lang,b.dataset.speak)));

/* Easy / Pro mode */
function setMode(easy){
 document.body.classList.toggle('easyMode',easy);
 $('modeEasy').classList.toggle('on',easy);
 $('modePro').classList.toggle('on',!easy);
 localStorage.setItem('playforge-mode',easy?'easy':'pro');
}
$('modeEasy').onclick=()=>setMode(true);
$('modePro').onclick=()=>{setMode(false);document.getElementById('studio').scrollIntoView({behavior:'smooth'});};
setMode(localStorage.getItem('playforge-mode')!=='pro');

/* 3-tap creation: world picture -> hero picture -> big play */
$('worldGrid').innerHTML=Object.entries(E.THEMES).map(([k,v])=>
 `<button type="button" class="pick" data-theme="${k}" role="option" aria-label="${v.name}">
   <span class="pic" aria-hidden="true">${v.icon}</span><span class="nm">${v.name}</span></button>`).join('');
$('heroGrid').innerHTML=Object.entries(E.HEROES).map(([k,v])=>
 `<button type="button" class="pick heroPick" data-hero="${k}" role="option" aria-label="${v.name}">
   <span class="pic" aria-hidden="true">${v.icon}</span><span class="nm">${v.name}</span></button>`).join('');
window.syncPickers=function(){
 document.querySelectorAll('[data-theme]').forEach(b=>{
  const on=b.dataset.theme===cfg.theme;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
 document.querySelectorAll('[data-hero]').forEach(b=>{
  const on=b.dataset.hero===cfg.hero;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
};
document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{
 cfg.theme=b.dataset.theme;cfg.accent=E.THEMES[cfg.theme].accent;
 cfg.template={neon:'runner',desert:'survival',forest:'quest',space:'arena',racing:'racing'}[cfg.theme];
 cfg.name=E.THEMES[cfg.theme].name+' Game';cfg=E.sanitize(cfg);syncForm();speak(E.THEMES[cfg.theme].name);});
document.querySelectorAll('[data-hero]').forEach(b=>b.onclick=()=>{
 cfg.hero=b.dataset.hero;cfg=E.sanitize(cfg);syncForm();speak(E.HEROES[cfg.hero].name);});
document.querySelectorAll('[data-feel]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-feel]').forEach(x=>x.classList.toggle('on',x===b));
 const f=b.dataset.feel;
 if(f==='easy')Object.assign(cfg,{difficulty:'easy',enemyCount:3,enemySpeed:1,health:5,coinCount:24,winScore:400,boss:false,hardcore:false});
 if(f==='normal')Object.assign(cfg,{difficulty:'normal',enemyCount:6,enemySpeed:1.6,health:3,coinCount:22,winScore:600,boss:false,hardcore:false});
 if(f==='hard')Object.assign(cfg,{difficulty:'hard',enemyCount:12,enemySpeed:2.4,health:3,hardcore:true});
 if(f==='boss')Object.assign(cfg,{boss:true,enemyCount:8,health:4,shield:true});
 cfg=E.sanitize(cfg);syncForm();});
$('easyPlay').onclick=()=>{startGame();document.getElementById('play').scrollIntoView({behavior:'smooth'});};
syncPickers();applyLang();

/* AI Co-Creator: local parser + speak idea */
const CHIPS=['🌲 forest, many coins, big boss','🚀 space shooting, shield','🏎️ fast racing game','😊 easy game for kids','🌵 desert survival, hard','🏙️ city night run, double jump'];
$('ideaChips').innerHTML=CHIPS.map(c=>`<button type="button" class="chip">${c}</button>`).join('');
document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{$('ideaText').value=c.textContent;$('ideaBtn').click();});
function applyIdea(){
 const r=E.parseIdea($('ideaText').value,cfg);cfg=r.config;syncForm();
 $('ideaWhy').textContent='🤖 '+cfg.name+' · '+r.balance.label+' '+r.balance.score+'/100 · '+r.why.join(' · ');
 startGame();document.getElementById('play').scrollIntoView({behavior:'smooth'});
}
$('ideaBtn').onclick=applyIdea;
$('micBtn').onclick=()=>{
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){msg('🎤 Voice typing is not supported in this browser. Type or tap a chip.');return;}
 const rec=new SR();rec.lang=E.LANGS[lang].voice;
 rec.onresult=e=>{$('ideaText').value=e.results[0][0].transcript;applyIdea();};
 rec.onerror=()=>msg('🎤 Could not hear. Try again or type.');
 rec.start();msg('🎤 Listening… speak your game idea.');
};

/* Connect other AI: export prompt / import JSON / optional own endpoint */
$('copyPromptBtn').onclick=async()=>{
 await copyText(E.exportPrompt($('ideaText').value,cfg));
 msg('📋 Prompt copied. Paste it in ChatGPT, Gemini, Claude or any AI, then paste its JSON answer here.');
};
$('aiImportBtn').onclick=()=>{
 const g=E.importAIConfig($('aiImportText').value);
 if(g){cfg=g;syncForm();startGame();msg('🤖 AI game imported: '+cfg.name);
  document.getElementById('play').scrollIntoView({behavior:'smooth'});}
 else msg('That AI answer did not contain valid PlayForge JSON. Ask the AI: return ONLY JSON.');
};
['aiEndpoint','aiModel','aiKey'].forEach(id=>{
 $(id).value=localStorage.getItem('playforge-'+id)||'';
 $(id).addEventListener('change',()=>localStorage.setItem('playforge-'+id,$(id).value.trim()));
});
$('aiConnectBtn').onclick=async()=>{
 const endpoint=$('aiEndpoint').value.trim(),model=$('aiModel').value.trim()||'gpt-4o-mini',key=$('aiKey').value.trim();
 if(!endpoint){msg('Add your AI endpoint first, or use Copy prompt (works with every AI, no key).');return;}
 msg('🔌 Asking your AI…');
 try{
  const res=await fetch(endpoint,{method:'POST',
   headers:Object.assign({'Content-Type':'application/json'},key?{Authorization:'Bearer '+key}:{}),
   body:JSON.stringify({model,messages:[{role:'user',content:E.exportPrompt($('ideaText').value,cfg)}]})});
  const data=await res.json();
  const text=(data.choices&&data.choices[0]&&data.choices[0].message&&data.choices[0].message.content)||JSON.stringify(data);
  const g=E.importAIConfig(text);
  if(g){cfg=g;syncForm();startGame();msg('🤖 Your AI made: '+cfg.name);}
  else msg('Your AI replied, but no valid game JSON was found. Try Copy prompt instead.');
 }catch(e){msg('🔌 Could not reach that endpoint (network/CORS). Copy prompt works with every AI, no key needed.');}
};

/* RAG Game Brain */
function extraGuides(){try{return JSON.parse(localStorage.getItem('playforge-guides')||'[]');}catch(e){return[];}}
function kbCount(){$('kbCount').textContent='🧠 Game Brain knows '+(E.KB.length+extraGuides().length)+' guides ('+E.KB.length+' built-in + '+extraGuides().length+' yours).';}
kbCount();
function askBrain(){
 const r=E.ragSearch($('brainQ').value,extraGuides());
 $('brainAnswer').innerHTML=escapeHtml(r.answer)+
  (r.sources.length?'<span class="src">📚 Sources: '+r.sources.map(s=>escapeHtml(s.section+' · '+s.title)).join(' | ')+'</span>':'');
 speak(r.answer);
}
$('brainBtn').onclick=askBrain;
$('brainQ').addEventListener('keydown',e=>{if(e.key==='Enter')askBrain();});
$('addGuideBtn').onclick=()=>{
 const title=$('guideTitle').value.trim(),text=$('guideText').value.trim();
 if(!title||!text){msg('Write a guide title and text first.');return;}
 const docs=extraGuides();
 docs.push({id:'user-'+Date.now().toString(36),section:'Your guides',title,tags:title.toLowerCase(),text});
 localStorage.setItem('playforge-guides',JSON.stringify(docs.slice(-200)));
 $('guideTitle').value='';$('guideText').value='';kbCount();
 msg('🧠 Game Brain learned: '+title);
};
$('exportTrainBtn').onclick=()=>{
 const jsonl=E.trainingJSONL(library(),extraGuides());
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([jsonl],{type:'application/jsonl'}));
 a.download='playforge-training.jsonl';a.click();
 msg('⬇ Training JSONL exported: your games + guides, ready for LLM/RAG training.');
};
$('deploySteps').innerHTML=E.DEPLOY_STEPS.map(s=>'<li>'+escapeHtml(s.replace(/^\d+ · /,''))+'</li>').join('');

/* PWA: offline + installable, low bandwidth */
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
 navigator.serviceWorker.register('sw.js').catch(()=>{});
}

/* AI Image Forge: export prompt, import image from connected AI (honest, local) */
(function(){
 const DEFAULT_COVER='assets/media-generation-cinematic-video-game-screensho-0-1c368201-9d31-473b-94c8-7e49c7fa116c.webp';
 const note=t=>{const el=$('imageForgeMsg');if(el)el.textContent=t;};
 const copy=$('copyImagePromptBtn');
 if(copy)copy.onclick=async()=>{
  const text=$('imagePrompt').value.trim();
  try{await navigator.clipboard.writeText(text);note('📋 Prompt copied. Paste it into Gemini / Imagen, ChatGPT, Midjourney or your image AI, then import the picture here.');}
  catch(e){$('imagePrompt').select();note('Select and copy the prompt, paste it into your image AI, then import the picture here.');}
 };
 const input=$('imageImport');
 if(input)input.addEventListener('change',()=>{
  const file=input.files&&input.files[0];if(!file)return;
  if(!file.type.startsWith('image/')){note('That file is not an image. Choose a JPG, PNG or WebP cover.');return;}
  const url=URL.createObjectURL(file);
  const bg=$('heroBg'),prev=$('imagePreview');
  if(bg){bg.src=url;bg.classList.remove('heroBgMissing');}
  if(prev){prev.src=url;prev.classList.remove('heroBgMissing');}
  note('✅ Your AI cover is live on the hero for this session. It stayed on this device — nothing was uploaded.');
  document.querySelector('.hero').scrollIntoView({behavior:'smooth',block:'start'});
 });
 const reset=$('resetHeroBtn');
 if(reset)reset.onclick=()=>{
  const bg=$('heroBg'),prev=$('imagePreview');
  if(bg){bg.src=DEFAULT_COVER;bg.classList.remove('heroBgMissing');}
  if(prev){prev.src=DEFAULT_COVER;prev.classList.remove('heroBgMissing');}
  note('↺ Original cinematic cover restored.');
 };
})();
