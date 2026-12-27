# Kickoff

For the agent, in the first session after the kit was installed. It turns the templates into
this project's own instructions. It takes one session. Read it to the end before you start,
and delete it when you are done.

Until it is deleted, `node planning/plan.mjs check` lets the `TODO(kickoff)` markers pass.
After that, each one that is left is a problem.

## 1. Look before you ask

Read the repository first, so that you only ask the owner what the code can't tell you.

- What is here: languages, frameworks, build system, the manifest and lock files, the tests,
  the CI configuration, how it is released. An empty repository is a fine answer.
- What is already written down: a README, a CONTRIBUTING file, an existing `AGENTS.md` or
  `CLAUDE.md` (also in subfolders), rule files for other tools, a docs folder, decision
  records, a planning folder, a TODO file, open issues if you can read them.
- Which commands really work. Run the set-up, the tests, the linter and the build. Write
  down only commands you have seen work. Name the ones you could not run, and what they need.
- Whether the kit fits in. Run the project's own verify command again. A linter or formatter
  that covers every file will complain about `planning/plan.mjs`. The file belongs to the
  kit, so exclude it in the linter's configuration and don't reformat it.

Then fill in everything the repository can prove (step 3). Leave what depends on the owner.

## 2. Ask the owner, once

Ask these together, in one message, with your guess next to each one where the repository
gave you one. Leave out any that the repository already answered.

1. What is this, and who uses it? Is this the original repository or a fork, and which
   branch is the main one?
2. When two good things conflict, which wins here? For example correctness over speed of
   delivery, or a small download over features.
3. Who is the owner, which language do you want me to write to you in, and which language is
   everything in the repository in?
4. May I commit by myself? Push? Open pull requests? Or do I ask each time?
5. What must I never do without asking, beyond the list in `AGENTS.md`?
6. How does this get released, and what do we do when a release is bad?
7. What is the next thing you want to be true about this project? That becomes the next phase.
8. What here handles personal data, money or secrets, and are there rules it must follow
   (GDPR, an app store's policy, a contract, a safety standard)?
9. Does anything here end on a date that the repository doesn't show: a certificate, a key, a
   trial, a domain?
10. Do you use Macnoc? If so, should I ask for approvals on your phone (`guides/macnoc.md`)?
11. Only when something would be replaced or removed (step 4): this is what I want to move,
    replace and delete. Is that all right?

If the owner doesn't answer all of them, write the open ones in `planning/questions.md` with
your recommendation, and carry on with what you know.

## 3. Fill in

- **`AGENTS.md`**: every `TODO(kickoff)`. Keep it under its budget. It is read in every
  session by every tool, so a line belongs there only if leaving it out would cause a
  mistake. Don't describe what the code already shows. Add the traps you hit in step 1.
- **Profiles**: keep the files in `planning/guides/profiles/` that fit this project and
  delete the rest. Add a row for each one you keep to the "Read before you..." table. If
  none fits, write one in the same shape: ten lines of what "done well" means here and a
  **Verify** line.
- **Guides**: where a guide leaves a choice to the project (the test command, the supported
  versions, the release steps), add the project's answer under "In this repository" at the
  end of the guide.
- **`plan.config.json`**: under `context`, map the main source folders to the profile and
  spec that govern them (`planning/README.md` has an example), so that
  `node planning/plan.mjs context <path>` answers well. Set `tags` only if you want to hold
  decisions to a fixed list.
- **Decisions**: one record for each choice that is already made and that later work must
  respect. In an app that is often the framework, where data lives and how it is hosted. In
  a library it is compatibility, supported versions and dependencies. Give each one `paths`.
  Run `node planning/plan.mjs adr "<the decision>"` for each, with `--proposed` for a choice
  you only read out of the code, until the owner has confirmed it.
- **`ROADMAP.md`**: the phases as far as the owner can see them. Two is enough.
- **Phases**: tick what is already true in `phases/P0-foundation.md` and delete what doesn't
  apply. Create the next phase from `phases/_template.md`. A project that already has phases
  keeps them, and the next one gets the next number.
- **`STATUS.md`**: what exists and runs today under Now, and what comes first under Next.
- **`dated.md`**: a line for each thing you found that expires or is only here for now, and for
  what the owner named.
- **CI**: `.github/workflows/planning.yml` runs the planning check on GitHub, on pushes to
  `main`. Change the branch if yours has another name. If the project has a CI pipeline
  already, you can add the one command `node planning/plan.mjs check` there and delete the
  workflow.
- **Macnoc**: if the owner doesn't use it, delete `planning/guides/macnoc.md` and the
  paragraph in `shipping.md` that points to it.

## 4. Bring in what already exists

Skip this in a new project. Project memory that lives somewhere else moves in, each fact to
its one home (`planning/README.md` → Where a fact goes). Prepare it before you ask, and
replace or delete only after the owner has said yes to question 11.

- **Files the installer kept.** Where the project had its own `AGENTS.md` or
  `planning/README.md`, the kit's version is beside it as `planning/AGENTS.template.md` or
  `planning/README.template.md`. Merge the two: keep what the project already said, in the
  kit's structure. Where an old rule breaks one of the guides, tell the owner and recommend
  one of them. Then delete the template copy.
- **`CLAUDE.md` and rule files for single tools** (`.cursorrules` and the like). Their
  instructions move to `AGENTS.md` or to a guide. `CLAUDE.md` keeps the one line
  `@AGENTS.md`, and the others are removed. Search the repository for references to what you
  empty (`CLAUDE.md §7` in a code comment) and point them to the new place. An instruction
  file in a subfolder stays there, for what is true only in that folder.
- **`CONTRIBUTING.md`** is written for people and stays. Point to it instead of repeating it.
- **Decision records** move to `planning/decisions/`, named `NNNN-what-was-decided.md`. Then
  `node planning/plan.mjs adopt` gives them front matter from the status and date each one
  states. Look at the ones it lists. Then fill in `tags` and `paths` on every record that
  governs code: `context` finds nothing without them. An index written by hand is replaced
  by the generated one. If its lines say more than the records' titles, use them as titles.
- **A decision the kit replaces.** If the project had already decided how it plans, the kit's
  own record supersedes that one: add `supersedes: [45]` to the new record, and
  `node planning/plan.mjs check` says what the old one needs.
- **A planning folder with its own rules.** One system is left afterwards. An old check
  script and its CI step are replaced by `plan.mjs check`. Folders with other names can stay:
  give them a budget in `plan.config.json`. A phase that is finished moves whole to
  `archive/phases/`.
- **Too long.** A file over its budget is cut or split. A decision record that is long for a
  good reason gets its own budget in `plan.config.json`, with a `$comment` that says why.
- **The rest.** A TODO file becomes tasks in a phase. Notes on why something was chosen
  become decision records.

Look at `git diff` before you finish, and make sure that every line that is gone has moved or
was meant to go.

## 5. Finish

1. Delete this file.
2. `node planning/plan.mjs log "Kickoff done: instructions, commands and first decisions written."`
3. `node planning/plan.mjs tidy`
4. `node planning/plan.mjs check` and the project's own verify command. Fix what they report.
5. Tell the owner what you filled in, what you guessed, and what you could not verify.
