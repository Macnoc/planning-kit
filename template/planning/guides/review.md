# Review

Read your own change the way a careful reviewer would, before you say it is done. Read the
whole diff, not your memory of it.

## The change

- Does it do what was asked, all of it, and nothing that wasn't asked?
- Is it the smallest change that does it? Unrelated edits belong in a change of their own.
- Would someone who has never seen this code follow it? Names say what things are, and the
  surprising parts have a comment that says why.
- Was anything left behind: debug output, commented-out code, a TODO without a phase tag, a
  file nothing uses any more? Something that is meant to be temporary has a date in
  `planning/dated.md`.

## What could go wrong

- Walk through the failure of each step. What state is left when it stops halfway? Can it be
  run again?
- What happens with nothing, with one, with a very large number? With two at the same time?
- What does it cost at ten times the data and ten times the traffic?
- Does it change something others depend on: an API, a schema, a file format, a command's
  output, a default? Then it needs a way across for them, and a line in the changelog or a
  decision record.
- Answer the five questions at the end of `security.md`.

## Evidence

- The verify command passed, and you read what it printed.
- You saw the change work, the way a user would meet it.
- The new tests fail without the change.
- Docs, specs and planning say what is now true.

## The report

Lead with what changed and whether it works. Then say plainly what you did not do, what you
could not verify, and what you decided on your own. List what the owner has to do. A reader
should be able to trust the summary without opening the diff, and should find every surprise
in the diff mentioned in the summary.
