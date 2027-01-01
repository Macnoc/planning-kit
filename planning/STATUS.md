# STATUS

**Phase:** P1 Reach (`phases/P1-reach.md`)

## Now

- Version 0.2.0 is on npm as `planning-kit`, from commit `d28c979`: the tool, the installer (`init`,
  `upgrade`), five guides, nine profiles, the kickoff, a Claude Code plugin with two skills.
- CI has passed on Linux, macOS and Windows with Node 20, 22 and 24. The installed tool was also run
  under Bun. Releases `v0.1.0` to `v0.2.0` are on GitHub.
- The kickoff has been run to the end by an agent on scratch copies of three projects: a Go
  library, a web monorepo that had its own planning folder, and a Rust command-line tool (the
  current text). All ended with a green check. What they stumbled on is fixed.
- Macnoc's own planning folder runs on 0.2.0 since 2026-12-27, upgraded from 0.1.1. The tool gave
  the same answers there before and after.
- The plugin installs from GitHub in an empty Claude Code, and both skills work there.
- `npx planning-kit init` and `npx github:Macnoc/planning-kit init` both work: each was run in
  an empty folder with 0.2.0 on 2026-12-27. The repository is public at `github.com/Macnoc/planning-kit`.

## Not live yet

- Nobody outside Macnoc has used the kit.
- The README on npm and the decision that `init` writes are those of 0.2.0. The new texts follow
  with the next version.

## Next

1. The owner tells people about the kit. The list is in `owner.md`.

## Waiting on the owner

- The steps before and after the launch. The list is in `owner.md`.

## Blocked

- Nothing.

## Log

- 2027-01-01: The texts say what studies have shown about short files, and link to Macnoc's study
- 2026-12-27: Published 0.2.0 to npm: the dated list and plan due (#2)
- 2026-12-27: 0.2.0 is ready for npm: the dated list and plan due (ADR 0011, #1).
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
