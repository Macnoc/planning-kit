# ROADMAP

Each phase ends with something a user can use. The task lists are in `phases/`.

| Phase            | Goal                                               | Done when                                              | State  |
| ---------------- | -------------------------------------------------- | ------------------------------------------------------ | ------ |
| P0 First release | Anyone can install the kit with one command        | 0.1.0 is on npm, CI is green on three systems, the kit is listed under Labs | Done 2026-12-25 |
| P1 Reach         | People who would use it find it                    | It is in the plugin directory and a skills registry, and ten projects outside Macnoc use it | Active |
| P2 Depth         | It fits the projects that the first users brought  | The open issues from P1 that more than one project hit are closed | Later |

## Why this order

Nothing can be learned from users before there is something to install, so the release comes
first and stays small. Reach comes before depth because the first users decide what depth
means: which profiles are missing, what the kickoff gets wrong, which tools need a pointer.

## Ideas that wait for evidence

- A hook for Claude Code that runs the check when a session ends.
- `plan doctor`, which explains how to get back inside a budget.
- A planning folder for each package in a monorepo, with one shared decision index.
- Translations of the guides.
