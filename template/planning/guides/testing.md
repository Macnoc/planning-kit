# Testing

Read it before you write tests or change how the project is verified.

## What a test is for

A test is how the next change finds out that it broke something. Test the behaviour that
matters to a user or a caller, through the door they use.

- New behaviour comes with a test. A bug fix comes with a test that failed before the fix.
- Test the rules and the edges: the limits, the empty case, the error path, the second call
  with the same input.
- Don't test the framework, the language, or a mock of your own code.

## Layers

- **Logic** in plain unit tests: fast, with no network, no clock and no disk unless that is
  the subject.
- **Boundaries** against the real thing where that is cheap (a local database, a real file
  system, a recorded response), and against a fake only where it isn't.
- **A few end-to-end paths** for what must never break: the first run, signing in, paying,
  the one command everyone uses.
- **What the domain needs:** a run on a device for mobile, hardware in the loop for
  firmware, a frame-time capture for a game, a sample of real data for a pipeline, a matrix
  of supported versions for a library. The profile in `profiles/` says which.

## Good tests

- **Deterministic.** Control time, randomness, order and the network. A test that fails one
  run in fifty is fixed or removed the day it is seen. It is never retried into silence.
- **Independent.** Each test sets up what it needs and can run alone, in any order, beside
  the others.
- **Readable.** The name says what should be true. A failure says what was expected and what
  came instead.
- **Honest.** Never weaken, skip or delete a test to make a change pass. If the test is
  wrong, say why in the change.

## Verify

The project has one command that runs every gate: format, lint, static analysis, tests,
build. It is in `AGENTS.md` under Commands. Run it before you say a change is done, and say
so plainly if part of it could not run where you work.

Seeing it work is part of verifying. Run the program, open the screen, call the endpoint,
flash the board. Tests show that the parts are right, and only use shows that the whole is.
