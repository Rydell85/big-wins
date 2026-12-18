# Flock Drop (working title)

One tap fires 100 chickens out of a bent pipe; they bounce down a peg board into 11 pits, and every pit whose lid takes enough hits breaks open and pays the prize printed on it.

Concept from the game concept team, 17 December 2026, from the owner's idea. Restrictions used: the team's draft, not yet confirmed by its owner.

## Verdict

**Does not pass yet; one condition is left.** The critic's verdict on the 9-pit version was that it becomes "passes with risks" once two things are true. The minimum bet was one, and is settled. The other is open:

- A prototype must show that players understand the game without rules. A playable prototype now exists for that test (see Build).

The critic's strongest objection was that the 9-pit game was flat. This version uses the 11-pit board from math pass 3, which was made to answer that. The 11-pit math has been checked by an exact engine and a simulation, but the critic has not reviewed this version of the concept.

## Target

Kenya, men 18 to 30, betting 0.10 to 0.20 USD on a low-end Android phone between sports bets, often on autoplay. The game suits them because it needs one tap, no timing and no reading. This is the team's choice, not a finding.

## How a round plays

A round takes 5.3 seconds with one touch, or 6.8 seconds when a ring 1 or edge lid breaks (1 round in 154). Autoplay follows the same timing.

| Time | What happens |
|---|---|
| 0.0 s | The player taps Bet. The stake leaves the balance and the pipe bulges. |
| 0.4 to 3.1 s | The pipe fires 10 volleys of 10 chickens, one volley every 0.3 seconds. Each chicken bounces down 10 rows of pegs in 1.5 seconds. |
| 1.9 to 3.7 s | Chickens land. Every lid shows a fill bar that grows with each hit, and the lid cracks in three stages. A lid breaks this early in few rounds, so this stretch is carried by the bars filling. |
| 3.7 to 4.6 s | Lids that are 3 hits or fewer from breaking show a large numeral. The first lid typically breaks in volley 8, at about 4.0 seconds, and most breaks come in the last volleys. |
| 4.6 s | The last chicken has landed. Two or three lids are open in 84% of rounds. |
| 4.6 to 5.3 s | The result is shown and Bet goes live at 5.3 seconds. |
| 4.6 to 6.8 s | Only when a ring 1 or edge lid broke: the celebration uses this window. |

**The common round (63% of rounds)** opens one to three centre lids and pays back less than the bet, typically 0.2x to 0.4x. It is shown quietly as money returned, with no win fanfare, so a loss is not dressed up as a win.

**The small win (1 round in 40)** breaks a ring 2 lid for about 4.4x. It gets a short flourish inside the normal round: the pit turns gold and the amount pops.

**The good round (1 round in 161)** breaks a ring 1 lid for about 24x. This is the win that almost half of all 100-bet sessions contain, so it gets the real celebration: flash, vibration, the amount large on screen.

**The best round (1 round in 3,564)** breaks an edge lid for about 150x. The amount takes over the full screen and counts up, and a gold ribbon stays through the next autoplay round so it cannot be missed.

**Touches:** 1 per bet, 2 to start autoplay. **Time to first bet:** there is no intro screen; the game opens on the board with the stake at 0.10 USD and Bet pulsing. Target is a first bet within 5 seconds of load. **During a celebration** Bet is not live until 6.8 seconds; a tap closes the celebration and never places a bet.

**What the eye follows:** the lids, not the chickens. Nobody can track one chicken at 33 per second. All 100 are drawn as single sprites, grouped only in time as 10 bursts. Prizes are printed on the pit fronts in currency at the current stake, and the fill bar on each lid shows how close it is from the first landing, which is the answer to "why did a full-looking pit stay shut".

## What makes it different

The closest existing game is multi-ball Plinko, where each ball pays on its own. Here one bet buys the whole flock, and a pit pays only if the flock breaks its lid, so the bell curve becomes a visible race against the thresholds. The result is a real draw of 100 independent drops on a fair board. Nothing is fitted, so a lid at "1 left" really was one chicken short. It is not a re-skin of Crash or Mines.

## Math

Full detail and code are in `flock-drop-math-v3.md` and the `flock-drop-math/v3/` folder. Figures are exact unless marked simulated. The earlier 9-pit math is kept in `flock-drop-math.md` for reference.

**Model.** 10 rows of pegs, 11 pits, mirrored left and right. Each chicken bounces left or right with equal chance, so pit odds are the binomial ones (1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1 out of 1,024). This is the pachinko bell curve from the idea. The result is a real draw of 100 independent drops. A new math model is needed; neither the crash nor the mines model carries it.

| Pit ring | Pits | Average hits | Lid breaks at | How often | Prize (97% option) |
|---|---|---|---|---|---|
| Centre | 1 | 24.6 | 21 hits | 83% of rounds | 0.2x |
| Ring 4 | 2 | 20.5 | 21 hits | 49% each | 0.2x |
| Ring 3 | 2 | 11.7 | 15 hits | 19% each | 0.8x |
| Ring 2 | 2 | 4.4 | 10 hits | 1 round in 40 | 4.4x |
| Ring 1 | 2 | 1.0 | 5 hits | 1 round in 161 | 24x |
| Edge | 2 | 0.1 | 3 hits | 1 round in 3,564 | 150x |

