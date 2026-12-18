# Flock Drop: math (revision 2, after the critic's review)

Status of every figure: **exact** means computed from the binomial/multinomial
formulas with no sampling. **Simulated** means Monte Carlo with the round count
given. Code and outputs are in
the `flock-drop-math/` folder next to this file (`engine2.py`,
`final2.py`, `final3.py`, `final3.out`, `mc2.py`; the first-round files are
still there).

What changed from revision 1: thresholds are lower so two to three lids break
in a normal round, prizes are in steps of 0.2x in place of whole multipliers,
the top prize carries 4 RTP points (was 10), and the payout cap is solved with
two stake tiers so the stated RTP holds up to the 250 USD max bet.

## 1. The model

**In words.** One bet fires 100 chickens. Each bounces 8 times, left or right
with equal chance, and lands in one of 9 pits. The result is a real draw of
100 independent drops on a fair board; nothing is fitted. Each lid has a fixed
threshold and breaks if its pit took at least that many chickens. A broken lid
pays the prize printed on it, and the round pays the sum.

**As a formula.** Pits k = 0..8.

- q_k = C(8,k) / 256 = 1, 8, 28, 56, 70, 56, 28, 8, 1 (each over 256).
- (N_0..N_8) ~ Multinomial(100; q); each N_k ~ Binomial(100, q_k).
- Payout = bet x SUM_k a_k x [N_k >= t_k].
- RTP = SUM_k a_k x P(Binomial(100, q_k) >= t_k), exact.

**Existing models.** Neither the crash curve nor the mines step ladder carries
this design: there is no cash-out and no player decision, and the result is a
sum of nine linked events. A new model is needed. It is justified because the
real 100-drop draw is the game, and it is a cheap one to verify: one draw per
bet, no state between rounds, and an RTP anyone can check on a spreadsheet.

## 2. The board (fixed at every RTP and every stake)

| Pit (mirrored) | Avg hits | Threshold | Lid breaks, each pit | Prize |
|---|---|---|---|---|
| Centre (pit 4) | 27.34 | 23 | 86.23% | 0.2x |
| Inner (pits 3, 5) | 21.88 | 21 | 62.24% | 0.2x |
| Middle (pits 2, 6) | 10.94 | 14 | 20.17% | 0.8x |
| Outer (pits 1, 7) | 3.13 | 8 | 1.331% (either side: 1 round in 38) | about 7x |
| Edge (pits 0, 8) | 0.39 | 5 | 0.00503% (either side: 1 round in 9,940) | about 390x |

Break probabilities are exact. Thresholds sum to 119.

**Lids broken per round (exact):** 2.54 on average. One lid 5.1%, two 43.0%,
three 45.1%, four 6.8%, five 0.08%. No lid at all: 1 round in 78,000.

The bell is visible: the centre breaks most often, each ring outwards breaks
less often and pays more.

## 3. The five RTP options and the two stake tiers

Only the outer and edge prizes change. Centre 0.2x, inner 0.2x and middle 0.8x
are the same everywhere, and contribute 17.245 + 24.898 + 32.270 = 74.413
points of RTP.

**Tier 1, stakes 0.01 to 50 USD** (payout cap is 500x or higher):

| Option | Outer | Edge | Outer points | Edge points | RTP (exact) | RTP at a 50 USD stake, cap applied |
|---|---|---|---|---|---|---|
| 98% | 7.4x | 385x | 19.705 | 3.873 | 97.991% | 97.991% |
| 97% | 7.0x | 390x | 18.640 | 3.924 | 96.977% | 96.977% |
| 96% | 6.6x | 400x | 17.575 | 4.024 | 96.012% | 96.012% |
| 94% | 5.8x | 410x | 15.444 | 4.125 | 93.982% | 93.982% |
| 92% | 5.0x | 425x | 13.314 | 4.276 | 92.003% | 92.003% |

**Tier 2, stakes 50.01 to 250 USD** (payout cap is 100x at 250 USD):

