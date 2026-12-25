---
status: accepted
date: 2026-12-25
tags: [tool]
paths: ["template/planning/plan.mjs"]
---

# 0004: The tool sweeps what is finished into the archive

## Context

A budget that is only checked makes the end of every session a chore: cut the log, move the
ticked tasks, fix the index. Work like that gets skipped, and then the budget gets raised.

## Decision

`plan tidy` does the moving. Log lines past the newest eight go to `archive/YYYY-MM.md`.
Ticked items in `owner.md` and `questions.md` go to the same month file. Ticked tasks in a
phase file go to `archive/phases/<phase>.md` under the heading they had. Nothing is deleted,
and running it twice changes nothing. `--dry-run` shows what would move.

The archive is never read whole. `plan search` finds things in it.

Before `tidy`, `log` or `adopt` writes, the tool compares the changed files with the ones on
disk and stops if a line of text would be in neither place. This was added after the first
trial of the kickoff, where `log` rebuilt a section of a hand-written archive and dropped its
introduction.

## Consequences

The tool edits Markdown that people also edit, so it is careful: it leaves code blocks
alone, keeps a file's line endings, and moves an item only when it and every item under it
are ticked. Those rules are covered by tests, and a change to them needs a test first.
