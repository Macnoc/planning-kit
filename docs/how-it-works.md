# How it works

## The idea

A coding agent reads a few files at the start of every session. Those files are a running
cost, and they shape everything the session does. When they only grow, three things happen:
the session costs more, the agent follows the instructions less closely, and the facts that
matter end up under the story of how they came to be.

So the kit sorts project memory by how often it is needed, gives each file a budget, and
makes the budget hold with a check.

| Group | Files                                              | Read                                  |
| ----- | -------------------------------------------------- | ------------------------------------- |
| Hot   | `AGENTS.md`, `planning/STATUS.md`                  | Every session, first                  |
| Warm  | `ROADMAP.md`, `owner.md`, `questions.md`, `dated.md`, the active phase, specs, guides, the decision index | When the task touches it |
| Cold  | Decision records, `archive/`                       | One at a time, or through a search    |

`node planning/plan.mjs stats` shows the three groups for your project.

## One home per fact

The second rule is that every fact has one home, and other files point to it. The status
file is a page of pointers. What is true now is in `STATUS.md`. Why something was chosen is
in a decision record. What a session did is in the commit and the pull request, and the log
keeps one line of it. The table "Where a fact goes" in `planning/README.md` lists every kind
of fact and its home.

A fact kept in two places will be updated in one of them.

## Budgets

| File                  | Budget                       |
| --------------------- | ---------------------------- |
| `AGENTS.md`           | 150 lines, 12,000 characters |
| `STATUS.md`           | 60 lines                     |
| `ROADMAP.md`          | 60 lines                     |
| `owner.md`            | 80 lines                     |
| `questions.md`        | 60 lines                     |
| `dated.md`            | 60 lines                     |
| `phases/*.md`         | 80 lines                     |
| `specs/*.md`          | 150 lines                    |
| `decisions/NNNN-*.md` | 80 lines                     |
| The hot files together | about 4,000 tokens          |

Tokens are estimated at four characters each, which is close enough to hold a budget. The
character limit on `AGENTS.md` is there because some tools stop reading an instruction file
at a fixed size, and what they drop is the end.

A budget is changed in `planning/plan.config.json`, with a `$comment` that says why:

```json
{
  "$comment": "Specs for the payment flows are long on purpose, they are the contract.",
  "budgets": { "specs/*.md": 250, "ROADMAP.md": null },
  "hotTokens": 5000
}
```

`null` removes a budget. A key the tool doesn't know is an error, so a typing mistake can't
switch a budget off quietly.

## What `tidy` moves

A budget that is only checked turns the end of every session into a chore, and chores get
skipped. `node planning/plan.mjs tidy` does the moving.

| From                                  | What                         | To                                    |
| ------------------------------------- | ---------------------------- | ------------------------------------- |
| `STATUS.md`, the log                  | Entries past the newest 8    | `archive/YYYY-MM.md`, under Log       |
| `owner.md`                            | Ticked items                 | `archive/YYYY-MM.md`                  |
| `questions.md`                        | Ticked, answered questions   | `archive/YYYY-MM.md`                  |
| `dated.md`                            | What was renewed or is gone  | `archive/YYYY-MM.md`                  |
| `phases/<phase>.md`                   | Ticked tasks                 | `archive/phases/<phase>.md`, under the heading they had |
| Decision records                      | Their front matter           | `decisions/INDEX.md`, rebuilt         |

Nothing is deleted. An item moves only when it and everything under it is ticked. Text
inside code blocks is left alone, and a file keeps the line endings it had. Running `tidy`
twice changes nothing, and `--dry-run` shows what would move.

## What ends on a date

A key expires, a trial ends, and a debug endpoint that was open for an afternoon is still open
in March. Whoever made it knew, and that session is over. `dated.md` has one line for each such
thing, written when it is made. `node planning/plan.mjs due` runs at the start of a session and
prints the lines that are two weeks away or late, so the list itself is not read every time.
`check` notes the same and still passes: a date that goes by is nothing the change in front of
it did. A line without a date is named too, because nothing would ever remind of it.

The tool runs when somebody runs it. A project that nobody opens is not reminded.

## Decisions

A decision record is a short file with front matter:

```markdown
---
status: accepted
date: 2026-12-25
tags: [auth]
paths: ["src/auth/**"]
---

# 0012: Sessions live in cookies
```

The index is generated from the front matter and lists only decisions in force. Retired ones
(superseded, rejected, deprecated) are listed in `INDEX.archive.md`. When a project passes
80 decisions in force, the index becomes a list of tags and each tag gets a file of its own,
so that the cost of looking before a decision stays the same.

`plan adr "<title>" --supersedes 12` writes the new record and retires the old one in one
step. The check fails when a record is superseded on one side only.

## Finding things

An agent should not have to read the archive to learn something from it.

- `node planning/plan.mjs context src/auth/login.ts` lists the decisions and specs whose
  `paths` cover that file. Run it before changing code you don't know.
- `node planning/plan.mjs search <terms>` searches the whole folder, the archive included,
  and shows the three best lines of each hit. Retired decisions come last and are labelled.
- `plan.config.json` can map folders to documents under `context`, for what `paths` can't
  express: `"apps/mobile/**": ["guides/profiles/mobile.md", "specs/app.md"]`.

## What `check` looks at

- Line budgets, the character limit and the token budget of the hot files.
- The shape of `STATUS.md`: its sections, and a log of dated entries of two lines at most.
- Every decision record: name, number, front matter, status, date, tags, and both sides of
  a supersession.
- Whether the decision index is up to date.
- Relative links that point to nothing, and mentions of a decision that doesn't exist.
- Text shaped like a key or a token. The value is never printed.
- `TODO(kickoff)` markers that are left after the kickoff.
- Question ids that are used twice.

It exits with 1 when it finds a problem and 2 when it was called or configured wrongly.

## Without Node

The tool is a convenience and a guard. The conventions are plain enough to follow by hand:
add the log line on top, move what is finished to `archive/`, add a new decision to the
index. A project whose developers don't have Node can still run the check in CI, in any
image that has it.

## What the tool is allowed to do

It reads the planning folder and the root files named in the config. It writes only inside
the planning folder. It never follows a symbolic link out of the repository, never uses the
network and never starts another program. It is one file, so what it does can be read.
