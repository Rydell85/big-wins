# Tasks

Claim a task by adding your name in brackets at the end of the line before you start. Tick it when the pull request is merged. Add new tasks at the bottom of the right section.

## Open

- [ ] Independently recompute the 150-hen math in `concepts/flock-drop-math.md` with a script that does not reuse `eng150.py`, and report any figure that differs. Nobody but the author has checked this table.
- [ ] Make the browser tests fail with a non-zero exit code when a check fails, in place of printing results to be read.
- [ ] Review the changes made after the last independent review: the centre lid paying nothing, the autoplay stop, the bet change clearing the last result, and the move to 150 hens.
- [ ] Listen to the sound on a real phone and adjust the mix. It was written without being heard.
- [ ] Try the prototype on a real low-end Android phone held upright and note what is hard to read.
- [ ] Redraw the thumbnail background as the village market; the houses currently look European.
- [ ] Tidy the end bear prize across the five RTP options, so it forms a sensible series. Needs finer prize steps; keep payouts in whole cents.
- [ ] Document the seven-bay round, rescue timing, same-board reinforcements and proposed mobile betting controls for the gameplay prototype. [Claude, taken over from Codex; written in `concepts/flock-drop-round-flow.md`]
- [ ] Build the deterministic seven-bay replay from `concepts/flock-drop-round-flow.md`: the recorded round and the +17 test. [Claude]
- [ ] New pictures for the seven-bay replay, approved by the owner: a painted cannon with its machine and feed pipe, and a spread-wing chick in every colour. [Claude]
- [ ] Sound for the seven-bay replay: effects, music and the mix, in `sound.js`. [Claude]
- [ ] Square bear for the seven-bay replay, drawn like the chickens, asked for by the owner. [Claude]
- [ ] Compare the seven-bay replay with the recording, verify the rescue and award cues, and document the visual targets. [Claude, taken over from Codex; targets written, cues covered by the browser test]
- [ ] Prototype and document a Buy Bonus selector with two boosts and a direct bonus in the seven-bay replay. [Claude, taken over from Codex; built, waiting for the owner's prices]

- [ ] Replace the seven-bay prototype’s brown palette with bright casino colors. [Claude, taken over from Codex; merged in bd21192]

- [ ] Exact maths for the seven-bay round and the three Buy Bonus choices, as a proposal. [Claude]
- [ ] Faster drawing in the seven-bay replay for slow phones. Painting the pipe, panel and posts once and using smaller chick pictures gave no clear gain (about 28 against 26 frames per second at six times slowdown), so it was not kept. Measure on a real phone first.
- [ ] Rebuild the seven-bay game in Solidicon's own engine with the approved maths and a real random draw, play money only. Asked for by the owner. The code stays outside this public repository. [Claude; first playable build made]

## Waiting on the owner

- [ ] Confirm that the middle and end lids pay as well as the bears. The end lid alone (23x) currently triggers the BIG WIN.
- [ ] Confirm the target market (Kenya, men 18 to 30, is a placeholder).
- [ ] Run the player test: do people understand lids, bears and the two amounts without reading rules?

## Done

- [x] Seven-bay prices and return to player: the owner approved 3x, 7x and 12x at 96% (18 Dec 2026), as in `concepts/flock-drop-seven-math.md`.
- [x] Colours of the seven-bay prototype: the owner chose the blue and purple palette over the brown one (18 Dec 2026).
- [x] Free spins: the owner allows them as a Buy Bonus option (18 Dec 2026). An ordinary bet has none, and shows no meter.
- [x] Betting controls: the owner chose the Stake / Bet with price / Autoplay row (18 Dec 2026).
- [x] Pace of the seven-bay round: the owner chose the recorded pace, 9.8 s for the +17 test (18 Dec 2026).
- [x] Concept, math and prototype for five crates with bears, portrait, 150 hens.
