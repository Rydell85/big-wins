# Flock Drop round flow

**Prototype goal.** After a rescue, the player should be able to point at a pile and say, “That one was six short. Now it has another chance.” Keep that pile on screen while the cannon reloads. The next wave continues the same bet.

Use the [recorded checkpoints and test case](tests/round-flow-reference.json) to compare identical rounds. Keep the existing five-crate prototype available for comparison. Its 150 hens, four-flip routing, fixed volleys, separate lid prize, bear health and fixed result timer belong to that version. This proposal needs its own draw and math review. Keep Flock Drop's own characters, branding, art and sounds.

## Visual direction from the recording

**First priority for the next art pass.** Watch bay 2 while bay 4 steals attention. More chicks arrive, the pile presses the wood down and the bear has less headroom. The wood holds its position during the rescue and stays low into the reload. That movement lets a player feel the weight before reading the fraction.

![Three snapshots of bay 2. At 9, 14 and 19 chicks the replay shelf stays fixed while the recorded shelf descends approximately 0, 13 and 29 pixels.](art/seven-bay-shelf-travel.svg)

### Give the flock weight

Compare the **Recorded +23** example at the selected pace. Clip time starts during the first wave. Add 1.30 s to find the corresponding replay time. The three measurements below use the horizontal plank at bay 2, the second bay from the left. The tops of its posts stay fixed.

| Clip | From tap | Count | Plank centre in a 756 px wide sample | Drop from first sample at 48 px bay width |
| --- | --- | --- | ---: | ---: |
| 0.00 s | 1.30 s | 9/25 | y ≈ 555 | 0 px |
| 0.55 s | 1.85 s | 14/25 | y ≈ 578 | 13 px |
| 4.95 s | 6.25 s | 19/25 | y ≈ 606 | 29 px |

These are approximate visual measurements. One bay spans about 83 px in the sample. Scale the **change** in height by 48/83. Use relative travel because browser chrome and screen proportions differ. The exact motion between frames is unknown.

