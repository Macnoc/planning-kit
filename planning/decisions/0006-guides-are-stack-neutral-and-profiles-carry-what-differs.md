---
status: accepted
date: 2026-12-25
tags: [templates]
paths: ["template/planning/guides/**"]
---

# 0006: Guides are stack-neutral, and profiles carry what differs

## Context

The kit came from a web project. The owner asked on 2026-12-25 that it work for every kind
of development, not only web applications.

## Decision

- The five guides (engineering, security, testing, review, shipping) say nothing that is
  true for one stack only. They name no language, framework or package manager.
- What "done well" means for a kind of project is in a profile of about 25 lines under
  `guides/profiles/`: web front end, back end, mobile, CLI, library, data, game, embedded,
  infrastructure. Each ends with how to verify the work for real.
- The kickoff keeps the profiles that fit and deletes the rest.
- Commands are never assumed. The kickoff fills in the ones that were seen to work.

## Consequences

A guide can't give an example command. A profile is a checklist and not a tutorial, so it
stays short enough to be read before the work. New profiles are welcome as contributions
when they keep the shape.
