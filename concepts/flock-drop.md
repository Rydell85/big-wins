# Flock Drop (working title)

One tap fires 150 hens from a bent pipe across a village scene. They land on five crates, crack the lids, and knock out the villain bears hiding underneath.

Game concept from the owner's idea, 18 December 2026. Playable prototype: https://claude.ai/artifact/UZvELB3KCcxyV5s6cupjqh

## Status

**Not yet passed. One hard restriction can only be settled by a player test.**

- **Untested:** players must understand the game without reading rules. The prototype exists to test that.
- **Reviewed:** an independent critic recomputed the math with its own script and tested the prototype. The math matched and the prototype's core behaviour held. Its findings and what was done about them are under Review at the end.

Restrictions used: the team's draft restrictions list, plus your decisions below.

## Target

Kenya, men 18 to 30, betting 0.10 to 0.20 USD on a low-end Android phone between sports bets, often on autoplay. This is the team's choice, not a finding.

## How a round plays

The screen is a side view for a phone held upright. The pipe comes in at the top right. A rope of hanging pots crosses the sky, and five crates sit in the ground along the bottom.

| Time | What happens |
|---|---|
| 0.0 s | The player taps Bet. The stake leaves the balance and the pipe bulges. |
| 0.4 to 2.7 s | The pipe fires 10 volleys of 15 hens. Each hen flies left, bounces off a hanging pot and drops onto a crate, in about 1.5 seconds. |
| 1.9 s on | Hens land. Every hit fills the bar on that crate's lid. |
| about 2.6 s | The centre lid usually cracks with a soft thud and no prize. The centre bear stands up with a health bar, and hens landing there now hit the bear. |
| 2.6 to 4.2 s | The fight: the centre bear's health drains, and the middle lids fill. When the centre bear goes down, it is usually in the last volley. |
| 4.25 s | The result is shown. Bears still standing taunt the player. |
| 4.9 s | Bet goes live again. |
| to 6.4 s | The long celebration follows an end lid cracking, about once in 185 rounds. |

- **The common round (53%)** cracks a middle lid or two, the centre bear survives, and 0.2x or 0.4x comes back. It is shown quietly as money returned.
- **A blank round (9%)** pays nothing: no middle lid cracks and the centre bear survives.
- **A winning round (38%)** nearly always means the centre bear went down, for 1.6x or 1.8x.
- **A good round (1 in 37)** knocks out a middle bear, for 3.2x or more in total.
- **A big round (1 in 185)** cracks an end lid for 23x and gets the long celebration.
- **The huge round (1 in 23,294)** knocks out at least one end bear. Its lid and bear together pay 873x, or 87.30 USD on a 0.10 bet, plus any awards from other crates.

**Touches:** 1 per bet, 2 to start autoplay. **Time to first bet:** no intro screen; the game opens on the scene with the stake at 0.10 USD and Bet pulsing. **Accidental bets:** a tap closes a celebration and never bets, and Bet stays dead for a third of a second after it closes.

**What the eye follows:** the crates, not the hens. Each crate front prints its amounts at the current stake under the captions LID and BEAR, and the bars show how close each one is. The centre crate has only a BEAR amount. Numerals appear when a lid or a bear is 3 hits or fewer away.

**Sound:** a pop for each volley, ticks as hens land, a crack for a lid, a bonk for each hit on a bear, a slide and chime for a knock-out, and a fanfare for a big win. It can be switched off.

## What makes it different

The closest existing games are multi-ball Plinko for the odds and slingshot games for the look. Here one bet buys the whole flock, a crate pays only when the flock breaks through it, and each crate has a villain to beat. The result is a real draw of 150 independent hens, so a bear left on "1" really was one hen short. It is not a re-skin of Crash or Mines.

## Math

Full detail and code are in `flock-drop-math.md`. Figures are exact unless marked simulated.

Each hen's crate is 4 fair coin flips, which gives the bell curve from the idea: the centre crate takes most hens and the end crates few.

| Crate | Lid cracks at | How often | Lid pays | Bear out at | How often | Bear pays |
|---|---|---|---|---|---|---|
| Centre (1) | 22 hits | almost every round | nothing | 59 hits | 35% of rounds | 1.6x |
| Middle (2) | 39 hits | 42% each | 0.2x | 50 hits | 1 round in 37 | 3.0x |
| End (2) | 19 hits | 1 round in 185 | 23x | 24 hits | 1 round in 23,294 | 850x |