| Option | Outer | Edge | Outer points | Edge points | RTP (exact) | RTP at a 250 USD stake, cap applied |
|---|---|---|---|---|---|---|
| 98% | 8.6x | 70x | 22.900 | 0.704 | 98.018% | 98.018% |
| 97% | 8.2x | 75x | 21.835 | 0.755 | 97.003% | 97.003% |
| 96% | 7.8x | 80x | 20.770 | 0.805 | 95.988% | 95.988% |
| 94% | 7.2x | 40x | 19.172 | 0.402 | 93.988% | 93.988% |
| 92% | 6.4x | 55x | 17.042 | 0.553 | 92.008% | 92.008% |

Check for 97%, tier 1: 0.2 x 0.862264 + 2 x 0.2 x 0.62244 + 2 x 0.8 x 0.201689
+ 2 x 7.0 x 0.013314 + 2 x 390 x 0.0000503041 = 0.96977.

All ten tables are within 0.025 points of target. The outer prize is the
coarse lever (0.2x is worth 0.53 points) and the edge prize is the fine trim
(5x is worth 0.05 points), which is why the edge numbers are not a tidy series.
The only outcome the cap can touch is both edge lids in one round (1 in 500
million); its effect on RTP is below 0.0001 points in every table.

**Simulation check (simulated, 3,000,000 rounds, every chicken bounced 8 times
individually).** Break frequencies per pit matched (centre 0.86195 against
0.86226; inner 0.62264 and 0.62257 against 0.62244). Lids per round 2.5374
against 2.5373. All ten simulated RTPs lie inside their 95% intervals around
the exact values (for example tier 2 at 97%: 96.98% plus or minus 0.18; tier 1
at 97%: 97.07% plus or minus 0.47). The exact figures are the result.

## 4. Volatility in plain terms

Exact, tier 1 at the 97% option. The shares are the same at all five options
and in both tiers, because the board does not change.

| Measure | Value |
|---|---|
| Rounds paying nothing | 0.001% (1 in 78,000) |
| Rounds paying less than the bet | 60.9% |
| Rounds paying exactly the bet | 7.9% |
| Rounds paying more than the bet | 31.2% |
| Median payout | 0.6x |
| Standard deviation per round | 4.09x (tier 1 range 4.06 to 4.35; tier 2: 1.22 to 1.59) |
| Standard deviation without edge rounds | 1.18x |
| 5x to 50x | 1 round in 38 |
| 20x or more | 1 round in 9,940 (only the edge lid) |
| 100x or more | 1 round in 9,940 in tier 1; never in tier 2 except a double edge |
| RTP outside the edge prize | 93.05% |

Payout table (exact, tier 1, 97%):

| Payout | Chance | About 1 in |
|---|---|---|
| 0.2x to 0.4x | 39.6% | 2.5 |
| 0.6x to 0.8x | 21.3% | 4.7 |
| 1.0x | 7.9% | 13 |
| 1.2x to 1.8x | 27.2% | 3.7 |
| 2.0x to 2.2x | 1.4% | 73 |
| 7.2x to 8.8x | 2.6% | 38 |
| 390x and up | 0.0101% | 9,940 |

**Losing runs in 1,000 rounds (exact).** A fully dead round almost never
happens. The useful measure is the longest run of rounds paying less than the
bet: typically 12, in 95% of cases 17 or fewer, in 99% of cases 21 or fewer.
During such a run the player still gets 0.2x to 0.8x back each round.

**Where the critic's targets land.** Lids per round 2.5 (target 2 to 3): met.
Above the stake 31% (target 25 to 35%): met. Something breaks 99.999% (target
65%): met, but 61% of rounds are wins smaller than the bet. Mid prizes seen in
a session: 7x to 9x every 38 rounds (target every 20 to 100): met. Top prize 4
points (target at most 4): met.

**Not met: a full ladder.** There is nothing between about 9x and the edge
prize. A mirrored 9-pit board has only five prize levels, and I spent them on
0.2x, 0.2x, 0.8x, 7x and 390x. A 20x to 50x step would have to take the place
of one of those.

## 5. When the first lid breaks

