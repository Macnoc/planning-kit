# planning/: project memory

The long-lived memory of the project, built to be cheap to load. One short file is read at
the start of every session. Everything else is read when a task needs it, or found by search.

## What to read when

| File                  | Read when                                                      | Budget     |
| --------------------- | -------------------------------------------------------------- | ---------- |
| `STATUS.md`           | **Every session, first.** State, not live, next, blocked, log. | 60 lines   |
| `owner.md`            | The owner asks what waits on them, or work is blocked on them. | 80 lines   |
| `questions.md`        | A decision waits on the owner, or the owner answers one.       | 60 lines   |
| `dated.md`            | Something that ends is made or renewed. `plan due` reads it.   | 60 lines   |
| `ROADMAP.md`          | Planning across phases, or a phase changes state.              | 60 lines   |
| `phases/<phase>.md`   | Working inside that phase.                                     | 80 lines   |
| `specs/<name>.md`     | Building or changing that part of the product.                 | 150 lines  |
| `decisions/INDEX.md`  | Before a decision. Then open only the record it points to.     | generated  |
| `decisions/NNNN-*.md` | Its line in the index matters to the task.                     | 80 lines   |
| `guides/`             | The table in `AGENTS.md` says when.                            | none       |
| `archive/`            | Never whole. Search it.                                        | none       |

`node planning/plan.mjs check` holds the budgets, on your machine and in CI. Over budget
means move or cut, and `node planning/plan.mjs tidy` does most of the moving. A budget is
raised on purpose, in `plan.config.json`, with a `$comment` that says why.

## Where a fact goes

Every fact has one home, and other files point to it. `STATUS.md` is a page of pointers.

| The fact                                                 | Its home                                          |
| -------------------------------------------------------- | ------------------------------------------------- |
| What is true now: versions, stages, what runs where      | `STATUS.md` → Now (rewritten in place, not dated) |
| Merged but not released, or released and not seen working | `STATUS.md` → Not live yet (cleared once seen)   |
| What a session did                                       | The commit and the pull request. One log line     |
| Why something was chosen                                 | A decision record                                 |
| What a part of the product is and does                   | `specs/<name>.md`                                 |
| How to build, run, test and release                      | `AGENTS.md` → Commands, and the code's README     |
| A trap found the hard way                                | A comment at the code, or `AGENTS.md` → Traps     |
| A decision the owner owes                                | `questions.md`                                    |
| Something only the owner can do                          | `owner.md`                                        |
| What expires on a date, or is only here for now          | `dated.md`                                        |
| Work left in a phase                                     | The phase file                                    |
| How we work                                              | `AGENTS.md` and `guides/`                         |

## Conventions

- **Log lines** are `- YYYY-MM-DD: what changed (ADR 0007, #12)`, two lines at most, newest
  first. Write them with `plan log`. What was found and fixed on the way is the pull
  request's story. Lines past the newest eight move to `archive/YYYY-MM.md`.
- **Tasks** are checkboxes. Tick one when it meets the definition of done in `AGENTS.md`.
  `plan tidy` moves ticked tasks from a phase file to `archive/phases/`, under the heading
  they had. The phase file keeps the goal, the exit and what is still open.
- **Decision records** are named `NNNN-what-was-decided.md` and never renumbered. The title
  states the decision ("Sessions live in cookies"), not the topic ("Session storage").
  - Front matter: `status` (proposed, accepted, superseded, rejected, deprecated), `date`,
    `tags`, and `paths`, the files the decision governs, so `plan context <path>` finds it.
  - Write one when a choice binds later work or reverses an earlier one. When the decision
    stands and a detail moved, amend it. A bug's story is not a decision.
  - `plan adr "<title>" --supersedes 12` retires the old record in the same step.
  - `--proposed` is for a decision that waits on the owner, or that you read out of the code
    and nobody has confirmed. After the yes, change its `status` to accepted and run
    `plan tidy`.
- **Questions** carry an id (`Q7`), a recommendation and what they block. When the owner
  answers, write the answer on the item, turn a lasting answer into a decision record, and
  tick it. `plan tidy` archives it.
- **Owner's list:** tick a line when it is done. `plan tidy` archives it.
- **Dated lines** are `- [ ] YYYY-MM-DD: what ends. How to renew or remove it`, with the day it
  ends or should be gone. Whoever makes the thing writes the line, in the same change.
  `plan due` names what is two weeks away or late, and `plan check` notes it without failing.
  Tick what is renewed or gone, and write a new line for the next date.
- **Specs** may start with front matter that lists `paths`, like a decision record.
- **Dates** are absolute (`2026-12-14`), never "yesterday".
- **TODOs in code** name a phase: `TODO(P1): ...`. Searching for `TODO(P1)` lists its debt.
- **No secrets** in these files. They are committed and read into model context.

## The tool

`plan.mjs` is one file without dependencies. It needs Node 20 or newer (Bun runs it too),
uses no network and starts no process. `node planning/plan.mjs help` lists the commands.

`plan.config.json` changes its defaults. A key the tool doesn't know is an error.

| Key               | What it sets                                                               |
| ----------------- | -------------------------------------------------------------------------- |
| `budgets`         | Most lines in a file, by path or glob from this folder. `null` removes one |
| `maxChars`        | Most characters in a file (`"../AGENTS.md": 12000`)                        |
| `hot`, `hotTokens` | The files every session reads, and the most tokens they may add up to     |
| `log`             | `keep` entries in `STATUS.md`, `maxLines` for each                         |
| `tags`            | The only tags decisions may carry. Empty allows any                        |
| `indexShardAbove` | Above this many decisions in force, the index is split by tag              |
| `context`         | Files of the project, as globs from the repository root (`**`, `*`, `?`, `{a,b}`), and the documents that govern them, as paths from this folder: `"src/api/**": ["guides/profiles/backend-api.md"]` |

`.kit.json` lists the kit's own files so that `planning-kit upgrade` knows which ones you
changed. It is not edited by hand, also not when you delete one of them.

Nothing here depends on the tool to be understood. Where no runtime is at hand, follow the
conventions by hand: add the log line, move what is finished to the archive, add the new
decision to `decisions/INDEX.md`. CI still runs the check.
