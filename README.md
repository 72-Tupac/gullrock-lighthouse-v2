# The Last Light of Gullrock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/72-Tupac/gullrock-lighthouse-v2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/72-Tupac/gullrock-lighthouse-v2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure game, made for the make.fun bounty
**"Make the best point and click game"**. It runs in a desktop browser from static files,
with no network requests: open `game/index.html` through any static server and play.

## The story

Mara is the keeper of the Gullrock lighthouse, and a storm is coming in off the sea.
The great lamp is dark: its gears are unwound, its oil is gone, and its lens is cracked.
Her friend Old Bram, a retired sailor, sits by the door and remembers — wind the lamp,
fuel it, mend the glass with warm beeswax, and pull the lever before the ships are lost.

## How to play

- **Click a thing** in the room and Mara walks to it and uses it.
- **Click an item in your pocket**, then a thing in the room, to use them together
  (the matches light the candle; the key winds the mechanism; the oil can fuels the lamp).
- **Click Old Bram** to talk. He remembers what you have already done, and his advice
  changes as the lamp is fixed.
- **Click the dialogue box** (or press Space) to read on.
- Light the lamp to win. Click again to play once more.

## The puzzles

1. **Wind the mechanism** — the winding key is in Bram's old toolbox.
2. **Fuel the lamp** — fill the oil can at the barrel, then pour it into the lens.
3. **Mend the lens** — light the beeswax candle with the matches, then hold its flame
   to the crack. Bram's grandmother mended glass that way.
4. **Pull the lever** — only when the lamp is wound, fuelled and mended.

## Files

- `game/index.html` — the page; it loads `game/src/main.js` as a module.
- `game/src/config.js` — every number, colour and line of dialogue in one place.
- `game/src/world.js` — the game: Mara, the inventory, the puzzles, Bram's memory.
- `game/src/render.js` — every pixel, painted on canvas: the room, the lens, the people.
- `game/src/input.js` — pointer and keyboard input, with hover and a click queue.
- `game/src/audio.js` — synthesised clicks, chimes and the win chord (Web Audio, no files).
- `game/src/shots.js` — the deterministic screenshot scenes behind `?shot=`.
- `game/src/random.js` — a seeded random number generator.
- `main.ts` — the hand-in program: it copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.
- `serve.ts` — a tiny static server for playing locally: `node serve.ts`, then open
  http://localhost:8080.
- `shots.json` — the four screenshot scenes and their query strings.
- `screenshots/` — the game's screenshots, the first by name the cover.

## License

MIT. See `LICENSE`.
