# point-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ChelLenk/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ChelLenk/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Light of Marrow Bay** — an original point-and-click adventure, painted entirely in canvas and playable offline in a desktop browser.

You are Wren, a young keeper's apprentice, on the last night before the old lighthouse is decommissioned at dawn. Light the great lamp one final time.

Three scenes to explore: the cliff path at dusk, with the lighthouse and the keeper's cottage; the cottage itself, where old Maren sits by the fire; and the lamp room at the top of the tower. Maren remembers what you have done — she speaks differently when you first meet her, when you find the brass key, and when the lamp is lit. The puzzles follow the story: find the key in the cottage, unlock the lamp-room door, fill the lamp with oil, and strike a match. Using the wrong thing in the wrong place always gets a sensible answer, never silence.

Wren walks to whatever you click, then the use happens. Hotspots glint so they read as usable, the cursor names what it hovers, and your satchel — the inventory strip along the bottom — always shows what you carry. Sounds are small WebAudio bleeps (oscillator only, no audio files), with a mute button at the top right.

## How to play

- **Click the ground** — Wren walks there.
- **Click a glowing hotspot** — Wren walks to it and uses it: talk, take, look, or walk through a door.
- **Click an object in your satchel** — Wren holds it in hand; click a hotspot to use it there. Click it again to put it back.
- **Click the dialogue bar** — dismiss the line.
- **Sound button (top right)** — mute or unmute.
- Light the lamp before dawn to reach the ending, then **Play again** to start over.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests: every file the game loads lives under `game/`.

The four screenshots in `screenshots/` are real renders of the game, taken with headless Chrome from the deterministic states `?shot=start`, `?shot=explore`, `?shot=puzzle` and `?shot=ending`.

<sub>Entered on [make.fun](https://make.fun/?ref=vy39te9w&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
