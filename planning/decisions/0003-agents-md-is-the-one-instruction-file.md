---
status: accepted
date: 2026-12-25
tags: [agents]
paths: ["template/AGENTS.md", "template/CLAUDE.md"]
---

# 0003: AGENTS.md is the one instruction file, and other tools get pointers

## Context

Each coding tool once had its own instruction file. Most now read a root `AGENTS.md`. A kit
that writes one file for each tool keeps the same rules in many places, and they drift.
Some tools stop reading an instruction file at a fixed size. The tightest documented limit
found on 2026-12-25 was 12,000 characters.

## Decision

- The instructions live in `AGENTS.md` and nowhere else.
- `CLAUDE.md` is the one line `@AGENTS.md`, because Claude Code reads `AGENTS.md` by itself
  only where no `CLAUDE.md` exists.
- For a tool that needs to be told, the installer can write a pointer that only names
  `AGENTS.md` (`--agents aider,gemini`). The kit never writes a second copy of the rules.
- `AGENTS.md` uses no import syntax, since tools disagree on it. It names files to read.
- `AGENTS.md` is budgeted at 150 lines and 12,000 characters, and the check holds both.

## Consequences

The table of tools in `docs/agents.md` is dated and has to be checked again before each
release. Rule files for single tools are not shipped, and the kickoff merges any that exist.
