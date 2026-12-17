# Game concept team

A Claude team that turns a one-line game idea into a finished concept, checked
against Solidicon's restrictions, without asking questions on the way.

    /game-concept a fishing game where the line can snap

## What is here

- `skills/game-concept/SKILL.md` - the lead: runs the team and writes the concept.
- `skills/game-concept/restrictions.md` - the restrictions. An empty template here; fill it in where the team is installed.
- `agents/` - game-designer, math-designer, producer, concept-critic.

## Install

In the Solidicon plugin (MainHub or GameHub): copy `agents/` and `skills/` into
the plugin folder, next to its existing `skills/`.

In a single repo: copy `agents/` to `.claude/agents/` and
`skills/game-concept/` to `.claude/skills/game-concept/`.

## Keeping it good

When a concept comes back wrong, fix `restrictions.md` or the agent that got it
wrong, not the concept. That way the correction is made once.
