---
name: wrap-up
description: End a working session in a repository that uses planning-kit. Use when the user says to wrap up, close the session or update the status, and planning/plan.mjs exists.
---

# Wrap up the session

The steps are the ones under "Every session" in the repository's `AGENTS.md`. If that file
says something else, it wins.

1. In `planning/STATUS.md`, rewrite Now, Not live yet, Next and Blocked in place so they say
   what is true after this session. Don't add history there.
2. Tick the tasks that meet the definition of done in the active file under
   `planning/phases/`.
3. A choice made in this session that binds later work gets a decision record:
   `node planning/plan.mjs adr "<the decision in one line>"`. Then write its three sections.
4. What only the owner can decide goes in `planning/questions.md`
   (`node planning/plan.mjs ask "<question>" --rec "<your recommendation>"`). What only the
   owner can do goes in `planning/owner.md`.
5. What was made in this session and expires, or is meant to be temporary, has a line in
   `planning/dated.md` with its date, if the project has that file.
6. Add one log line, then tidy and check:

   ```bash
   node planning/plan.mjs log "<what changed (ADR 0007, #12)>"
   node planning/plan.mjs tidy
   node planning/plan.mjs check
   ```

7. Fix what the check reports. Over budget means move or cut, never raise the budget to get
   past it.
8. Tell the user what changed, what is not live yet and what waits on them.
