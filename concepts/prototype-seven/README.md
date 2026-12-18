# Seven-bay replay

Built from [the round-flow brief](../flock-drop-round-flow.md). Open `index.html` in a browser; there is no build step. It borrows the hens, bears and background from `../prototype/`.

It opens in the player view. The review tools are under Menu, or at `?view=review`.

It plays one fixed example so the round can be judged before any math is written. There is no draw, and the prizes shown have no RTP.

## Compare the picture with the reference

See the [visual direction and timing guide](../flock-drop-round-flow.md#visual-direction-from-the-recording) for the shelf travel diagram and eight comparison frames. In Recorded +23 the first frame of the recording is 1.30 s from the tap. Compare the +17 example separately for the second opening and bounce.

## The betting row

Chosen by the owner on 18 December 2026 from the proposal in the brief. Play money; every bet plays the same +17 example and returns 3.2x, so the balance says nothing about the game.

- **Stake** opens a sheet of amounts and changes only the price on **Bet**. Both are locked while a round runs, through the rescue and the reload.
- **Autoplay** opens a setup sheet with the number of rounds, the stake and the total. Nothing is paid before Start. Stop works at any time and lets the round finish.
- For 350 ms after a round, and after a sheet closes, the row ignores taps, so a late tap cannot place a bet. Stop is the exception.
- The meter and its count markers are left out of the player view until it is decided whether the game has free spins.
- There is no big-win celebration here yet. When one is added, closing it needs the same 350 ms guard.

## What to look at in the review view

- **Recorded +23** follows the recording and stops where the recording stops, during the reload. Nothing is settled.
- **Test +17** plays the same first 100 chicks with a reserve of 17, then the second wave and the settlement. Bay 2 goes from 14/25 at the rescue to 19/25 before the reload, and its sixth new chick opens it.
- The arrows step through the checkpoints. **Slow** plays at a quarter of the speed. `?round=test17` opens the test in the review view.

## The shelves

A shelf sinks as chicks land on it, stays still while the board is held, and breaks where it has got to. Bay 2 follows the three heights measured in the visual direction: 428, 441 and 457 at 9, 14 and 19 chicks. The other bays use the same weight per chick, which is our choice. The piles are rows of four and three. The "more" labels stay for the reload, because they answer the question the brief asks of a pile.

![Before and after at 1.30, 1.85 and 6.25 s, on both phone sizes.](../art/seven-bay-shelf-before-after.jpg)

## The pictures

The barrel, its feed pipe, the machine behind the buttons and the spread-wing chick were generated with Higgsfield from the prototype's own art (18 December 2026, 6 credits). About 80 KB together. The chick is one picture per colour; `spread()` in `view.js` bends the wings from the body, so there are no frames to flip through. The cannon still shoots from the side. The planks of the machine were recoloured from brown to purple in code, to match the palette.

The square bear (the owner's request, 18 December 2026, 4 credits for two versions) has four poses in `bears.png`: grin, laugh, hit and dazed. All four stand on the same line with the head in the same place, so the bird and the cap meet the same spot. The five-crate prototype keeps its own bear.

## The hit

The chick that fills a shelf goes through it, lands on the bear's head and bounces back up; the bear's cap falls last. It follows the timing table in the brief.

- It is the same chick all the way, not an added one, and it ends in its own place in the pile. It is drawn larger (24 pixels, not 17) and in front of the flock during the hit.
- The moment of contact is the bear award in `round.js`, so the hit and the money cannot drift apart. In the +17 test bay 2 breaks at 7.87 s, is hit at 8.35 s and the bounce peaks at 8.55 s.
- A rescue freezes the drop just after the split and continues from the same pose.
- The cap and the spread wings are drawn in code over the borrowed pictures. There is no picture of a startled bear, so he stays smug until he is hit.

## Files

- `round.js`: the rules. It turns a round into an ordered list of events and draws nothing. A rescue stops the board clock, and chicks, markers and coins hang where they are.
- `view.js`: draws that list and holds the review controls. It decides nothing.
- `player.js`: the betting row, the balance and autoplay.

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
- The pipe is at the left edge here and fires sideways, because the recorded round fills from the left. The five-crate prototype has it at the top right.
- The meter shows 80 as its goal, the first free-spin step in the reference rules. Free spins are counted in `round.js` and not played. Whether Flock Drop has them is the owner's decision.
- The rules for metal and eggs are in `round.js` and tested, but the page does not draw them: the recorded round has neither.

## Frame rate

Emulated Pixel 5 over a whole +17 round, installed Chrome: about 70 frames per second with the processor slowed four times, 36 slowed six times. Readings swing by a third between runs. The page halves its drawing resolution by itself when it falls behind. It has not been run on a real phone, and its sound has not been heard.

## Sound

`sound.js` turns the round's events into sounds. It follows the event clock, so a round always sounds the same. In the player view sound is on from the first tap and can be switched off under Menu; the choice is remembered. It stops when the page is hidden. In the review view it is off until the note button is pressed.

- Landings rise in pitch as a shelf fills, and the wood creaks on the last three places.
- A break is a crack, then a thump, a grunt and a spring when the bird hits the bear.
- The music goes down while a rescue is shown.
- The jingle plays only when a round returns more than it cost. Otherwise the bears chuckle.

The sounds and the music were generated with Higgsfield (18 December 2026, about 28 credits). `sound-fx.js` and `sound-music.js` hold them, about 400 KB together, and are only fetched when sound is on. Levels were set by measurement; nobody has judged them by ear yet.

## Buy Bonus

Three choices, with placeholder prices: Chick Boost (120 chicks, 3x the stake), Head Start (meter from 45, 4 free spins at 80, 3x) and Flock Attack (4 free spins at once, 100x). Activate only chooses; the price is paid by a separate tap on Bet. Autoplay cannot be started while a choice is active. Every round is a fixed example from `bonus.js`, with no draw and no RTP.

Prices with maths behind them are proposed in [the seven-bay maths](../flock-drop-seven-math.md) and wait for the owner.

Free spins exist only inside these choices. The win jingle compares the whole purchase with its price.