**RTP options.** The board and thresholds are identical at all five options; only the three outer prizes change. One prize table per option, at every stake:

| Option | Ring 2 | Ring 1 | Edge | Exact RTP |
|---|---|---|---|---|
| 98% | 4.6x | 25x | 145x | 97.997% |
| 97% | 4.4x | 24x | 150x | 97.009% |
| 96% | 4.0x | 24x | 150x | 95.993% |
| 94% | 4.2x | 20x | 150x | 94.017% |
| 92% | 3.4x | 20x | 150x | 91.985% |

The prizes do not form a tidy series from option to option, because ring 1 is a coarse lever. That is worth a tidy-up pass before certification.

**Stakes and payout cap.** The minimum bet is 0.10 USD and stakes go in multiples of 0.05 USD, so every prize is a whole number of cents and no rounding is needed. The maximum payout is set by the operator and is not part of this design. One consequence to tell operators: at a stake where their cap is lower than the edge prize, the real RTP at that stake is below the published figure. With a 25,000 USD cap that starts above a 166 USD bet.

**How it feels.**

| Measure | Value |
|---|---|
| Rounds paying less than the bet | 62.7% |
| Rounds paying exactly the bet | 13.8% |
| Rounds paying more than the bet | 23.4% |
| Rounds paying nothing | 1 in 1,022 |
| Median payout | 0.4x |
| A win of 10x or more | 1 round in 154 |
| A win of 100x or more | 1 round in 3,564 |
| Longest run of under-stake rounds in 1,000 | typically 13 (simulated) |
| Standard deviation per round | 3.23x |
| RTP points in the top prize | 4.2 |
| Highest reachable total | about 359x (never in practice) |

**A session of 100 bets at 0.10 USD** (10.00 USD staked, about 9 minutes; simulated from the exact payout distribution): the typical end balance is 9.00 USD, nine sessions in ten end between 6.82 and 14.32 USD, and 34% end ahead. 96% of sessions see at least one ring 2 win, 46% see a ring 1 win of about 24x, and 2.8% see an edge lid.

**Low volatility versus "small bets, massive wins".** The game serves low volatility first, with a ladder of 4.4x, 24x and 150x on top. The realistic top win is 150x: 15 USD on a 0.10 bet. Since the operator now sets the payout cap, a much larger and rarer top prize is possible later without changing the board, by raising the edge lid from 3 hits to 4 (once in about 151,000 rounds).

**Exploits.** None from timing, since the result is drawn when the bet is placed. Stakes that are not multiples of 0.05 USD must not be offered. Outside the rare prizes the game is calm, so it clears bonus wagering cheaply; operators should weight it.

## Look and thumbnail

Tough, cocky village roosters and hens, drawn bold and comic with the swagger of a football crowd. They are not cute chicks, which answers the theory that cute does not work in Africa. No chicken is hurt: they land on their feet, pop out of the pit and strut off, and the lid takes the damage. The setting is a market stall with a dented metal drainpipe.

**Thumbnail:** one rooster bursting out of the mouth of a bent pipe towards the viewer, with the flock behind it.

**First concept art (Higgsfield; a starting point, not final art):**

- `art/thumbnail.jpg`: a rooster bursting from the bent pipe with the flock behind. It matches the brief and reads at small size.
- `art/screen.jpg`: the board in portrait with the pipe and a market-stall backdrop. It was made for the earlier 9-pit board; the betting bar is a placeholder.
- `art/characters.jpg`: four chickens in the tough, not cute, tone. One has a dark stain on its shorts that should be removed.

## Build

The game code and GameHub were not available to the team. Everything here about what exists in the codebase is an assumption to verify.

- **Prototype:** a playable browser prototype of this concept exists, with the real math, the round timeline, fill bars, celebrations and autoplay. It draws results in the browser and uses play money. It is for testing whether players understand the game, not a base for production code.
- **Size:** medium if the backend accepts a new game type cleanly, large if not. A re-skin would be small. New backend work is approved.
- **Reused (assumed):** menu, bet controls, autoplay, translations, balance, loading.
- **New:** round logic, board and lid UI, all art, animation and sound, the server-side math, and a new backend game type with five prize tables (one per RTP option).
- **Paths without physics:** the server sends 100 pit numbers in firing order. Pit number k means k bounces to the right out of 10, so the client shuffles the bounces with a seed from the round ID and moves each chicken peg to peg. It always lands in the right pit and replays identically.
- **Performance:** 100 sprites from one image sheet at 30 frames per second on a Tecno Pop 7 (2 GB). The device is an assumption to confirm against real player data.
- **Screen width:** 11 pits on a 360-pixel-wide phone leaves about 31 pixels per pit, so prize labels are small. Check legibility on a real low-end phone.
- **Load:** target under 3 seconds; sound and big-win assets load after the first frame.
- **First version leaves out:** chicken costumes, the day-to-night backdrop, the close-up on the winning chicken and the comic straggler. Keep at least one of them, so rounds vary by more than the lid pattern.
- **Test first with players:** the thumbnail against alternatives, then the prototype. Do players understand lids and prizes without rules, and do they bet within 5 seconds?

