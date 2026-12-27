# Shipping

Read it before a release in any form: a deploy, a published package, a store submission, a
firmware image, a migration, a job that runs against real data.

## Before

- The verify command passes on the exact commit that ships, and the build can be reproduced
  from the repository and its lock file.
- You know what you will do if it goes wrong, before you start. Where you can go back, that
  is the previous version, how to return to it and how long it takes. Some releases can't be
  taken back (a published package, an app people have installed, a device in the field).
  There the way back is forward: how fast a fixed version can be out, how the bad one is
  marked, and what can be switched off meanwhile.
- A release with neither is the owner's decision.
- Changes to data and interfaces stay compatible across the release. Expand first (add the
  new column, field or endpoint), move the data and the callers, and contract later (remove
  the old one) in a release of its own.
- Risky changes ship switched off and are switched on separately, for a few users first
  where that is possible.
- The version, the changelog and the notes for whoever upgrades are written.

## Ask

A release is the owner's call unless a decision record says otherwise. Say what will ship,
what changes for users and what the way back is. Then wait for a yes. No answer means no.

If the owner uses Macnoc, ask with an approval, so the answer can come from a phone
(`macnoc.md` in this folder).

## After

- Watch it work where it runs: the health check, the error reports, the first real use.
- Until you have seen that, the change stays under "Not live yet" in `planning/STATUS.md`.
  Tests that passed before the release don't show that the release works.
- Whatever should keep happening (a nightly job, a certificate renewal, a backup) gets
  something that notices when it stops.
- Whatever ends on a date (a key, a certificate, a trial, an API version you call) has a line
  in `planning/dated.md`. Where renewing it can be automatic, make it so, and watch that job.
- When it goes wrong, go back first, or ship the fix, and look for the cause second.

## Migrations of real data

- Run it on a copy of real data first, and time it.
- Make it possible to resume, and safe to run twice.
- Take a backup that you have restored at least once. One that was never restored is a hope.
