---
status: accepted
date: 2026-12-25
tags: [process, installer]
paths: ["package.json", "CHANGELOG.md"]
---

# 0010: The npm package is planning-kit, and the owner confirms every release

## Context

The install command is the first thing people copy, so the package name matters. A version on
npm can never be taken back or used again. npm is also restricting tokens that publish
without two-factor authentication.

## Decision

- The package is `planning-kit`, without a scope. The first version went out on 2026-12-25.
- Every release is confirmed by the owner with a security key. No npm token is stored
  anywhere, in this repository or outside it.
- The steps: raise `version` in `package.json`, `.claude-plugin/plugin.json` and `VERSION` in
  `template/planning/plan.mjs`, date the entry in `CHANGELOG.md`, commit and push. Then, from
  that commit, `npm login --auth-type=web` and `npm publish --auth-type=web`. Each prints a
  link for the owner. `prepublishOnly` runs `npm run verify` first.
- Afterwards: `npm logout`, tag the commit `vX.Y.Z`, and run `npx planning-kit init` in an
  empty folder.

## Consequences

npm wants a terminal. Without one, run the two commands under `script`. A new version can take
some minutes to become available after npm has accepted it. A bad version is answered with a
fixed one and `npm deprecate`.