## Risks

1. **Most rounds return less than the bet.** 63% of rounds break lids and still lose money. That is honest only if shown quietly, and it may feel thin over a long session.
2. **The first three seconds decide little.** On a fair board the lids that matter are settled by the last volleys. The fill bars are there to carry this stretch; the prototype must show whether they do.
3. **Understanding.** A lid breaking usually comes with a small loss. This is the main thing to test.
4. **The top win is modest** (150x) for a game sold on "small bets, massive wins".
5. **Round length has little room.** A celebration round is 6.8 seconds against a 7 second limit.
6. **Countdowns can skip.** Ten chickens land together, so a lid can go from 3 to broken without showing 2 and 1.
7. **The math costs more than it looks.** Five tables to certify, and operators care about math.
8. **The build depends on things nobody has checked:** that the platform supports a minimum bet and stake ladder per game, and that prizes come out in whole units in local currencies such as shillings.
9. **Review gap.** The 11-pit math and this version of the design were made by the team lead and have not been through the designer or the critic.

## Restrictions check

| Restriction | Result | Note |
|---|---|---|
| Round 7 s at most (hard) | Pass, little room | 5.3 s, or 6.8 s with a celebration. |
| No press and hold (hard) | Pass | Tap only. |
| Understood without rules (hard) | Fail until tested | Prize is printed on each pit and a fill bar shows each lid's progress, but a lid breaking usually comes with a loss. |
| No accidental bets (hard) | Pass | Bet is not live during a celebration; a tap closes it and does not bet. |
| Named target (hard) | Pass | Kenya, men 18 to 30. |
| No violence or sex (hard) | Pass | No chicken is hurt. |
| RTP 97% and all five options (hard) | Pass at stakes in multiples of 0.05 USD | Exact. Rounding is worked out in USD only, not in shillings or other currencies. Below the published RTP at stakes where an operator's payout cap is under the edge prize. |
| Bets 0.01 to 250 USD, payout 25,000 (hard) | Changed by the owner | Minimum bet 0.10 USD for this game; maximum payout left to the operator. |
| Win capped (hard) | Left to the operator | The game itself has no cap; the edge prize at a 250 USD bet is 37,500 USD unless the operator caps it. |
| Few touches | Pass | 1 per bet. |
| No mandatory intro | Pass | Opens on the board. |
| Big win unmissable, even on autoplay | Pass | Full screen plus ribbon. |
| Small variations | Weak in first version | Lid pattern only. |
| Cute themes theory | Addressed | Tough roosters; thumbnail test planned. |
| Fun with little money | Lasts, fun unproven | 100 bets at 0.10 USD typically end at 9.00 of 10.00 USD. The 0.10 USD minimum is ten times the usual one. |
| Recognisable thumbnail | Pass | Rooster bursting from a pipe. |
| Low volatility with massive wins | Low volatility yes, massive wins modest | Ladder of 4.4x, 24x and 150x. |
| Prefer existing math | Broken on purpose | The real 100-drop draw is the game. |
| Reuse Crash or Mines | Broken on purpose | Fits neither; shell reuse assumed. |
| Shared menu | Pass | Planned. |
| Fast load | Target only | Under 3 s. |
| Translatable | Pass | Mostly numerals; a few strings. |
| Simple first version | Broken on purpose | Medium to large: a new backend game type and five prize tables. |
| Not only a re-skin | Pass | New game. |

## Decisions for you

1. **Decided (owner, 17 Dec): every bet fires 100 chickens.**
2. **Decided (owner, 18 Dec): minimum bet 0.10 USD.**
3. **Decided (owner, 18 Dec): the maximum payout is set by the operator and is not designed for here.** No stake tiers.
4. **Decided (owner, 17 Dec): new backend work is allowed.**
5. **Decided (owner, 18 Dec): the 11-pit board.** The 9-pit version of this document is superseded.
6. **Accept breaking two soft restrictions?** The game reuses neither the Crash nor the Mines structure and needs new math. Recommendation: yes, since it is a new concept and not a re-skin, but prove the math on the server and the 100-sprite prototype before any art is made.
7. **Target market.** Kenya, men 18 to 30, is the team's choice. Confirm or change.
8. **Art direction.** Three first images are in the `art` folder. Pick a direction or ask for more.

## Directions not taken

- **Pipe Jam** (crash with a flock, cash out before the pipe jams): a crash re-skin where the bell curve is decoration, and the round runs over 7 seconds.
- **Crack the Last Lids** (the flock clears the board, then you pick lids as in Mines): player-paced so it breaks 7 seconds, and the top win is only about 35x.
