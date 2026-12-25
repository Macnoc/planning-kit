// @ts-check
import assert from "node:assert/strict";
import { test } from "node:test";
import { adr, logLine, project, statusWith } from "./helpers.mjs";
import { Changes, createContext, tidy } from "../template/planning/plan.mjs";

test("tidy moves log entries past the newest eight into the archive of their month", (t) => {
  const entries = [
    ...Array.from({ length: 8 }, (_, i) => logLine(`2026-12-${20 - i}`, `Kept ${i}.`)),
    `${logLine("2026-12-02", "Older, two lines")}\n  that stay together.`,
    logLine("2026-11-30", "Last month."),
  ];
  const p = project(t, { "planning/STATUS.md": statusWith(entries) });
  const result = p.run("tidy");
  assert.match(result.out, /STATUS\.md: 2 log entries moved to archive\//);

  const status = p.read("planning/STATUS.md");
  assert.equal(status.match(/^- 2026/gm)?.length, 8);
  assert.ok(status.endsWith("- 2026-12-13: Kept 7.\n"));
  assert.equal(
    p.read("planning/archive/2026-12.md"),
    [
      "# Archive: 2026-12",
      "",
      "Cold storage, written by `plan tidy`. Don't read it whole. Search it:",
      "`node planning/plan.mjs search <terms>`.",
      "",
      "## Log",
      "",
      "- 2026-12-02: Older, two lines",
      "  that stay together.",
      "",
    ].join("\n"),
  );
  assert.match(p.read("planning/archive/2026-11.md"), /## Log\n\n- 2026-11-30: Last month\.\n$/);
  assert.equal(p.run("check").code, 0);
});

test("the archive stays newest first as more entries arrive", (t) => {
  const kept = Array.from({ length: 8 }, () => logLine("2026-12-20"));
  const p = project(t, { "planning/STATUS.md": statusWith([...kept, logLine("2026-12-03", "Third.")]) });
  p.run("tidy");
  p.write("planning/STATUS.md", statusWith([...kept, logLine("2026-12-05", "Fifth."), logLine("2026-12-03", "Third again.")]));
  p.run("tidy");
  const dates = p.read("planning/archive/2026-12.md").match(/^- .*$/gm);
  assert.deepEqual(dates, ["- 2026-12-05: Fifth.", "- 2026-12-03: Third again.", "- 2026-12-03: Third."]);
});

test("tidy changes nothing the second time, and --dry-run changes nothing at all", (t) => {
  const entries = Array.from({ length: 10 }, (_, i) => logLine(`2026-12-${20 - i}`));
  const p = project(t, {
    "planning/STATUS.md": statusWith(entries),
    "planning/owner.md": "# Owner\n\n- [x] Done thing\n- [ ] Open thing\n",
    "planning/decisions/0001-x.md": adr("0001", "X"),
  });
  const before = p.read("planning/STATUS.md");
  const dry = p.run("tidy", "--dry-run");
  assert.match(dry.out, /would: STATUS\.md: 2 log entries moved/);
  assert.equal(p.read("planning/STATUS.md"), before);
  assert.ok(!p.exists("planning/archive") && !p.exists("planning/decisions/INDEX.md"));

  p.run("tidy");
  const after = ["planning/STATUS.md", "planning/owner.md", "planning/archive/2026-12.md", "planning/decisions/INDEX.md"].map(p.read);
  const second = p.run("tidy");
  assert.match(second.out, /tidy, nothing to do/);
  assert.deepEqual(["planning/STATUS.md", "planning/owner.md", "planning/archive/2026-12.md", "planning/decisions/INDEX.md"].map(p.read), after);
});

test("ticked owner items and answered questions move to this month's archive", (t) => {
  const p = project(t, {
    "planning/owner.md": [
      "# Owner's list",
      "",
      "## Now",
      "",
      "- [x] Create the repository",
      "      and make it public.",
      "- [ ] Publish the package",
      "- [x] Parent done",
      "  - [ ] child still open",
      "",
      "```",
      "- [x] an example in a code block",
      "```",
      "",
    ].join("\n"),
    "planning/questions.md": "# Questions\n\n- [x] **Q1** Which licence?\n      → Answer: MIT.\n- [ ] **Q2** Which name?\n      → Rec: keep it.\n",
  });
  const { out } = p.run("tidy");
  assert.match(out, /owner\.md: 1 ticked item moved to archive\/2026-12\.md/);
  assert.match(out, /questions\.md: 1 ticked item moved to archive\/2026-12\.md/);

  const owner = p.read("planning/owner.md");
  assert.ok(!owner.includes("Create the repository"));
  assert.ok(owner.includes("- [ ] Publish the package\n- [x] Parent done\n  - [ ] child still open"));
  assert.ok(owner.includes("- [x] an example in a code block"));
  assert.ok(owner.includes("## Now"), "the list keeps its headings");
  assert.equal(p.read("planning/questions.md"), "# Questions\n\n- [ ] **Q2** Which name?\n      → Rec: keep it.\n");

  const archive = p.read("planning/archive/2026-12.md");
  assert.match(archive, /## Owner, done\n\n- \[x\] Create the repository\n {6}and make it public\.\n\n## Questions, answered\n\n- \[x\] \*\*Q1\*\* Which licence\?\n {6}→ Answer: MIT\.\n$/);
});

test("a phase keeps what is open; finished tasks go to its record under their heading", (t) => {
  const p = project(t, {
    "planning/phases/P1-platform.md": [
      "# P1: Platform",
      "",
      "**Goal:** sign up to first push in five minutes.",
      "",
      "## Build",
      "",
      "- [x] Schema and migration",
      "- [x] API",
      "      with a second line",
      "",
      "## Launch",
      "",
      "Notes that stay.",
      "",
      "- [x] Merge",
      "- [ ] Deploy",
      "",
    ].join("\n"),
  });
  assert.match(p.run("tidy").out, /phases\/P1-platform\.md: 3 finished tasks moved to archive\/phases\/P1-platform\.md/);
  assert.equal(
    p.read("planning/phases/P1-platform.md"),
    "# P1: Platform\n\n**Goal:** sign up to first push in five minutes.\n\n## Launch\n\nNotes that stay.\n\n- [ ] Deploy\n",
  );
  assert.equal(
    p.read("planning/archive/phases/P1-platform.md"),
    [
      "# Record: P1-platform",
      "",
      "Finished tasks, moved here from `phases/P1-platform.md` by `plan tidy`. Cold storage: search it.",
      "",
      "## Build",
      "",
      "- [x] Schema and migration",
      "- [x] API",
      "      with a second line",
      "",
      "## Launch",
      "",
      "- [x] Merge",
      "",
    ].join("\n"),
  );

  // Later work lands under the same headings in the record.
  p.write("planning/phases/P1-platform.md", "# P1: Platform\n\n## Launch\n\n- [x] Deploy\n\n## Build\n\n- [x] Fix\n- [ ] More\n");
  p.run("tidy");
  assert.match(p.read("planning/archive/phases/P1-platform.md"), /## Build\n\n- \[x\] Schema and migration\n- \[x\] API\n {6}with a second line\n- \[x\] Fix\n\n## Launch\n\n- \[x\] Merge\n- \[x\] Deploy\n$/);
  assert.equal(p.read("planning/phases/P1-platform.md"), "# P1: Platform\n\n## Build\n\n- [ ] More\n");
});

test("phase templates are left alone", (t) => {
  const template = "# Pn: Name\n\n- [x] An example of a finished task\n";
  const p = project(t, { "planning/phases/_template.md": template });
  p.run("tidy");
  assert.equal(p.read("planning/phases/_template.md"), template);
});

test("the index lists decisions in force; the rest go to the archive index", (t) => {
  const p = project(t, {
    "planning/decisions/0001-monolith.md": adr("0001", "One service, one database", { tags: "[architecture]" }),
    "planning/decisions/0002-queue-in-redis.md": adr("0002", "Queue in Redis", { status: "superseded", "superseded-by": "0003" }),
    "planning/decisions/0003-queue-in-postgres.md": adr("0003", "Queue in Postgres", { supersedes: "[0002]", tags: "[data, architecture]" }),
    "planning/decisions/0004-graphql.md": adr("0004", "GraphQL for the public API", { status: "rejected" }),
    "planning/decisions/0005-edge-cache.md": adr("0005", "Cache at the edge", { status: "proposed" }),
    "planning/decisions/_template.md": "---\nstatus: {{status}}\n---\n# {{number}}: {{title}}\n",
  });
  p.run("tidy");
  const index = p.read("planning/decisions/INDEX.md");
  assert.match(index, /^<!-- Generated by `plan tidy`/);
  assert.ok(index.includes("- [0001](0001-monolith.md) One service, one database · architecture\n"));
  assert.ok(index.includes("- [0003](0003-queue-in-postgres.md) Queue in Postgres · data, architecture\n"));
  assert.ok(index.includes("- [0005](0005-edge-cache.md) Cache at the edge (proposed)\n"));
  assert.ok(!index.includes("0002-queue") && !index.includes("0004-graphql"));
  const retired = p.read("planning/decisions/INDEX.archive.md");
  assert.ok(retired.includes("- [0002](0002-queue-in-redis.md) Queue in Redis · superseded by [0003](0003-queue-in-postgres.md)\n"));
  assert.ok(retired.includes("- [0004](0004-graphql.md) GraphQL for the public API · rejected\n"));
  assert.equal(p.run("check").code, 0, p.run("check").err);
});

test("past the threshold the index is split by tag, and stale groups are removed", (t) => {
  const p = project(t, {
    "planning/plan.config.json": JSON.stringify({ indexShardAbove: 2 }),
    "planning/decisions/0001-a.md": adr("0001", "A", { tags: "[api]" }),
    "planning/decisions/0002-b.md": adr("0002", "B", { tags: "[api, data]" }),
    "planning/decisions/0003-c.md": adr("0003", "C"),
  });
  p.run("tidy");
  const index = p.read("planning/decisions/INDEX.md");
  assert.ok(index.includes("3 decisions in force, grouped by tag."));
  assert.ok(index.includes("- [api](index/api.md): 2\n- [data](index/data.md): 1\n- [untagged](index/untagged.md): 1\n"));
  assert.ok(index.includes("## Newest\n\n- [0003](0003-c.md) C\n- [0002](0002-b.md) B · api, data\n"));
  assert.ok(p.read("planning/decisions/index/api.md").includes("- [0001](../0001-a.md) A · api\n- [0002](../0002-b.md) B · api, data\n"));
  assert.equal(p.run("check").code, 0, p.run("check").err);

  p.write("planning/decisions/0002-b.md", adr("0002", "B", { tags: "[api]" }));
  assert.equal(p.run("check").code, 1, "a changed tag makes the index stale");
  p.run("tidy");
  assert.ok(!p.exists("planning/decisions/index/data.md"));
  assert.equal(p.run("check").code, 0);
});

test("a file keeps its line endings", (t) => {
  const crlf = statusWith(Array.from({ length: 9 }, (_, i) => logLine(`2026-12-${20 - i}`))).replace(/\n/g, "\r\n");
  const p = project(t, { "planning/STATUS.md": crlf });
  p.run("tidy");
  const status = p.read("planning/STATUS.md");
  assert.ok(status.includes("\r\n") && !/[^\r]\n/.test(status));
  assert.equal(status.match(/^- 2026/gm)?.length, 8);
});

test("a log entry without a date is never rotated away", (t) => {
  const entries = [...Array.from({ length: 8 }, () => logLine("2026-12-20")), "- undated note"];
  const p = project(t, { "planning/STATUS.md": statusWith(entries) });
  p.run("tidy");
  assert.ok(p.read("planning/STATUS.md").includes("- undated note"));
});

test("an archive somebody wrote by hand keeps every line when the log rotates into it", (t) => {
  const byHand = [
    "# Log archive, 2026-12",
    "",
    "Older lines, newest first. Up to the 10th the log was written in long form.",
    "",
    "- 2026-12-09: An older entry,",
    "  with a second line.",
    "",
    "- 2026-12-08: One more.",
    "",
  ].join("\n");
  const entries = Array.from({ length: 10 }, (_, i) => logLine(`2026-12-${20 - i}`, `Entry ${i}.`));
  const p = project(t, { "planning/STATUS.md": statusWith(entries), "planning/archive/2026-12.md": byHand });
  const result = p.run("log", "One more entry.");
  assert.equal(result.code, 0, result.err);
  assert.equal(p.run("tidy").code, 0);
  const archive = p.read("planning/archive/2026-12.md");
  assert.ok(archive.startsWith(byHand.trimEnd()), archive);
  assert.match(archive, /\n## Log\n\n- 2026-12-13: Entry 7\.\n- 2026-12-12: Entry 8\.\n- 2026-12-11: Entry 9\.\n$/);
});

test("text between entries in the archive's log stays where it is", (t) => {
  const archive = "# Archive: 2026-12\n\n## Log\n\nA note about this month.\n\n- 2026-12-12: Later.\n\nBetween the two.\n\n- 2026-12-02: Earlier.\n\n## Owner, done\n\n- [x] A thing.\n";
  const entries = [...Array.from({ length: 8 }, (_, i) => logLine(`2026-12-${24 - i}`)), logLine("2026-12-15", "New."), logLine("2026-12-05", "Old.")];
  const p = project(t, { "planning/STATUS.md": statusWith(entries), "planning/archive/2026-12.md": archive });
  assert.equal(p.run("tidy").code, 0);
  assert.equal(
    p.read("planning/archive/2026-12.md"),
    archive.replace("- 2026-12-12: Later.", "- 2026-12-15: New.\n- 2026-12-12: Later.").replace("- 2026-12-02: Earlier.", "- 2026-12-05: Old.\n- 2026-12-02: Earlier."),
  );
});

test("the guard sees a line that a change would lose, and lets moved text through", (t) => {
  const p = project(t, { "planning/owner.md": "# Owner\n\nKeep me.\n\n## Now\n\n- [x] Done.\n" });
  const ctx = createContext(p.dir, "2026-12-25");
  assert.deepEqual(tidy(ctx).lost(), []);
  const changes = new Changes(ctx);
  changes.write("owner.md", { lines: ["# Owner", "", "## Now", "", "- [x] Done."], eol: "\n" });
  assert.deepEqual(changes.lost(), ["Keep me."]);
});
