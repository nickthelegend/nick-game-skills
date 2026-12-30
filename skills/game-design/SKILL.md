---
name: game-design
description: Design and playtest gameplay systems, level pacing, puzzles, tactical encounters, progression, procedural fairness and sandbox tools. Use for new mechanics, difficulty tuning or turning player feedback into testable changes.
---

# Game design

Start with the player’s next decision. For an existing game, play the rough spot or reconstruct it from a report. Keep its controls, audience and intended pace unless the brief changes them. For a new idea, choose a concrete situation that exercises the central rule.

## Describe the trade-off in play

Use one sentence such as “The gardener can spend the last bucket on seedlings now or keep it to reopen the stream after dusk.” Identify what the player can see before acting, what changes immediately, and when they can revise their choice. A quiet game may invite experimentation without a loss condition.

Prototype the decision in the smallest playable space. Give two plausible approaches different advantages. Play the obvious strategy, a deliberate mistake and an unexpected but legal strategy. If one answer always wins, change a cost, consequence or piece of information before adding more content.

## Shape a level

1. Let the player observe a rule in isolation and try it cheaply. Show the effect at its source. Put essential cues within the current view or preview what is off-screen.
2. Vary one condition so the same input has a different consequence. Give the player time to observe, predict and act. Reserve pressure for games that promise it.
3. Combine familiar rules at the high point. Follow a dense choice with recovery, a visible world change or room to experiment. Put checkpoints before expensive decisions and preserve newly learned shortcuts.
4. Keep an encounter only if it changes a decision, teaches a skill or creates a deliberate change of pace. Replace repeated solutions with a twist or a shorter route.

Read [Genre recipes and reusable prompts](references/genres.md) for action, puzzles, tactics, roguelikes, quiet games or sandboxes. For rewards, generated content or difficulty complaints, use [Progression, fairness and feedback](references/balance.md).

## Test the design

Choose an observable outcome before changing the build. Compare the same level, seed and starting resources. Record a trace of decisions and consequences. A fast finish may indicate mastery, a bypass, or a lucky first attempt. Replay the route before interpreting it.

For small deterministic puzzles, [Fragile Floor](assets/fragile-floor/) provides a runnable solver and undo example. With Node 22, run these from its directory.

```sh
node --test
node check.mjs
```

The bundled map has a 12-move solution **and** a trap reachable in four moves. Read [the example and adaptation guide](references/solver.md) to replay both, change the rules or check generated boards.

Finish with what changed in play, evidence for the change and the largest remaining uncertainty. Distinguish a solver’s proof of possibility from a human’s ability to notice the right move.
