# Fragile Floor

In [level.txt](../assets/fragile-floor/level.txt), move one tile up, down, left or right from `S`. Collect every `*` to enter `E`. Walls are `#`, floor is `.`, and `~` breaks as you leave. Use a rectangular map and exactly one start and exit.

Run `node check.mjs` in [the example directory](../assets/fragile-floor/). Pass a text file to inspect another map. Exit status 0 means solvable, 1 means unsolvable and 2 means an invalid input or incomplete analysis.

Try `U R R R`. The player has stepped onto the fragile bridge with a star left in each room. Leaving either way cuts off one star. Undo once and collect the left star before crossing. One winning sequence is `U U R R D R R D R U U R`.

Keep the trap if planning is the puzzle and undo is clear. Replacing the bridge with ordinary floor leaves the shortest solution at 12 moves and reduces `trappedStates` from 33 to zero. The count describes reachable configurations. It does not estimate how frequently players will get stuck.

## Adapt the checker

[inspect.mjs](../assets/fragile-floor/inspect.mjs) runs breadth-first search over legal actions, then follows reverse edges from wins. A state can have many moves and still have no path to a win. [floor.mjs](../assets/fragile-floor/floor.mjs) demonstrates the interface.

- `start` is the initial immutable state.
- `key(state)` returns a stable unique value for each combination that can change future outcomes. Include the inventory and consumed tiles. Omit cosmetic effects.
- `moves(state)` yields one `[action, nextState]` pair per legal action. Reuse gameplay rules. Exclude undo and reset so the analysis can expose where they become necessary.
- `won(state)` recognizes a terminal success. The checker treats all wins as final.

Call `inspect(game, limit)`. The default cap is 50,000 states. If it throws, classify that candidate as unverified. `solution` and `firstTrap` are shortest action sequences, or `null` if absent. An empty trap path means the start itself cannot win. `shortestPaths` counts optimal input sequences as a decimal string. Different sequences can implement the same strategy.

Use this checker for small, finite, deterministic games with equal action costs. Weighted moves need cost-aware search. Random outcomes or opposing players require a model of chance or opposition. Replay claimed wins in the actual game to catch differences between rules and controls.
