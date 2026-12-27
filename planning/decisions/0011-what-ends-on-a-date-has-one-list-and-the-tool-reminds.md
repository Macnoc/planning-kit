---
status: accepted
date: 2026-12-27
tags: [tool, templates]
paths: ["template/planning/dated.md", "template/planning/plan.mjs", "template/planning/guides/macnoc.md"]
---

# 0011: What ends on a date has one list, and the tool reminds without failing

## Context

An agent makes things that end: a client secret that lasts six months, a trial, a certificate.
It also makes things that are meant to be temporary, such as a debug endpoint or a test that is
skipped for now. The session that knew is over long before the date, and nothing in the kit
asked anyone to write the date down. Macnoc's own planning had one buried in a note on app
builds. Macnoc solves it with a claim in `\done`, and the kit has to work without an account
(ADR 0007).

## Decision

- **One list, `planning/dated.md`.** One line for each thing: `- [ ] YYYY-MM-DD: what ends. How to
  renew or remove it`. It is not part of `owner.md`, because much of it is the agent's to do. It
  belongs to the project, so `upgrade` never touches it.
- **`plan due` prints what is at most 14 days away or late**, and `AGENTS.md` runs it at the start
  of a session. The list itself is not read each time, so the session costs two lines and not
  sixty.
- **A date that passes never fails `plan check`.** It is a note there. A build that turns red
  because of what day it is blames whoever happened to push, and gets switched off.
- **A line without a date is named**, because nothing would remind of it.
- **`tidy` archives ticked lines** like those in `owner.md`. A renewal is a new line.
- **The rule names no service.** `guides/macnoc.md` says how a claim reaches the owner's phone.

## Consequences

The tool runs when somebody runs it, so a project nobody opens is not reminded. That is the
limit of a file in a repository, and the README says so. `upgrade` can't add the rule to an
`AGENTS.md` that is already there, so the changelog says what to add by hand. The Macnoc guide
now shows a CLI command, which has to be checked before each release (ADR 0007).
