# Changelog

What changed for people who use the kit. Versions follow semantic versioning: a change that
makes `upgrade` or an existing planning folder behave differently is a new major version.

## 0.1.2, 2026-12-25

- `init --dry-run` names every file it would write.
- Paths in `plan.config.json`, in front matter and in `--paths` take a choice: `src/{lib,main}.rs`.
  It matched nothing before, without a word.
- `LICENSE` names the copyright holder by registered business name. The licence is still MIT.

## 0.1.1, 2026-12-25

- `--dry-run` works for `log`, `adr` and `ask`. They wrote anyway.
- `ask` counts questions written as `**Q30 A title**`, so an id from an older list is not used
  twice.
- `upgrade` puts a `.new` file beside a file you changed only when the kit's own text has
  changed since the last time.
- The hashes in `planning/.kit.json` start with `sha256:`. gitleaks took one of them for a
  leaked key and failed the build. `upgrade` rewrites the file.

## 0.1.0, 2026-12-25

The first version.

- `plan.mjs`: `check`, `tidy`, `log`, `adr`, `ask`, `adopt`, `search`, `context`, `stats`.
- `planning-kit init` and `planning-kit upgrade`.
- Templates: `AGENTS.md`, `CLAUDE.md`, the planning folder, the kickoff, five guides and
  nine profiles, a GitHub workflow.
- A Claude Code plugin with the skills `setup` and `wrap-up`.
