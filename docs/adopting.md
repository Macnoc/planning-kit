# Adopting the kit in a project that already exists

The installer never overwrites, so it is safe to run in a repository with history. The
kickoff does the merging, and it asks before it removes anything.

```bash
npx planning-kit init --dry-run
npx planning-kit init
```

## You already have an `AGENTS.md` or a `CLAUDE.md`

Your file stays. The kit's version is written to `planning/AGENTS.template.md`, and the
kickoff merges the two: what your file says, in the kit's structure, inside the budget.
Instructions in `CLAUDE.md` move into `AGENTS.md`, and `CLAUDE.md` keeps the one line
`@AGENTS.md`.

Expect the merge to cut. An instruction file that grew for a year usually holds things the
code already shows, and the budget is what makes someone choose.

## You already have decision records

Move them to `planning/decisions/` and name them `NNNN-what-was-decided.md`. Then:

```bash
node planning/plan.mjs adopt --dry-run
node planning/plan.mjs adopt
```

`adopt` gives each record the front matter the tool reads, taken from what the record
already says: a line such as `**Status:** Accepted · 2026-03-02` or `Status: Superseded by
ADR 0007`, or a `## Status` heading. The text of the record is not changed. Where it had to
guess the status or the date, it lists the file so that you can look.

It also lists records whose status says two things, such as "Accepted for DNS, proposed for
storage". Then add `paths` to the decisions that govern particular code. That is what makes
`plan context <path>` useful.

## You already have a planning folder or notes

Files that share a name with the kit's (`planning/STATUS.md`, for example) are kept, and the
kit's own decision record takes the next free number. Nothing you have is moved by the
installer. Run
`node planning/plan.mjs check` to see how far they are from the shape the tool expects, then
let the kickoff move each fact to its one home. `tidy --dry-run` shows what would be swept
into the archive: in a folder with a long history, that is often hundreds of finished tasks.

## Your linter and your verify command

`planning/plan.mjs` is a file of the kit, written in its own style. A linter or formatter that
covers every file will report it. Exclude that one file in the linter's configuration instead
of reformatting it, because `planning-kit upgrade` replaces only files that are unchanged.

If the project already had a script that checks its planning, let `plan.mjs check` replace it.
Two checks with different rules will contradict each other.

## A monorepo

One planning folder at the root serves the whole repository. Use `paths` in decisions and
the `context` map in `plan.config.json` to tie documents to packages. A package that is
really its own project can have its own folder, and the tool takes `--dir`:

```bash
node planning/plan.mjs --dir packages/engine/planning check
```

## Another CI system

The workflow the kit ships is for GitHub. Anywhere else, the job is one command in an image
that has Node 20 or newer:

```bash
node planning/plan.mjs check
```

## A team

Nothing changes. The planning folder is reviewed in pull requests like code. Two habits
help: let the session that merges write the log line, and give each person's open work a
line under Now in `STATUS.md`. A merge conflict in the log is resolved by keeping both lines.
