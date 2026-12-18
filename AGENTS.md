# Working on this repo

Two things live here: the Big Wins feed (`index.html`, `mock_wins.py`, `setup.sql`, see `README.md`), and **Flock Drop**, a betting mini-game being taken from concept to prototype. Almost all current work is Flock Drop, in `concepts/`.

More than one AI worker contributes here (Claude Code and Codex), plus the owner. Read "Working together" before you change anything.

## Flock Drop in one paragraph

One bet fires 150 hens from a pipe. Each hen lands on one of five crates, chosen by four fair coin flips, so the middle crate takes most hens and the two end crates few. Enough hits crack a crate's lid; more hits knock out the bear inside. Lids and bears pay the amounts printed on the crate. The result is drawn when the bet is placed, and the flight on screen is a playback.

## Where things are

| Path | What it is |
|---|---|
| `concepts/flock-drop.md` | The concept: how a round plays, decisions made, risks, what is open. Start here. |
| `concepts/flock-drop-math.md` | The math: thresholds, prize tables for five RTP options, exact statistics. |
| `concepts/flock-drop-math/v7/` | The code behind the math document. `eng150.py` is the exact engine; `final7.py` produced `final7.out`. |
| `concepts/flock-drop-math/older/` | Superseded boards and their math. History only; do not build on it. |
| `concepts/prototype/` | Playable browser prototype: `index.html`, `game.js`, three images. No build step. |
| `concepts/prototype-seven/` | Seven-bay replay of the recorded round, for review. No draw and no RTP. Its own `README.md`. |
| `concepts/tests/` | Browser tests for the prototype. |
| `concepts/art/` | Thumbnail and screenshots. |
| `game-concept-team/` | A Claude Code skill and four agent roles for working a new idea into a concept. Claude-specific; Codex can read the role files as plain text. |

## Rules that matter

- **The math document is the source of truth.** `game.js` must match it: `LID_AT`, `BEAR_AT`, `RTP_TABLE` and the three fixed prizes. If you change one, change the other in the same commit.
- **Never change a threshold or a prize by feel.** Run the exact engine first, state the new RTP for all five options and the share of rounds paying above the bet, and update the math document. A simulation alone is not enough: the top prize is so rare that a million rounds still swings by about half a point.
- **Money is whole cents.** Prizes are multipliers in even tenths, and stakes are multiples of 5 cents, so every payout is an integer number of cents. Keep it that way; do not introduce rounding.
- **The draw must stay fair and independent of the animation.** Each hen is four 50/50 flips. The animation may only play back the result.
- **Small results stay quiet.** A payout below the bet is shown as money returned, never as a win. Only an end crate gets the long celebration.
- **A tap must never place an unintended bet.** There is a short dead time after a celebration closes. Do not remove it.
- **Report what you did not verify.** If you could not run a test, or a figure is simulated and not exact, say so in the pull request.

## Running and testing

Open `concepts/prototype/index.html` in a browser, or serve the folder with any static server. The `?` button has tester tools, including a 500,000-round simulation.

```
npm i playwright && npx playwright install chromium
node concepts/tests/prototype.test.js   # math, payouts, quiet results, celebrations, autoplay
node concepts/tests/perf.test.js        # frame rate on an emulated phone with a slowed processor
node concepts/tests/seven-bay.test.js           # seven-bay rules and checkpoints; needs no packages, exits 1 on a failure
node concepts/tests/seven-bay.browser.test.js   # seven-bay page, with a screenshot per checkpoint; exits 1 on a failure
node concepts/tests/seven-bay.player.test.js    # seven-bay betting row: prices, locks, guard, autoplay; exits 1 on a failure
python3 concepts/flock-drop-math/v7/final7.py   # recompute the math (needs numpy)
```

The tests print their results and write screenshots to `concepts/tests/out/` (not committed). They do not exit with a failure code yet: read the output. The first lines compare simulated RTP with the exact figures; the `settle` line must match its `expected` list; `non-whole-cent payouts` must be 0; `errors` must be `[]`.

The prototype exposes `window.flockDrop` for tests: `simulate(n, rtp)`, `settle(counts, rtp, stakeCents)`, `seed(n)`, `force(arrayOf150CrateNumbers)`, `S` (state), `startRound()`, `boxes()`.

## Working together

- **One branch per piece of work**, named `claude/<topic>` or `codex/<topic>`. Never push to `main`; open a pull request.
- **Claim work in `TASKS.md` before you start**, by putting your name on the line, and tick it when the pull request is merged. If a task is claimed, leave it alone.
- **Review each other.** A pull request from one worker is reviewed by the other before the owner merges. Review means running the tests and, for math changes, recomputing the figures with your own script, not rereading the author's.
- **Do not reformat or restructure files you are not changing.** `game.js` is one file on purpose, so it can be read in one go.
- **The owner decides** design questions: what pays, what the player sees, bet limits. If a task needs such a decision, write the options and your recommendation in the pull request and stop there.

## What not to put in this repo

This repository is public. Do not commit operator names, player data, credentials, internal meeting notes or anything copied from the company chat.
