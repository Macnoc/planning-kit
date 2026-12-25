# Kickoff

For the agent, in the first session after the kit was installed. It turns the templates into
this project's own instructions. It takes one session. Delete this file at the end.

Until it is deleted, `node planning/plan.mjs check` lets the `TODO(kickoff)` markers pass.
After that, each one that is left is a problem.

## 1. Look before you ask

Read the repository first, so that you only ask the owner what the code can't tell you.

- What is here: languages, frameworks, build system, the manifest and lock files, the tests,
  the CI configuration, how it is released. An empty repository is a fine answer.
- What is already written down: a README, an existing `AGENTS.md`, `CLAUDE.md`, rule files
  for other tools, a docs folder, notes, a TODO file, open issues if you can read them.
- Which commands really work. Run the set-up, the tests and the build. Write down only
  commands you have seen work, and say which ones you could not run.

If the installer found an `AGENTS.md` that was already here, it left it alone and put the
kit's version in `planning/AGENTS.template.md`. Merge the two into the root `AGENTS.md`:
keep what the project already said, in the kit's structure. Then delete the template copy.

## 2. Ask the owner, once

Ask these together, in one message, with your guess next to each one where the repository
gave you one. Leave out any that the repository already answered.

1. What is this, and who uses it? Two sentences.
2. When two good things conflict, which wins here? For example correctness over speed of
   delivery, or a small download over features.
3. Who is the owner, which language do you want me to write to you in, and which language is
   everything in the repository in?
4. May I commit by myself? Push? Open pull requests? Or do I ask each time?
5. What must I never do without asking, beyond the list in `AGENTS.md`?
6. How does this get released, and what is the way back when a release is bad?
7. What is the next thing you want to be true about this project? That becomes the phase
   after P0.
8. What here handles personal data, money or secrets, and are there rules it must follow
   (GDPR, an app store's policy, a contract, a safety standard)?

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
  versions, the release steps), write the project's answer in the guide.
- **`plan.config.json`**: under `context`, map the main source folders to the profile and
  spec that govern them, so that `node planning/plan.mjs context <path>` answers well. Add
  the tags you expect decisions to carry.
- **Decisions**: one record for each choice that is already made and that later work must
  respect: the language and framework, where data lives, how it is hosted, how it is
  released. Give each one `paths`. Run `node planning/plan.mjs adr "<the decision>"` for each.
- **`ROADMAP.md`**: the phases as far as the owner can see them. Two is enough.
- **`STATUS.md`**: what exists and runs today under Now, and what comes first under Next.
- **`phases/P0-foundation.md`**: tick what is already true, and delete what doesn't apply.
- **CI**: `.github/workflows/planning.yml` runs the planning check on GitHub. On another
  system, add the one command `node planning/plan.mjs check` to the pipeline that exists.
- **Macnoc**: ask whether the owner uses it. If not, delete `planning/guides/macnoc.md` and
  the paragraph in `shipping.md` that points to it.

## 4. Bring in what already exists

Project memory that lives somewhere else moves in, each fact to its one home
(`planning/README.md` → Where a fact goes).

- A TODO file becomes tasks in a phase.
- Notes on why something was chosen become decision records.
- Decision records that already exist (an `adr/` or `docs/decisions/` folder) move to
  `planning/decisions/`, named `NNNN-what-was-decided.md`. Then
  `node planning/plan.mjs adopt` gives them the front matter the tool reads, from the
  status and date each one already states. It reports what it had to guess.
- Instructions in `CLAUDE.md` and in rule files for single tools (`.cursorrules` and the
  like) are merged into `AGENTS.md`. `CLAUDE.md` keeps the one line `@AGENTS.md`. The other
  files are removed, with the owner's yes. Never keep the same rule in two files.

## 5. Finish

1. Delete this file.
2. `node planning/plan.mjs log "Kickoff done: instructions, commands and first decisions written."`
3. `node planning/plan.mjs tidy`
4. `node planning/plan.mjs check`, and fix what it reports.
5. Tell the owner what you filled in, what you guessed, and what you could not verify.
