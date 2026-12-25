---
name: setup
description: Install planning-kit in the current repository and run its kickoff. Use when the user asks to set up planning-kit, a planning folder, project memory, or an AGENTS.md with a session protocol for this project.
---

# Set up planning-kit

planning-kit gives a repository an `AGENTS.md`, a `planning/` folder with line budgets, and
a tool, `planning/plan.mjs`, that holds the budgets. It needs Node 20 or newer.

1. If `planning/plan.mjs` already exists, the kit is installed. Go to step 4 if
   `planning/KICKOFF.md` is still there. Otherwise say that the kit is set up and stop.
2. Show what would be written, and install once the user agrees. Nothing is overwritten: a
   file that already exists is kept and reported. The installer ships with this plugin, so
   it needs no network.

   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/cli/planning-kit.mjs" init --dry-run
   node "${CLAUDE_PLUGIN_ROOT}/cli/planning-kit.mjs" init
   ```

3. Read what the installer printed. It names every file it kept.
4. Read `planning/KICKOFF.md` and follow it to the end. It asks the owner a few questions in
   one message, fills in `AGENTS.md` for this project and then deletes itself.
5. Finish with `node planning/plan.mjs check` and tell the user what you filled in, what you
   guessed and what you could not verify.

Don't commit unless the user asks.
