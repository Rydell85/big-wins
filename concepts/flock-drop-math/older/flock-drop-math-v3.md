# Flock Drop: math pass 3, a board with a 20x to 50x step

18 December 2026. Asked for after the critic called the game flat: on the current board a win of 10x or more comes once in 4,370 rounds, and nothing sits between about 9x and 390x.

All figures are exact (computed from the binomial formulas and an exact payout distribution) unless marked simulated. The engine first reproduced the current board's figures (96.977% RTP, 31.2% of rounds above the stake). Code and output are in `flock-drop-math/v3/`.

**Update after the owner's decisions on 18 December:** the minimum bet is 0.10 USD and the maximum payout is left to the operator. The table for stakes above 50 USD below is therefore not needed, and the session figures double in money terms (a 0.10 USD bet wins 15 USD on the edge lid).

## Result

A 9-pit board with one lid per pit has only five prize levels, which is why the gap exists. Two changes close it. The recommended one is a wider board.

**Recommended: 10 rows of pegs and 11 pits, one lid per pit (six prize levels).**

| Pit ring | Pits | Average hits | Lid breaks at | How often | Prize (97% option, stakes up to 50 USD) |
|---|---|---|---|---|---|
| Centre | 1 | 24.6 | 21 hits | 83% of rounds | 0.2x |
| Ring 4 | 2 | 20.5 | 21 hits | 49% each | 0.2x |
| Ring 3 | 2 | 11.7 | 15 hits | 19% each | 0.8x |
| Ring 2 | 2 | 4.4 | 10 hits | 1 round in 40 | 4.4x |
| Ring 1 | 2 | 1.0 | 5 hits | 1 round in 161 | 24x |
| Edge | 2 | 0.1 | 3 hits | 1 round in 3,564 | 150x |

The 20x to 50x step is ring 1: about 24x, once in 161 rounds.

## Compared with the current board

| Measure | Current (9 pits) | New (11 pits) |
|---|---|---|
| A win of 10x or more | 1 round in 4,370 | 1 round in 154 |
| A win of 100x or more | 1 round in 9,940 | 1 round in 3,564 |
| Top prize | about 390x | about 150x |
| Top prize on a 0.05 USD bet | 19.50 USD | 7.50 USD |
| Rounds paying more than the bet | 31.2% | 23.4% |
| Rounds paying exactly the bet | 7.9% | 13.8% |
| Rounds paying less than the bet | 60.9% | 62.7% |
| Rounds paying nothing | 1 in 78,000 | 1 in 1,022 |
| Median payout | 0.6x | 0.4x |
| Lids broken per round | 2.54 | 2.22 |
| Standard deviation per round | 4.09x | 3.23x |
| RTP points in the top prize | 3.9 | 4.2 |

The mid prizes are paid for by the small ones: fewer rounds end above the bet, and the top prize is smaller but comes almost three times as often.

## The five RTP options and the two stake tiers

The board and thresholds are fixed. Only the three outer prizes change.

Stakes up to 50 USD:

| Option | Ring 2 | Ring 1 | Edge | Exact RTP |
|---|---|---|---|---|
| 98% | 4.6x | 25x | 145x | 97.997% |
| 97% | 4.4x | 24x | 150x | 97.009% |
| 96% | 4.0x | 24x | 150x | 95.993% |
| 94% | 4.2x | 20x | 150x | 94.017% |
| 92% | 3.4x | 20x | 150x | 91.985% |

Stakes above 50 USD and up to 250 USD, with the 25,000 USD cap applied at a 250 USD bet:

| Option | Ring 2 | Ring 1 | Edge | Exact RTP |
|---|---|---|---|---|
| 98% | 5.0x | 27x | 65x | 98.011% |
| 97% | 4.8x | 26x | 70x | 97.022% |
| 96% | 4.4x | 26x | 70x | 96.006% |
| 94% | 3.8x | 25x | 75x | 94.001% |
| 92% | 3.8x | 22x | 70x | 91.998% |

All ten tables are within 0.025 points of target. The prizes are not a tidy series from option to option because ring 1 is a coarse lever (1x is worth 0.6 points); a cleaner series is possible with prize steps of 0.1x on ring 2.

## A session of 100 bets at 0.05 USD

Simulated from the exact payout distribution, 400,000 sessions. 5.00 USD staked.

| Outcome | Current board | New board |
|---|---|---|
| Unlucky (1 in 20) | 3.77 USD or less | 3.41 USD or less |
| Typical | 4.61 USD | 4.50 USD |
| Lucky (1 in 20) | 5.78 USD or more | 7.16 USD or more |
| Sessions ending ahead | 27% | 34% |
| Sessions with a win of about 24x or more | 1% | 46% |
| Sessions with a win of 100x or more | 1% | 2.8% |

The longest run of rounds paying less than the bet, in 1,000 rounds, is typically 13 (19 or fewer in 95% of cases).

## What it changes in the design and build

- **Board:** 11 pits and 10 rows. On a narrow phone each pit is about one fifth narrower, so prize labels and chickens get smaller.
- **Round length:** two more rows add about 0.3 seconds of fall, so a normal round is about 5.3 seconds and a celebration round about 6.8 seconds. That is inside 7 seconds with little room.
- **Celebrations:** the ring 2 win (4.4x, 1 round in 40) should get a short flourish inside the normal round. The longer celebration is for ring 1 and the edge.
- **First lid:** it typically breaks in volley 8 of 10, as on the current board (simulated, 1,000,000 rounds). The slow first three seconds are unchanged.
- **Minimum bet:** unchanged. Prizes are still in 0.2x steps, so the 0.05 USD minimum is still needed.

## Alternatives looked at

- **Calmer 11-pit board** (ring 2 at 7.2x once in 38 rounds, ring 1 at 39x once in 1,060, edge 155x): keeps 27% of rounds above the bet, but a win of 10x or more comes only once in 753 rounds. All ten tables fit.
- **9 pits with a gold plate under the outer and edge lids** (two break points per pit): outer 4.2x then 24x, edge 30x then 290x. It keeps the current board, the 390x-class top prize and 31% of rounds above the bet, with a win of 20x or more once in 268 rounds. It adds a second rule for the player to learn, and the 92% option did not fit in the range searched.

## Not verified

- A simulation of the full payout at all ten tables (one table was simulated: 97.2% against 97.0% exact, within sampling error at 1,000,000 rounds).
- Rounding at 0.01 to 0.04 USD on the new board.
- Navigator limits.
