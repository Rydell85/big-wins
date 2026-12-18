# Flock Drop, seven bays: maths

18 December 2026. **Approved by the owner on 18 December 2026: 3x, 7x and 12x, all at 96%.** This web prototype still plays fixed examples at placeholder prices. The approved figures are used in the build for Solidicon's own game engine, which has a real random draw and play money. That build is kept outside this public repository.

**For anyone who writes a draw from this:** do not use .NET's seeded `System.Random`. Its patterns over a load of 100 chicks made an ordinary bet return 97.2% instead of 96.0%. The sfc32 generator gave 96.009% ± 0.009 over 400 million bets. Draw the board after the bet is paid, and do not show it before: the boards return different amounts.

The figures are exact unless marked simulated. Settings: `flock-drop-math/seven/model.json`. Engine: `engine7.py`. Output: `final7.out`.

## Proposed prices

| Choice | What the player gets | Price today | Proposed price | Return to player | Pays back more than its price |
| --- | --- | ---: | ---: | ---: | ---: |
| Ordinary bet | 100 chicks | 1x | 1x | 96.00% | 29.0% |
| Chick Boost | 120 chicks | 3x | 3x | 96.01% | 36.9% |
| Head Start | 100 chicks, meter from 45, four free spins at 80 | 3x | 7x | 95.98% | 39.3% |
| Flock Attack | four free spins of 120 chicks | 100x | 12x | 96.01% | 38.0% |

With these boards, today's prices would return 224% on Head Start, so the house would lose, and 11.5% on Flock Attack.

Flock Attack can cost close to 100x if it pays more: with every bear paying 8 times as much in those four spins, the price is 96x at the same 96.01%.

## The round

- Each chick picks its bay on its own, with these chances from left to right: 6, 11, 18, 30, 18, 11 and 6%. They replace the four coin flips of the five-crate game.
- Bears pay 10x, 3x, 1x, 0.2x, 1x, 3x and 10x, as on screen today.
- One of six boards is drawn, then shown as listed or mirrored.
- A cage brings 10, 17, 23 or 40 chicks, with chances of 35, 30, 25 and 10%. They join the same round when the cannon is empty, and can open another cage.
- No metal and no eggs.

| Chance | Targets | Cages in bays | Ordinary bet returns |
| ---: | --- | --- | ---: |
| 18% | 15, 20, 30, 5, 25, 20, 15 | 4 | 83.5% |
| 20% | 10, 20, 30, 30, 25, 20, 15 | 2, 5 | 103.7% |
| 16% | 15, 15, 25, 30, 30, 25, 15 | 4, 5 | 100.3% |
| 16% | 15, 15, 30, 30, 30, 25, 15 | 2, 4 | 98.6% |
| 18% | 15, 20, 20, 30, 25, 25, 15 | 4, 5 | 95.8% |
| 12% | 15, 20, 20, 30, 25, 20, 15 | 4, 6 | 93.3% |

**The next board must never be visible before the bet is paid.** The boards return different amounts, so a player who could see the next one would only bet on the good ones.

## How an ordinary bet plays

| Result | Share of rounds |
| --- | ---: |
| More than the bet | 29.0% |
| Exactly the bet | 7.2% |
| Less than the bet | 38.2% |
| Nothing | 25.6% |

A win of 10x or more comes 1 round in 42, and 20x or more 1 in 24,185. The most a round can pay is 28.2x. That is low next to the 873x of the five-crate game.

## What the game would need

- A real draw in place of the fixed example, with the board drawn after the bet is paid.
- Head Start gives exactly four free spins here. `round.js` adds more at 100 and above, which would raise the return.
- Free spins use the same boards, cages and prizes as an ordinary round, with 120 chicks, and cannot win more free spins. Today's example always adds 23 chicks.
- The recorded example has three cages and is not one of the six boards. It would return about 204% as a real board.

## Checks

- `count7.py` walks through every possible outcome of five small games with exact fractions. The engine matches to 14 decimals.
- `check7.py` plays 20 million purchases of each kind with separate code. All four are within 2.3 standard errors. Two were near that limit, so 300 million more 120-chick rounds were played: the difference was 0.3 standard errors.
- `concepts/tests/seven-bay.math.test.js` plays 2,000 random rounds through the prototype's own `round.js`. Money, meter and piles match the rules used here every time.