The centre lid pays nothing. It usually opens early to bring out the centre bear. It stays shut about once in 6.19 billion rounds.

| Measure (97% option) | Value |
|---|---|
| Rounds paying more than the bet | 38.1% |
| Rounds paying something, but less than the bet | 52.9% |
| Rounds paying nothing | 9.0% |
| A win of 3x or more | 1 round in 31 |
| A win of 10x or more | 1 round in 185 |
| At least one end bear knocked out | 1 round in 23,294, paying at least 873x |
| Highest reachable round total | 1,752.4x |

Bears pay 68 of the 97 RTP points, and lids pay 29.

- **RTP options:** 98, 97, 96, 94 and 92% are reached by changing the two end prizes; everything else stays the same. Each is within 0.02 points of target.
- **A session of 100 bets at 0.10 USD** (10.00 USD staked, about 8 minutes; simulated): typically ends at 8.94 USD, nine in ten end between 7.00 and 12.94 USD, and 32% end ahead. 94% of sessions see a middle bear go down and 42% see an end lid crack.
- **Stakes:** minimum and default 0.10 USD, in multiples of 0.05, so every prize is a whole number of cents. The maximum bet is the operator's to set.
- **Payout cap:** set by the operator. With a 25,000 USD cap the top prize is cut at any bet above about 28 USD, and the real RTP at those bets is up to 3.6 points lower. Operators should set the maximum bet from their cap or publish the lower figure.
- **Compared with the peg-board versions:** more rounds end above the bet (38% against 31% and 23%), and one completed end crate pays more (873x against 390x and 150x). Two stages on five crates give six prize levels, which is what made both possible.

## Look

- **Hens:** chunky, square hens in four colours, tough and not cute. Being square, they tumble and hop off unevenly.
- **Bears:** a caped villain bear in each crate. Its eyes glow in the dark until the lid cracks; then it stands up, flinches when hit, sees stars when knocked out, and taunts the player if it survives.
- **Scene:** a village market at golden hour, side view, with a dented drainpipe at the top right.
- **Thumbnail:** `art/thumbnail.jpg`. Square hens burst from the pipe at a startled caped bear in a breaking crate. The houses behind look European and should be redrawn as the village.

Art is from Higgsfield and is a starting point, not final. Current look: `art/prototype-rounds.jpg`, `art/prototype-big-wins.jpg` and `art/prototype-phone.jpg`.

## Build

The game code and GameHub were not available to the team. Everything here about what exists in the codebase is an assumption to verify.

- **Prototype:** plays the real math with play money, in a browser, upright, with sound. It draws results in the browser. It is for testing understanding, not a base for production code.
- **Size:** medium if the backend accepts a new game type cleanly, large if not. New backend work is approved.
- **Reused (assumed):** menu, bet controls, autoplay, translations, balance, loading.
- **New:** round logic, scene and crate UI, all art, animation and sound, the server-side math, and a new backend game type with five prize tables.
- For flight playback the proposed server sends 150 crate numbers in firing order. The client animates each hen along two arcs to its assigned crate.
- **Performance:** on an emulated phone with the processor slowed six times, the prototype holds about 56 frames per second after it drops its drawing resolution by itself. That is an emulation, not a measurement on a real low-end Android.
- **Test first with players:** do they understand lids, bears and the two amounts without rules, and do they bet within 5 seconds?

## Risks

1. **Understanding.** Two amounts per crate and two bars is more to read than one. This is the main thing to test.
2. **Most rounds return less than the bet.** 53% of rounds pay back only 0.2x or 0.4x, and 9% pay nothing. That is honest only if shown quietly, as it is now.
3. **Most rounds open the same way.** The centre lid usually cracks first. It gives the round a shape, but it is one less surprise.
4. **The flight is a playback.** Without a peg board the player cannot see why a hen landed where it did. The draw is fair, but the fairness rests on the math and certification, not on what is on screen.
5. **Operator caps cut the top prize** at modest stakes, as described under Math.
6. **Not checked on a real phone,** and the platform's support for a per-game minimum bet and stake ladder is assumed.

## Restrictions check

