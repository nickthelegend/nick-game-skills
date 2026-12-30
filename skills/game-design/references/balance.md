# Progression, fairness and feedback

## Audit one progression gate

List starting resources, guaranteed income, optional earnings, compulsory costs, failure penalties and refunds in play order. Check the lowest balance *at each gate*. A profitable run can still be impossible if the reward arrives after the toll.

A mandatory ferry exposes the cost of an attractive early purchase.

| Event | Saver | Buyer |
| --- | ---: | ---: |
| Start | 3 | 3 |
| Optional map for 2 | 3 | 1 |
| Guaranteed work pays 2 | 5 | 3 |
| Ferry costs 4 | 1 | Blocked |

If the map is meant to reward curiosity, consider a returnable deposit or a visible free crossing. If budgeting is the central challenge, telegraph the toll before the purchase and make recovery possible. Verify both paths after the change. Test a player who loses once and pays to retry.

For advancement, ask what decision a reward unlocks. A grappling tool can turn an old obstacle into a shortcut. A flat speed increase may erase the timing window the last stage taught. Replay that stage with both minimum and maximum upgrades.

## Generate, check, then keep a seed

1. Record the generator version, seed, settings, initial loadout and action log. Keep decorative randomness separate so a new leaf color cannot alter a key placement.
2. Reserve the start, objective and a baseline route. Place prerequisites before their gates. Add optional branches and hazards. Enforce spawn clearance, camera visibility and traversal distances that the actual controller can reach.
3. Validate each candidate under the same rules as play. Include keys, spent charges, switches, remaining time and irreversible changes in the state when relevant. A connected floor plan can still require a key hidden behind its own door.
4. Bound generation attempts. Log rejected seeds and reasons. Use a known-good fallback if the game must start immediately. Preserve a difficult accepted seed, a rejected seed and a boundary case for future tests.
5. Compare distributions across a fixed seed set. Report how many maps were attempted, accepted or exhausted the budget. Inspect the shortest and longest paths, absent rewards and repeated layouts. Keep human-readable examples alongside the numbers.

For chance-dependent encounters, compare a conservative policy, a risky policy and a plausible novice mistake with paired seeds. Separate guaranteed reachability from observed success. A simulation that succeeds on sampled runs cannot establish fairness for every possible draw.

## Turn a complaint into a small change

| Report | First distinction | Experiment |
| --- | --- | --- |
| “That was random.” | Was the outcome hidden, or was the warning missed? | Replay the same seed with an earlier cue. Check whether the first response changes. |
| “I got stuck.” | Is there a winning state reachable from here? | Replay from that exact state. Add a visible recovery route or a graduated hint depending on the result. |
| “It’s grindy.” | Which decisions repeat without a new option? | Bypass one repeated cost and time the next meaningful unlock. |
| “It’s too easy.” | Did one strategy dominate, or did the player learn? | Change the arrangement while preserving the rules. Observe whether the strategy adapts. |

Keep the player’s words separate from your diagnosis. Change one factor, replay the original complaint and check a neighboring level for regressions. Report observed counts and conditions. With a single player, describe their behavior without generalizing to an audience.
