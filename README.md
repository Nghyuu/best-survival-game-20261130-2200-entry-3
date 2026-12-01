[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/Nghyuu/best-survival-game-20261130-2200-entry-3/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/Nghyuu/best-survival-game-20261130-2200-entry-3/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

# ❄ Frostbite Ridge — Arctic Mountain Survival

A lone mountaineer survives on a snowy ridge after a plane crash. Survive **3 nights** and
signal the rescue helicopter at **dawn on Day 4**.

## The game

- **Three meters** — health, hunger and warmth. Any meter at zero ends the run.
- **Day / night cycle** — warmth drains fast at night; the aurora dances overhead.
- **Gather** — chop pines for wood, pick cloudberries, collect pine branches and firewood.
- **Build** — campfire (5 wood) restores warmth, snow shelter / igloo (8 wood + 4 branches)
  protects you in blizzards, signal fire (10 wood + 5 branches) calls the helicopter.
- **Threats** — wolves stalk at dusk and bite; blizzard storms cut visibility and drain warmth.
- **Win** — light the signal fire and survive until the helicopter lands at dawn on Day 4.

## Controls

| Key | Action |
| --- | --- |
| WASD / Arrows | Move (or click anywhere to walk there) |
| E / click | Gather / chop what is nearby |
| Q | Eat cloudberries (+hunger) |
| B | Build campfire (5 wood) |
| V | Build snow shelter (8 wood + 4 branches) |
| G | Build signal fire (10 wood + 5 branches) |
| F | Stoke a nearby campfire (1 wood) |
| Space | Swing the axe at wolves |

## Play it

Open `game/index.html` in a desktop browser — no network, no build step, no install.
Or serve it locally: `node serve.ts` then open http://localhost:8080.

## Layout

- `game/index.html` — page, HUD, title / game-over screens
- `game/src/config.js` — every tunable number
- `game/src/random.js` — seeded RNG (mulberry32)
- `game/src/world.js` — ridge generation, day/night cycle
- `game/src/player.js` — movement, meters
- `game/src/gather.js` — chopping, picking, collecting
- `game/src/craft.js` — campfire, igloo, signal fire
- `game/src/threat.js` — wolves and blizzards
- `game/src/render.js` — canvas drawing: ridge, aurora, firelight, blizzard
- `game/src/audio.js` — WebAudio bleeps and howls (no audio files)
- `game/src/input.js` — keyboard, mouse, HUD buttons
- `game/src/shots.js` — deterministic `?shot=day|night|storm|dawn` demo scenes
- `game/src/main.js` — game state, loop, win / lose

## Entry program

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to
`$MAKEFUN_OUTPUT_DIR` and writes `dossier.json` with the vendored
`vendor/makefun-game.ts` library. License: MIT.
