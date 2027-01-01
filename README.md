# planning-kit

Project memory for coding agents that stays small while the project grows.

A coding agent starts every session knowing nothing about your project. It tends to believe
what it reads first, and it reads that again in every session. planning-kit gives a repository
one place for that memory: an `AGENTS.md` with a session protocol, a `planning/` folder where
every fact has one home, and a check that fails when the files an agent reads first grow past
their budgets.

It is plain Markdown and one script without dependencies. It works with Claude Code, Codex,
Cursor, Copilot and every other tool that reads `AGENTS.md`, and with any kind of project: a
web app, a mobile app, a service, a library, a game, firmware.

## Why a check

This kit grew out of a way of planning that we used and reworked for about a year before the
first version. Our own folder at [Macnoc](https://macnoc.com) had a rule that the status file
should stay at about 60 lines. Ten days after we wrote the rule, the file was 111 lines. Every
session added a little and no session took anything away, because nothing made it.

The rule started to hold on the day a check failed the build. That check is the centre of
this kit. The status file is sixty lines when the project is a week old and sixty lines when
it is three years old, and a tool moves what is finished into an archive so that staying
inside the budget costs you nothing.

Our file did worse than most. [Macnoc's study](https://macnoc.com/research/line-limits/) of
979 instruction files found that 89 per cent keep the limit they set for themselves. Among
those changed five times or more, 21 per cent were over it where no check was found, and none
of the 36 where a check fails. The study can't say that the check is the reason.

## Install

```bash
npx planning-kit init
```

Then open your coding agent in the repository and tell it:

```text
Read planning/KICKOFF.md and follow it.
```

The agent reads the repository, asks you a few questions in one message, fills in `AGENTS.md`
with the project's real commands and rules, and deletes the kickoff file. That is the whole
setup.

The installer never overwrites. A file that already exists is kept and reported, and an
`AGENTS.md` you already have is merged during the kickoff. `--dry-run` shows what would be
written. You need Node 20 or newer, and the project itself can be in any language.

Other ways to get it:

- In Claude Code, as a plugin: `/plugin marketplace add macnoc/planning-kit`, then
  `/plugin install planning-kit@macnoc` and `/planning-kit:setup`.
- Straight from this repository: `npx github:macnoc/planning-kit init`.
- By hand: copy the contents of [`template/`](template/) into your repository and rename
  `dot-github` to `.github`.

## What you get

```text
AGENTS.md                 the instructions every agent reads: protocol, rules, commands
CLAUDE.md                 one line that points Claude Code to AGENTS.md
planning/
  STATUS.md               read first in every session, at most 60 lines
  ROADMAP.md              the phases and what ends each one
  owner.md                what only you can do
  questions.md            what only you can decide, each with a recommendation
  dated.md                what expires or is only here for now, each with its date
  phases/                 the task list of each phase
  specs/                  what each part of the product is and does
  decisions/              one record for each decision, with a generated index
  guides/                 engineering, security, testing, review, shipping
  guides/profiles/        what "done well" means for your kind of project
  archive/                everything that is finished, searched and never read whole
  plan.mjs                the tool
.github/workflows/planning.yml
```

## How it stays small

Every file belongs to one of three groups.

| Group | Files                                        | When an agent reads it                      |
| ----- | -------------------------------------------- | ------------------------------------------- |
| Hot   | `AGENTS.md`, `planning/STATUS.md`            | At the start of every session               |
| Warm  | Roadmap, phases, specs, guides, the index    | When the task touches it                    |
| Cold  | Decision records, the archive                | One document at a time, or through a search |

The hot files have budgets in lines and in tokens, and `plan check` fails when one is over.
The other files have budgets too. `plan tidy` keeps the folder inside them: it moves log
lines past the newest eight to the archive, moves ticked tasks and answered questions there,
and rebuilds the decision index, which lists only the decisions still in force.

This is what a simulated project looks like as it grows, one session a day with a decision
every third day. The numbers come from `npm run bench`. The project is invented, so they
show the shape of the growth and not what yours will measure.

| Sessions | Decisions | Read every session | Whole folder    | Share read |
| -------: | --------: | -----------------: | --------------: | ---------: |
|        0 |         1 |      ~1,700 tokens |  ~12,900 tokens |      13.2% |
|       50 |        17 |      ~1,850 tokens |  ~17,700 tokens |      10.6% |
|      250 |        84 |      ~1,850 tokens |  ~37,000 tokens |       5.1% |
|    1,000 |       334 |      ~1,850 tokens | ~118,900 tokens |       1.6% |

Reading less is not the goal in itself. Every session pays for what it reads first, and a
status file that holds only what is true now can't contradict itself. It hasn't been shown
that an agent obeys a short file better. In [one study](https://arxiv.org/abs/2605.10039),
Claude Code followed a simple instruction about as often at 25 lines as at 500.

More detail: [docs/how-it-works.md](docs/how-it-works.md).

## A session

`AGENTS.md` gives every session the same five steps.

1. **Start.** Read `planning/STATUS.md`, see what is `due`, and read other files only when the
   task touches them.
2. **Work.** Follow the active phase and tick a task when it meets the definition of done.
3. **Decide.** A choice that binds later work gets a decision record. An accepted decision is
   never worked around quietly. A new record supersedes it.
4. **Ask.** What only the owner can decide goes in `questions.md` with a recommendation, and
   the agent keeps working on everything that isn't blocked.
5. **End.** Rewrite the status in place, add one log line, then `tidy` and `check`.

The story of what was found and fixed belongs in the pull request and the decision record.
The status file says what is true now and points to the rest.

## What ends

An agent makes things that stop working later, like a client secret that lasts six months, and
things that were only for now, like an open debug endpoint. The session that knew about them is
over long before the date. So each one gets a line in `planning/dated.md` when it is made:

```markdown
- [ ] 2027-06-20: Client secret for Sign in with Apple. Sign a new one with `scripts/apple-secret`.
```

`plan due` names what is two weeks away or late, and every session starts with it. `plan check`
mentions it too and never fails on it, so a build doesn't turn red because of what day it is.
It reminds whoever opens the project. Nothing runs when nobody does.

## The tool

`planning/plan.mjs` is one file that is copied into your repository. It has no dependencies,
never uses the network, never starts a process and writes only inside `planning/`.

```bash
node planning/plan.mjs check                     # budgets, shapes, links, index, secrets
node planning/plan.mjs tidy                      # rotate the log, archive what is finished
node planning/plan.mjs due                       # what expires soon, or should be gone by now
node planning/plan.mjs log "Paged lists in the dashboard (ADR 0044, #28)."
node planning/plan.mjs adr "Sessions live in cookies" --tags auth --paths "src/auth/**"
node planning/plan.mjs ask "Which region?" --rec "Frankfurt, our users are in the EU."
node planning/plan.mjs context src/auth/login.ts # which decisions and specs govern this file
node planning/plan.mjs search backup restore     # finds it, retired decisions last
node planning/plan.mjs stats                     # what every session reads, and what it doesn't
```

`check` also looks for things a growing folder gets wrong: a link to a file that was moved,
a mention of a decision that doesn't exist, a decision that was superseded on one side only,
and text shaped like an API key. The workflow in `.github/workflows/planning.yml` runs it on
every change. On another CI system the job is that one command.

Everything the tool does can be done by hand, and `planning/README.md` says how.

## Works with

| Tool                                                        | How it finds the instructions                       |
| ----------------------------------------------------------- | --------------------------------------------------- |
| Claude Code                                                 | `CLAUDE.md`, which the kit ships as `@AGENTS.md`    |
| Codex, Cursor, GitHub Copilot, Windsurf, Cline, Zed, Amp, opencode, Junie, Devin | Reads `AGENTS.md` by itself    |
| Gemini CLI                                                  | `npx planning-kit init --agents gemini` adds a pointer |
| Aider                                                       | `npx planning-kit init --agents aider` adds a pointer  |

Checked against each tool's documentation on 2026-12-25. Tools change, so
[docs/agents.md](docs/agents.md) has the detail and the date. If a row is wrong, please open
an issue.

There is one instruction file. The kit never writes a copy of the rules for a single tool,
because copies drift.

## Any kind of project

The guides say nothing that is true for one stack only, and the kit assumes no language,
framework or package manager. The commands in `AGENTS.md` are the ones the kickoff saw work
in your repository.

What differs by kind of project is in a profile of about 25 lines: web front end, back end
and APIs, mobile, command-line tools, libraries, data and machine learning, games, embedded,
infrastructure. Each one ends with how to verify the work for real, such as "on a real
device" or "the plan shows only what you meant to change". The kickoff keeps the profiles
that fit and deletes the rest.

## How it differs

- **From a tool's own memory.** Memory that a tool keeps for you lives outside the
  repository and belongs to that tool. This is in the repository, reviewed in pull requests,
  and the same for every tool and every person on the team.
- **From a memory bank that grows.** Most setups that keep notes in files add to them
  forever. Here the files that are read first have budgets, a check holds them, and finished
  work moves out of the way by itself.
- **From spec-driven workflows.** They shape how one feature goes from an idea to code. This
  kit is about what the project remembers between sessions, and it works beside them. Specs
  have a folder here.

## Macnoc

planning-kit is free and comes from [Macnoc](https://macnoc.com), a small suite of tools for
developers. Nothing in the kit needs a Macnoc account, and the tool contacts no service.

Some moments in the process have a Macnoc service that fits them, and
[`guides/macnoc.md`](template/planning/guides/macnoc.md) shows how to wire each one up:

- `\ping` lets an agent ask you on your phone before it does something that can't be undone,
  and wait for the answer.
- `\monitor` notices when a scheduled job or a site stops working.
- `\done` keeps "it is done" open until there is evidence that the work holds in production,
  and asks you before something expires, also when nobody has opened the project for months.

If you don't use Macnoc, the kickoff removes the guide.

## Upgrading

```bash
npx planning-kit upgrade
```

This replaces the files the kit owns (the tool, the guides, the templates) where you have not
changed them. A file you changed stays as it is, and the new version lands beside it as
`<name>.new`. A file you deleted stays deleted. Your own files are never touched: `AGENTS.md`,
the status, the roadmap, your phases and your decisions.

## Contributing

Issues and pull requests are welcome, most of all a profile for a kind of project that has
none yet. [CONTRIBUTING.md](CONTRIBUTING.md) has the rules. This repository is built with the
kit, so its own [`planning/`](planning/) folder shows what one looks like in use.

## Licence

[MIT](LICENSE).
