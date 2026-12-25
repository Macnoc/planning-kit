---
status: accepted
date: 2026-12-25
tags: [templates]
paths: ["template/planning/guides/macnoc.md", "README.md"]
---

# 0007: Macnoc is an optional guide, and the tool knows nothing about it

## Context

The kit is published by Macnoc and offered free under Labs. It should tell people what
Macnoc's services do where they fit the process. A starter kit that reads as an advert, or
that works less well without the vendor's product, is not adopted.

## Decision

- Macnoc is described in one guide, `guides/macnoc.md`, in one paragraph of `shipping.md`
  that points to it, and in one section of the README.
- The guide says first that nothing needs a Macnoc account and how to remove it.
- The tool and the installer contain nothing about Macnoc and call no service.
- Facts that change (what is open, what it costs) are not repeated. The guide points to
  `https://macnoc.com/llms.txt`.

## Consequences

The Macnoc guide has to be checked against the public docs before each release.
