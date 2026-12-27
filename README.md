# PLAYFORGE — Make a game. Play it. Share it. Ages 5 to 110.

A no-code game creation studio for the **whole world**: people who never
attended school, kids, grandparents, every language, every country.
No login to play or create. Pictures first, words second, voice always.

## Age-free Easy mode (default)
Three taps, no reading needed:
1. 🖼️ Pick a world picture (Neon City, Cyber Desert, Mystic Forest,
   Space Station, Racing Highway)
2. 🦸 Pick a hero picture
3. ▶ Press the big PLAY button

Plus feeling buttons (😊 Easy · 🙂 Normal · 🔥 Hard · 👹 Boss),
🔊 voice guide that speaks the steps, and 🎤 speak-your-idea.
Pro mode keeps the full Creator Studio: sliders, rules, level painter, coach.

## Global access
- **9 languages**: English, हिंदी, Español, Français, العربية (RTL),
  Português, বাংলা, اردو (RTL), 中文 — icon-first UI keeps the barrier low
- **No login**, share links carry the exact game and work in every country
- **Low bandwidth / offline**: tiny self-contained page, installable PWA
  (`manifest.webmanifest` + `sw.js` service worker cache)
- Big type, 52px+ touch targets, aligned grid, mobile + desktop

## AI Co-Creator + Connect other AI
- Type or speak an idea in simple words → local smart parser builds the game
  (English + Hindi keywords and more, numbers like "10 enemies, 30 coins")
- **Connect other AI**: copy the PlayForge prompt into ChatGPT, Gemini,
  Claude or any LLM, paste its JSON answer back to import the game
- Optional: your own API endpoint/model/key (stored only in your browser,
  sent only to your endpoint, only when you press Connect)

## RAG Game Brain
Ask anything — answers are retrieved from built-in game-design guides plus
guides you add, with sources shown. Export **training JSONL** (your games +
guides) to build datasets for LLM fine-tuning / hosted RAG.

Honest scope: today the AI parser and RAG run **locally on your device**
(no fake cloud claims). Roadmap: hosted RAG over millions of creator games,
many LLMs creating together, AI level/art generation.

## Every genre + character portals
Genre = gameplay interaction, not setting. Setting is chosen separately.
**16 featured worlds**: hunting, shooting, girls fashion/makeup studio, brain
puzzle, knowledge quiz, racing, platform, survival horror, cooking, farming,
music rhythm, sports penalty, tower defence, city/shop sim, cards, drawing.
**Full taxonomy**: 10 major genres (Action, Action-Adventure, Adventure,
Puzzle, RPG, Simulation, Strategy, Sports, MMO-style, Creative & Life),
54 subgenres (FPS/TPS/hero/light-gun/shmup, fighting, beat-'em-up, stealth,
battle royale, breakout, logic/physics/programming/hidden-object/reveal/
tile-matching, action/CRPG/MMORPG-style/roguelike/tactical/sandbox RPG,
dungeon crawl, monster-taming…) — every subgenre maps to a playable engine
(32 engines), with library search, major-genre filters, subgenre shelves,
and a creator picker: genre + subgenre + setting + difficulty + seed.
**Character portals**: each genre has its own mascot hero on a world map;
clicking a character opens that game's own app shell — unique colours,
typography feel, HUD, controls, rules and creator tools — with Back to Hub.
AAA launcher UI: cinematic hero, cover-art shelves with hover lift, HUD nav.
MMO-style modes are honestly simulated locally (bots + feed), not real
multiplayer yet. Browser 2.5D, not GTA-level realism.

## Play + deploy
Plus the original 5 platform templates, 5 themes, rules (double jump, shield,
boss, night, hardcore), level painter, balance coach, keyboard + touch, HUD,
win/lose. Every genre game: score, win/lose, restart, difficulty/rules tools,
save to My Games, share link, export JSON.

## Run
```bash
cd ~/workspace/projects/playforge
python3 -m http.server 8000 --directory docs
# open http://localhost:8000
node --check docs/engine.js && node --check docs/genres.js && node --check docs/genre-app.js && node --check docs/app.js
node tests/engine.test.js && node tests/genres.test.js
```

## Honest limits
Rich 2.5D canvas, not GTA-level 3D realism. No accounts, multiplayer,
asset uploads or payments yet. Local AI/RAG, not hosted million-LLM yet —
connectors + JSONL export are the bridge.

## Roadmap
1. Hosted RAG + multi-LLM co-creation over millions of creator games
2. More languages, full voice creation, accessibility for every ability
3. Asset library, drag-and-drop editor, story/quest builder
4. Accounts, public gallery, creator profiles, marketplace
5. Multiplayer rooms, leaderboards, 3D forge, mobile publishing
