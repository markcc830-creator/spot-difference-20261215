# Twinlight Atlas — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/markcc830-creator/spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/markcc830-creator/spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Sixteen illustrated postcards, each printed twice — with a handful of quiet
changes hiding in the twin. Circle every difference before the clock runs out.

![Gullhaven Harbor, mid-hunt](screenshots/1-harbor-hunt.jpg)

## The postcards

Four hand-drawn-by-code scenes, each revisited at four difficulties
(5 → 7 → 9 → 11 differences, drawn sneakier from a pool of 14 per scene):

- **Gullhaven Harbor** — fishing boats coming home under a tangerine sky
- **Pinecrest Village** — chalets, church bells and one very smug village cat
- **Saffron Market** — spice pyramids, brass lanterns and a patient camel
- **Starfall Observatory** — aurora ribbons and the whole Milky Way

Every picture is painted procedurally on canvas from one drawing routine:
the twin is the same code with a few parameters flipped, so the two prints
differ *only* where a difference hides. There are no image or audio assets —
even the chimes are synthesized with WebAudio.

## How to play

- **Mark** — click a difference on *either* picture; rings appear on both.
- **Keyboard** — arrow keys / WASD move the reticle, `Tab` switches picture,
  `Enter` marks. `H` hint, `Z` magnifier lens, `P` pause, `M` mute, `Esc` atlas.
- **Combo** — finds within 8 seconds chain for bonus points and a climbing chime.
- **Mistakes** — a wrong click costs a heart and 5 seconds.
- **Hints** — ring one hiding difference for 150 points.
- **Stars** — finish for ★, finish fast for ★★, fast + clean + no hints for ★★★.
  Progress, stars and best scores persist in `localStorage`.

## Run it

Static files, no build step, no network:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

`?level=N` jumps straight into postcard N.

## Layout

- `game/index.html`, `game/style.css` — page shell and postcard-table theme
- `game/src/game.js` — engine: state, markers, particles, lens, overlays
- `game/src/levels.js` — the 16-postcard atlas and star thresholds
- `game/src/scene-*.js` — one painter + difference pool per scene
- `game/src/paint-kit.js` — shared drawing primitives
- `game/src/rng.js` — seeded randomness and difference drawing
- `game/src/audio.js` — WebAudio synth (combo ladder, thuds, fanfares)
- `game/src/save.js` — localStorage progress
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`

## License

MIT — see [LICENSE](LICENSE).
