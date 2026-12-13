# Midnight Crumb — The Night Bakery

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/naipi11/midnight-bakery/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/naipi11/midnight-bakery/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

![Midnight Crumb — mid-combat at the night bakery](screenshots/1-cover.jpg)

You are the baker of the last lit stall in the night market. Hungry little
spirits drift in before dawn — feed them recipes from your **Recipe Book**, or
be eaten out of house and home. Nine lantern-lit stalls stand between you and
**The Hollow Feast**, a banquet with nobody at the table.

A complete, original roguelike deckbuilder: plain static files under `game/`,
no build step, no library, no network. Every spirit, recipe, sound and pixel
is drawn or synthesized in code (inline SVG art, WebAudio chimes).

## How to play

```sh
node serve.ts          # then open http://localhost:8080
# any static server works too — game/index.html is the whole game
```

- **Click a recipe card** to play it. Attacks ask you to click a spirit when
  several are hungry: raising a card draws an **aim arc** to the hovered
  spirit with an exact damage preview — ghost HP bar, combo note
  (Caramelized ×1.5, Sugar Rush) and a **LETHAL** marker when the hit
  finishes it. The badge above each spirit is its **intent** — plan your
  Plating around it.
- Each turn: **3 Oven Heat**, draw 5, discard your hand at end of turn. The
  Recipe Book reshuffles from the Crumb Bin when it runs out.
- Keyboard: `1`–`9` select/play a card, `Space`/`E` end turn, `D` Recipe
  Book, `M` mute, `Esc` cancel/close.
- Add `?seed=1234` to the URL to replay the exact same night. The seed is
  shown on the title screen; best-run stats persist in `localStorage`.

## What's inside

- **Branching map** — the Lantern Street as a midnight town: flour shops,
  a candy shop, market stalls, hearth houses and crooked lantern houses
  joined by cobblestone lanes, 9 stalls deep, ending at the clock-tower
  bakery. Battles, elites, the Night Market (buy recipes/charms, pay to
  forget a card), warm hearths (heal or upgrade) and story events.
- **38 recipe cards** — attacks, skills and powers across three rarities,
  every one upgradeable in gold ink. Card rewards offer a pick of three
  (or four, with the right charm) after every fight.
- **11 hungry spirits** — 8 regulars, 2 elites and The Hollow Feast, a
  giant three-tier caramel-lava cake whose cracked sugar shell opens into
  a glowing oven mouth, fought under a deep-blue rainy night. Each spirit
  has its own look, blurb and intent pattern.
- **13 kitchen charms** (relics) with real hooks: extra Heat, first-attack
  bonuses, shop discounts, a Pepper Mill that grinds on its own…
- **Seasonings** — Sugar Rush (+damage), Sour (deal 25% less), Caramelized
  (take 50% more), Jammed (draw fewer), plus Plating, exhaust, powers that
  tick every turn, and a seeded RNG driving the whole run.
- **Presentation** — layered bakery scene (shelves of jam jars, hanging
  lanterns, moonlit window, wooden counter), fanned hand with hover lift,
  glowing Oven Heat dial, card-flight animation, damage floaters, flour-puff
  particles, screen shake, and synthesized WebAudio (oven ding included).

## Layout

```
game/index.html      page shell + all CSS
game/src/data.js     38 cards, 11 spirits, 13 charms, 6 events
game/src/game.js     engine: map, combat, rewards, shop, rest, events
game/src/art.js      every illustration as inline SVG
game/src/audio.js    WebAudio-synthesized sound
game/src/rng.js      seeded mulberry32 RNG
game/src/shots.js    ?shot= scenes that stage real game states
game/src/main.js     renderer, input, particles, floaters
main.ts              hands the entry in (copies game/ + screenshots/, writes dossier.json)
serve.ts             tiny static server for local play
screenshots/         four 1280×720 renders of the game itself
```

## Handing in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
