# Security

## Reporting a problem

Please report a vulnerability in private, through "Report a vulnerability" under the
Security tab of this repository. Don't open a public issue for it.

## What the kit does on your machine

The tool (`planning/plan.mjs`) and the installer (`planning-kit`) are plain JavaScript
without dependencies. They never use the network and never start another program.

- The tool reads the planning folder and the root files named in `plan.config.json`
  (`AGENTS.md` by default). It writes only inside the planning folder, and it refuses a
  configured path that leaves the repository. It does not follow symbolic links.
- The installer writes only below the folder it is given, never overwrites a file during
  `init`, and refuses a path that a symbolic link would take outside that folder.

A way to make either of them read or write outside those limits is a vulnerability.

## What the kit does not protect against

- `check` looks for text shaped like a key or a token in the planning files. It knows a
  handful of shapes and is not a secret scanner. Use one.
- The planning files are instructions that coding agents follow. Review changes to them in
  pull requests the way you review code, most of all `AGENTS.md`. Text that reaches those
  files from outside (an issue, a web page, a contributor you don't know) can carry
  instructions meant for the agent.
