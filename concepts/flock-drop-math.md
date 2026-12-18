# Flock Drop: math

18 December 2026. Five crates, a lid stage and a bear stage each. Earlier boards are kept in `flock-drop-math/older/`.

The figures below are rounded. The original engine and output are in `flock-drop-math/v7/`. Run `node concepts/tests/verify-150.js` from the repository root for an independent calculation. It counts all `16^150` equally likely flip sequences with integer weights, grouped into 184 reachable combinations of crate stages. It checks the award totals against binomial tails and uses no prototype or engine code.

## Model

One bet fires 150 hens, in 10 volleys of 15. Each hen's crate is drawn as 4 fair coin flips, and the crate number is the number of heads. The chance of each of the five crates is therefore 1, 4, 6, 4, 1 out of 16: the bell curve. The hens are independent, and nothing is fitted.

Each crate has two stages. Enough hits crack the lid, which pays the lid prize. More hits knock out the bear, which pays the bear's bounty on top.

| Crate | Average hits | Lid cracks at | How often | Lid pays | Bear out at | How often | Bear pays |
|---|---|---|---|---|---|---|---|
| Centre (1) | 56.3 | 22 hits | almost every round | nothing | 59 hits | 35% of rounds | 1.6x |
| Middle (2) | 37.5 | 39 hits | 42% each | 0.2x | 50 hits | 1 round in 37 | 3.0x |
| End (2) | 9.4 | 19 hits | 1 round in 185 | 23x | 24 hits | 1 round in 23,294 | 850x |

"1 round in" figures count either of the two crates. Prizes are for the 97% option.

The centre lid typically cracks in the fourth volley and pays nothing. It stays shut when fewer than 22 hens hit the centre, about once in 6.19 billion rounds.

**Why the numbers moved from the 100-hen version.** With more hens, each crate's count sits closer to its average, so every threshold was set again to keep the events about as frequent as before. The game is not looser or tighter for having 150 hens; the RTP is the same.

## The five RTP options

The crates and thresholds are fixed, and so are the centre bear (1.6x), the middle lid (0.2x) and the middle bear (3.0x). Only the two end prizes change.

| Option | End lid | End bear | One complete end crate | Exact RTP |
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
| Standard deviation per round | 6.0x (1.8x excluding rounds with an end bear knockout) |
| Longest run of rounds below the bet, in 1,000 | median 13, 95th percentile 18 |
| Longest run of rounds paying nothing, in 1,000 | median 2 |
| Highest reachable total | 1,752.4x from both ends and both middle crates |

The longest-run figures use a recurrence for the probability of avoiding a run of a given length in 1,000 independent rounds, evaluated in floating point.

The common payouts are zero in 9.0% of rounds, 0.2x in 41.1%, 0.4x in 11.8%, 1.6x in 19.2% and 1.8x in 15.4%. Totals from 3x up to but excluding 10x account for 2.72%, and from 10x up to but excluding 100x for 0.54%.

One end lid and its bear pay 873x together. At least one end bear falls about once in 23,294 rounds. Other crates can pay in the same round, so a total of exactly 873x occurs about once in 36,984 rounds.

A hit allocation of `24, 50, 2, 50, 24` pays 2 × 873x + 2 × 3.2x = 1,752.4x. All five bears would need 207 hens. The independent count checks the maximum over every reachable combination.

Where the RTP comes from: 56.0 points from the centre bear, 16.8 from the middle lids, 8.2 from the middle bears, 12.4 from the end lids and 3.6 from the end bears. Bears pay 68 of the 97 points and lids 29.

## When things happen in a round

These probabilities count all rounds in firing order. For each threshold, subtract the chance of reaching it by the previous volley from the chance of reaching it by this volley. Screen times are approximate.

| Event | Typical volley (of 10) | Time on screen |
|---|---|---|
| Centre lid cracks | 4th (52.23%), 5th (34.41%), 3rd (7.86%) | about 2.6 seconds |
| Centre bear knocked out | 10th (26.83% of rounds), 9th (7.57%) | about 4.1 seconds |

## A session of 100 bets at 0.10 USD

The original simulation used 400,000 sessions. The independent check raises the single-round payout polynomial to the 100th power, counting each balance in cents. It confirms the 5th, 50th and 95th percentiles below for a starting balance of 10.00 USD and 10.00 USD staked.

| Outcome | Balance after 100 bets |
|---|---|
| Unlucky (1 in 20) | 7.00 USD or less |
| Typical | 8.94 USD |
| Lucky (1 in 20) | 12.94 USD or more |

32% of sessions end ahead. 94% see a middle bear knocked out, 42% see an end lid crack, and 0.43% see an end bear knocked out.

## Things to know

- **Stakes:** every prize is an even number of tenths of the bet, so stakes in multiples of 5 minor units give whole prizes in any currency. The minimum and default bet is 0.10 USD. The maximum bet is the operator's to set; the prototype offers up to 5.00.
- If a payout cap applies to the whole round, a 25,000 USD cap first affects the 1,752.4x maximum at a 14.30 USD stake in 0.05 USD steps. A single 873x award first exceeds it at 28.65 USD. None of the prototype stakes reaches the cap. The RTP reduction depends on the stake and can exceed 3.6 points. For example, at a hypothetical 1,000 USD stake the capped RTP is 93.3562%, down 3.6504 points.
- At the 97% option the standard error of measured RTP over a million independent rounds is about 0.60 percentage points.
- **Exploits:** none from timing, because the result is drawn when the bet is placed.
