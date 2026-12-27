(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;root.PlayForgeEngine=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
/* ================= Core game config ================= */
const THEMES={
 neon:{name:'Neon City',icon:'🏙️',sky:['#070812','#141033','#2a0f45'],far:'#17123d',mid:'#24165c',ground:'#0d0b26',accent:'#00e5ff',accent2:'#ff2ea6',coin:'#ffd166'},
 desert:{name:'Cyber Desert',icon:'🌵',sky:['#160b2e','#4a154b','#b23a48'],far:'#5c2140',mid:'#8a3b3a',ground:'#2b1220',accent:'#ffb347',accent2:'#ff5e78',coin:'#ffe66d'},
 forest:{name:'Mystic Forest',icon:'🌲',sky:['#04150f','#0a2e22','#14532d'],far:'#0b2f26',mid:'#14532d',ground:'#071a12',accent:'#7CFFB2',accent2:'#c084fc',coin:'#fde68a'},
 space:{name:'Space Station',icon:'🚀',sky:['#020617','#0f172a','#1e293b'],far:'#111827',mid:'#1f2937',ground:'#0b1120',accent:'#38bdf8',accent2:'#f472b6',coin:'#facc15'},
 racing:{name:'Racing Highway',icon:'🏎️',sky:['#09090f','#1c1033','#3b0764'],far:'#1e1b4b',mid:'#312e81',ground:'#111827',accent:'#f43f5e',accent2:'#22d3ee',coin:'#fbbf24'}
};
const HEROES={
 nova:{name:'Nova Runner',icon:'🦸',color:'#00e5ff'},
 vex:{name:'Vex Phantom',icon:'🥷',color:'#ff2ea6'},
 orbit:{name:'Orbit Bot',icon:'🤖',color:'#a3e635'},
 sol:{name:'Sol Knight',icon:'⚔️',color:'#fbbf24'}
};
function base(o){return Object.assign({id:'game-'+Date.now().toString(36),name:'Untitled Game',template:'runner',theme:'neon',hero:'nova',gravity:0.65,speed:5,jump:13,enemyCount:5,enemySpeed:1.6,coinCount:18,health:3,timeLimit:90,winScore:500,difficulty:'normal',doubleJump:true,shield:false,boss:false,night:false,hardcore:false,accent:'#00e5ff',layout:[],createdAt:new Date().toISOString()},o||{});}
const TEMPLATES=[
 base({id:'tpl-runner',name:'Neon Runner',template:'runner',theme:'neon',enemyCount:6,coinCount:22,winScore:600}),
 base({id:'tpl-arena',name:'Arena Shooter',template:'arena',theme:'space',enemyCount:9,enemySpeed:2,health:4,winScore:800,shield:true}),
 base({id:'tpl-quest',name:'Coin Quest',template:'quest',theme:'forest',gravity:0.55,enemyCount:4,coinCount:36,winScore:900,timeLimit:120}),
 base({id:'tpl-survival',name:'Survival Waves',template:'survival',theme:'desert',enemyCount:12,enemySpeed:2.2,health:5,winScore:1000,boss:true}),
 base({id:'tpl-racing',name:'Racing Dodge',template:'racing',theme:'racing',gravity:0.4,speed:7,enemyCount:8,coinCount:16,winScore:700,timeLimit:75})
];
function clamp(v,a,b){v=Number(v);if(!isFinite(v))v=a;return Math.min(b,Math.max(a,v));}
function sanitize(c){c=base(c||{});c.name=String(c.name||'Untitled Game').slice(0,48);
 if(!THEMES[c.theme])c.theme='neon';if(!HEROES[c.hero])c.hero='nova';
 if(!['runner','arena','quest','survival','racing'].includes(c.template))c.template='runner';
 c.gravity=clamp(c.gravity,0.2,1.4);c.speed=clamp(c.speed,2,10);c.jump=clamp(c.jump,7,20);
 c.enemyCount=Math.round(clamp(c.enemyCount,0,24));c.enemySpeed=clamp(c.enemySpeed,0.4,4);
 c.coinCount=Math.round(clamp(c.coinCount,0,60));c.health=Math.round(clamp(c.health,1,9));
 c.timeLimit=Math.round(clamp(c.timeLimit,30,300));c.winScore=Math.round(clamp(c.winScore,100,5000));
 ['doubleJump','shield','boss','night','hardcore'].forEach(k=>c[k]=!!c[k]);
 if(!/^#[0-9a-f]{6}$/i.test(c.accent))c.accent='#00e5ff';
 c.layout=Array.isArray(c.layout)?c.layout.filter(x=>/^\d{1,2}:\d$/.test(x)).slice(0,96):[];
 return c;}
function balance(c){c=sanitize(c);let score=50;const warnings=[],fixes=[];
 const threat=c.enemyCount*c.enemySpeed*(c.hardcore?1.5:1)+(c.boss?14:0);
 const support=c.health*7+(c.shield?9:0)+(c.doubleJump?5:0);
 const reward=c.coinCount*25+c.enemyCount*60;
 score+=Math.round((threat-support)*0.9);
 if(threat>34){warnings.push('Enemy pressure is very high for the health you gave the player.');fixes.push({label:'Reduce enemies to 8',patch:{enemyCount:8}});}
 if(c.health<=1&&c.enemyCount>5){warnings.push('One-hit health with many enemies will frustrate most players.');fixes.push({label:'Give 3 health',patch:{health:3}});}
 if(c.winScore>reward){warnings.push('Win score may be unreachable: coins and enemies do not provide enough points.');fixes.push({label:'Set reachable win score',patch:{winScore:Math.max(100,Math.floor(reward*0.75/50)*50)}});}
 if(c.timeLimit<45&&c.coinCount>28){warnings.push('Too many coins for a short timer.');fixes.push({label:'Extend time to 90s',patch:{timeLimit:90}});}
 if(c.gravity>1.05&&c.jump<10){warnings.push('Heavy gravity with weak jump makes platforms hard to reach.');fixes.push({label:'Raise jump power',patch:{jump:14}});}
 if(c.enemyCount===0&&c.template!=='quest'){warnings.push('No enemies means no tension. Add a few or make it a pure coin quest.');fixes.push({label:'Add 5 enemies',patch:{enemyCount:5}});}
 score=clamp(score,0,100);
 const label=score<35?'Too easy':score<62?'Balanced':score<80?'Challenging':'Brutal';
 if(!warnings.length)warnings.push('Balance looks healthy. Playtest once, then tune one slider at a time.');
 return{score,label,threat:Math.round(threat),support,reward,warnings,fixes};}
function encode(c){const s=JSON.stringify(sanitize(c));
 const b=typeof Buffer!=='undefined'?Buffer.from(s,'utf8').toString('base64'):btoa(unescape(encodeURIComponent(s)));
 return b.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function decode(code){try{code=String(code||'').trim().replace(/^.*#g=/,'');
 code=code.replace(/-/g,'+').replace(/_/g,'/');while(code.length%4)code+='=';
 const s=typeof Buffer!=='undefined'?Buffer.from(code,'base64').toString('utf8'):decodeURIComponent(escape(atob(code)));
 return sanitize(JSON.parse(s));}catch(e){return null;}}
function guide(c){const b=balance(c);return[
 {title:'1 · Pick a fantasy',text:'Runner = speed, Arena = combat, Quest = collection, Survival = pressure, Racing = reflex.'},
 {title:'2 · Tune the feel',text:'Gravity '+c.gravity+', speed '+c.speed+', jump '+c.jump+'. Change one, play 20 seconds, change again.'},
 {title:'3 · Set your rules',text:'Double jump, shield, boss, night and hardcore are your laws. Rules make a game yours.'},
 {title:'4 · Paint the level',text:'Tap grid cells to place platforms. Leave breathing room before hard sections.'},
 {title:'5 · Balance check',text:'Current rating: '+b.label+' ('+b.score+'/100). '+b.warnings[0]},
 {title:'6 · Deploy',text:'Save to My Games, copy the share link, or export a standalone HTML file anyone can open.'}];}

/* ================= Global i18n: age-free, icon-first ================= */
/* Simple words only. Icons carry meaning; words support. RTL for ar/ur. */
const LANGS={
 en:{name:'English',dir:'ltr',voice:'en-US'},
 hi:{name:'हिंदी',dir:'ltr',voice:'hi-IN'},
 es:{name:'Español',dir:'ltr',voice:'es-ES'},
 fr:{name:'Français',dir:'ltr',voice:'fr-FR'},
 ar:{name:'العربية',dir:'rtl',voice:'ar-SA'},
 pt:{name:'Português',dir:'ltr',voice:'pt-BR'},
 bn:{name:'বাংলা',dir:'ltr',voice:'bn-IN'},
 ur:{name:'اردو',dir:'rtl',voice:'ur-PK'},
 zh:{name:'中文',dir:'ltr',voice:'zh-CN'}
};
const I18N={
en:{tagline:'Make a game. Play it. Share it.',easy:'Easy',pro:'Pro',listen:'Listen',step1:'1 · Pick a world',step2:'2 · Pick a hero',step3:'3 · Press play',play:'▶ PLAY MY GAME',makeAI:'🤖 AI, make my game',ideaPh:'Say your idea… e.g. forest game, many coins, big boss',askBrain:'🧠 Ask Game Brain',askPh:'Ask… e.g. how to make game not too hard?',templates:'Ready games',studio:'Creator Studio',myGames:'My games',save:'💾 Save',share:'🔗 Share link',export:'⬇ Export game',start:'▶ Start',pause:'⏸ Pause',world:'World',hero:'Hero',score:'Score',ready:'Ready',noLogin:'No login. Free to play and make. Works in every country.',voiceSteps:'Tap a world picture. Tap a hero picture. Then press the big play button.'},
hi:{tagline:'गेम बनाओ। खेलो। सबको भेजो।',easy:'आसान',pro:'प्रो',listen:'सुनो',step1:'1 · दुनिया चुनो',step2:'2 · हीरो चुनो',step3:'3 · खेल शुरू करो',play:'▶ मेरा गेम खेलो',makeAI:'🤖 AI, मेरा गेम बनाओ',ideaPh:'अपना आइडिया बोलो… जैसे जंगल गेम, बहुत सिक्के, बड़ा बॉस',askBrain:'🧠 गेम ब्रेन से पूछो',askPh:'पूछो… जैसे गेम ज़्यादा कठिन न हो, कैसे?',templates:'तैयार गेम',studio:'क्रिएटर स्टूडियो',myGames:'मेरे गेम',save:'💾 सेव करो',share:'🔗 लिंक भेजो',export:'⬇ गेम डाउनलोड',start:'▶ शुरू',pause:'⏸ रुको',world:'दुनिया',hero:'हीरो',score:'स्कोर',ready:'तैयार',noLogin:'लॉगिन नहीं चाहिए। खेलना और बनाना मुफ़्त है। हर देश में चलता है।',voiceSteps:'दुनिया की तस्वीर दबाओ। हीरो की तस्वीर दबाओ। फिर बड़ा खेल बटन दबाओ।'},
es:{tagline:'Crea un juego. Juégalo. Compártelo.',easy:'Fácil',pro:'Pro',listen:'Escuchar',step1:'1 · Elige un mundo',step2:'2 · Elige un héroe',step3:'3 · Pulsa jugar',play:'▶ JUGAR MI JUEGO',makeAI:'🤖 IA, crea mi juego',ideaPh:'Di tu idea… ej. juego de bosque, muchas monedas, jefe grande',askBrain:'🧠 Pregunta al Cerebro',askPh:'Pregunta… ej. ¿cómo no hacerlo muy difícil?',templates:'Juegos listos',studio:'Estudio Creador',myGames:'Mis juegos',save:'💾 Guardar',share:'🔗 Compartir enlace',export:'⬇ Exportar juego',start:'▶ Empezar',pause:'⏸ Pausa',world:'Mundo',hero:'Héroe',score:'Puntos',ready:'Listo',noLogin:'Sin cuenta. Gratis para jugar y crear. Funciona en todo el mundo.',voiceSteps:'Toca la imagen de un mundo. Toca un héroe. Luego pulsa el botón grande de jugar.'},
fr:{tagline:'Crée un jeu. Joue. Partage.',easy:'Facile',pro:'Pro',listen:'Écouter',step1:'1 · Choisis un monde',step2:'2 · Choisis un héros',step3:'3 · Appuie sur jouer',play:'▶ JOUER MON JEU',makeAI:'🤖 IA, crée mon jeu',ideaPh:'Dis ton idée… ex. jeu de forêt, beaucoup de pièces, grand boss',askBrain:'🧠 Demande au Cerveau',askPh:'Demande… ex. comment ne pas le rendre trop dur ?',templates:'Jeux prêts',studio:'Studio Créateur',myGames:'Mes jeux',save:'💾 Sauver',share:'🔗 Partager le lien',export:'⬇ Exporter le jeu',start:'▶ Commencer',pause:'⏸ Pause',world:'Monde',hero:'Héros',score:'Score',ready:'Prêt',noLogin:'Sans compte. Gratuit pour jouer et créer. Partout dans le monde.',voiceSteps:'Touche une image de monde. Touche un héros. Puis appuie sur le grand bouton jouer.'},
ar:{tagline:'اصنع لعبة. العبها. شاركها.',easy:'سهل',pro:'محترف',listen:'استمع',step1:'١ · اختر عالمًا',step2:'٢ · اختر بطلًا',step3:'٣ · اضغط العب',play:'▶ العب لعبتي',makeAI:'🤖 يا ذكاء، اصنع لعبتي',ideaPh:'قل فكرتك… مثال: لعبة غابة، عملات كثيرة، وحش كبير',askBrain:'🧠 اسأل عقل اللعبة',askPh:'اسأل… مثال: كيف لا تكون اللعبة صعبة جدًا؟',templates:'ألعاب جاهزة',studio:'استوديو الصانع',myGames:'ألعابي',save:'💾 احفظ',share:'🔗 شارك الرابط',export:'⬇ صدّر اللعبة',start:'▶ ابدأ',pause:'⏸ توقف',world:'العالم',hero:'البطل',score:'النقاط',ready:'جاهز',noLogin:'بدون حساب. اللعب والصنع مجانًا. يعمل في كل بلد.',voiceSteps:'اضغط صورة عالم. اضغط صورة بطل. ثم اضغط زر اللعب الكبير.'},
pt:{tagline:'Crie um jogo. Jogue. Partilhe.',easy:'Fácil',pro:'Pro',listen:'Ouvir',step1:'1 · Escolha um mundo',step2:'2 · Escolha um herói',step3:'3 · Carregue em jogar',play:'▶ JOGAR O MEU JOGO',makeAI:'🤖 IA, cria o meu jogo',ideaPh:'Diga a sua ideia… ex. jogo de floresta, muitas moedas, chefão',askBrain:'🧠 Perguntar ao Cérebro',askPh:'Pergunte… ex. como não ficar muito difícil?',templates:'Jogos prontos',studio:'Estúdio Criador',myGames:'Os meus jogos',save:'💾 Guardar',share:'🔗 Partilhar link',export:'⬇ Exportar jogo',start:'▶ Começar',pause:'⏸ Pausa',world:'Mundo',hero:'Herói',score:'Pontos',ready:'Pronto',noLogin:'Sem conta. Grátis para jogar e criar. Funciona em todo o mundo.',voiceSteps:'Toque numa imagem de mundo. Toque num herói. Depois carregue no botão grande de jogar.'},
bn:{tagline:'গেম বানাও। খেলো। সবাইকে পাঠাও।',easy:'সহজ',pro:'প্রো',listen:'শোনো',step1:'১ · দুনিয়া বেছে নাও',step2:'২ · হিরো বেছে নাও',step3:'৩ · খেলা শুরু করো',play:'▶ আমার গেম খেলো',makeAI:'🤖 AI, আমার গেম বানাও',ideaPh:'তোমার আইডিয়া বলো… যেমন বনের গেম, অনেক কয়েন, বড় বস',askBrain:'🧠 গেম ব্রেনকে জিজ্ঞেস করো',askPh:'জিজ্ঞেস করো… যেমন গেম বেশি কঠিন না হয় কীভাবে?',templates:'তৈরি গেম',studio:'ক্রিয়েটর স্টুডিও',myGames:'আমার গেম',save:'💾 সেভ করো',share:'🔗 লিংক পাঠাও',export:'⬇ গেম ডাউনলোড',start:'▶ শুরু',pause:'⏸ থামো',world:'দুনিয়া',hero:'হিরো',score:'স্কোর',ready:'তৈরি',noLogin:'লগইন লাগবে না। খেলা ও বানানো ফ্রি। সব দেশে চলে।',voiceSteps:'দুনিয়ার ছবি চাপো। হিরোর ছবি চাপো। তারপর বড় খেলার বোতাম চাপো।'},
ur:{tagline:'گیم بناؤ۔ کھیلو۔ سب کو بھیجو۔',easy:'آسان',pro:'پرو',listen:'سنو',step1:'۱ · دنیا چنو',step2:'۲ · ہیرو چنو',step3:'۳ · کھیل شروع کرو',play:'▶ میرا گیم کھیلو',makeAI:'🤖 AI، میرا گیم بناؤ',ideaPh:'اپنا خیال بولو… جیسے جنگل گیم، بہت سکے، بڑا باس',askBrain:'🧠 گیم برین سے پوچھو',askPh:'پوچھو… جیسے گیم زیادہ مشکل نہ ہو، کیسے؟',templates:'تیار گیمز',studio:'کریئیٹر اسٹوڈیو',myGames:'میرے گیمز',save:'💾 محفوظ کرو',share:'🔗 لنک بھیجو',export:'⬇ گیم ڈاؤن لوڈ',start:'▶ شروع',pause:'⏸ رکو',world:'دنیا',hero:'ہیرو',score:'اسکور',ready:'تیار',noLogin:'لاگ ان نہیں چاہیے۔ کھیلنا اور بنانا مفت ہے۔ ہر ملک میں چلتا ہے۔',voiceSteps:'دنیا کی تصویر دباؤ۔ ہیرو کی تصویر دباؤ۔ پھر بڑا کھیل بٹن دباؤ۔'},
zh:{tagline:'做游戏。玩游戏。分享游戏。',easy:'简单',pro:'专业',listen:'听一听',step1:'1 · 选一个世界',step2:'2 · 选一个英雄',step3:'3 · 按开始玩',play:'▶ 玩我的游戏',makeAI:'🤖 AI，帮我做游戏',ideaPh:'说出你的想法…比如森林游戏，很多金币，大老板',askBrain:'🧠 问游戏大脑',askPh:'问一问…比如怎样不要太难？',templates:'现成的游戏',studio:'创作工作室',myGames:'我的游戏',save:'💾 保存',share:'🔗 分享链接',export:'⬇ 导出游戏',start:'▶ 开始',pause:'⏸ 暂停',world:'世界',hero:'英雄',score:'分数',ready:'准备好',noLogin:'不用登录。免费玩，免费做。全世界都能用。',voiceSteps:'点一个世界图片。点一个英雄图片。然后按大大的开始按钮。'}
};
function t(lang,key){return (I18N[lang]&&I18N[lang][key])||I18N.en[key]||key;}

/* ================= AI Co-Creator: local idea parser ================= */
/* Honest scope: this is a local smart parser, not a cloud LLM.
   Other AI (ChatGPT/Gemini/Claude/any LLM) connects via export-prompt /
   import-JSON, or an optional user-supplied API endpoint pressed by user. */
const IDEA_RULES=[
 [/forest|jungle|tree|जंगल|वन|bosque|forêt|floresta|غابة|বন|جنگل|森林/i,{theme:'forest',template:'quest'}],
 [/desert|sand|रेगिस्तान|desierto|désert|deserto|صحراء|মরু|صحرا|沙漠/i,{theme:'desert',template:'survival'}],
 [/space|rocket|alien|moon|अंतरिक्ष|espacio|espace|espaço|فضاء|মহাকাশ|خلا|太空|宇宙/i,{theme:'space',template:'arena'}],
 [/race|racing|car|highway|रेस|गाड़ी|carrera|course|corrida|سباق|রেস|ریس|赛车|汽车/i,{theme:'racing',template:'racing'}],
 [/city|neon|शहर|ciudad|ville|cidade|مدينة|শহর|شہر|城市/i,{theme:'neon',template:'runner'}],
 [/shoot|gun|fight|war|गोली|लड़ाई|dispara|tire|atira|أطلق|গুলি|گولی|射击/i,{template:'arena',shield:true}],
 [/coin quest|treasure hunt|खज़ाना|金币任务/i,{template:'quest',coinCount:36}],
 [/coin|treasure|gold|सिक्क|moneda|pièce|moeda|عملة|কয়েন|سکہ|金币|宝藏/i,{coinCount:36}],
 [/surviv|wave|zombie|बचो|sobreviv|survie|sobreviv|نجاة|বাঁচ|بچ|生存/i,{template:'survival',enemyCount:12}],
 [/boss|big monster|dragon|बॉस|राक्षस|jefe|chef|chefão|وحش|বস|باس|老板|怪兽/i,{boss:true,enemyCount:8}],
 [/night|dark|रात|noche|nuit|noite|ليل|রাত|رات|夜/i,{night:true}],
 [/shield|protect|ढाल|escudo|bouclier|escudo|درع|ঢাল|ڈھال|盾/i,{shield:true}],
 [/double jump|दो कूद|doble salto|double saut|salto duplo|قفز مزدوج|দুই লাফ|دو چھلانگ|二段跳/i,{doubleJump:true}],
 [/hard|difficult|कठिन|difícil|difficile|difícil|صعب|কঠিন|مشکل|难/i,{difficulty:'hard',enemyCount:12,enemySpeed:2.4,health:3,hardcore:true}],
 [/easy|simple|for kids|आसान|बच्च|fácil|facile|fácil|سهل|সহজ|آسان|简单|孩子/i,{difficulty:'easy',enemyCount:3,enemySpeed:1,health:5,coinCount:24,winScore:400}],
 [/fast|speed|तेज़|rápido|rapide|rápido|سريع|দ্রুত|تیز|快/i,{speed:8,enemySpeed:2.2}],
 [/slow|calm|धीरे|lento|lent|lento|بطيء|ধীর|آہستہ|慢/i,{speed:3.5,enemySpeed:0.8}],
 [/robot|रोबोट|robot|robot|robô|روبوت|রোবট|روبوٹ|机器人/i,{hero:'orbit'}],
 [/ninja|निंजा|ninja|ninja|ninja|نينجا|নিনজা|ننجا|忍者/i,{hero:'vex'}],
 [/knight|sword|तलवार|caballero|chevalier|cavaleiro|فارس|নাইট|نائٹ|骑士/i,{hero:'sol'}]
];
function parseIdea(text,current){
 const s=String(text||'');const cfg=sanitize(Object.assign({},current||TEMPLATES[0]));const why=[];
 cfg.id='game-'+Date.now().toString(36);
 IDEA_RULES.forEach(([re,patch])=>{if(re.test(s)){Object.assign(cfg,patch);
   why.push(Object.keys(patch).join(', ')+' ← “'+(s.match(re)||[''])[0]+'”');}});
 const num=(re,key,label)=>{const m=s.match(re);if(m){cfg[key]=Number(m[1]);why.push(label+' = '+m[1]);}};
 num(/(\d{1,2})\s*(enemies|enemy|दुश्मन|enemigos|ennemis|inimigos|أعداء|শত্রু|دشمن|敌人)/i,'enemyCount','enemies');
 num(/(\d{1,2})\s*(coins?|सिक्के|monedas|pièces|moedas|عملات|কয়েন|سکے|金币)/i,'coinCount','coins');
 num(/(\d)\s*(health|lives|life|जान|vidas|vies|vidas|قلوب|জীবন|جان|命)/i,'health','health');
 num(/(\d{2,3})\s*(seconds?|sec|सेकंड|segundos|secondes|segundos|ثانية|সেকেন্ড|سیکنڈ|秒)/i,'timeLimit','time');
 const named=s.match(/(?:called|named|name it|नाम)\s+["“']?([A-Za-z0-9 ]{2,32})["”']?/i);
 if(named)cfg.name=named[1].trim();
 else if(s.trim())cfg.name=(THEMES[cfg.theme].name+' '+({runner:'Run',arena:'Arena',quest:'Quest',survival:'Survival',racing:'Race'}[cfg.template])).slice(0,48);
 cfg.accent=THEMES[cfg.theme].accent;
 const out=sanitize(cfg);
 return{config:out,why:why.length?why:['No keywords matched, so a balanced starter game was made. Try: forest, coins, boss, easy.'],
   balance:balance(out)};}
const CONFIG_SCHEMA={name:'string',template:'runner|arena|quest|survival|racing',
 theme:'neon|desert|forest|space|racing',hero:'nova|vex|orbit|sol',
 gravity:'0.2-1.4',speed:'2-10',jump:'7-20',enemyCount:'0-24',enemySpeed:'0.4-4',
 coinCount:'0-60',health:'1-9',timeLimit:'30-300',winScore:'100-5000',
 doubleJump:'boolean',shield:'boolean',boss:'boolean',night:'boolean',hardcore:'boolean',
 accent:'#rrggbb',layout:'array of "x:y" platform cells, x 0-15, y 0-5'};
function exportPrompt(idea,current){
 return 'You are a game designer for PLAYFORGE, a no-code game studio for ages 5 to 110, including people who never went to school.\n'+
 'Create ONE fun, fair, playable game from this idea: "'+String(idea||'a fun game for everyone')+'"\n'+
 'Current game: '+JSON.stringify(sanitize(current||TEMPLATES[0]))+'\n'+
 'Return ONLY one JSON object, no explanation, with these fields:\n'+
 JSON.stringify(CONFIG_SCHEMA,null,2)+'\n'+
 'Make winScore reachable: coins give 25 points, enemies give 100. Keep it kind for beginners unless the idea asks for hard.';}
function importAIConfig(text){
 try{const s=String(text||'');
  const m=s.match(/```(?:json)?\s*([\s\S]*?)```/)||s.match(/(\{[\s\S]*\})/);
  if(!m)return null;
  const obj=JSON.parse(m[1]);
  return sanitize(obj.config||obj.game||obj);
 }catch(e){return null;}}
/* ================= RAG Game Brain: local knowledge base ================= */
/* Current: local retrieval over built-in + user-added guides, with sources.
   Roadmap (honest): hosted embeddings + many LLMs answering over millions
   of creator games/guides. Export JSONL below is the training-data bridge. */
const KB=[
 {id:'kb-easy',section:'Beginners',title:'Make a game anyone can play',tags:'easy beginner kids old age simple first game आसान',text:'Start with 3 enemies, 5 health, many coins and a low win score. One clear goal beats ten rules. If a 5-year-old and a 100-year-old can both start in 10 seconds, the design is right.'},
 {id:'kb-hard',section:'Balance',title:'Not too hard, not too easy',tags:'hard difficult balance fair frustrate कठिन',text:'Enemy pressure should grow slowly. Give health before you add enemies. A good first level is won by most players on the second try, not the tenth.'},
 {id:'kb-coins',section:'Balance',title:'Coins and win score',tags:'coin score win points reachable सिक्के',text:'Each coin gives 25 points and each enemy 100. Set win score below the total available, about 75 percent, so winning feels earned but possible.'},
 {id:'kb-boss',section:'Rules',title:'Boss fights',tags:'boss monster dragon final बॉस',text:'A boss is a promise: warn the player, give health or a shield before it, and make the reward big. One boss plus few small enemies is fairer than a boss plus a crowd.'},
 {id:'kb-jump',section:'Feel',title:'Jump and gravity feel',tags:'jump gravity platform float heavy कूद',text:'Low gravity feels floaty and kind. High gravity feels heavy and fast. If platforms feel unreachable, raise jump power before lowering gravity. Double jump forgives mistakes.'},
 {id:'kb-level',section:'Level design',title:'Painting a good level',tags:'level platform layout paint design',text:'Teach, then test: first platform easy, then a gap, then coins over danger. Leave breathing room after hard parts. Never hide the path.'},
 {id:'kb-story',section:'Story',title:'A tiny story makes it yours',tags:'story name hero world theme कहानी',text:'Name the hero, name the place, one sentence of why. "Mina saves the forest coins" is remembered. "Game 1" is forgotten.'},
 {id:'kb-share',section:'Deploy',title:'Share and deploy your game',tags:'share deploy publish link export send भेजो',text:'Press Share link: the link carries your exact rules and works in every country, no login. Export HTML makes a file you can send anywhere. Save keeps it in My Games on this device.'},
 {id:'kb-ai',section:'AI',title:'Make games with other AI',tags:'ai chatgpt gemini claude llm connect prompt import',text:'Copy the PlayForge prompt into ChatGPT, Gemini, Claude or any AI. Paste its JSON answer back into Import AI answer. Or add your own API endpoint and key; nothing is sent until you press Connect.'},
 {id:'kb-rag',section:'AI',title:'How Game Brain learns',tags:'rag train llm knowledge brain learn data',text:'Game Brain searches built-in guides plus guides you add, and answers with sources. Export training JSONL to build a dataset of games and guides for future LLM fine-tuning and hosted RAG over millions of creators.'},
 {id:'kb-voice',section:'Access',title:'No school, no problem',tags:'voice listen read speak language hindi access age old',text:'Pictures first, words second. Tap Listen and the steps are spoken. Pick world, pick hero, press play: three taps, no reading needed, ages 5 to 110.'},
 {id:'kb-mobile',section:'Access',title:'Phones and slow internet',tags:'mobile phone offline slow data pwa',text:'PlayForge is one small page, works on phones with big touch buttons, and can be installed/offline-cached as a PWA. Share links are short and need no account.'},
 {id:'kb-rules',section:'Rules',title:'Your rules, your laws',tags:'rules shield night hardcore double jump नियम',text:'Shield forgives one hit. Night changes mood. Hardcore doubles damage for experts. Rules are identity: pick two that define your game, not all five at once.'},
 {id:'kb-racing',section:'Templates',title:'Racing and reflex games',tags:'racing car dodge speed reflex रेस',text:'Racing is about reading ahead. Fewer, faster enemies beat many slow ones. Coins should pull the player into risk, not into walls.'},
 {id:'kb-survival',section:'Templates',title:'Survival waves',tags:'survival waves zombie pressure बचो',text:'Survival needs rest beats: wave, breathe, wave. Health and shield are pacing tools. Endless pressure with no rest makes players quit, not retry.'}
];
function tokens(s){return String(s||'').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w=>w.length>1);}
function ragSearch(question,extraDocs,limit){
 const docs=KB.concat(Array.isArray(extraDocs)?extraDocs:[]);
 const q=tokens(question);if(!q.length)return{answer:'Ask me about balance, boss, coins, sharing, AI or making it easy.',sources:[]};
 const scored=docs.map(d=>{
  const hay=(d.title+' '+d.section+' '+d.tags+' '+d.text).toLowerCase();
  let score=0;q.forEach(w=>{if(d.title.toLowerCase().includes(w))score+=4;
   if(d.tags.toLowerCase().includes(w))score+=3;if(hay.includes(w))score+=1;});
  return{doc:d,score};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
 const top=scored.slice(0,limit||3);
 if(!top.length)return{answer:'I do not know that yet. Add a guide below and I will learn it. Try asking about: easy, boss, coins, share, AI.',sources:[]};
 return{answer:top.map(x=>x.doc.text).join(' '),
  sources:top.map(x=>({id:x.doc.id,title:x.doc.title,section:x.doc.section,score:x.score}))};}
function trainingJSONL(games,extraDocs){
 const lines=[];
 (games||[]).forEach(g=>{const c=sanitize(g);
  lines.push(JSON.stringify({type:'game',input:'Make a '+c.template+' game in '+THEMES[c.theme].name+' called '+c.name,
   output:JSON.stringify(c)}));});
 KB.concat(extraDocs||[]).forEach(d=>{
  lines.push(JSON.stringify({type:'guide',input:d.title,output:d.text,source:d.id,section:d.section}));});
 return lines.join('\n')+'\n';}
const DEPLOY_STEPS=[
 '1 · Play it once yourself. Can a child start it in 10 seconds?',
 '2 · Press Save. It stays in My Games on this device.',
 '3 · Press Share link. Send it anywhere in the world. No login for players.',
 '4 · Or Export HTML and send the file on WhatsApp/email.',
 '5 · Ask other AI to improve it: copy prompt, paste JSON back.',
 '6 · Export training JSONL when you want Game Brain / an LLM to learn your style.'];
return{THEMES,HEROES,TEMPLATES,base,sanitize,balance,encode,decode,guide,clamp,
 LANGS,I18N,t,parseIdea,exportPrompt,importAIConfig,CONFIG_SCHEMA,
 KB,ragSearch,trainingJSONL,DEPLOY_STEPS};
});
