# Flock Drop: math

18 December 2026. Five crates, a lid stage and a bear stage each. Earlier boards are kept in `flock-drop-math/older/`.

All figures are exact (binomial formulas and an exact payout distribution) unless marked simulated. Code and output are in `flock-drop-math/v7/`. The prototype's own JavaScript was run for 2,000,000 rounds per RTP option and agrees. An independent reviewer recomputed an earlier 100-hen version with its own script and it matched. This 150-hen table uses the same engine and has not been independently recomputed.

## Model

One bet fires 150 hens, in 10 volleys of 15. Each hen's crate is drawn as 4 fair coin flips, and the crate number is the number of heads. The chance of each of the five crates is therefore 1, 4, 6, 4, 1 out of 16: the bell curve. The hens are independent, and nothing is fitted.

Each crate has two stages. Enough hits crack the lid, which pays the lid prize. More hits knock out the bear, which pays the bear's bounty on top.

| Crate | Average hits | Lid cracks at | How often | Lid pays | Bear out at | How often | Bear pays |
|---|---|---|---|---|---|---|---|
| Centre (1) | 56.3 | 22 hits | every round | nothing | 59 hits | 35% of rounds | 1.6x |
| Middle (2) | 37.5 | 39 hits | 42% each | 0.2x | 50 hits | 1 round in 37 | 3.0x |
| End (2) | 9.4 | 19 hits | 1 round in 185 | 23x | 24 hits | 1 round in 23,294 | 850x |

"1 round in" figures count either of the two crates. Prizes are for the 97% option.

The centre lid is set low on purpose. It cracks in every round, typically in the fourth volley, and pays nothing. Its job is to bring the centre bear out mid-round, so the rest of the round is the fight to knock it out.

**Why the numbers moved from the 100-hen version.** With more hens, each crate's count sits closer to its average, so every threshold was set again to keep the events about as frequent as before. The game is not looser or tighter for having 150 hens; the RTP is the same.

## The five RTP options

The crates and thresholds are fixed, and so are the centre bear (1.6x), the middle lid (0.2x) and the middle bear (3.0x). Only the two end prizes change.

| Option | End lid | End bear | Top prize | Exact RTP |
|---|---|---|---|---|
| 98% | 24x | 960x | 984x | 98.019% |
| 97% | 23x | 850x | 873x | 97.007% |
| 96% | 21x | 870x | 891x | 96.013% |
| 94% | 17x | 900x | 917x | 93.983% |
| 92% | 13x | 940x | 953x | 91.996% |

Each is within 0.02 points of target. The end lid steps down with the option; the end bear makes up the remainder, so it is not a tidy series.

## How it plays (97% option)

| Measure | Value |
|---|---|
| Rounds paying more than the bet | 38.1% |
| Rounds paying something, but less than the bet | 52.9% |
| Rounds paying nothing | 9.0% |
| Rounds paying exactly the bet | none |
| Median payout | 0.2x |
| A win of 3x or more | 1 round in 31 |
| A win of 10x or more | 1 round in 185 |
| A win of 100x or more | 1 round in 23,294 |
| Standard deviation per round | 6.0x (1.8x without the top prize) |
| Longest run of rounds below the bet, in 1,000 | typically 13, 18 or fewer in 95% of cases (simulated) |
| Longest run of rounds paying nothing, in 1,000 | typically 2 (simulated) |
| Highest reachable total | about 1,752x (every lid and bear; never in practice) |

The common payouts: nothing in 9.0% of rounds, 0.2x in 41.1%, 0.4x in 11.8%, 1.6x in 19.2%, 1.8x in 15.4%, 3.2x or a little more in 2.7%, about 23x in 0.54%.

Where the RTP comes from: 56.0 points from the centre bear, 16.8 from the middle lids, 8.2 from the middle bears, 12.4 from the end lids and 3.6 from the end bears. Bears pay 68 of the 97 points and lids 29.

## When things happen in a round

Simulated, 1,000,000 rounds, hens in firing order.

| Event | Typical volley (of 10) | Time on screen |
|---|---|---|
| Centre lid cracks | 4th (52%), 5th (35%), 3rd (8%) | about 2.6 seconds |
| Centre bear knocked out, when it is | 10th (27% of rounds), 9th (8%) | about 4.1 seconds |

## A session of 100 bets at 0.10 USD

Simulated from the exact payout distribution, 400,000 sessions. 10.00 USD staked.

| Outcome | Balance after 100 bets |
|---|---|
| Unlucky (1 in 20) | 7.00 USD or less |
| Typical | 8.94 USD |
| Lucky (1 in 20) | 12.94 USD or more |

32% of sessions end ahead. 94% see a middle bear knocked out, 42% see an end lid crack, and 0.43% see an end bear knocked out.

## Things to know

- **Stakes:** every prize is an even number of tenths of the bet, so stakes in multiples of 5 minor units give whole prizes in any currency. The minimum and default bet is 0.10 USD. The maximum bet is the operator's to set; the prototype offers up to 5.00.
- **Operator payout caps:** the top prize is 873x. With a 25,000 USD cap it is cut at any bet above about 28 USD, and the real RTP at those bets falls by up to 3.6 points. An operator should set the maximum bet from its cap or publish the lower figure.
- **Short runs swing:** the top prize lands so rarely that the measured RTP of even a million rounds moves by about half a point either way.
- **Exploits:** none from timing, because the result is drawn when the bet is placed.
