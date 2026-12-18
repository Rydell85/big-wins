# Flock Drop round flow

**Prototype goal.** After a rescue, the player should be able to point at a pile and say, “That one was six short. Now it has another chance.” Keep that pile on screen while the cannon reloads. The next wave continues the same bet.

Use the [recorded checkpoints and test case](tests/round-flow-reference.json) to build one repeatable round first. Keep the existing five-crate prototype available for comparison. Its 150 hens, four-flip routing, fixed volleys, separate lid prize, bear health and fixed result timer belong to that version. This proposal needs its own draw and math review. Keep Flock Drop's own characters, branding, art and sounds.

## What the player follows

1. **Look across the board.** Keep all seven bays visible in portrait. A wooden shelf divides each bay into the growing flock above and the bear and any cage below. Put the live fraction on the shelf and the bear value beside its target. The shelf heights vary, so the player can read the piles by silhouette.
2. **Follow several chances at once.** One tap starts a paid round. In the recorded section, small groups enter from the left, spread across the top and fall between the dividers. Several are airborne while others settle. Vary their spacing, rotation and arc. Keep individuals visible in the pile. A landing changes the local count. A launch changes the cannon count. Avoid synchronized rows and a pause between volleys.
3. **See the floor give way.** The count can pass the target while the wood gives way. The crossing fires once. Drop the whole pile through that opening and let the impact on the bear explain the displayed award. Leave the gap visible. Later arrivals join the same pile below. There is one bear award per bay and no second hit threshold.
4. **Watch a rescue change this round.** When a cage opens, hold the board including chicks in flight. Let the rescued character travel from the bay into the foreground. Show the extra count, then put the character beside the cannon with the reserve. Resume from exactly the same positions. Finish the current supply, reload the reserve and continue into the existing piles without another tap or debit.
5. **See what changed.** The bear award appears locally first. Coins carry value to the running total. Separate small count markers travel to the progress meter. The reserve, the qualifying count and the money are different quantities. Keep a partial return quiet. Show a final result only when no chicks, impacts or rescues remain.

## Measured sequence

The 5.15-second sample starts mid-launch and ends during reload. These are sample times, measured from the first frame. Use event-relative timing in the prototype. The start of a bet, the full second wave and final settlement are outside the recording.

| Clip time | Visible action | Replay check |
| --- | --- | --- |
| 0.00 s | The cannon reads 40. The left three piles already contain 7, 9 and 5. | The first frame already has 21 landed and 40 left to launch. Account for the 39 in transit. |
| 0.32–0.55 s | The centre changes from 2/5 to 8/5 and the wood gives way. | Keep the three excess chicks. Trigger the opening only once. |
| 0.55–1.17 s | The cage flashes. The scene darkens. A blue chick lifts out, flaps and grows toward the camera. | Hold 14 in the cannon. Other piles and airborne positions hold. |
| 1.33–2.33 s | The reward reads +23 with the chick and an open cage. | Keep the figure readable for about a second. No money changes during the reveal. |
| 2.33–2.70 s | The reward fades. The chick shrinks and lands beside the cannon. | The reserve reads 23. The original 14 are still available. |
| 2.80–3.13 s | Motion resumes. The centre bear takes the impact and 0.20 appears at the hit. | The upper total still reads 0.00. The other bays keep receiving chicks. |
| 3.13–4.41 s | Count markers and coins travel separately. The money display reaches 0.20. | The cannon reaches zero before all chicks have landed. Keep the scene running. |
| 4.95–5.15 s | The board shifts slightly and the cannon count rises from 0 to 22 in the last sampled frames. The progress meter reaches 23. | Keep the 0.20, open centre, all six unfinished piles and remaining cages. The recording cuts off during the refill. |

### Recorded board, left to right

| Bay | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Wood target | 15 | 25 | 25 | 5 | 25 | 15 | 15 |
| Bear value | 10× | 3× | 1× | 0.2× | 1× | 3× | 10× |
| Landed at the rescue | 9 | 14 | 12 | 8 | 0 | 0 | 0 |
| Landed before reload | 9 | 19 | 18 | 23 | 14 | 8 | 9 |
| Still needed | 6 | 6 | 7 | open | 11 | 7 | 6 |

The pre-reload counts total 100. Only bay 4 has opened. Its 23 qualifying chicks happen to match the +23 reserve. The count above that bay, the meter and the other six counts support this reading. The particular thresholds, bear values, reserve and hit counts are one example.

## Rules beyond the recording

[Croco Gaming’s published rules](https://www.crocogaming.com/games/croco/cluck-crash) describe the following reference behaviour. The clip alone cannot establish probabilities, the destination algorithm, tie ordering or full-round duration.

- Start with 100 chicks. Each bay gets a new requirement from 1, 5, 10, 15, 20, 25 or 30. Reaching it releases the pile onto the bear.
- Put a metal-breaking rescue in one bay and reinforcement rescues in one or more other bays. Each reinforcement supplies 0–50 additional chicks before settlement. Breaking metal removes that layer across the board. Wood still holds any unqualified pile. Contact with an egg collects its value once.
- Count every chick in a qualifying bay, including the ones that arrived before opening. For the base round, passing 80, 100, 120, 140 and 160 contributes 4, 2, 2, 2 and 2 free spins respectively. Stack crossed awards. Reset progress between rounds.
- Free spins use a larger starting flock and enhanced bear awards. The free-spin thresholds of 75, 90, 105, 120 and 135 add 1, 2, 4, 6 and 8 spins respectively. Optional boosts start a base round with 120 chicks or 45 meter points. A separate purchase can guarantee the free-spin trigger.

## Build and review

**Gameplay.** Start with a deterministic replay. Treat the observed counters as checkpoints. Interpolate the unseen trajectories for the test. Pause the simulation clock during the rescue while its presentation continues. A brief hit should leave neighbouring bays live. Keep a stable order for simultaneous openings and queue overlapping rescues. This ordering is a prototype recommendation.

**Math.** Define the new round as an ordered event list that can be replayed at any frame rate. Specify the joint distribution of thresholds, destinations, cage placement, extra supply and awards before claiming an RTP. Allow multiple rescues in one round. The seven targets and the +23 in the sample are fixtures. The existing five-crate RTP table cannot validate them. Keep money in whole cents and results independent of rendering.

**Review.** Compare a portrait recording at normal speed and paused at the checkpoints. Verify a single stake debit, no input required to continue, one payment per target, and one settlement per base round. Run the following cases.

- **Separate the two 23s.** In a synthetic replay change the reserve to 17. Start the second wave with 23 qualifying chicks. Send the next 17 to the seven bays in counts of `[2, 6, 2, 1, 3, 2, 1]`. Bay 2 opens at 25. Bay 4 reaches 24 and pays no second bear award. The meter reaches 49. With no egg contact the two bears have paid 3.2× together.
- **Test the boundaries.** Stop a bay one short, land the exact final chick, then send three more. The meter credits the whole pile once and each subsequent chick once. A zero reserve adds no wave. Two rescues retain both awards.
- **Check the metal layer.** A closed wooden shelf continues to support its pile after the metal disappears. Multiple contacts with one egg pay once. Reaching 120 qualifying chicks in an ordinary base round awards eight spins.
- **Check playback.** Replay the same draw at 30 and 60 fps. Counts, awards and event order must match even when a frame spans several landings. Record with the old fixed result timer disabled for this replay so it cannot interrupt a rescue.

For the first review compare the pile opening, rescue and reload against the measured sequence. Record any timing trade-off with the earlier seven-second target before choosing a final pace.
