---
status: accepted
date: 2026-12-25
tags: [tool]
paths: ["template/planning/plan.mjs"]
---

# 0002: The tool is one file without dependencies

## Context

The kit must work in a Go service, a Unity game and a firmware repository as well as in a
web app. A tool that arrives as a package pulls a package manager, a lock file and a supply
chain into a repository that may have none of them. Considered: an npm package run with
`npx` each time, a compiled binary for each platform, and a shell script.

## Decision

`plan.mjs` is a single JavaScript file that is copied into the project's `planning/` folder.
It imports only Node's built-in modules, runs on Node 20 or newer and on Bun, never uses the
network and never starts a process. It writes only inside the planning folder.

Everything it does can be done by hand, and `planning/README.md` in the template says how,
so a project without a JavaScript runtime on a developer's machine can still follow the
conventions and let CI run the check.

## Consequences

- The file is long, close to 1,900 lines. That is the price of one file. It is kept readable
  with sections, types in JSDoc and a strict type check, and it is not split.
- A project gets fixes by running `planning-kit upgrade`, which replaces the file as a unit.
- No dependency can be added to the tool. What a library would do is written out or left out.
- Node is the one requirement. It was chosen because machines that run coding agents nearly
  always have it, and CI images do too.