| Restriction | Result | Note |
|---|---|---|
| Round 7 s at most (hard) | Pass | 4.9 s, or 6.4 s with a celebration. |
| No press and hold (hard) | Pass | Tap only. |
| Understood without rules (hard) | Fail until tested | See risk 1. |
| No accidental bets (hard) | Pass | Tested in the prototype. |
| Named target (hard) | Pass | Kenya, men 18 to 30. |
| RTP 97% and all five options (hard) | Pass | Exact. Lower at bets where an operator's cap cuts the top prize. |
| Bet limits and payout cap (hard) | Changed by you | Minimum 0.10 USD; cap left to the operator. |
| Few touches | Pass | 1 per bet. |
| No mandatory intro | Pass | Opens on the scene. |
| Big win unmissable, even on autoplay | Pass | Full screen plus a ribbon through the next round. |
| Small variations | Partly | Different middle bears stand up and react, but most rounds open with the centre lid. |
| Cute themes theory | Open | The hens and bears are meant as tough, but they are still cartoon mascots. Untested. |
| Fun with little money | Lasts, fun unproven | 100 bets at 0.10 USD typically end at 8.94 of 10.00 USD. The minimum is ten times the usual one. |
| Recognisable thumbnail | Pass, to refine | Hen bursting from the pipe at a bear in a crate. |
| Low volatility with massive wins | Both, in a measure | 38% of rounds beat the bet. A completed end crate pays 873x. |
| Prefer existing math, reuse Crash or Mines | Broken on purpose | A new model; this is the game. |
| Fast load, translatable, shared menu | Planned | Not built. |
| Simple first version | Broken on purpose | A new backend game type. |
| Not only a re-skin | Pass | New game. |

## Decisions

Made by you:
- Every bet fires a full flock: 150 hens (raised from 100 on 18 Dec).
- New backend work is allowed.
- Minimum bet 0.10 USD.
- The maximum payout is set by the operator.
- Side view with the hens shot from the right, for a phone held upright.
- Hens, not roosters, and square.
- Five crates, with a bear under each lid that must be hit to win.
- The "no violence" restriction is dropped.

Taken by the team when you said "fix all", on its own recommendation. Say so if you disagree:
- **Lids pay on the middle and end crates,** as well as the bears. You said the bear is what you hit to win; bears now pay 68 of the 97 RTP points, but the end lid alone (23x) still triggers the BIG WIN. Two stages are what give five crates a full range of prizes.
- **The centre lid usually cracks early and pays nothing.** This brings the centre bear into play mid-round.

Open:
1. **Target market.** Kenya, men 18 to 30, is the team's choice.

## Review

An independent critic reviewed the previous build of this version (centre lid paying 0.2x), recomputed the math with its own script and tested the prototype in a browser.

**Confirmed, for the 100-hen build it reviewed:** every RTP figure and round share, the session figures, whole-cent payouts at every stake, the round timing, that no tap during or just after a celebration places a bet, that autoplay never bets more than the balance, and that the draw is fair.

**Found and fixed:**
- The centre lid paid 0.2x in every round and was celebrated with a loud crack and a gold row. It now pays nothing and opens with a soft thud; its 20 RTP points moved to the centre bear.
- Prize pop-ups from neighbouring crates ran together, and showed through the celebration.
- Autoplay lowered the bet by itself when the balance ran short. It now stops.
- Changing the bet after a round re-priced the amounts shown as won. A new bet now clears the last result.
- The bet could be changed in the instant after a celebration closed.
- Amounts were shown in mixed formats with 7-pixel captions. They now always have two decimals, with larger captions above them.
- Seven figures in the documents were loose or wrong, including "98% of sessions see a middle bear" (96.5%).

**Not done:** the critic asked for a currency sign on the crates; the prototype uses play money and shows none. It also wanted your explicit yes on lids paying, which is listed under Decisions.

The author tested the 150-hen build with 2,000,000 simulated rounds per RTP option and a scripted browser run. The [independent 150-hen check](tests/verify-150.js) confirms the five RTP figures, round shares and session percentiles. It covers the math only. The later browser changes still need independent review.

## Earlier versions

- **Peg board, 9 pits:** judged flat by the critic (a 10x win once in 4,370 rounds).
- **Peg board, 11 pits:** fixed the flatness but only 23% of rounds beat the bet, and the top prize was 150x.
- **Pipe Jam and Crack the Last Lids:** first-round directions, dropped as re-skins of Crash and Mines.

The 11-pit concept and the older math are kept in `flock-drop-math/older/`.
