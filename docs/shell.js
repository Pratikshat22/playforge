'use strict';
/* PLAYFORGE app shell: one screen at a time, bottom tabs, paginated library.
   No endless page scroll — each screen fits the viewport and scrolls only
   inside itself when its own content needs it. */
(function(){
function pageSlice(items,page,size){
 const total=Math.max(1,Math.ceil(items.length/size));
 const p=Math.min(Math.max(0,page),total-1);
 return{items:items.slice(p*size,p*size+size),page:p,total,
  start:items.length?p*size+1:0,end:Math.min(items.length,p*size+size)};
}
if(typeof module!=='undefined'&&module.exports){module.exports={pageSlice};return;}
const $=id=>document.getElementById(id);
const main=document.querySelector('main.wrap');
if(!main)return;
document.body.classList.add('appShell');

/* ---------- Screens: move existing sections, keep every feature/id ---------- */
const SCREEN_OF={forge:'home',kwPage:'game',genres:'library',templates:'library',
 genreStage:'stage',easy:'create',studio:'create',play:'create',
 ai:'ai',imageForge:'ai',brain:'ai',library:'games'};
const screens={};
['home','game','library','stage','create','ai','games'].forEach(name=>{
 const s=document.createElement('section');
 s.className='pfScreen';s.id='screen-'+name;s.dataset.screen=name;
 s.setAttribute('aria-label',name);s.hidden=true;
 screens[name]=s;main.appendChild(s);
});
[...main.children].forEach(node=>{
 if(node.classList&&node.classList.contains('pfScreen'))return;
 let name=SCREEN_OF[node.id];
 if(!name&&node.classList.contains('hero'))name='create';
 if(!name&&node.classList.contains('vision'))name='games';
 if(name)screens[name].appendChild(node);
});
let current='home';
function showScreen(name,focusId){
 if(!screens[name])name='home';
 current=name;document.body.dataset.screen=name;
 Object.entries(screens).forEach(([k,s])=>{s.hidden=k!==name;});
 document.querySelectorAll('#bottomNav [data-nav]').forEach(b=>{
  const on=b.dataset.nav===name||(name==='stage'&&b.dataset.nav==='library');
  b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
 const scr=screens[name];
 if(focusId&&$(focusId)){
  const el=$(focusId);
  scr.scrollTo({top:Math.max(0,el.offsetTop-10),behavior:'smooth'});
 }else scr.scrollTop=0;
}
function exitGame(){
 const page=$('kwPage');
 if(page&&!page.hidden&&$('kwNewBtn'))$('kwNewBtn').click();
}
document.querySelectorAll('#bottomNav [data-nav]').forEach(b=>{
 b.onclick=()=>{exitGame();showScreen(b.dataset.nav);};
});
const ANCHOR={top:'home',forge:'home',genres:'library',templates:'library',
 easy:'create',studio:'create',play:'create',ai:'ai',imageForge:'ai',
 brain:'ai',library:'games'};
document.addEventListener('click',e=>{
 const a=e.target.closest&&e.target.closest('a[href^="#"]');
 if(!a)return;
 const id=a.getAttribute('href').slice(1);
 if(ANCHOR[id]){e.preventDefault();exitGame();showScreen(ANCHOR[id],id==='top'?null:id);}
});
/* Existing code calls scrollIntoView to jump down the old long page.
   Redirect that to switching screens instead of scrolling the page. */
const nativeScroll=Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView=function(){
 if(this.id==='genreStage'&&!this.closest('#kwPage')){showScreen('stage');return;}
 if(this.id==='play'&&!this.closest('#kwPage')){showScreen('create','play');return;}
 if(this.id==='kwPage'||this.id==='kwPlaySlot'){showScreen('game');showKwTab('play');return;}
 if(this.id==='forge'){showScreen('home');return;}
 if(this.id==='genres'){showScreen('library','genres');return;}
 if(this.id==='studio'){showScreen('create','studio');return;}
 const scr=this.closest&&this.closest('.pfScreen');
 if(scr){showScreen(scr.dataset.screen);
  scr.scrollTo({top:Math.max(0,this.offsetTop-10),behavior:'smooth'});return;}
 return nativeScroll.call(this);
};

/* ---------- Generated game page: Play / Create / Deploy / AI bottom tabs ---------- */
let kwTab='play';
function showKwTab(name){
 kwTab=name;
 document.querySelectorAll('.kwPanel').forEach(p=>{p.hidden=p.dataset.panel!==name;});
 document.querySelectorAll('.kwTabBar [data-kwtab]').forEach(b=>{
  const on=b.dataset.kwtab===name;
  b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
 screens.game.scrollTop=0;
}
function buildKwTabs(){
 const page=$('kwPage');if(!page||page.querySelector('.kwTabBar'))return;
 const inner=page.querySelector('.kwPageInner');
 const panels={};
 ['play','create','deploy','ai'].forEach(name=>{
  const p=document.createElement('div');
  p.className='kwPanel';p.dataset.panel=name;p.hidden=name!=='play';
  panels[name]=p;inner.appendChild(p);
 });
 /* Play: cover, title, HUD, arena */
 panels.play.appendChild($('kwCover'));
 panels.play.appendChild(page.querySelector('.kwPageHead'));
 panels.play.appendChild($('kwHud'));
 const playBtn=$('kwPlayBtn');
 const playRow=document.createElement('div');playRow.className='btnRow kwPlayRow';
 playRow.appendChild(playBtn);panels.play.appendChild(playRow);
 panels.play.appendChild($('kwPlaySlot'));
 /* Create / AI: the two creator boxes */
 const boxes=page.querySelectorAll('.kwToolsBox');
 if(boxes[0])panels.create.appendChild(boxes[0]);
 if(boxes[1])panels.ai.appendChild(boxes[1]);
 const aiNote=document.createElement('p');aiNote.className='note kwAiNote';
 aiNote.innerHTML='Want a whole new idea? Use <b>AI Co-Creator + Game Brain</b> from the hub, '+
  'or copy this game\'s image prompt into Gemini, ChatGPT or any AI and import the cover back here.';
 panels.ai.appendChild(aiNote);
 /* Deploy: share / export / save / new */
 const deployHead=document.createElement('div');
 deployHead.innerHTML='<p class="eyebrow">DEPLOY YOUR GAME</p>'+
  '<h3 class="kwDeployTitle">Send it to the whole world</h3>'+
  '<p class="note">Share link opens this exact game anywhere. Export gives one standalone '+
  'website file you can send to anyone. No login, no fees.</p>';
 panels.deploy.appendChild(deployHead);
 const deployRow=document.createElement('div');deployRow.className='btnRow kwDeployRow';
 ['kwShareBtn','kwDeployBtn','kwSaveBtn','kwNewBtn'].forEach(id=>{
  if($(id))deployRow.appendChild($(id));});
 panels.deploy.appendChild(deployRow);
 /* Status message stays visible above the tab bar on every tab */
 const msg=$('kwPageMsg');if(msg)inner.appendChild(msg);
 const bar=document.createElement('nav');
 bar.className='kwTabBar';bar.setAttribute('aria-label','Game tabs');
 bar.innerHTML=[['play','▶','Play'],['create','🛠️','Create'],
  ['deploy','🚀','Deploy'],['ai','🤖','AI']].map(([id,icon,label])=>
  '<button type="button" data-kwtab="'+id+'" role="tab" aria-selected="'+
  (id==='play')+'" class="'+(id==='play'?'on':'')+'"><span>'+icon+'</span>'+label+'</button>').join('');
 page.appendChild(bar);
 bar.querySelectorAll('[data-kwtab]').forEach(b=>b.onclick=()=>showKwTab(b.dataset.kwtab));
 /* Hub button in the game header */
 const head=page.querySelector('.kwPageHead');
 const hub=document.createElement('button');
 hub.type='button';hub.className='btn ghost kwHubBtn';hub.textContent='⌂ Hub';
 hub.onclick=()=>{exitGame();showScreen('home');};
 head.appendChild(hub);
 playBtn.addEventListener('click',()=>showKwTab('play'));
}
buildKwTabs();

/* ---------- Pagination: library shelves, portals, templates, My Games ---------- */
const pagerState=new WeakMap();
function pagerFor(container){
 let pager=container.parentNode.querySelector(
  ':scope > .pfPager[data-pager-for="'+container.id+'"]');
 if(!pager){
  pager=document.createElement('div');
  pager.className='pfPager';pager.dataset.pagerFor=container.id;
  container.after(pager);
 }
 return pager;
}
function paginate(container,selector,size,labelFn){
 if(!container)return;
 const items=[...container.querySelectorAll(':scope > '+selector)];
 const pager=pagerFor(container);
 if(items.length<=size){
  items.forEach(el=>{el.hidden=false;});
  pager.hidden=true;return;
 }
 let page=pagerState.get(container)||0;
 const view=pageSlice(items,page,size);page=view.page;
 pagerState.set(container,page);
 items.forEach((el,i)=>{el.hidden=i<page*size||i>=(page+1)*size;});
 pager.hidden=false;
 const label=labelFn?labelFn(view.items[0],page,view):'';
 pager.innerHTML=
  '<button type="button" class="pfPageBtn" data-dir="-1" '+(page===0?'disabled':'')+
  ' aria-label="Previous page">‹ Prev</button>'+
  '<span class="pfPageInfo">'+(label?'<b>'+label+'</b> · ':'')+
  view.start+'–'+view.end+' of '+items.length+' · Page '+(page+1)+'/'+view.total+'</span>'+
  '<button type="button" class="pfPageBtn" data-dir="1" '+(page>=view.total-1?'disabled':'')+
  ' aria-label="Next page">Next ›</button>';
 pager.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{
  pagerState.set(container,page+Number(b.dataset.dir));
  paginate(container,selector,size,labelFn);
  const scr=container.closest('.pfScreen');
  if(scr)scr.scrollTo({top:Math.max(0,container.offsetTop-70),behavior:'smooth'});
 });
}
function paginateShelves(){
 const shelves=$('shelves');if(!shelves)return;
 const shelfEls=[...shelves.querySelectorAll(':scope > .shelf')];
 if(shelfEls.length===1){
  /* Search/filter result: paginate the cards, not the single shelf. */
  shelfEls[0].hidden=false;
  const row=shelfEls[0].querySelector('.shelfRow');
  if(row){row.id=row.id||'shelfResultRow';paginate(row,'.gameCard',6);}
  const pager=shelves.parentNode.querySelector(':scope > .pfPager[data-pager-for="shelves"]');
  if(pager)pager.hidden=true;
  return;
 }
 paginate(shelves,'.shelf',1,(shelf)=>{
  const h=shelf&&shelf.querySelector('.shelfHead h3');
  return h?h.textContent:'Shelf';});
}
function paginateAll(){
 paginateShelves();
 paginate($('worldMap'),'.portal',8);
 paginate($('templateGrid'),'.card',4);
 paginate($('libraryGrid'),'.card',6);
}
paginateAll();
['shelves','worldMap','templateGrid','libraryGrid'].forEach(id=>{
 const el=$(id);if(!el)return;
 new MutationObserver(()=>paginateAll()).observe(el,{childList:true});
});
/* Reset shelf page when the customer searches/filters. */
const search=$('genreSearch');
if(search)search.addEventListener('input',()=>{
 pagerState.delete($('shelves'));setTimeout(paginateShelves,0);});
document.addEventListener('click',e=>{
 if(e.target.closest&&e.target.closest('.majorChip')){
  pagerState.delete($('shelves'));setTimeout(paginateShelves,0);}
});

/* ---------- React to game/stage opening and closing ---------- */
function syncFromVisibility(){
 const page=$('kwPage'),stage=$('genreStage');
 if(page&&!page.hidden){showScreen('game');showKwTab(kwTab);return;}
 if(stage&&!stage.hidden&&!stage.closest('#kwPage')){showScreen('stage');return;}
 if(current==='game'||current==='stage')showScreen('home');
}
new MutationObserver(syncFromVisibility).observe($('kwPage'),
 {attributes:true,attributeFilter:['hidden']});
new MutationObserver(syncFromVisibility).observe($('genreStage'),
 {attributes:true,attributeFilter:['hidden']});
window.addEventListener('hashchange',()=>setTimeout(syncFromVisibility,0));


/* ---------- Sub-tabs: Library / Create / AI are tabbed, not stacked ---------- */
function makeSubTabs(screenName,tabs,defaultId){
 const scr=screens[screenName];if(!scr||scr.querySelector('.pfSubTabs'))return;
 const bar=document.createElement('nav');
 bar.className='pfSubTabs';bar.setAttribute('aria-label',screenName+' tabs');
 const panels={};
 tabs.forEach(([id,label,nodes])=>{
  const btn=document.createElement('button');
  btn.type='button';btn.dataset.subtab=id;btn.textContent=label;
  btn.setAttribute('role','tab');
  btn.onclick=()=>activateSubTab(screenName,id);
  bar.appendChild(btn);
  const panel=document.createElement('div');
  panel.className='pfSubPanel';panel.dataset.subpanel=id;
  nodes.forEach(n=>{if(n)panel.appendChild(n);});
  panels[id]=panel;
 });
 scr.prepend(bar);
 Object.values(panels).forEach(p=>scr.appendChild(p));
 scr._subPanels=panels;scr._subBar=bar;
 activateSubTab(screenName,defaultId||tabs[0][0]);
}
function activateSubTab(screenName,id){
 const scr=screens[screenName];if(!scr||!scr._subPanels)return;
 Object.entries(scr._subPanels).forEach(([k,p])=>{p.hidden=k!==id;});
 scr._subBar.querySelectorAll('[data-subtab]').forEach(b=>{
  const on=b.dataset.subtab===id;
  b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
 scr.scrollTop=0;
}
(function buildSubTabs(){
 const genres=$('genres'),templates=$('templates');
 const libHead=genres.querySelector('.libHead');
 const libTools=genres.querySelector('.libTools');
 const picker=genres.querySelector('.creatorPicker');
 const mapWrap=genres.querySelector('.worldMapWrap');
 const shelves=$('shelves');
 /* Keep library title + difficulty pinned above its tabs. */
 screens.library.prepend(libHead);
 makeSubTabs('library',[
  ['worlds','🌍 Worlds',[mapWrap]],
  ['genres','🎮 Genres',[libTools,shelves]],
  ['create','✨ Create by genre',[picker]],
  ['ready','▶ Ready games',[templates]]
 ],'worlds');
 screens.library.prepend(libHead);
 const hero=screens.create.querySelector('.hero');
 makeSubTabs('create',[
  ['easy','😊 Easy 3-tap',[hero,$('easy')]],
  ['studio','🛠️ Studio',[$('studio')]],
  ['play','▶ Play',[$('play')]]
 ],'easy');
 makeSubTabs('ai',[
  ['creator','🤖 AI Creator',[$('ai')]],
  ['image','🎨 Image Forge',[$('imageForge')]],
  ['brain','🧠 Game Brain',[$('brain')]]
 ],'creator');
 /* Pager elements were siblings of their containers; move each with it. */
 document.querySelectorAll('.pfPager').forEach(pager=>{
  const target=$(pager.dataset.pagerFor);
  if(target&&target.parentNode&&pager.parentNode!==target.parentNode)
   target.after(pager);
 });
 paginateAll();
})();
/* Focus targets activate their sub-tab first. */
const FOCUS_TAB={genres:['library','genres'],templates:['library','ready'],
 easy:['create','easy'],studio:['create','studio'],play:['create','play'],
 ai:['ai','creator'],imageForge:['ai','image'],brain:['ai','brain']};
const baseShowScreen=showScreen;
showScreen=function(name,focusId){
 if(focusId&&FOCUS_TAB[focusId])activateSubTab(FOCUS_TAB[focusId][0],FOCUS_TAB[focusId][1]);
 baseShowScreen(name,focusId);
};
window.PlayForgeShell.activateSubTab=activateSubTab;

/* ---------- Initial screen ---------- */
(function init(){
 const page=$('kwPage'),stage=$('genreStage');
 if(page&&!page.hidden){showScreen('game');showKwTab('play');return;}
 if(stage&&!stage.hidden){showScreen('stage');return;}
 const id=location.hash.slice(1);
 if(ANCHOR[id])showScreen(ANCHOR[id],id==='top'?null:id);
 else showScreen('home');
})();
window.PlayForgeShell={showScreen,showKwTab,paginateAll,pageSlice,
 get current(){return current;}};
})();