Simulated, 3,000,000 rounds with the drop order kept. The first lid breaks in
volley 8 of 10 in a typical round (median: the 74th chicken). By volley: 6 or
earlier 8%, volley 7 27%, volley 8 43%, volley 9 21%, volley 10 1%. On the
design's timeline, volley 8 lands at about 3.7 seconds.

This cannot be made much earlier on a fair board. A lid breaks early only if
its threshold is far below its average, and then it breaks in every round and
decides nothing. Any lid whose outcome is open is settled by the last few
volleys. The first three seconds therefore have to be carried by the cracks
and countdowns building, with the breaks arriving from about 3.1 seconds.

## 6. Max multiplier and the 25,000 USD cap

- Highest reachable total, tier 1 at 97%: 796x (both edges, both outer, both
  middle), probability 5 x 10^-23. All nine lids cannot break.
- Realistic top win: one edge lid, 390x to about 400x, 1 round in 9,940.

**How the cap is handled: two stake tiers (recommended).** Up to 50 USD the
edge pits print about 390x. Above 50 USD they print about 75x and the outer
pits pay about 1.2x more, so the RTP is the same. The switch happens when the
player changes stake, before the bet, and the new numbers are printed on the
pits. No single lid or normal combination can exceed the cap in either tier,
so the stated RTP holds at every stake up to 250 USD (section 3).

In tier 2 the edge lid pays 18,750 USD at a 250 USD stake. If both edge lids
break (1 in 500 million) the win is capped and the screen shows "MAX WIN
25,000". The best moment in the game is still the edge lid breaking.

**The simpler alternative: one table for everyone.** Using the tier 2 table at
all stakes is verified by the same figures: RTP as in the tier 2 table,
standard deviation about 1.5x, top prize 75x. A 0.05 USD bet then wins at most
3.75 USD on the edge lid.

**Recommendation: two tiers.** The target player bets 0.05 to 0.20 USD and
never sees tier 2; the 390x prize is the only thing in the game that answers
"small bets, massive wins". The cost is ten tables to certify in place of
five, and an edge prize that changes when a high roller raises the stake.

**Fallback for the owner only:** a per-game max bet of 50 USD with the tier 1
table alone.

## 7. The 0.01 USD minimum bet and rounding

Prizes are in steps of 0.2x. Every payout is a whole number of cents at any
stake that is a multiple of 0.05 USD, which includes the 0.05 default. At
those stakes there is no rounding and no RTP effect.

I chose 0.2x steps over whole multipliers because the two requirements cannot
be had together: whole multipliers force every broken lid to pay at least the
bet, so fewer than one lid can break per round (revision 1). Whole multipliers
on the round total have the same limit.

**Stakes of 0.01 to 0.04 USD cannot be served cleanly on this board, by any
rule.** A lid breaks in 99.999% of rounds. If every win paid at least one cent
at a 0.01 bet, the RTP there would be at least 100%. So at the smallest stakes
either some wins round to zero or the game pays out more than it takes in.

Exact effect of the candidate rules, 97% option:

| Stake | Nearest cent, RTP | Nearest cent, rounds where a win pays 0 | Round down, RTP | Round up, RTP |
|---|---|---|---|---|
| 0.01 | 84.4% | 39.6% | 61.1% | 151.6% |
| 0.02 | 93.9% | 5.0% | 72.8% | not computed |
| 0.03 | 99.0% | 0% | 83.0% | not computed |
| 0.04 | 100.1% | 0% | 83.3% | not computed |

At the 98% option, nearest-cent rounding gives 99.9% at 0.03 and 100.9% at
0.04, which is a player advantage and must not be offered.

**Rule I recommend:** the stake ladder for this game is 0.01, 0.02, then
multiples of 0.05. At 0.01 and 0.02 the round total is rounded to the nearest
cent, halves up; the published RTP at those two stakes is lower (84.4% and
93.9% at the 97% option; 79.4% and 88.9% at 92%; 86.3% and 95.2% at 98%), and
at 0.01 four rounds in ten show a lid breaking for a prize that rounds to
zero. No fraction of a cent is ever paid. Stakes of 0.03, 0.04 and any other
amount that is not a multiple of 0.05 are not offered (0.06 would run at 94.9%,
0.13 at 97.5%).

