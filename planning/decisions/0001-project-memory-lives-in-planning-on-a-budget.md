---
status: accepted
date: 2026-12-25
tags: [process]
paths: ["planning/**", "AGENTS.md"]
---

# 0001: Project memory lives in planning/, on a budget

## Context

A coding agent starts every session knowing nothing about the project. What it reads first
decides how well it works, and it is paid for again in every session. The kit grew out of a
planning folder used on several projects. Its rules worked, but the rule about size did not
hold by being written down: a status file meant to be about 60 lines was 111 after ten days.

## Decision

- Memory is `AGENTS.md` and the `planning/` folder: in the repository, plain Markdown, for
  any agent and any person.
- One short file, `STATUS.md`, is read at the start of every session. Everything else is
  read when a task needs it, or found by search.
- Every fact has one home, and other files point to it.
- Files have budgets in lines, and a check that fails holds them, locally and in CI.

## Consequences

A session that writes too much fails its own check and has to choose what matters. The kit
has to make staying inside a budget cheap, or people will raise the budgets instead (0004).
