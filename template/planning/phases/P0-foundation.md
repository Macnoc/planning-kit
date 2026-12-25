# P0: Foundation

**Goal:** anyone who opens the project, person or agent, can build it, test it and release it.
**Done when:** a fresh clone passes the verify command, CI runs it on every change, and the
release path has been walked once.
**Decisions:** 0001.

## Kickoff

- [ ] Follow `planning/KICKOFF.md` to the end

## Build

- [ ] One command sets the project up from a fresh clone
- [ ] One command verifies everything the project checks: format, lint, types, tests, build
- [ ] CI runs the verify command and `node planning/plan.mjs check` on every change
- [ ] Secrets come from the environment, and a committed file lists their names without values

## Release

- [ ] The release path is in `AGENTS.md` → Commands and has been walked once
- [ ] The way back is written down: how to return to the previous release
