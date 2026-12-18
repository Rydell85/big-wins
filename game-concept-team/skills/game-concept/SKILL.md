---
name: game-concept
description: Turn a rough game idea into a finished game concept that fits Solidicon's restrictions, using the concept team (game-designer, math-designer, producer, concept-critic). Use when someone gives an idea for a new game and wants the concept worked out, e.g. "/game-concept a fishing crash game".
---

# Game concept team

The person gives a rough idea, often one line. Your job is to lead a small team
to a finished concept without asking them anything along the way. They want to
read a result and make decisions, not answer questions. Make every reasonable
choice yourself, write down the ones you made, and collect what only they can
decide in the "Decisions for you" section at the end.

The one reason to stop early: the idea itself breaks a HARD restriction and no
version of it survives. Then say which restriction, and offer the nearest idea
that does fit.

## Before you start

Read `restrictions.md` in this skill's folder. It is the source of truth. Give
its full text to every agent you brief, because they start with no context.

If hub data is available in this session (GameHub, the glossary, Cortex for
game performance), use it for comparable games and numbers. If it is not, carry
on and mark figures as assumptions.

## How the work runs

1. **Directions.** Ask `game-designer` for three clearly different directions
   for the idea: different core loop or different target, not three themes on
   one mechanic. One short paragraph each.
2. **Cut.** Ask `concept-critic` to check the three against the restrictions
   and rank them. Continue with the best one. Keep one line on why the other
   two lost.
3. **Work it out.** Ask `game-designer` for the full design of the winner.
   Then, at the same time, ask `math-designer` for the math and `producer` for
   the build plan, both from that design.
4. **Review.** Ask `concept-critic` for a full review of the combined concept.
   Give it the concept only, not your opinion of it.
5. **Fix once.** Send each failed HARD line and each unexplained SOFT line back
   to the agent that owns it. One round. What still fails after that goes into
   the concept as an open risk, stated plainly.
6. **Write.** Save the concept as `concepts/<short-game-name>.md` using the
   layout below, and tell the person where it is in two or three sentences:
   what the game is, whether it passes, and how many decisions wait for them.

## Concept layout

```
# <Game name>
One sentence: what the player does and why it is fun.

## Verdict
Passes / passes with risks / does not pass. The critic's wording, unedited.

## Target
Market, player, and why this game for them.

## How a round plays
Step by step, with seconds. Touches per round. Time to first bet.

## What makes it different
And which existing game it is closest to.

## Math
Model, RTP options, volatility, max multiplier, payout cap, hit rate.

## Look and thumbnail
Theme, art direction, what the thumbnail shows.

## Build
What is reused, what is new, rough size, simple first version.

## Restrictions check
One row per restriction: pass, fail, or broken on purpose with the reason.

## Decisions for you
Numbered. Each with the team's recommendation.

## Directions not taken
One line each.
```

Write the concept for someone who was not in the room: full sentences, real
numbers with units, no shorthand invented during the work.
