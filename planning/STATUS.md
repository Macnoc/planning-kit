# STATUS

**Phase:** P0 First release (`phases/P0-first-release.md`)

## Now

- Version 0.1.1 is on npm as `planning-kit`, from commit `2b8b3c8`: the tool, the installer (`init`,
  `upgrade`), five guides, nine profiles, the kickoff, a Claude Code plugin with two skills.
- CI is green on Linux and Windows with Node 20, 22 and 24 (macOS: see below). The installed tool was also
  run under Bun.
- The kickoff has been run to the end by an agent on scratch copies of two projects: a Go
  library, and a web monorepo that had its own planning folder. Both ended with a green check.
  What they stumbled on is fixed.
- `npx planning-kit init` and `npx github:Macnoc/planning-kit init` both work: each was run in
  an empty folder on 2026-12-25. The repository is public at `github.com/Macnoc/planning-kit`.

## Not live yet

- 0.1.0 and 0.1.1 have not been tested on macOS: GitHub had no machine for those CI jobs. The
  version before them was green there.
- The kickoff text was rewritten after those two trials. The new text has not been run by an
  agent yet.
- The plugin passes `claude plugin validate .`. It has not been installed from a marketplace.
- Nobody outside Macnoc has used the kit.

## Next

1. The owner reads the README and the Macnoc guide, and answers Q1 and Q3.
2. Run the new kickoff on one more project, of a kind not tried yet.
3. List the kit under Labs on macnoc.com.

## Waiting on the owner

- Review the copy, and the steps before the launch. The list is in `owner.md`.

## Blocked

- Telling people about the kit, on the owner's review (Q1 and Q3).

## Log

- 2026-12-25: Published 0.1.1 to npm: four fixes from the first conversion of a real project.
- 2026-12-25: Tried on Macnoc's own repository. Fixed: --dry-run for log, adr and ask, and question
  ids from older lists (0.1.1, not on npm).
- 2026-12-25: Published 0.1.0 to npm as planning-kit (ADR 0010).
- 2026-12-25: Kickoff tried on two projects. Fixed: init moved existing tasks, log could drop
  hand-written text, kickoff order (ADR 0004, ADR 0008).
- 2026-12-25: First CI run: 9 of 10 jobs green, macOS on Node 24 still queued. Install from GitHub
  works.
- 2026-12-25: Pushed 0.1.0 to the public repository Macnoc/planning-kit.
- 2026-12-25: Built 0.1.0: tool, installer, templates, plugin, docs (ADR 0001 to ADR 0009).
