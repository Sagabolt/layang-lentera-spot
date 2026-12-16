# Layang & Lentera — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Sagabolt/layang-lentera-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Sagabolt/layang-lentera-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Eight Indonesian scenes that are almost — but not quite — identical twice:
a **floating market at dawn**, a **mountain railway station**, a
**botanical glasshouse**, a **magical library**, a **beach kite
festival**, a **night food market**, an **old-town bicycle workshop**,
and a **lotus lake at dawn**. Find every difference before the clock
runs out — or before the AI rival claims them first.

## Why it's not two static pictures

Every scene is **drawn procedurally on canvas from a seed**: river boats
and market crates, trains and signals, butterflies and glasshouse vines,
floating lanterns and book stacks, kites and crabs, satay grills and
noodle stalls, bicycles and gears, lotus blooms and frogs — 45 object
kinds placed by a seeded RNG per theme, so levels never run out and there
are no image assets to load. Objects live in **believable zones** (kites
and birds in the sky, boats, fish and lotus on the water, stalls,
benches and bicycles standing on the ground with contact shadows), over
layered backdrops — dawn river, mountain platform, glass dome, bookshelf
walls, surf and sand, string-lit night market, cobbled old town, misty
lake — so each panel reads as a place, not a collage. Differences are
**programmed mutations** of named objects across **10 labelled types** —
vanish, recolour, flip, move, recount, retext, resize, rotate, pattern
change, lamp on/off — and each find announces its type. Animations
(flowing river, passing train, fluttering butterflies, drifting
lanterns, swaying kites, twinkling string lights, lake mist) run on one
shared clock, pixel-identical in both panels, so motion never fakes a
difference.

## Features

- **8 themes × 24 levels**, 5 → 16 differences (**264 total**), shrinking tap slack
- **6 modes**: Gallery · Daily (date seed, same scene for everyone) ·
  **Blitz** (60s, chained scenes, +2s per find, combo up to ×4) ·
  **Mirror** (right panel mirrored) · **Zen** (no timer, no penalty) ·
  **Versus AI** (race an AI finder that claims differences on its own
  clock — faster on higher levels and as the scene empties; orange rings
  are the AI's, green are yours, live score in the HUD, win/lose/draw)
- **Magnifier loupe ×2.3** following the pointer, plus pinch/scroll zoom + drag pan
- **Stamp collection** — finish a level to collect its theme stamp (8 to collect)
- **Streak scoring**, wrong taps cost **−5s** (except Zen), limited hints (−50 pts)
- **1–3 stars** per level, best score per mode, progress in `localStorage`
- Pause/resume, restart, sound on/off (muted by default), high-contrast mode
- Keyboard play: arrow-key crosshair + Enter, `H` hint, `P` pause, `L` loupe
- Animated scenes: flowing river, passing train, glasshouse vines,
  floating lanterns, drifting clouds and kites, snapping crabs, wagging
  cat, twinkling night-market lights, sun glitter on the lotus lake
- Win screen with stars, stamp earned, best score and share-to-clipboard;
  Versus result screen with the final claim score
- Responsive mobile + desktop, static offline, zero network requests

## Play locally

```sh
node serve.ts        # then open http://localhost:8080
node tools/smoke.mjs # scene-engine checks: counts, determinism, mutations, zones
```

Static offline game in `game/` (vanilla JS modules + canvas, zero network
requests). `main.ts` hands the game and screenshots in as the entry dossier.

## Layout

- `game/index.html` — page, HUD, mode buttons, level select, how-to
- `game/src/scene.js` — seeded 8-theme scene generator, object zones + 10-type mutation engine
- `game/src/render.js` — canvas painter for both panels, all 8 themes, 45 object kinds
- `game/src/main.js` — game loop, 6 modes (incl. Versus AI), loupe, zoom/pan, input, scoring, storage
- `game/src/audio.js` — tiny WebAudio synth
- `tools/smoke.mjs` — local verification of counts/determinism/mutations/zones
- `screenshots/` + `shots.json` — dossier screenshots and how they were taken

## License

MIT — see [LICENSE](LICENSE).
