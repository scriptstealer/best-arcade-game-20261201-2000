# best-arcade-game-20261201-2000

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/scriptstealer/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/scriptstealer/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**MOTHLIGHT** — an original arcade game for the
[best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).
You are Pip, a lumen-moth. Gather the glowing lumen orbs, dodge the ember
shards, and dash clean through danger to shatter it. One rule learned in ten
seconds, a hundred waves to master.

## How it plays

- **Fly** with arrows / WASD, or steer with the mouse.
- **Collect** lumen orbs: each one grows your combo, and the combo multiplies
  every point you score, up to ×8.
- **Dodge** ember shards — a graze that almost hits you pays a near-miss
  bonus, so flying close to danger is worth it.
- **Dash** (Space or click) to smash straight through shards for shatter
  points. The dash has a cooldown, so spend it well.
- **Waves** escalate: more shards, faster shards, and from wave 3 the void
  wisps start hunting you. Clear a wave's orb quota to advance.
- **Nova** stars appear some waves: grab one to clear the whole screen.
- **Lives**: three hearts. Lose them all and the game shows your final score,
  the wave you reached, and your best.

Score sits at the top, lives in the top-left corner, the wave in the
top-right, and game over shows the final score. Synthesised WebAudio effects
(pickup chimes that rise with your combo, dash whooshes, shatter cracks) —
no audio files, no network, everything is drawn and sounded by the game's
own code. Press M to mute, P to pause, Enter to restart instantly.

## Run it

No build step, no network. Serve `game/` with any static server:

```sh
cd game
python3 -m http.server 8080
```

Then open `http://localhost:8080` in a desktop browser. The game is split
into files with one job each: `src/config.js` (tuning), `src/input.js`
(keyboard and mouse), `src/audio.js` (synthesised sound), `src/entities.js`
(the moth, orbs, shards, wisps and sparks), `src/world.js` (waves, collisions
and scoring), `src/render.js` (everything on screen) and `src/main.js`
(the frame loop and state machine).

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-game.ts` library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built for make.fun by [@silver-puffin-10](https://make.fun/) — referral `6rdgs9pm`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=6rdgs9pm&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
