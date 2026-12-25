# Contributing

Thank you for wanting to make this better. The kit is small on purpose, so the most useful
contributions are the ones that keep it small.

## What is most welcome

- **A bug in the tool or the installer**, with the smallest planning folder that shows it.
- **A profile** for a kind of project that has none. Keep the shape of the others: one line
  on what it covers, about ten points that each say something a reviewer would catch, and a
  **Verify** line that says how the work is checked for real. About 25 lines.
- **A correction to `docs/agents.md`**, with a link to the tool's documentation.
- **A report from adopting the kit** in a real project: what the kickoff got wrong, what you
  had to explain to the agent twice.

Please open an issue before a larger change. New commands and new files in the template are
looked at closely, because every file in the template lands in every project.

## Working on it

You need Node 20 or newer.

```bash
npm ci
npm run verify
```

`npm run verify` runs the type check, the tests and the check of this repository's own
planning folder. To try a change by hand, install into a throwaway folder:

```bash
node cli/planning-kit.mjs init /tmp/try-it
node /tmp/try-it/planning/plan.mjs check
```

## Rules

- The tool and the installer have no dependencies and use no network. A pull request that
  adds either will be declined.
- A change to what `tidy` moves, or to anything that writes a user's files, comes with a
  test that fails without it.
- Guides name no language, framework or package manager. That belongs in a profile.
- The decisions behind the kit are in `planning/decisions/`. To change one, say so in the
  pull request and add a record that supersedes it.

## Writing

Templates, docs and messages are written in plain words and full sentences. No em or en
dashes, no emoji, no exclamation marks, and no words that sell ("powerful", "seamless").
Say what a thing does. If a sentence sounds like a slogan, rewrite it.

## Licence

By contributing you agree that your contribution is released under the MIT licence.
