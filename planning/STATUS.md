# STATUS

**Phase:** P1 Reach (`phases/P1-reach.md`)

## Now

- Version 0.1.2 is on npm as `planning-kit`, from commit `e75870d`: the tool, the installer (`init`,
  `upgrade`), five guides, nine profiles, the kickoff, a Claude Code plugin with two skills.
- CI has passed on Linux, macOS and Windows with Node 20, 22 and 24. The installed tool was also run
  under Bun. Releases `v0.1.0` to `v0.1.2` are on GitHub.
- The kickoff has been run to the end by an agent on scratch copies of three projects: a Go
  library, a web monorepo that had its own planning folder, and a Rust command-line tool (the
  current text). All ended with a green check. What they stumbled on is fixed.
- The plugin installs from GitHub in an empty Claude Code, and both skills work there.
- `npx planning-kit init` and `npx github:Macnoc/planning-kit init` both work: each was run in
  an empty folder on 2026-12-25. The repository is public at `github.com/Macnoc/planning-kit`.

## Not live yet

- Nobody outside Macnoc has used the kit.
- `dated.md`, `plan due` and the rule "What ends gets a date" (ADR 0011) are built on a branch.
  They reach people with the next version on npm.

## Next

1. Release 0.2.0 with ADR 0011, once Macnoc's `\done` takes claims a year ahead in production:
   the Macnoc guide shows the command.
2. The owner tells people about the kit. The list is in `owner.md`.

## Waiting on the owner

- The steps before and after the launch. The list is in `owner.md`.

## Blocked

- Nothing.

## Log

- 2026-12-27: A dated list for what expires or is temporary, and plan due names what is close (ADR
  0011).
- 2026-12-25: Published 0.1.2 to npm: what the trial on a Rust project turned up, and the name in
  LICENSE.
- 2026-12-25: Tried the plugin and the kickoff on a Rust project. Fixed: init --dry-run names the
  files, and paths take {a,b}.
- 2026-12-25: The owner reviewed the copy, and LICENSE names the registered business. The kit can be
  told about.
- 2026-12-25: Releases v0.1.0 and v0.1.1 on GitHub, private vulnerability reporting on, the kit's
  page on macnoc.com. macOS green.
- 2026-12-25: Published 0.1.1 to npm: four fixes from the first conversion of a real project.
- 2026-12-25: Tried on Macnoc's own repository. Fixed: --dry-run for log, adr and ask, and question
  ids from older lists (0.1.1, not on npm).
- 2026-12-25: Published 0.1.0 to npm as planning-kit (ADR 0010).
