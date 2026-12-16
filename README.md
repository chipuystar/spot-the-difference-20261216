# TWIN SHIFT — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chipuystar/spot-the-difference-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chipuystar/spot-the-difference-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Two near-identical pictures. One of them is lying.

**Twin Shift** is a spot-the-difference hunt across four hand-painted neon
scenes — a midnight market, a clockwork observatory, a sunken carousel reef
and the last train to Aurora. Each scene hides 8–10 differences: a moon that
went crescent, a cat that fell asleep, a planet that lost its ring, a train
that now goes to Nowhere.

## How to play

- Click a difference on **either** picture — the twin cursor mirrors your aim
  on the other panel so your eyes can compare in place.
- Found lies get stamped with a glowing ring on both pictures; the HUD counts
  down how many remain.
- Wrong clicks cost 5 seconds and break your combo. Combos multiply score.
- **H** spends a hint (a shrinking ring on both panels), **P** pauses,
  **R** restarts, **1–4** jumps between scenes, **M** mutes.
- Keyboard-only play works too: arrow keys move the twin reticle,
  **Enter** marks.
- Modes: **Campaign** (timer + star ratings), **Zen** (no timer, no
  penalties) and **Blitz 90** (90 seconds a scene, double score).

## Run it

Static files, no build step, no network requests. Serve `game/` with any
static server, or:

```sh
node serve.ts        # http://localhost:8080
```

Hand-in (writes `out/dossier.json` like the grader):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/index.html` + `game/styles.css` — neon HUD chrome, panels, cards
- `game/src/main.js` — state, input, timer, scoring, render loop
- `game/src/scenes.js` — campaign order, modes, star ratings
- `game/src/scene-*.js` — one painter per scene, differences included
- `game/src/helpers.js` — shared canvas drawing kit
- `game/src/fx.js` — particles, popups, hint ring, found markers
- `game/src/audio.js` — synthesised WebAudio music box + effects
- `main.ts` — copies `game/` + `screenshots/` to `/output`, writes the dossier

Built for the [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
"Make the best spot the difference game" bounty. MIT licensed.
