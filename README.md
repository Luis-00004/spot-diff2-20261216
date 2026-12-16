# Same Place, Later

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Luis-00004/spot-diff2-20261216/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Luis-00004/spot-diff2-20261216/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game about **time itself**, built for the make.fun
[best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261216-0400) bounty.

## The idea

Nothing moved. Nothing vanished. Nothing is mirrored, swapped, or physically
impossible. The left panel is **dawn**, the right panel is **dusk** — the exact
same place, twelve hours later. Every difference is a trace the day left behind:

- shadows that are correct in both panels, but swung from west to east
- lamps, lanterns, string lights and windows that wake up at dusk
- clock hands that tell on the hour, a sundial needle that swept its dial
- a tide that climbed the quay, chimneys that started cooking supper
- pigeons that pecked all day and roosted by evening, dew that dried,
  primroses that opened, fireflies and first stars

Each find explains itself: *"The boat shadow swung from west to east — twelve
hours in one flip."* The tint between panels is deliberately a whisper, so
every pixel that differs is a clue, never a filter.

## How to play

Five places (Harbor, Market Square, Garden Terrace, Train Platform, Rooftop),
5–9 differences each, against the clock.

- **Click either panel** on a difference — numbered markers appear on both.
- Wrong click: **−5 seconds and −50 points**, with a shake. The place is
  identical; look for time, not objects.
- **Combo** streaks pay extra; leftover time converts to bonus.
- **H** hint (−30) · **P** pause · **R** restart · **M** mute · **1–5** pick a
  place on the start screen · **Enter** to start / continue.

## Run it

Static files, no build step, no network, no assets — all art is code-drawn on
canvas and all sound is WebAudio synthesis.

```sh
node serve.ts        # then open http://localhost:8080
```

`main.ts` hands the entry in: it copies `game/` and `screenshots/` to
`/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with
`buildDossier` from `vendor/makefun-game.ts` (the kit copy, unchanged).

MIT licensed. Original code, art, and writing by Luis.