**What I would tell the owner:** a 0.05 USD minimum for this game is the clean
answer. The 0.01 stake works only as a visibly worse game.

## 8. Low volatility and "small bets, massive wins"

- **Low volatility: yes.** Every round pays something, 39% of rounds return
  the bet or more, and the standard deviation outside the edge prize is 1.2x.
  93 of the 97 RTP points are paid in prizes of 9x or less.
- **Massive wins: only modestly.** The top realistic win is 390x: 19.50 USD
  from a 0.05 bet, 78 USD from 0.20, once in 9,940 rounds. With at most 4 RTP
  points in the top prize the trade is fixed: 390x once in about 10,000
  rounds, or about 4,000x once in about 100,000. I chose the one a regular
  player can expect to see. This game serves low volatility first.

## 9. Worked session: 100 bets at 0.05 USD

Stake 5.00 USD in total, about 11 minutes.

In a typical 100 rounds (exact expected counts): 61 rounds pay back part of
the bet (mostly 0.02 or 0.03 USD), 8 return it, 31 pay more, and 2 or 3 of
those are an outer lid worth about 0.36 to 0.44 USD. 93% of sessions see at
least one outer lid. 1% of sessions see an edge lid.

End balance from 5.00 USD (exact, by convolution of the payout table):

| Outcome | Balance after 100 bets |
|---|---|
| Unlucky (1 in 20) | 3.77 USD or less |
| Lower quarter | 4.23 USD |
| Typical (median) | 4.61 USD |
| Upper quarter | 5.04 USD |
| Lucky (1 in 20) | 5.78 USD or more |
| Edge lid (1 in 100 sessions) | 22.80 USD or more |

27% of sessions end ahead. The bankroll cannot die inside 100 bets. How long
a 100-bet bankroll lasts when played to the end is **unverified** for this
revision (not re-simulated); with a lower loss per round than revision 1 it
will be longer than the 700 rounds found there.

## 10. Exploits

- **Timing and cash-out:** none. The result is drawn when the bet is placed.
- **Bet sizing:** RTP is the same at every offered stake from 0.05 to 250 USD
  within 0.03 points, in both tiers. Crossing the tier boundary changes
  volatility, not RTP.
- **Rounding:** closed by not offering 0.03, 0.04 or other odd stakes. If
  those stakes were offered with nearest-cent rounding the player would have
  an edge at 0.04.
- **Bonus wagering:** this is a very calm game outside the edge prize, more so
  than revision 1, so it clears bonus turnover cheaply. Operators should
  weight it accordingly.

## 11. What is not verified

- Rounds until a 100-bet bankroll is gone (section 9).
- Round-up and round-down RTP at 0.02 to 0.04 beyond the figures shown.
- The 7-pit fallback board.
- A board with a 20x to 50x step.
- Navigator limits (max bet 450, payout 50,000): the cap there is 111x, so the
  tier 2 table fits, but I did not run it.

## 12. What the design must change

1. **Prizes in 0.2x steps.** Pits print 0.2x, 0.2x, 0.8x, about 7x and about
   390x. Showing prizes in currency at the current stake would read better
   than "0.2x".
2. **A normal round opens two or three lids** and pays less than the bet 61%
   of the time. The "losing round with no lid broken" sequence is no longer
   needed; the common small result (0.4x or 0.6x) needs a quiet treatment so
   it is not dressed up as a win.
3. **The first lid breaks at about 3.7 seconds** (volley 8), not earlier
   (section 5).
4. **Outer and edge prize labels come from configuration**: they differ by
   operator RTP option and by stake tier (ten combinations).
5. **Stake ladder: multiples of 0.05 USD**, plus 0.01 and 0.02 at a lower
   published RTP, or a 0.05 minimum (section 7). Owner's decision.
6. **The 20x big-win line** now fires only on the edge lid (1 in 9,940). The
   outer lid at about 7x (1 round in 38) is the moment a session actually
   contains and should get the celebration.
7. **Nine pits hold.**
