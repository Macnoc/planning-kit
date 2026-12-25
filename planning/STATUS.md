# STATUS

**Phase:** P0 First release (`phases/P0-first-release.md`)

## Now

- Version 0.1.0 is built and not published anywhere: the tool, the installer (`init`,
  `upgrade`), five guides, nine profiles, the kickoff, a Claude Code plugin with two skills.
- 76 tests pass on Node 22 on Linux, and the type check is clean. The installed tool was also
  run under Bun.
- The repository is public at `github.com/Macnoc/planning-kit`. Nothing is on npm yet.

## Not live yet

- CI (`.github/workflows/ci.yml`) has never run. Windows, macOS and Node 20 and 24 are in its
  matrix and have not been tried.
- `npx planning-kit init` needs the package on npm and has not been tried. Installing from a
  packed tarball was tried and works.
- The plugin passes `claude plugin validate .`. It has not been installed from a marketplace.
- Nobody outside has run the kickoff on a real repository.

## Next

1. The owner reads the README and the Macnoc guide, and answers Q1 to Q3.
2. Push, watch CI on all three systems, fix what it finds.
3. Run the kickoff on two real repositories of different kinds and fix what was unclear.
4. Publish 0.1.0 and list the kit under Labs on macnoc.com.

## Waiting on the owner

- Review the copy and publish to npm. The list is in `owner.md`.

## Blocked

- Publishing, on the owner's review (Q1 to Q3).

## Log

- 2026-12-25: Pushed 0.1.0 to the public repository Macnoc/planning-kit.
- 2026-12-25: Built 0.1.0: tool, installer, templates, plugin, docs (ADR 0001 to ADR 0009).
