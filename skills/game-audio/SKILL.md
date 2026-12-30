---
name: game-audio
description: Design and implement responsive browser game audio, Foley, ambience, sound effects, interactive mixing and mute or resume behavior. Use for Web Audio, howler.js, Tone.js, ZzFX and diagnosing missing, harsh or duplicated game sounds.
---

# Game audio

Listen to the existing mix first when available. Inventory events, playback ownership, target devices, captions and asset rights. Keep existing audio workflows and the user's sound preferences. Plan for a player who has muted the tab.

## Map sound to game state

| Signal | Trigger or driver | Sound | Visible equivalent |
|---|---|---|---|
| Tire rolling | Grounded speed and surface | Wind grows with speed, gravel fades in the air | Dust narrows and disappears |
| Landing | Contact starts, normal impact speed | One body thump, sharper surface transient | Suspension settles, a short dust burst |
| Pickup | Unique collected object ID | A brief bright tick with a soft tail | Object disappears, counter pulses |
| Danger | Crossing a warning threshold | Focused warning above a briefly quieter background | Distinct outline, direction indicator |
| Room change | Distance through entrance | Crossfade reflections and damp high frequencies | Space and lighting change |

Use one event per transition. A collision that persists for twenty frames should not play twenty hits. Give repeated impact sounds per-source cooldowns, group voice limits and an upper gain bound. Measure aggregate peaks when multiple cues coincide. Reserve space for warnings and dialogue by reducing competing layers. Avoid masking the sound that tells the player what to do next.

## Choose one owner and clock

- **Web Audio** for filtered noise, event-driven effects or a small custom mixer. Create or resume a single context from the player's gesture. Route sources through category gains and a master gain. Use short gain ramps on pause, mute and transitions. [Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
- **[howler.js](https://github.com/goldfire/howler.js)** for a sampled library. Sprite offsets and durations use milliseconds. Keep play IDs for individual loops, release them when the owner leaves, and check whether the file or the decode failed.
- **[ZzFX](https://github.com/KilledByAPixel/ZzFX)** for tiny original arcade effects. Design distinct envelopes for a successful input and a rejected one. Cache frequently repeated sounds and apply the same voice limits.
- **[Tone.js](https://github.com/Tonejs/Tone.js)** for audio-clock scheduling when the project calls for musical timing. Await `Tone.start()` from a gesture. Use the scheduled callback time and cancel old transport events on scene teardown.

For original assets, use the user's existing tools or an available authorized sound generator. Build the sound brief around material, force, distance, room, duration and whether the tail loops. Keep music and effects separate. Preserve source, creator, allowed uses and required credit with the project. Use original or supplied audio. Keep playback optional and provide visual equivalents for critical cues.

## Wire and verify

For a reusable starting point copy [impact.mjs](assets/impact.mjs). Instantiate one bus with the existing context and master gain. Call `impact.hit(surfaceId, speedIntoSurface)` on contact start and `impact.clear()` before retry. Adjust ranges to project units. The bus creates short filtered noise bursts. In the full collection, Switchback's `site/js/foley.js` demonstrates the complementary continuous tire and wind layers.

Start silently until a gesture. Respect mute before creating voices, persist preferences if appropriate, and silence or suspend on backgrounding. On resume use current world state, skipping stale impacts. Keep gameplay usable if audio cannot initialize.

Test quiet and crowded sections, pause during an effect, toggle mute before and after start, background the page and restart repeatedly. Check both the event count and the audible result. A running audio context alone does not prove sound reached the listener. Report any device or listening checks that remain open.
