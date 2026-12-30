---
name: game-2d
description: Build or improve a playable 2D browser game with Canvas, PixiJS, or Phaser. Use for sprite art, side-scrollers, top-down action, platformers, board puzzles, touch controls, and fixing 2D movement or collisions.
---

# Make a 2D game

Read the existing game, build commands and asset licenses first. Work in its engine and preserve saves, controls and frame timing unless the change calls for a migration. For a new game, decide what the player does, how they recognize a good move and what costs a round. State any consequential assumption briefly and build the smallest complete playable stretch.

## Pick the right starting point

- For a short arcade game with custom drawing, copy [assets/starter](assets/starter/) into a fresh project folder. *Skylark* is an original, dependency-free airship game. The useful parts are separable. Take just its clock or input handling when the requested game needs different rules.
- For a board puzzle, start with legal moves and a solved fixture. For a platformer, start with a jump that clears the first gap on both keyboard and touch. For a twin-stick game, start with movement and aim that work independently.
- See [2D recipes](references/recipes.md) for choosing Canvas, PixiJS or Phaser, jump and steering math, puzzle generation, collision fixes, pixel art and illustrated layers.

## Adapt the starter

From the **copied** folder, run `node --test` with Node 22+ and serve the folder with your static server, e.g. `python -m http.server 8080 --bind 127.0.0.1`. Open [the local game](http://127.0.0.1:8080/). No package install or build is needed. For a public static build, copy only `index.html`, `style.css`, `art.js`, `flight.js`, `game.js` and `LICENSE.txt` together.

| Change | File | Invariant to preserve |
|---|---|---|
| Objective, gate timing, acceleration or difficulty | [flight.js](assets/starter/flight.js) | One ordered course drives drawing and contact. Each item scores once. |
| World framing, palette or character | [art.js](assets/starter/art.js) | Keep silhouettes distinct at play size. The same view transform maps pointer and world. |
| Controls, timing, effects or pause | [game.js](assets/starter/game.js) | One simulation clock. Clear held inputs on focus loss. Reset elapsed time on resume. |
| Goal copy, accessible controls and layout | [index.html](assets/starter/index.html), [style.css](assets/starter/style.css) | Keep the action visible in portrait, landscape and reduced motion. |
| Evidence of a playable route | [flight.test.js](assets/starter/test/flight.test.js) | Change the fixtures with the course. Win by issuing ordinary inputs. |

Replace the theme, encounters and outcome feedback to match the brief. Test the first decision, the hardest move and the ending before extending a level. Keep cosmetics independent of collision, random level generation and timing. Give helpful and harmful objects different shapes even in grayscale.

## Play and verify

1. In Skylark, press Enter or **Start flight**. Steer with ↑/↓, W/S, or hold and drag anywhere on the canvas. Collect eight stars, avoid the mines and survive the twelve gates. Use P or Escape to pause and resume, R to retry. Sound effects are opt-in.
2. Test the normal URL at real speed with keyboard and touch. Lose, retry, pause while steering, change viewport and finish. Look at actual gameplay frames, including the tightest gap. Check for occlusion, duplicate audio on restart and missed taps.
3. Use `?test=1&manual=1` for repeatable captures. Start normally, then call `window.stepGame(80)` for an approach frame. `window.gameState()` returns a snapshot. Advancing another 1,500 ticks with no steering should lose. In this mode rendering advances on command. Recheck input latency and motion at the normal URL.
4. Report how to play, what you actually exercised and any device limits. Distinguish emulator results from hardware tests.
