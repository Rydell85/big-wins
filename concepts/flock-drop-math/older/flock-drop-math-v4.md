# Flock Drop: math for five crates with bears

18 December 2026. This replaces the 9-pit and 11-pit math, which is kept in `flock-drop-math/older/`.

All figures are exact (binomial formulas and an exact payout distribution) unless marked simulated. Code and output are in `flock-drop-math/v4/`. The prototype's own JavaScript was also run for 3,000,000 rounds per RTP option and agrees.

## Model

One bet fires 100 hens. Each hen's crate is drawn as 4 fair coin flips, and the crate number is the number of heads. The chance of each of the five crates is therefore 1, 4, 6, 4, 1 out of 16: the bell curve. The hens are independent, and nothing is fitted.

Each crate has two stages. Enough hits crack the lid, which pays the lid prize. More hits knock out the bear, which pays the bear's bounty on top.

| Crate | Average hits | Lid cracks at | How often | Lid pays | Bear out at | How often | Bear pays |
|---|---|---|---|---|---|---|---|
| Centre (1) | 37.5 | 33 hits | 85% of rounds | 0.2x | 40 hits | 34% of rounds | 1.0x |
| Middle (2) | 25 | 26 hits | 45% each | 0.2x | 35 hits | 1 round in 31 | 3.0x |
| End (2) | 6.25 | 14 hits | 1 round in 133 | 20x | 19 hits | 1 round in 39,124 | 1,370x |

"1 round in" figures count either of the two crates. Prizes are for the 97% option. The bear's "health" is the gap between the two thresholds: 7 hits in the centre, 9 in the middle, 5 at the ends.

## The five RTP options

The crates and thresholds are fixed. Only three prizes change.

| Option | Middle bear | End lid | End bear | Exact RTP |
|---|---|---|---|---|
| 98% | 3.0x | 22x | 1,170x | 97.999% |
| 97% | 3.0x | 20x | 1,370x | 97.003% |
| 96% | 3.0x | 19x | 1,270x | 95.994% |
| 94% | 3.0x | 17x | 1,080x | 94.001% |
| 92% | 3.0x | 14x | 1,180x | 91.996% |

The end lid prize does most of the work between options (14x to 22x), and the end bear trims the rest, which is why its prize is not a tidy series. A tidier set is worth a pass before certification.

## How it plays (97% option)

| Measure | Value |
|---|---|
| Rounds paying more than the bet | 37.6% |
| Rounds paying less than the bet | 62.2% |
| Rounds paying nothing | 0.2% (1 in 505) |
| Rounds paying exactly the bet | none |
| Median payout | 0.4x |
| A win of 3x or more | 1 round in 25 |
| A win of 10x or more | 1 round in 133 |
| A win of 1,000x or more | 1 round in 39,124 |
| Lids cracked per round | 1.75 |
| Bears knocked out per round | 0.37 |
| Standard deviation per round | 7.25x (1.81x without the top prize) |
| Longest run of rounds below the bet, in 1,000 | typically 13, 18 or fewer in 95% of cases (simulated) |
| Highest reachable total | 2,783x (every lid and bear; never in practice) |

Where the RTP comes from: 3.5 points from the end bears, 15.1 from the end lids, 9.9 from the middle bears, and 68.5 from the frequent small prizes.

## Compared with the earlier boards

| Measure | 9 pits | 11 pits | 5 crates with bears |
|---|---|---|---|
| Rounds paying more than the bet | 31.2% | 23.4% | 37.6% |
| A win of 10x or more | 1 in 4,370 | 1 in 154 | 1 in 133 |
| Top prize | 390x | 150x | 1,390x |
| How often the top prize lands | 1 in 9,940 | 1 in 3,564 | 1 in 39,124 |

Two stages on five crates give six prize levels, which is why this board beats both earlier ones on everyday wins and on the top prize at once.

## A session of 100 bets at 0.10 USD

Simulated from the exact payout distribution, 400,000 sessions. 10.00 USD staked.

| Outcome | Balance after 100 bets |
|---|---|
| Unlucky (1 in 20) | 7.08 USD or less |
| Typical | 9.10 USD |
| Lucky (1 in 20) | 12.74 USD or more |

31% of sessions end ahead. 98% see a middle bear knocked out, 53% see an end lid crack (20x), and 0.25% see an end bear knocked out.

## Things to know

- **Stakes:** every prize is an even number of tenths of the bet, so stakes in multiples of 5 minor units give whole prizes in any currency. The minimum bet is 0.10 USD.
- **Operator payout caps:** the top prize is 1,390x. With a 25,000 USD cap it is cut at any bet above about 18 USD, and the real RTP at those bets falls by up to 3.5 points. An operator should either set the maximum bet from its cap or publish the lower figure.
- **When things happen:** the first lid typically cracks in volley 9 of 10, at about 4.3 seconds (simulated, 1,000,000 rounds). Lids that crack are ones whose threshold sits near the average, so they are settled late. The first four seconds are carried by the bars filling.
- **Short runs swing:** the top prize lands so rarely that the measured RTP of even a million rounds moves by about half a point either way.
- **Exploits:** none from timing, because the result is drawn when the bet is placed.

## Not verified

- An independent recomputation by a second person. The earlier boards had one; this one has only the exact engine and the prototype's simulation agreeing with each other.
- A tidier prize series across the five options.
