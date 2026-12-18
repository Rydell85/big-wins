# Seven-bay replay

Built from [the round-flow brief](../flock-drop-round-flow.md). Open `index.html` in a browser; there is no build step. It borrows the hens, bears and background from `../prototype/`.

It plays one fixed example so the round can be judged before any math is written. There is no draw, and the prizes shown have no RTP.

## What to look at

- **Recorded +23** follows the recording and stops where the recording stops, during the reload. Nothing is settled.
- **Test +17** plays the same first 100 chicks with a reserve of 17, then the second wave and the settlement. Bay 2 goes from 14/25 at the rescue to 19/25 before the reload, and its sixth new chick opens it.
- The arrows step through the checkpoints. **Slow** plays at a quarter of the speed. `?round=test17` opens the test directly.

## Files

- `round.js`: the rules. It turns a round into an ordered list of events and draws nothing. A rescue stops the board clock, and chicks, markers and coins hang where they are.
- `view.js`: draws that list and holds the review controls. It decides nothing.

## Length of a round

Measured on the +17 test, from the tap:

| Pace | Rescue | Reload | Settled |
| --- | ---: | ---: | ---: |
| Recorded pace | 1.9 s | 6.3 s | 9.8 s |
| Short reveal: the board is held 1.1 s, not 2.25 s | 1.9 s | 5.1 s | 8.7 s |
| Fast travel: flights, markers and coins about 30% quicker | 1.3 s | 5.0 s | 7.9 s |

**Decided by the owner, 18 December 2026: the recorded pace, 9.8 s.** It replaces the earlier limit of 7 seconds for the seven-bay round. The results are the same at every pace; the menu on the page switches between them.

## Filled in, not recorded

- Everything before the first recorded frame (1.3 s), the order in which single chicks land, and their paths.
- The second wave and the settlement.
- The pipe is at the top left here, because the recorded round fills from the left. The five-crate prototype has it at the top right.
- The meter shows 80 as its goal, the first free-spin step in the reference rules. Free spins are counted in `round.js` and not played. Whether Flock Drop has them is the owner's decision.
- The rules for metal and eggs are in `round.js` and tested, but the page does not draw them: the recorded round has neither.

## Frame rate

Emulated Pixel 5 over a whole +17 round, installed Chrome: 82 frames per second with the processor slowed four times, 39 slowed six times. The page halves its drawing resolution by itself when it falls behind. It has not been run on a real phone, and its sound has not been heard.
