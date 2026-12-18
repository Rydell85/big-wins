# Claude Code

Read `AGENTS.md` first. It holds the project layout, the rules and the working agreement, and it applies to Claude as much as to any other worker.

Claude-specific:

- `game-concept-team/` holds the `/game-concept` skill and four agent roles (game designer, math designer, producer, concept critic). To use them in this repo, copy `agents/` to `.claude/agents/` and `skills/game-concept/` to `.claude/skills/game-concept/`, and fill in `restrictions.md`.
- Branches are named `claude/<topic>`.
- The playable prototype is also kept as a private artifact by the owner. Updating the files here does not update it; say so when a change should be mirrored there.
