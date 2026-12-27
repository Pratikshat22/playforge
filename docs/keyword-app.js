'use strict';
/* PLAYFORGE Keyword Forge UI.
   First screen asks "What game do you want?" — a keyword builds an entire
   new game page at a shareable hash route (#/g/<slug>/<code>) and takes the
   player there. Playable engine = existing genre universe, embedded. */
(function(){
const K=window.PlayForgeKeyword,G=window.PlayForgeGenres;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let cfg=null,importedCover=null;
const stageHome={node:null,parent:null,next:null};
const playHome={node:null,parent:null,next:null};

const CHIPS=[
 ['👗','makeup dress'],['🏎️','car racing'],['🧪','science puzzles'],
 ['🏹','hunting'],['🚀','space shooter'],['🍳','cooking'],
 ['🌾','farming'],['🧠','brain game'],['👻','ghost horror'],
 ['⚽','football'],['🐉','dragon monster'],['🎵','music dance']];
$('kwChips').innerHTML=CHIPS.map(([icon,kw])=>
 '<button type="button" class="kwChip" data-kw="'+esc(kw)+'"><span>'+icon+'</span>'+esc(kw)+'</button>').join('');
$('kwChips').querySelectorAll('[data-kw]').forEach(b=>
 b.onclick=()=>{$('kwInput').value=b.dataset.kw;build(b.dataset.kw);});

function speak(text){
 try{const u=new SpeechSynthesisUtterance(text);
  u.lang=document.documentElement.lang||'en';u.rate=.95;
  speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}
}
$('kwListen').onclick=()=>speak('What game do you want? Say one word, like makeup dress, car racing, or science puzzles. Then press Build My Game.');
$('kwMic').onclick=()=>{
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){$('kwMsg').textContent='🎤 Voice is not available in this browser. Type or tap a picture.';return;}
 const r=new SR();r.lang=document.documentElement.lang||'en-IN';r.interimResults=false;
 $('kwMsg').textContent='🎤 Listening… say your game.';
 r.onresult=e=>{const t=e.results[0][0].transcript;$('kwInput').value=t;build(t);};
 r.onerror=()=>{$('kwMsg').textContent='🎤 Could not hear. Type or tap a picture.';};
 r.start();
};
$('kwSurprise').onclick=()=>{
 const all=CHIPS.map(c=>c[1]).concat(['ninja stealth','castle tower defence',
  'candy match','detective mystery','ninja','pirate treasure','robot programming']);
 const kw=all[Math.floor(Math.random()*all.length)];
 $('kwInput').value=kw;build(kw);
};
$('kwForm').addEventListener('submit',e=>{
 e.preventDefault();
 const kw=$('kwInput').value.trim();
 if(!kw){$('kwMsg').textContent='✨ Type a word, speak, or tap a picture first.';
  $('kwInput').focus();return;}
 build(kw);
});

/* Building sequence, then route to the new page. */
function build(keyword,opts){
 const game=K.buildGame(keyword,opts||{});
 const box=$('kwBuilding'),fill=$('kwBuildFill'),step=$('kwBuildStep');
 box.hidden=false;
 const steps=['🌍 Making your world: '+game.settingName+'…',
  '🦸 Creating your character: '+game.character.name+'…',
  '🎨 Painting your cinematic cover…',
  '🎮 Building '+game.genre+' rules…',
  '🚀 Deploying your game website…'];
 let i=0;
 const tick=()=>{
  step.textContent=steps[i];fill.style.width=((i+1)/steps.length*100)+'%';i++;
  if(i<steps.length)setTimeout(tick,260);
  else setTimeout(()=>{box.hidden=true;fill.style.width='0';
   if(location.hash===K.routeFor(game))renderPage(game);
   else location.hash=K.routeFor(game);},300);
 };
 tick();
 speak('Building your game. '+game.title);
}

function rememberHome(rec,node){
 if(!rec.node){rec.node=node;rec.parent=node.parentNode;rec.next=node.nextSibling;}
}
function restoreHome(rec){
 if(rec.node&&rec.parent&&rec.node.parentNode!==rec.parent)
  rec.parent.insertBefore(rec.node,rec.next);
}
function embedPlay(){
 const slot=$('kwPlaySlot'),stage=$('genreStage'),play=$('play');
 rememberHome(stageHome,stage);rememberHome(playHome,play);
 slot.appendChild(stage);slot.appendChild(play);
 window.__pfEmbedded=true;
}
function unembedPlay(){
 window.__pfEmbedded=false;
 if(window.PlayForgePortal)window.PlayForgePortal.stopStage();
 const stage=$('genreStage');if(stage)stage.hidden=true;
 restoreHome(stageHome);restoreHome(playHome);
}

function renderPage(game){
 cfg=game;importedCover=null;
 const page=$('kwPage');
 page.hidden=false;
 page.style.setProperty('--kwHue',game.hue);
 document.title=game.title+' — PLAYFORGE';
 $('kwCover').innerHTML=K.coverSVG(game,1200,675);
 $('kwGenre').textContent=('✨ YOUR GAME WEBSITE · '+game.genre+' · '+game.settingName).toUpperCase();
 $('kwTitle').textContent=game.title;
 $('kwSubtitle').textContent=game.icon+' “'+game.keyword+'” → '+game.subtitle;
 $('kwHow').textContent=game.how+' '+game.win;
 const m=window.PlayForgePortal?window.PlayForgePortal.mascot(game.engine):null;
 $('kwChar').innerHTML=(window.PlayForgePortal?
   window.PlayForgePortal.mascotSVG(game.engine,150):'<span class="kwBigIcon">'+game.icon+'</span>')
  +'<div><b>'+esc(game.character.name)+'</b><small>'+esc(game.character.role)+
   (m?' · '+esc(m.world):'')+'</small></div>';
 $('kwHud').innerHTML=[
  '🎮 '+esc(game.genre),'🌍 '+esc(game.settingName),
  '😊 '+esc(game.difficulty),'⏱️ '+game.rules.time+'s',
  '🏆 Target '+game.rules.target,'♥ '+game.rules.health,
  '🎲 Seed '+game.seed]
  .map(x=>'<span>'+x+'</span>').join('');
 $('kwName').value=game.title;$('kwDiff').value=game.difficulty;
 $('kwSetting').innerHTML=Object.keys(K.SETTING_NAMES).map(id=>
  '<option value="'+id+'"'+(id===game.setting?' selected':'')+'>'+
  esc(K.SETTING_NAMES[id])+'</option>').join('');
 $('kwTime').value=game.rules.time;$('kwTarget').value=game.rules.target;
 $('kwEnemies').value=game.rules.enemies;$('kwHealth').value=game.rules.health;
 $('kwSeed').value=game.seed;
 $('kwImagePrompt').value=game.imagePrompt;
 $('kwPageMsg').textContent='';
 embedPlay();
 page.scrollIntoView({behavior:'smooth'});
 speak(game.title+'. '+game.how);
}
function playNow(){
 if(!cfg)return;
 embedPlay();
 const P=window.PlayForgePortal;
 if(!P){$('kwPageMsg').textContent='Engine loading… try again.';return;}
 P.openStage({engine:cfg.engine,sub:cfg.slug,title:cfg.title,
  genre:cfg.genre+' · '+cfg.settingName,
  how:cfg.how+' '+cfg.win+' House rules: '+cfg.rules.time+'s, target '+
   cfg.rules.target+', health '+cfg.rules.health+'.',
  difficulty:cfg.difficulty,seed:cfg.seed,setting:cfg.setting,
  creator:null});
 $('kwPlaySlot').scrollIntoView({behavior:'smooth'});
}
$('kwPlayBtn').onclick=playNow;

function rebuild(patch){
 if(!cfg)return;
 const game=K.buildGame(cfg.keyword,Object.assign({},cfg,patch||{},
  {rules:Object.assign({},cfg.rules,(patch||{}).rules||{})}));
 location.hash=K.routeFor(game);
 if(location.hash===K.routeFor(game))renderPage(game);
}
$('kwApplyBtn').onclick=()=>rebuild({
 title:$('kwName').value.trim()||cfg.title,
 difficulty:$('kwDiff').value,setting:$('kwSetting').value,
 seed:Number($('kwSeed').value)||cfg.seed,
 rules:{time:Number($('kwTime').value),target:Number($('kwTarget').value),
  enemies:Number($('kwEnemies').value),health:Number($('kwHealth').value)}});
$('kwRandomBtn').onclick=()=>rebuild({seed:Math.floor(Math.random()*999999)+1});

$('kwShareBtn').onclick=async()=>{
 if(!cfg)return;
 const link=location.origin+location.pathname+K.routeFor(cfg);
 try{await navigator.clipboard.writeText(link);
  $('kwPageMsg').textContent='🔗 Link copied. Anyone in the world opening it enters '+cfg.title+'.';}
 catch(e){prompt('Copy your game link:',link);}
};
$('kwDeployBtn').onclick=()=>{
 if(!cfg)return;
 const blob=new Blob([K.standaloneHTML(cfg)],{type:'text/html'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download=cfg.slug+'.html';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 $('kwPageMsg').textContent='⬇ Deployed: '+cfg.slug+'.html — one file, your whole game website. Send it to anyone, open it anywhere.';
};
$('kwSaveBtn').onclick=()=>{
 if(!cfg)return;
 try{const lib=JSON.parse(localStorage.getItem('playforge-keyword-games')||'[]');
  lib.unshift(cfg);localStorage.setItem('playforge-keyword-games',
   JSON.stringify(lib.slice(0,40)));
  $('kwPageMsg').textContent='💾 Saved: '+cfg.title+'.';}
 catch(e){$('kwPageMsg').textContent='Save failed on this device.';}
};
$('kwNewBtn').onclick=()=>{
 unembedPlay();$('kwPage').hidden=true;cfg=null;
 document.title='PLAYFORGE — Every genre. Make it. Play it. Ages 5 to 110.';
 history.replaceState(null,'','#forge');
 $('forge').scrollIntoView({behavior:'smooth'});
 $('kwInput').focus();
};

/* AI Image Forge for this game page */
$('kwCopyPrompt').onclick=async()=>{
 try{await navigator.clipboard.writeText($('kwImagePrompt').value);
  $('kwPageMsg').textContent='📋 Prompt copied. Paste it in your image AI, then import the picture here.';}
 catch(e){$('kwImagePrompt').select();document.execCommand('copy');}
};
$('kwImageImport').addEventListener('change',e=>{
 const f=e.target.files&&e.target.files[0];if(!f)return;
 const url=URL.createObjectURL(f);importedCover=url;
 $('kwCover').innerHTML='<img class="kwCoverImg" src="'+url+'" alt="'+
  esc(cfg?cfg.title:'Game')+' AI cover">';
 $('kwPageMsg').textContent='🎨 Photoreal cover applied. It stays on your device.';
});
$('kwResetCover').onclick=()=>{
 if(cfg)$('kwCover').innerHTML=K.coverSVG(cfg,1200,675);
 $('kwPageMsg').textContent='↺ Painted cinematic cover restored.';
};

/* Router: #/g/<slug>/<code> opens that game website; anything else = hub. */
function route(){
 const game=K.parseRoute(location.hash);
 if(game){renderPage(game);return;}
 if(cfg){unembedPlay();$('kwPage').hidden=true;cfg=null;}
}
window.addEventListener('hashchange',route);
route();
window.PlayForgeKeywordUI={build,renderPage,playNow,get cfg(){return cfg;}};
})();
