// @ts-check
import assert from "node:assert/strict";
import { symlinkSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { adr, logLine, project, statusWith, TODAY } from "./helpers.mjs";

test("a fresh project is within budget and says what a session reads", (t) => {
  const result = project(t).run("check");
  assert.equal(result.code, 0, result.err);
  assert.match(result.out, /within budget \(AGENTS\.md 3\/150, STATUS\.md 13\/60 · about \d+ tokens read every session\)/);
});

test("a file over its line budget fails the check", (t) => {
  const p = project(t, { "planning/STATUS.md": statusWith(Array.from({ length: 8 }, () => logLine("2026-12-01"))) + "\n".padEnd(80, "x\n") });
  const result = p.run("check");
  assert.equal(result.code, 1);
  assert.match(result.err, /STATUS\.md: \d+ lines, budget 60\. Move or cut/);
  assert.match(result.err, /1 problem\b/);
});

test("glob budgets cover phases, specs and decisions, but not templates or the archive", (t) => {
  const long = `# Long\n${"line\n".repeat(200)}`;
  const p = project(t, {
    "planning/phases/P1-build.md": long,
    "planning/phases/_template.md": long,
    "planning/specs/billing.md": long,
    "planning/archive/2026-11.md": long,
    "planning/guides/engineering.md": long,
  });
  const result = p.run("check");
  assert.match(result.err, /phases\/P1-build\.md: 201 lines, budget 80\. Run: node planning\/plan\.mjs tidy/);
  assert.match(result.err, /specs\/billing\.md: 201 lines, budget 150/);
  assert.doesNotMatch(result.err, /_template|archive|guides/);
});

test("the hot files have a token budget, because short files can still be heavy", (t) => {
  const p = project(t, { "AGENTS.md": `# Agents\n\n${"word ".repeat(4000)}\n` });
  const result = p.run("check");
  assert.equal(result.code, 1);
  assert.match(result.err, /AGENTS\.md \+ STATUS\.md: about 5,\d{3} tokens are read every session, budget 4,000/);
});

test("STATUS must exist and have its sections", (t) => {
  assert.match(project(t, { "planning/STATUS.md": null }).run("check").err, /STATUS\.md is missing/);
  const result = project(t, { "planning/STATUS.md": "# STATUS\n\n## Now\n\n- x\n" }).run("check");
  assert.match(result.err, /no "## Next" section/);
  assert.match(result.err, /no "## Log" section/);
});

test("the log is checked for count, length, dates and order", (t) => {
  const entries = [
    logLine("2026-12-20"),
    logLine("2026-12-22", "Out of order."),
    "- No date on this one.",
    `${logLine("2026-12-19", "Too long.")}\n  second line\n  third line`,
    ...Array.from({ length: 6 }, () => logLine("2026-12-01")),
  ];
  const result = project(t, { "planning/STATUS.md": statusWith(entries) }).run("check");
  assert.match(result.err, /log: 10 entries, keep 8\. Run: node planning\/plan\.mjs tidy/);
  assert.match(result.err, /"- 2026-12-22: Out of order\.…" is newer than the entry above it/);
  assert.match(result.err, /"- No date on this one\.…" must start with a date, like "- 2026-12-25: what changed"/);
  assert.match(result.err, /"- 2026-12-19: Too long\.…" is 3 lines, at most 2/);
});

test("decisions are checked for name, front matter, numbering and supersession", (t) => {
  const p = project(t, {
    "planning/decisions/0001-first.md": adr("0001", "First"),
    "planning/decisions/0001-twin.md": adr("0001", "Twin"),
    "planning/decisions/0002-bad-status.md": adr("0002", "Bad status", { status: "done", date: "yesterday" }),
    "planning/decisions/0003-wrong-heading.md": adr("0009", "Wrong heading"),
    "planning/decisions/0004-replaces.md": adr("0004", "Replaces", { supersedes: "[0003, 0042]" }),
    "planning/decisions/0005-orphan.md": adr("0005", "Orphan", { status: "superseded" }),
    "planning/decisions/0006-bad-tag.md": adr("0006", "Bad tag", { tags: "[Api Layer, ok]" }),
    "planning/decisions/Notes.md": "# Notes\n",
    "planning/decisions/0007-no-front-matter.md": "# 0007: No front matter\n",
  });
  const { err, code } = p.run("check");
  assert.equal(code, 1);
  assert.match(err, /0001-twin\.md: number 0001 is also 0001-first\.md/);
  assert.match(err, /0002-bad-status\.md: status "done" is not one of proposed, accepted/);
  assert.match(err, /0002-bad-status\.md: date "yesterday" is not YYYY-MM-DD/);
  assert.match(err, /0003-wrong-heading\.md: the heading says 0009, the file name says 0003/);
  assert.match(err, /0003-wrong-heading\.md: 0004 supersedes it, so it needs "status: superseded" and "superseded-by: 0004"/);
  assert.match(err, /0004-replaces\.md: supersedes 0042, which does not exist/);
  assert.match(err, /0005-orphan\.md: superseded, but "superseded-by" doesn't say by which/);
  assert.match(err, /0006-bad-tag\.md: tag "api layer" must be lower-case letters, digits and hyphens/);
  assert.match(err, /decisions\/Notes\.md: name a decision NNNN-what-was-decided\.md/);
  assert.match(err, /0007-no-front-matter\.md: no front matter/);
});

test("a tag outside the configured vocabulary is refused", (t) => {
  const p = project(t, {
    "planning/plan.config.json": JSON.stringify({ tags: ["api", "data"] }),
    "planning/decisions/0001-x.md": adr("0001", "X", { tags: "[api, infra]" }),
  });
  assert.match(p.run("check").err, /tag "infra" is not in plan\.config\.json \(api, data\)/);
});

test("a stale decision index fails until tidy rebuilds it", (t) => {
  const p = project(t, { "planning/decisions/0001-x.md": adr("0001", "X") });
  assert.match(p.run("check").err, /decisions: the index is out of date\. Run: node planning\/plan\.mjs tidy/);
  assert.equal(p.run("tidy").code, 0);
  assert.equal(p.run("check").code, 0);
});

test("relative links must lead somewhere; web links, anchors and code are left alone", (t) => {
  const p = project(t, {
    "planning/ROADMAP.md": [
      "# Roadmap",
      "[gone](phases/P9-gone.md) [here](STATUS.md#now) [web](https://example.com) [anchor](#top)",
      "`[in code](nowhere.md)` [root file](../AGENTS.md) [titled](missing.md \"title\")",
      "```",
      "[in a block](nowhere.md)",
      "```",
    ].join("\n"),
  });
  const { err } = p.run("check");
  assert.match(err, /ROADMAP\.md:2: links to phases\/P9-gone\.md, which does not exist/);
  assert.match(err, /ROADMAP\.md:3: links to missing\.md, which does not exist/);
  assert.doesNotMatch(err, /nowhere|STATUS|example|AGENTS/);
});

test("a mention of a decision that does not exist is caught, an example in code is not", (t) => {
  const p = project(t, {
    "planning/decisions/0001-x.md": adr("0001", "X"),
    "planning/ROADMAP.md": "# Roadmap\n\nSee ADR 0001 and ADR 0077. Example: `(ADR 0099, #12)`.\n",
  });
  p.run("tidy");
  const { err } = p.run("check");
  assert.match(err, /ROADMAP\.md:3: ADR 0077 does not exist/);
  assert.doesNotMatch(err, /0001 does not|0099/);
});

test("something shaped like a secret fails the check without being printed", (t) => {
  // Built at run time so that no scanner mistakes this test for a leak.
  const stripe = ["sk", "live", "a1B2c3D4e5F6g7H8i9J0"].join("_");
  const github = `ghp_${"A1b2".repeat(9)}`;
  const p = project(t, {
    "planning/owner.md": `# Owner\n\n- [ ] Add the key ${stripe} to the host\n`,
    "planning/archive/2026-11.md": `# Archive\n\n- token ${github}\n`,
    "AGENTS.md": "# Agents\n\n-----BEGIN OPENSSH PRIVATE KEY-----\n",
  });
  const { err, code } = p.run("check");
  assert.equal(code, 1);
  assert.match(err, /owner\.md:3: looks like a Stripe live key/);
  assert.match(err, /archive\/2026-11\.md:3: looks like a GitHub token/);
  assert.match(err, /AGENTS\.md:3: looks like a private key/);
  assert.ok(!err.includes(stripe) && !err.includes(github), "the secret itself stays out of the output");
});

test("kickoff placeholders are fine while KICKOFF.md exists and a problem once it is gone", (t) => {
  const files = { "AGENTS.md": "# Agents\n\nTODO(kickoff): say what the project is.\n" };
  const pending = project(t, { ...files, "planning/KICKOFF.md": "# Kickoff\n" }).run("check");
  assert.equal(pending.code, 0, pending.err);
  assert.match(pending.out, /kickoff is not finished/);
  const done = project(t, files).run("check");
  assert.equal(done.code, 1);
  assert.match(done.err, /AGENTS\.md:3: still says TODO\(kickoff\)/);
});

test("a question id used twice is caught", (t) => {
  const p = project(t, { "planning/questions.md": "# Questions\n\n- [ ] **Q1** A?\n- [ ] **Q1** B?\n" });
  assert.match(p.run("check").err, /questions\.md: Q1 is used twice/);
});

test("budgets can be raised, lowered and removed in the config", (t) => {
  const config = { $comment: "raised on purpose", budgets: { "STATUS.md": 5, "ROADMAP.md": null }, log: { keep: 3 } };
  const p = project(t, {
    "planning/plan.config.json": JSON.stringify(config),
    "planning/ROADMAP.md": `# Roadmap\n${"x\n".repeat(100)}`,
  });
  const { err } = p.run("check");
  assert.match(err, /STATUS\.md: 13 lines, budget 5/);
  assert.doesNotMatch(err, /ROADMAP/);
});

test("a config mistake is a usage error, not a silent default", (t) => {
  /** @param {string} config */
  const run = (config) => project(t, { "planning/plan.config.json": config }).run("check");
  assert.deepEqual([run("{").code, run('{"budgest": {}}').code, run('{"hotTokens": -1}').code], [2, 2, 2]);
  assert.match(run('{"budgest": {}}').err, /unknown key "budgest"/);
  assert.match(run('{"hot": ["../../outside.md"]}').err, /points outside the repository/);
});

test("symbolic links are not followed", { skip: process.platform === "win32" }, (t) => {
  const p = project(t);
  const outside = project(t, { "notes/big.md": `# Big\n${"x\n".repeat(500)}` });
  symlinkSync(path.join(outside.root, "notes"), path.join(p.dir, "specs"));
  assert.equal(p.run("check").code, 0);
});

test("the date can be given, and a wrong one is refused", (t) => {
  const p = project(t);
  assert.equal(p.run("check").code, 0);
  assert.equal(p.run("--date", "2026-02-30", "check").code, 2);
  assert.equal(TODAY, "2026-12-25");
});

test("AGENTS.md has a character limit, because some tools stop reading at one", (t) => {
  const long = `# Agents\n\n${"A line of instructions that is about sixty characters long.\n".repeat(210)}`;
  const p = project(t, {
    "AGENTS.md": long,
    "planning/plan.config.json": JSON.stringify({ budgets: { "../AGENTS.md": 500 }, hotTokens: 9000 }),
  });
  const result = p.run("check");
  assert.equal(result.code, 1);
  assert.match(result.err, /AGENTS\.md: 12,\d{3} characters, limit 12,000/);

  p.write("planning/plan.config.json", JSON.stringify({ budgets: { "../AGENTS.md": 500 }, hotTokens: 9000, maxChars: { "../AGENTS.md": null } }));
  assert.equal(p.run("check").code, 0);
});
