---
status: accepted
date: 2026-12-25
tags: [process]
paths: ["LICENSE", "README.md"]
---

# 0009: MIT licence, no telemetry, no network

## Context

The kit is copied into other people's repositories, private ones included, and its tool runs
in their CI.

## Decision

The kit is MIT licensed. The tool and the installer never use the network, collect nothing
and have no runtime dependencies. The only development dependencies are the TypeScript
compiler and Node's type definitions, used for the type check.

## Consequences

Nobody can count installs from the tool. Use is read from what is public: stars, npm
downloads, issues.
