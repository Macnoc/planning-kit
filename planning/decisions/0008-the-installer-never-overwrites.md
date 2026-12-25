---
status: accepted
date: 2026-12-25
tags: [installer]
paths: ["cli/**"]
---

# 0008: The installer never overwrites, and upgrades only what was left alone

## Context

The kit is installed into repositories that already have instructions, notes and sometimes
a planning folder. After the install the project edits the files, which is the point.

## Decision

- `init` writes a file only where none exists. An existing `AGENTS.md` stays, and the kit's
  version lands in `planning/AGENTS.template.md` for the kickoff to merge.
- `init` changes no file that was there before, not even to tidy it. An existing
  `planning/README.md` is handled like `AGENTS.md`, and the kit's own decision record takes
  the next free number.
- `planning/.kit.json` records the hash of each file the kit owns: the tool, the guides,
  the templates, the CI workflow. The project's own files are not in it.
- `upgrade` replaces a kit-owned file only when its hash is the one that was installed. A
  changed file stays and the new version lands beside it as `<name>.new`. A deleted file
  stays deleted.
- The installer writes only below the target folder and refuses a path that a symbolic link
  would take outside it.

## Consequences

Template paths that start with a dot are stored as `dot-`, because npm leaves some of them
out of a package. A project that edits a guide gets `.new` files to merge on upgrade.
