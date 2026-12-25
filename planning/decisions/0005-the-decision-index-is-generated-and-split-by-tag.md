---
status: accepted
date: 2026-12-25
tags: [tool]
paths: ["template/planning/plan.mjs"]
---

# 0005: The decision index is generated from front matter and split by tag

## Context

An index of decisions written by hand goes stale, and it grows by a line for every decision
ever made, including the ones that no longer apply. A project with 300 decisions would pay
for 300 lines before every decision it makes.

## Decision

- A decision record starts with front matter: `status`, `date`, `tags`, `paths`, and
  `supersedes` or `superseded-by`.
- `decisions/INDEX.md` is generated from it and lists only decisions in force. Retired ones
  are listed in `INDEX.archive.md`.
- Above 80 decisions in force, the index becomes a list of tags, and each tag has its own
  file under `decisions/index/`.
- `plan context <path>` answers "what governs this file" from `paths`, and `plan search`
  puts retired decisions last and labels them.
- `plan adopt` gives records written before the kit their front matter.

## Consequences

The check fails when the index is stale, so it can be trusted. Front matter is a small
subset of YAML that the tool parses itself: one line for each key, lists in brackets.
