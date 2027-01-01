---
status: accepted
date: {{date}}
tags: [process]
paths: ["planning/**", "AGENTS.md"]
---

# 0001: Project memory lives in planning/, on a budget

## Context

A coding agent starts every session knowing nothing about this project. It tends to believe
what it reads first, and what it reads is paid for again in every session. Memory that only
grows gets costlier and less accurate with time, because what is no longer true is left
standing and the facts that matter end up under the story of how they came to be.

## Decision

- The project's memory is the `planning/` folder and `AGENTS.md`: in the repository, in plain
  Markdown, for any agent and any person.
- One short file, `STATUS.md`, is read at the start of every session. Everything else is
  read when a task needs it or found by search. `planning/README.md` has the map.
- Every fact has one home, and other files point to it.
- Files have line budgets. `node planning/plan.mjs check` holds them, locally and in CI, and
  `node planning/plan.mjs tidy` moves what is finished to the archive.
- A choice that binds later work is written down as a decision record, and only a newer
  record that supersedes it can change it.

## Consequences

A session that writes too much fails its own check and has to choose what matters. Whoever
wants the story follows a pointer to the decision record or the pull request. A budget can be
raised, on purpose, in `plan.config.json`.
