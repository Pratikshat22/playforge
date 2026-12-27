# PLAYFORGE — Make. Play. Deploy your game.

A no-code game creation studio for people who have a game in their head but no coding team.
Pick a template, set your own rules, paint your level, play instantly, then deploy by share link or exported HTML file. A creator coach guides balance and design step by step.

## Why this can be big
Games are the most loved software on Earth, but making one still feels locked behind code, engines and studios. PlayForge removes the first wall: a beginner ships a playable game in minutes, shares it, gets players, then grows into deeper tools. Creator platforms win when creation is easy, distribution is built in, and every shared game recruits new creators.

## MVP features
- 5 playable templates: Platform Runner, Arena Shooter, Coin Quest, Survival Waves, Racing Dodge
- 5 world themes: Neon City, Cyber Desert, Mystic Forest, Space Station, Racing Highway
- Creator Studio: hero, colours, gravity, speed, jump, enemies, coins, health, timer, win score
- Your rules: double jump, shield, boss, night mode, hardcore
- Level painter grid for custom platforms
- Creator Coach: balance score, warnings, one-click fixes, 6-step guide
- Play mode: canvas 2.5D engine, parallax, particles, glow, animated hero/enemies, HUD, pause/restart, win/lose, keyboard + touch
- Deploy: save to My Games (local), share link/code encoding exact config in URL hash, import code, export standalone HTML

## Run
```bash
cd ~/workspace/projects/playforge
python3 -m http.server 8000 --directory docs
# open http://localhost:8000
node tests/engine.test.js
```

## Honest limits
This MVP is rich 2D/2.5D canvas, not GTA-level 3D realism. No accounts, multiplayer, asset uploads or payments yet. Share links carry the game config; exported HTML points back to PlayForge with the code embedded.

## Roadmap
1. Asset library: characters, enemies, music, backgrounds, sound effects
2. Drag-and-drop level editor, story/dialogue builder, quests and checkpoints
3. AI coach: generate levels, balance from playtests, suggest art direction
4. Accounts, public gallery, likes, comments, creator profiles
5. Multiplayer rooms and leaderboards
6. 3D forge: low-poly worlds, camera, physics, vehicles
7. Marketplace: sell templates/assets/games; mobile export to Android/iOS
