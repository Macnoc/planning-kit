# STATUS

**Phase:** P1 Reach (`phases/P1-reach.md`)

## Now

- Version 0.1.1 is on npm as `planning-kit`, from commit `2b8b3c8`: the tool, the installer (`init`,
  `upgrade`), five guides, nine profiles, the kickoff, a Claude Code plugin with two skills.
- CI has passed on Linux, macOS and Windows with Node 20, 22 and 24. The installed tool was also run
  under Bun. Releases `v0.1.0` and `v0.1.1` are on GitHub.
- The kickoff has been run to the end by an agent on scratch copies of three projects: a Go
  library, a web monorepo that had its own planning folder, and a Rust command-line tool (the
  current text). All ended with a green check. What they stumbled on is fixed.
- The plugin installs from GitHub in an empty Claude Code, and both skills work there.
- `npx planning-kit init` and `npx github:Macnoc/planning-kit init` both work: each was run in
  an empty folder on 2026-12-25. The repository is public at `github.com/Macnoc/planning-kit`.

## Not live yet

- On `main` and not on npm: `init --dry-run` names the files, paths take `{a,b}`, and the name in
  `LICENSE` (`CHANGELOG.md` → Unreleased).
- Nobody outside Macnoc has used the kit.

## Next

1. Release 0.1.2 with what is under Unreleased (ADR 0010). The owner confirms it.

## Waiting on the owner

- The steps before and after the launch. The list is in `owner.md`.

## Blocked

- Nothing.

## Log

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
- 2026-12-25: Kickoff tried on two projects. Fixed: init moved existing tasks, log could drop
  hand-written text, kickoff order (ADR 0004, ADR 0008).
- 2026-12-25: First CI run: 9 of 10 jobs green, macOS on Node 24 still queued. Install from GitHub
  works.
