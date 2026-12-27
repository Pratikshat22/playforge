(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;root.PlayForgeEngine=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const THEMES={
 neon:{name:'Neon City',sky:['#070812','#141033','#2a0f45'],far:'#17123d',mid:'#24165c',ground:'#0d0b26',accent:'#00e5ff',accent2:'#ff2ea6',coin:'#ffd166'},
 desert:{name:'Cyber Desert',sky:['#160b2e','#4a154b','#b23a48'],far:'#5c2140',mid:'#8a3b3a',ground:'#2b1220',accent:'#ffb347',accent2:'#ff5e78',coin:'#ffe66d'},
 forest:{name:'Mystic Forest',sky:['#04150f','#0a2e22','#14532d'],far:'#0b2f26',mid:'#14532d',ground:'#071a12',accent:'#7CFFB2',accent2:'#c084fc',coin:'#fde68a'},
 space:{name:'Space Station',sky:['#020617','#0f172a','#1e293b'],far:'#111827',mid:'#1f2937',ground:'#0b1120',accent:'#38bdf8',accent2:'#f472b6',coin:'#facc15'},
 racing:{name:'Racing Highway',sky:['#09090f','#1c1033','#3b0764'],far:'#1e1b4b',mid:'#312e81',ground:'#111827',accent:'#f43f5e',accent2:'#22d3ee',coin:'#fbbf24'}
};
const HEROES={nova:{name:'Nova Runner',color:'#00e5ff'},vex:{name:'Vex Phantom',color:'#ff2ea6'},orbit:{name:'Orbit Bot',color:'#a3e635'},sol:{name:'Sol Knight',color:'#fbbf24'}};
function base(o){return Object.assign({id:'game-'+Date.now().toString(36),name:'Untitled Game',template:'runner',theme:'neon',hero:'nova',gravity:0.65,speed:5,jump:13,enemyCount:5,enemySpeed:1.6,coinCount:18,health:3,timeLimit:90,winScore:500,difficulty:'normal',doubleJump:true,shield:false,boss:false,night:false,hardcore:false,accent:'#00e5ff',layout:[],createdAt:new Date().toISOString()},o||{});}
const TEMPLATES=[
 base({id:'tpl-runner',name:'Neon Runner',template:'runner',theme:'neon',enemyCount:6,coinCount:22,winScore:600}),
 base({id:'tpl-arena',name:'Arena Shooter',template:'arena',theme:'space',enemyCount:9,enemySpeed:2,health:4,winScore:800,shield:true}),
 base({id:'tpl-quest',name:'Coin Quest',template:'quest',theme:'forest',gravity:0.55,enemyCount:4,coinCount:36,winScore:900,timeLimit:120}),
 base({id:'tpl-survival',name:'Survival Waves',template:'survival',theme:'desert',enemyCount:12,enemySpeed:2.2,health:5,winScore:1000,boss:true,hardcore:false}),
 base({id:'tpl-racing',name:'Racing Dodge',template:'racing',theme:'racing',gravity:0.4,speed:7,enemyCount:8,coinCount:16,winScore:700,timeLimit:75})
];
function clamp(v,a,b){v=Number(v);if(!isFinite(v))v=a;return Math.min(b,Math.max(a,v));}
function sanitize(c){c=base(c||{});c.name=String(c.name||'Untitled Game').slice(0,48);if(!THEMES[c.theme])c.theme='neon';if(!HEROES[c.hero])c.hero='nova';
 c.gravity=clamp(c.gravity,0.2,1.4);c.speed=clamp(c.speed,2,10);c.jump=clamp(c.jump,7,20);c.enemyCount=Math.round(clamp(c.enemyCount,0,24));c.enemySpeed=clamp(c.enemySpeed,0.4,4);c.coinCount=Math.round(clamp(c.coinCount,0,60));c.health=Math.round(clamp(c.health,1,9));c.timeLimit=Math.round(clamp(c.timeLimit,30,300));c.winScore=Math.round(clamp(c.winScore,100,5000));
 ['doubleJump','shield','boss','night','hardcore'].forEach(k=>c[k]=!!c[k]);if(!/^#[0-9a-f]{6}$/i.test(c.accent))c.accent='#00e5ff';
 c.layout=Array.isArray(c.layout)?c.layout.filter(x=>/^\d{1,2}:\d$/.test(x)).slice(0,96):[];return c;}
function balance(c){c=sanitize(c);let score=50;const warnings=[],fixes=[];
 const threat=c.enemyCount*c.enemySpeed*(c.hardcore?1.5:1)+(c.boss?14:0);const support=c.health*7+(c.shield?9:0)+(c.doubleJump?5:0);const reward=c.coinCount*25+ c.enemyCount*60;
 score+=Math.round((threat-support)*0.9);
 if(threat>34){warnings.push('Enemy pressure is very high for the health you gave the player.');fixes.push({label:'Reduce enemies to 8',patch:{enemyCount:8}});}
 if(c.health<=1&&c.enemyCount>5){warnings.push('One-hit health with many enemies will frustrate most players.');fixes.push({label:'Give 3 health',patch:{health:3}});}
 if(c.winScore>reward){warnings.push('Win score may be unreachable: coins and enemies do not provide enough points.');fixes.push({label:'Set reachable win score',patch:{winScore:Math.max(100,Math.floor(reward*0.75/50)*50)}});}
 if(c.timeLimit<45&&c.coinCount>28){warnings.push('Too many coins for a short timer.');fixes.push({label:'Extend time to 90s',patch:{timeLimit:90}});}
 if(c.gravity>1.05&&c.jump<10){warnings.push('Heavy gravity with weak jump makes platforms hard to reach.');fixes.push({label:'Raise jump power',patch:{jump:14}});}
 if(c.enemyCount===0&&c.template!=='quest'){warnings.push('No enemies means no tension. Add a few or make it a pure coin quest.');fixes.push({label:'Add 5 enemies',patch:{enemyCount:5}});}
 score=clamp(score,0,100);const label=score<35?'Too easy':score<62?'Balanced':score<80?'Challenging':'Brutal';
 if(!warnings.length)warnings.push('Balance looks healthy. Playtest once, then tune one slider at a time.');
 return{score,label,threat:Math.round(threat),support,reward,warnings,fixes};}
function encode(c){const s=JSON.stringify(sanitize(c));const b=typeof Buffer!=='undefined'?Buffer.from(s,'utf8').toString('base64'):btoa(unescape(encodeURIComponent(s)));return b.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function decode(code){try{code=String(code||'').trim().replace(/^.*#g=/,'');code=code.replace(/-/g,'+').replace(/_/g,'/');while(code.length%4)code+='=';const s=typeof Buffer!=='undefined'?Buffer.from(code,'base64').toString('utf8'):decodeURIComponent(escape(atob(code)));return sanitize(JSON.parse(s));}catch(e){return null;}}
function guide(c){const b=balance(c);return[
 {title:'1 · Pick a fantasy',text:'Your template is the promise. Runner = speed, Arena = combat, Quest = collection, Survival = pressure, Racing = reflex.'},
 {title:'2 · Tune the feel',text:'Gravity '+c.gravity+', speed '+c.speed+', jump '+c.jump+'. Change one, play 20 seconds, change again.'},
 {title:'3 · Set your rules',text:'Double jump, shield, boss, night and hardcore are your laws. Rules make a game yours.'},
 {title:'4 · Paint the level',text:'Click grid cells to place platforms. Leave breathing room before hard sections.'},
 {title:'5 · Balance check',text:'Current rating: '+b.label+' ('+b.score+'/100). '+b.warnings[0]},
 {title:'6 · Deploy',text:'Save to My Games, copy the share link, or export a standalone HTML file anyone can open.'}];}
return{THEMES,HEROES,TEMPLATES,base,sanitize,balance,encode,decode,guide,clamp};
});