- **Shelf.** In [the starting build](https://github.com/Rydell85/big-wins/blob/56703a8d04c3d81330f1580f12b75d29eac03d9f/concepts/prototype-seven/view.js#L11-L18), bay 2 stays at y = 470 until opening. For a first comparison, try y = 428, 441 and 457 at the three counts above. Ease down on actual landings, keep the posts fixed and carry the fraction, cage and settled birds with the wood. Preserve clearance above the bear. Freeze all those positions with the board clock. Keep each incoming chick aimed at its moving landing spot. A shelf one short should hold still between arrivals.
- **Pile.** Three regular columns make a tall stack. Try four or five staggered bodies across a 48 px bay, with a broken top edge and small changes in tilt. Let the next bird fill a low spot. Keep each settled chick in place relative to its neighbours when another arrives. Use stable placements on replay. Keep the 24 px striking bird distinct during the hit. If it gets lost, open a gap in the flock before enlarging it further.
- **Silhouette.** The recording has open sky between thin timber posts. Remove the continuous dark rectangle behind all seven bays for the comparison. Keep shadows under the planks and behind the bears. Put the fraction on a small worn plate fixed to the plank. Give the bears and cap a shared light direction. Replace the flat wing ellipses with a spread-wing pose that belongs to the chicken. Retain the little cap landing last.
- **Foreground.** The reference has a substantial cannon below the stall and a sideways stream above it. Keep the approved side entry. Try a painted mechanism behind the existing bottom row with a feed pipe leading to the left mouth. The moving supply number belongs at the outlet. The rescued chick should occupy one perch and show one reserve amount. Keep the price, balance and Stop control unobstructed.

### Check the reveal at phone size

| Clip → replay | Where to look | What should be visible |
| --- | --- | --- |
| 0.00 → 1.30 s | Across the sky | Small groups are in transit together. The left shelves are already loaded while the right shelves remain empty. Keep the upper flight path open. |
| 0.55 → 1.85 s | Bay 4 | The lid splits. Hold the board at 14 in the cannon. The cage is the origin of the reveal. |
| 1.00 → 2.30 s | From cage to centre | The rescued bird leaves its cage and opens its wings against a dimmed scene. Its pose should change during the ascent. |
| 2.00 → 3.30 s | Centre | One large rescued bird, one open cage and one legible +23. Let the wings frame the number. Keep the original Flock Drop lettering and character. |
| 2.70 → 4.00 s | Perch | The reveal has cleared. The perched chick owns the +23 reserve. Keep the 14 still to launch and the 14/25 in bay 2 separate. |
| 3.13 → 4.43 s | Bear in bay 4 | Show the award at contact. Keep the feet and bear visible through the rebound. The recording uses a bright burst. For Flock Drop favour the requested bounce and a few splinters. |
| 3.75 → 5.05 s | From the hit to the total | Gold coins travel to the return. In review mode the qualifying count takes a different path. Keep the free-spin meter out of player mode pending a decision. |
| 4.95 → 6.25 s | Entire stall | Six unfinished piles remain. Bay 2 reads 19/25 and the centre is open. Keep the six fractions legible. Remove the six extra “more” labels if they compete with the piles. |

**Comparison to bring back.** Capture the same moments at 368×656 and 390×844, first with sound off at normal speed, then paused. Compare the current shelf with the moving one on the same recorded draw. Check the +17 example separately for the second break, bear contact and rebound at 7.87, 8.35 and 8.55 s. That continuation and the close-up bounce are Flock Drop choices outside the recorded evidence. Keep the original stake, round events, 9.8 s test pace and approved betting row unchanged.

## Side entry, lid break and bear bounce

**The shot to get right.** A square chicken shoots in from the side with its feet trailing. It tucks its wings, drops feet first and drives the pile through a wooden lid. The same chicken lands on the villain's head. His knees buckle, his little cap flips up and the chicken springs back into view with its wings spread. For a beat the player sees a startled bird above a flattened bear. That is the pose to use for a thumbnail.

### Frame the scene

Use a side view of a village market in late afternoon. Put the seven bays in one continuous timber stall. Thin posts and uneven planks separate them. Keep distant awnings and roofs soft and cool. Use the strongest light on the chicken's cream face, the top edges of the wood and the bear's muzzle. A dark patch of shade under each lid gives the face room to read. A few chips exposing pale wood should tell the player what just broke.

For the first pass, keep the cannon on the left. Bring the mouth close to the left frame edge and aim it across the top of the stall. The chicken entering bay 2 needs some horizontal travel even though the bay is near the entrance. Give each bird a short, clearly sideways launch before gravity curves it down. Near birds turn down early. Far birds travel across the stall. Keep the camera still during the hit so the player can follow the whole path.

Use a chunky chicken with a red comb, a strong beak and little feet that kick forward before contact. Give the villain bear a broad muzzle, heavy brows, a little cap and a short dark cape. Let him glance up as the pile grows. Save the change from smug to startled for the instant the wood gives way. Keep the face visible under the shelf and place the multiplier beside it.

### Animate one opening

Use bay 2 at **24/25** as the first animation test. These are proposed animation timings relative to landing on the pile. Use the replay’s board clock so the rescue hold adds no motion. Match the existing 480 ms bear award and keep the 9.8 s test pace.

| Time | Picture | What must read on a phone |
| --- | --- | --- |
| Before contact | Chick 25 enters from the side on the same kind of arc as its neighbours. Its feet come forward over the pile. | Follow the comb and beak. No advance glow, special trail or change of camera. |
| 0–60 ms | Feet touch the pile. The count reaches 25/25. The flock compresses and the lid bows at the centre. | The pile has weight. At 24/25 the plank stays intact. |
| 60–150 ms | The plank splits under the pile. The halves hinge down, throwing two or three splinters sideways. | See daylight through the gap. Keep this chicken in front as the flock drops behind it. |
| 150–480 ms | The chicken slips down the front of the collapsing pile, accelerates through the split and plants both feet on the bear's head at 480 ms. | Carry the same bird through the opening. Keep the eyes and feet clear until contact. |
| 480–540 ms | The bear bends at the knees and squashes into his collar. The chicken crouches, then pushes off. The local award starts at impact. | Hold one clear contact pose. A dry crack and a lower comic thump should sound like two separate events. |
| 540–830 ms | Wings open. The bird rebounds about half a bear-height, pauses at the top of its arc, then settles into the flock. The bear slumps and his cap falls last. | Keep the award beside the bear through the rebound. Keep the bird's silhouette clear against the gap. |

**Keep the chain readable.** Draw the striking bird in front of the falling pile, with a small clear area above the bear for the rebound. Let the other bays keep moving. Keep the broken halves hanging so later arrivals pass through the opening. The bounce finishes one bear hit. It cannot earn another prize, move the bird to another bay or increment the meter twice.

**When a cage opens**, hold the descent just after the split. Keep the striking chicken in place while the rescued character flies out. Return to that exact pose and play the contact and rebound. Delay the award until the hit is visible. Use separate silhouettes for the flying rescue and the striking chicken.

**Preserve the current contact.** The +17 example uses chick ID 115 in bay 2. Its feet meet the crown at the existing award event. Check again after changing the height or density of the pile.

- For each bay, follow the existing bird whose zero-based landing index is one below the target. Exclude it from normal pile drawing during the hit, then return it to its original place. Keep its identity, colour and count.
- Aim the feet at an anchor on the bear's crown, centred in the bay. Draw that bird over the bear and below any rescue overlay. Use the existing bear award time as the contact instant. Rebound 20–24 stage pixels, then blend into the final pile. Do not generate an extra landing event.
- In the +17 replay, inspect bay 2 at 7.87 s (opening), 8.35 s (contact) and about 8.55 s (apex). Check bay 4 at 1.85 s (freeze), 4.10 s (resume) and 4.43 s (contact).

**Review at normal speed with sound off.** Show an ordinary landing, a lid break and a rescue break in succession. Can a viewer track the same chicken from the side to the head and back up, and point to which bear paid? If the hit disappears in the crowd, clear the overlap first. Skip a full-screen flash, camera shake or coin shower.

## What the player follows

1. **Look across the board.** Keep all seven bays visible in portrait. A wooden shelf divides each bay into the growing flock above and the bear and any cage below. Put the live fraction on the shelf and the bear value beside its target. The shelf heights vary, so the player can read the piles by silhouette.
2. **Follow several chances at once.** One tap starts a paid round. In the recorded section, small groups enter from the left, spread across the top and fall between the dividers. Several are airborne while others settle. Vary their spacing, rotation and arc. Keep individuals visible in the pile. A landing changes the local count. A launch changes the cannon count. Avoid synchronized rows and a pause between volleys.
3. **See the floor give way.** The count can pass the target while the wood gives way. The crossing fires once. Keep the chicken that broke the lid visible through its bounce on the bear. Leave the gap visible. Later arrivals join the same pile below. There is one bear award per bay and no second hit threshold.
4. **Watch a rescue change this round.** When a cage opens, hold the board including chicks in flight. Let the rescued character travel from the bay into the foreground. Show the extra count, then put the character beside the cannon with the reserve. Resume from exactly the same positions. Finish the current supply, reload the reserve and continue into the existing piles without another tap or debit.
5. **See what changed.** The bear award appears locally first. Coins carry value to the running total. Separate small count markers travel to the progress meter. The reserve, the qualifying count and the money are different quantities. Keep a partial return quiet. Show a final result only when no chicks, impacts or rescues remain.

## Mobile betting UI

**Selected betting layout.** Keep one fixed control row under the cannon. The player should be able to see the price of the next tap and whether the current bet is still playing. The idle layout is a Flock Drop decision. The clip starts during a round. Amounts below are play-money examples.

```text
Balance $19.84       Last return $0.04    Menu
        0 / 80 chicks · Next 4 free spins
              seven bays and piles
             cannon and reserve
[ Stake ]       [ Bet $0.20 ]       [ Autoplay ]
```

- **Connect the controls to the scene.** Use the same painted metal rim on the centre button and the left-hand cannon. Use a single solid accent for the active Bet button, neutral side buttons and steady, high-contrast digits. Skip the idle pulse. Leave the cannon and the board untappable.
- **Preserve the playfield.** Keep the three buttons above the phone's bottom safe area. Aim for 48 CSS pixels of touch height with at least 8 pixels between targets. On short screens trim scenery before shrinking controls or hiding the outer bays. Put sound and rules in Menu. Keep simulation and balance-reset tools in a separate test view.
- **Show each number where it belongs.** Put the count on each shelf and the multiplier next to its bear. Label the reserve `+23 chicks` beside the cannon. Keep the free-spin meter separate from money. The return amount at the top changes from `Last return` to `Round so far` on a new bet.

| State | What the player sees and can do |
| --- | --- |
| Ready | Stake opens a sheet of amounts. Choosing one only updates the price on Bet. One tap on `Bet $0.20` commits that amount once. |
| In flight | The same button becomes a disabled `Playing` with the original stake below. Lock stake changes. A second tap cannot queue a bet. |
| Rescue and reload | Keep `Playing` through the rescue, then show `Reloading` with the same stake during refill. The extra chicks launch automatically. Never show a second price or ask for another tap. |
| Free spins | Show remaining spins in the centre and keep the original stake visible. No new paid bet until the feature finishes. |
| Settled | Show the total returned, including zero. For a $0.20 bet from $20.00, a $0.04 return leaves $19.84. Show this quietly. Reserve win treatment for returns above the stake. |
| Insufficient balance | Disable Bet and autoplay start, explain the shortfall and leave Stake available. Never lower the stake automatically. |

**Autoplay.** Tapping Autoplay opens setup. Show the paid round count, stake per round and total planned stake before an explicit Start. Keep Stop accessible during rescues and celebrations. Stop cancels future paid rounds and lets the current one finish. Dismissing an overlay or tapping during the 350 ms post-celebration guard must never start or queue paid play.

Keep the recorded/test selector, pause, slow motion, pace and step controls in the review version. In player view, use that space for the fixed bottom row. Show a free-spin goal only if the feature is enabled.

**Phone checks.** Compare 368×656 and 390×844. Check a long currency amount, a stake change, rapid double taps, a rescue with autoplay stopped and a celebration dismissal. Probe Bet, Stake and Autoplay 100 ms after dismissal, then wait past 370 ms. With autoplay initially off, all three must leave the stake, paid-round count and balance unchanged. Only a fresh deliberate action can start another paid round.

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

For the first review compare the pile opening, rescue and reload against the measured sequence. Keep the selected recorded pace of 9.8 seconds for the +17 replay.
