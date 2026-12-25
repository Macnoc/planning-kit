# Engineering

How code is written here, whatever the language. Read it before you write or restructure
code. The project's own rules are in `AGENTS.md` and the decision records, and they win over
this file.

## Before you write

- Read the code you are about to change and the code that calls it. Follow its names, its
  layout and its error handling. Consistency beats your preference.
- Look for what already exists: a helper, a pattern, a decision
  (`node planning/plan.mjs context <path>`).
- Say the change in one sentence. If the sentence needs "and", it is two changes.
- For anything that isn't obvious, write down the approach and what could go wrong before the
  code. A question to the owner now is cheaper than a rewrite later.

## Correctness

- Use the strictest settings the language offers: strict types, warnings as errors, the
  linter's recommended rules. Don't switch a check off to get past it. Fix the cause, or
  explain the exception in a comment on that line.
- Make wrong states impossible to write down where the language allows it: one type with
  three valid shapes, not three optional fields.
- Check every input where it enters: requests, files, environment variables, command-line
  arguments, messages, free-form data from a database, anything a model wrote. Past that
  boundary the code may trust its types.
- Handle the unhappy paths first: empty, missing, too large, duplicate, out of order,
  arriving twice, never arriving.
- Store times in UTC and handle zones at the edge. Money is never a float. Text is UTF-8,
  and every length has a stated limit.

## Errors

- An expected failure (not found, not allowed, invalid, conflict, timed out) is a value the
  caller has to handle. An unexpected one is raised and reported with enough context to act
  on, and with no secrets or personal data in it.
- Never catch an error to hide it. If there is nothing sensible to do, let it travel.
- Anything that can be retried must be safe to run twice. Give it an idempotency key, or
  make the second run a no-op.
- Anything that waits on a network, a device or another process has a timeout, and the
  caller decides what happens when it fires.
- Clean up what you open: files, connections, locks, subscriptions, temporary data. Also
  when the step in the middle fails.

## Structure

- Group code by what it is about (billing, sync, rendering), not by what kind of file it is.
- One concept in each file. When a file passes about 300 lines, look for the second concept.
- Dependencies point one way. The core of the program doesn't know about the framework, the
  database driver or the screen around it.
- Shared state is the exception. Say who owns it and what protects it.
- Add an abstraction when the third case arrives, not the first.

## Performance and scale

- Measure before you optimise, and put the measurement in the change description.
- Know the size of what you loop over. Anything that grows with use (rows, files, messages,
  users, log lines) is paged, streamed or capped from the start. No list, query, queue or
  cache without a bound.
- Do the expensive thing once: batch the calls, keep work out of inner loops, and cache only
  what has an owner, a lifetime and a way to be invalidated.
- Where there is a budget, know it and write it in the spec: response time, frame time,
  memory, binary size, battery, cost per request.

## Dependencies

- A new dependency is a decision. Prefer the standard library, then a small, maintained
  package with a licence the project can use.
- Pin versions and commit the lock file. Update on purpose.
- Say why a new runtime dependency is needed in the change description.

## Comments and docs

- A comment says why: the constraint, the trade-off, the thing that would surprise a reader.
  It doesn't narrate the code.
- Every module starts with a short comment that states what it is responsible for.
- Public functions and types are documented in the way the language expects.
- When behaviour changes, the docs that describe it change in the same commit.
