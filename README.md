# Mini Soccer — Metro League 5v5

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/lalangweb3/mini-soccer-3d-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/lalangweb3/mini-soccer-3d-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A floodlit, small-sided football game in the browser. Take control of **Metro FC** against **Aurora United** on a compact pitch: fast tempo, quick passing, charged shots and a keeper who actually dives for the ball.

Built with **Three.js (WebGL2)**, plain ES modules and no third-party runtime services. Everything runs offline from `game/` — no network requests, no build step.

![Mini Soccer](screenshots/2-play.jpg)

## Play

```bash
node serve.ts
# open http://localhost:8080
```

Any static server works:

```bash
python3 -m http.server 8080 --directory game
```

The game requires a desktop browser with WebGL2 (Chrome/Edge/Firefox). It is also playable on a phone in landscape with on-screen controls.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | `W A S D` / arrow keys | left virtual joystick (or D-pad-style drag) |
| Pass | `X` | PASS button |
| Shoot | hold `SPACE` to charge, release to shoot | hold SHOOT, release |
| Pause | `ESC` / `P` | pause button in the HUD |

The player nearest the ball is selected automatically; a pass immediately switches control to the receiver. The goalkeeper is AI-controlled.

## Gameplay

- **5v5**: four outfield players plus an AI keeper per side, two-minute matches by default (1/2/3 minute options).
- **Broadcast camera** follows the ball across a mini pitch with ad boards, stands and floodlights.
- **Possession football**: dribble into space, pass to the best-placed teammate, tackle by getting a shoulder to the ball.
- **Charged shooting**: hold shoot to add power and lift; shots aim toward the far corner depending on your position.
- **AI teammates and opponents**: the opposition presses, passes out of pressure and shoots near goal; teammates spread wide and make runs into space.
- **Kick-offs, goal celebrations, confetti, screen shake, synthesized crowd/whistle SFX**, live score bug and possession bar.
- **Match flow**: kick-off → play → goal → kick-off → final whistle → result screen with shots and possession.
- Auto-pause when the tab loses focus; settings (duration, sound, touch controls) persist in `localStorage`.

## Project layout

```
game/                 playable static build (hand-in)
  index.html          page, HUD and overlays
  style.css           broadcast HUD, menu and touch controls
  src/main.js         boot
  src/game.js         simulation: input, AI, ball physics, goals, timer
  src/builders.js     pitch, goals, stadium, players, ball, confetti
  src/audio.js        Web Audio synthesized SFX
  vendor/three.module.js  vendored Three.js (MIT)
screenshots/          real renders of the game
main.ts               copies game/ + screenshots/ and writes dossier.json
serve.ts              local static server for game/
vendor/makefun-game.ts  kit dossier library, unchanged
```

## Hand-in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies the static build and the screenshots into the output directory and writes `dossier.json` with the kit's `buildDossier`.

## Credits

- Game code, UI and sound synthesis: original work for this competition.
- [Three.js](https://threejs.org/) — MIT License, vendored under `game/vendor/`.
- All 3D shapes, textures and audio are generated at runtime; no external art or audio assets.

## License

MIT — see [LICENSE](LICENSE).
