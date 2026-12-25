// @ts-check
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { adr, logLine, project, runTool, statusWith } from "./helpers.mjs";

test("log adds today's line on top", (t) => {
  const p = project(t);
  const result = p.run("log", "Paged lists in the dashboard (ADR 0044, #28).");
  assert.equal(result.code, 0, result.err);
  assert.match(p.read("planning/STATUS.md"), /## Log\n\n- 2026-12-25: Paged lists in the dashboard \(ADR 0044, #28\)\.\n- 2026-12-24: Planning set up\.\n$/);
});

test("log works on an empty log and takes unquoted words", (t) => {
  const p = project(t, { "planning/STATUS.md": "# STATUS\n\n## Now\n\n## Next\n\n## Log\n\n## Notes\n\nx\n" });
  p.run("log", "First", "entry.");
  assert.match(p.read("planning/STATUS.md"), /## Log\n\n- 2026-12-25: First entry\.\n\n## Notes\n/);
});

test("log wraps at 100 columns and refuses what needs more than two lines", (t) => {
  const p = project(t);
  const twoLines = `${"word ".repeat(30)}end.`;
  assert.equal(p.run("log", twoLines).code, 0);
  const written = p.read("planning/STATUS.md").split("\n").filter((line) => line.includes("word"));
  assert.equal(written.length, 2);
  assert.ok(written.every((line) => line.length <= 100) && written[1]?.startsWith("  word"));

  const tooLong = p.run("log", "word ".repeat(60));
  assert.equal(tooLong.code, 2);
  assert.match(tooLong.err, /at most 2 lines of 100 characters, and this needs 4/);
  assert.equal(p.run("log", "  ").code, 2);
});

test("log rotates as it writes, so STATUS never goes over", (t) => {
  const entries = Array.from({ length: 8 }, (_, i) => logLine(`2026-12-${20 - i}`));
  const p = project(t, { "planning/STATUS.md": statusWith(entries) });
  p.run("log", "Ninth.");
  assert.equal(p.read("planning/STATUS.md").match(/^- 2026/gm)?.length, 8);
  assert.ok(p.read("planning/archive/2026-12.md").includes("- 2026-12-13: Something changed."));
  assert.equal(p.run("check").code, 0);
});

test("adr creates the next record from the template and lists it", (t) => {
  const p = project(t, { "planning/decisions/0007-earlier.md": adr("0007", "Earlier") });
  const result = p.run("adr", "Sessions live in cookies, not localStorage", "--tags", "Auth,web", "--paths", "src/auth/**,src/session.ts");
  assert.equal(result.code, 0, result.err);
  assert.match(result.out, /decisions\/0008-sessions-live-in-cookies-not-localstorage\.md: created/);
  const record = p.read("planning/decisions/0008-sessions-live-in-cookies-not-localstorage.md");
  assert.match(record, /^---\nstatus: accepted\ndate: 2026-12-25\ntags: \[auth, web\]\npaths: \["src\/auth\/\*\*", "src\/session\.ts"\]\n---\n\n# 0008: Sessions live in cookies, not localStorage\n/);
  assert.ok(p.read("planning/decisions/INDEX.md").includes("- [0008](0008-sessions-live-in-cookies-not-localstorage.md) Sessions live in cookies, not localStorage · auth, web"));
  assert.equal(p.run("check").code, 0, p.run("check").err);
});

test("adr starts at 0001 in a project without decisions, and can be proposed", (t) => {
  const p = project(t);
  p.run("adr", "Use Postgres", "--proposed");
  assert.match(p.read("planning/decisions/0001-use-postgres.md"), /^---\nstatus: proposed\n/);
  assert.ok(p.read("planning/decisions/INDEX.md").includes("Use Postgres (proposed)"));
});

test("adr uses the project's own template when there is one", (t) => {
  const p = project(t, { "planning/decisions/_template.md": "---\nstatus: {{status}}\ndate: {{date}}\n---\n\n# {{number}}: {{title}}\n\n## Why\n" });
  p.run("adr", "Ship weekly");
  assert.equal(p.read("planning/decisions/0001-ship-weekly.md"), "---\nstatus: accepted\ndate: 2026-12-25\n---\n\n# 0001: Ship weekly\n\n## Why\n");
});

test("adr --supersedes retires the old record in the same step", (t) => {
  const p = project(t, { "planning/decisions/0001-queue-in-redis.md": adr("0001", "Queue in Redis", { tags: "[data]" }) });
  p.run("tidy");
  assert.equal(p.run("adr", "Queue in Postgres", "--supersedes", "1").code, 0);
  assert.match(p.read("planning/decisions/0001-queue-in-redis.md"), /^---\nstatus: superseded\ndate: 2026-12-01\ntags: \[data\]\nsuperseded-by: 0002\n---/);
  assert.match(p.read("planning/decisions/0002-queue-in-postgres.md"), /\nsupersedes: \[0001\]\n---/);
  assert.ok(!p.read("planning/decisions/INDEX.md").includes("Queue in Redis"));
  assert.ok(p.read("planning/decisions/INDEX.archive.md").includes("superseded by [0002](0002-queue-in-postgres.md)"));
  assert.equal(p.run("check").code, 0, p.run("check").err);
  assert.equal(p.run("adr", "Third", "--supersedes", "99").code, 2);
  assert.equal(p.run("adr", "").code, 2);
});

test("ask numbers a question after every question ever asked, archived ones too", (t) => {
  const p = project(t, {
    "planning/questions.md": "# Questions for the owner\n\n- [ ] **Q2** Which name?\n      → Rec: keep it.\n",
    "planning/archive/2026-11.md": "# Archive\n\n## Questions, answered\n\n- [x] **Q7** Which licence?\n",
  });
  const result = p.run("ask", "Which region should the database be in?", "--rec", "Frankfurt, the users are in the EU", "--blocks", "P1");
  assert.match(result.out, /questions\.md: Q8 added/);
  assert.ok(p.read("planning/questions.md").endsWith("- [ ] **Q8** Which region should the database be in?\n      → Rec: Frankfurt, the users are in the EU · Blocks: P1\n"));
  assert.equal(p.run("check").code, 0);
});

test("ask needs a recommendation and makes the file when it is missing", (t) => {
  const p = project(t);
  const refused = p.run("ask", "What now?");
  assert.equal(refused.code, 2);
  assert.match(refused.err, /comes with your recommendation/);
  p.run("ask", "Monthly or yearly billing?", "--rec", "Monthly first");
  assert.equal(p.read("planning/questions.md"), "# Questions for the owner\n\n- [ ] **Q1** Monthly or yearly billing?\n      → Rec: Monthly first\n");
});

/** @param {import("node:test").TestContext} t */
const searchable = (t) =>
  project(t, {
    "planning/decisions/0001-queue-in-redis.md": adr("0001", "Queue in Redis", { status: "superseded", "superseded-by": "0002" }).replace("this way", "this way: jobs queue in Redis with retries"),
    "planning/decisions/0002-queue-in-postgres.md": adr("0002", "Queue in Postgres").replace("this way", "this way: jobs queue in Postgres with retries"),
    "planning/decisions/0003-rate-limits.md": adr("0003", "Rate limit public endpoints"),
    "planning/archive/2026-11.md": "# Archive: 2026-11\n\n## Log\n\n- 2026-11-03: Moved the queue to Postgres (ADR 0002).\n",
    "planning/guides/engineering.md": "# Engineering\n\nA queue needs retries and a dead letter list.\n",
    "planning/decisions/_template.md": "# {{number}}: queue template\n",
  });

test("search ranks decisions in force first and says which are superseded", (t) => {
  const { out, code } = searchable(t).run("search", "queue", "retries");
  assert.equal(code, 0);
  const files = out.split("\n").filter((line) => line.startsWith("planning/"));
  assert.deepEqual(files, [
    "planning/decisions/0002-queue-in-postgres.md  [accepted]  0002: Queue in Postgres",
    "planning/guides/engineering.md  [guide]  Engineering",
    "planning/decisions/0001-queue-in-redis.md  [superseded by 0002]  0001: Queue in Redis",
  ]);
  assert.equal(out.split("\n")[1], "  10: We do it this way: jobs queue in Postgres with retries.");
  assert.doesNotMatch(out, /\d: # 000/, "the title is not repeated as a matching line");
});

test("search falls back to partial matches, can be scoped and limited", (t) => {
  const p = searchable(t);
  assert.match(p.run("search", "queue", "nonsense").out, /0002-queue-in-postgres/);
  const archive = p.run("search", "queue", "--in", "archive").out;
  assert.match(archive, /^planning\/archive\/2026-11\.md {2}\[archive\] {2}Archive: 2026-11\n {2}5: - 2026-11-03: Moved the queue/);
  assert.doesNotMatch(archive, /decisions/);
  assert.equal(p.run("search", "queue", "--limit", "1").out.split("\n").filter((line) => line.startsWith("planning/")).length, 1);
  assert.match(p.run("search", "zebra").out, /nothing found/);
  assert.doesNotMatch(p.run("search", "template").out, /_template/);
  assert.equal(p.run("search").code, 2);
  assert.equal(p.run("search", "x", "--limit", "0").code, 2);
});

test("search output can't carry terminal control characters", (t) => {
  const p = project(t, { "planning/ROADMAP.md": "# Roadmap\n\nqueue \u001b[2J\u001b[31mred\u0007\n" });
  const { out } = p.run("search", "queue");
  assert.ok(!out.includes("\u001b") && !out.includes("\u0007"));
});

/** @param {import("node:test").TestContext} t */
const governed = (t) =>
  project(t, {
    "planning/plan.config.json": JSON.stringify({ context: { "**/*.sql": ["guides/data.md"] } }),
    "planning/decisions/0001-auth.md": adr("0001", "Every route checks the team", { paths: '["src/api/**"]' }),
    "planning/decisions/0002-old.md": adr("0002", "Old rule for the API", { status: "rejected", paths: '["src/api/**"]' }),
    "planning/decisions/0003-web.md": adr("0003", "No third-party scripts", { paths: "[web/]" }),
    "planning/specs/billing.md": '---\npaths: ["src/api/billing/**"]\n---\n\n# Billing\n',
  });

test("context names the decisions and specs that govern a file", (t) => {
  const { out } = governed(t).run("context", "src/api/billing/invoice.ts", "db/001_init.sql");
  assert.equal(
    out,
    [
      "planning/decisions/0001-auth.md  [accepted]  0001: Every route checks the team",
      "  because src/api/** matches src/api/billing/invoice.ts",
      "planning/specs/billing.md  Billing",
      "  because src/api/billing/** matches src/api/billing/invoice.ts",
      "planning/guides/data.md  ",
      "  because **/*.sql matches db/001_init.sql",
      "",
    ].join("\n"),
  );
});

test("a choice in braces works in the config, in front matter and in --paths", (t) => {
  const p = project(t, {
    "planning/plan.config.json": JSON.stringify({ context: { "src/{lib,main}.rs": ["guides/rust.md"] } }),
    "planning/decisions/0001-x.md": adr("0001", "Stable flags", { paths: '["src/{main,flags}.rs"]' }),
  });
  assert.match(p.run("context", "src/main.rs").out, /0001-x\.md[\s\S]*guides\/rust\.md/);
  p.run("adr", "No unsafe code", "--paths", "src/{lib,ffi}.rs,build.rs");
  assert.match(p.read("planning/decisions/0002-no-unsafe-code.md"), /^paths: \["src\/\{lib,ffi\}\.rs", "build\.rs"\]$/m);
  assert.match(p.run("context", "src/ffi.rs").out, /0002-no-unsafe-code/);
});

test("context reads paths from stdin, takes absolute paths and ignores what is outside", (t) => {
  const p = governed(t);
  const piped = runTool(["--dir", p.dir, "context", "-"], "web/index.html\n./src/api/users.ts\n");
  assert.match(piped.out, /0001-auth[\s\S]*0003-web/);
  assert.match(p.run("context", `${p.root}/web/app.js`).out, /0003-web\.md {2}\[accepted\]/);
  assert.match(p.run("context", "../elsewhere/src/api/x.ts", "README.md").out, /no decision or spec names these paths/);
  assert.equal(p.run("context").code, 2);
});

test("stats counts what is read every session apart from what is not", (t) => {
  const p = project(t, {
    "planning/ROADMAP.md": "# Roadmap\n",
    "planning/decisions/0001-x.md": adr("0001", "X"),
    "planning/archive/2026-11.md": `# Archive\n${"- old line\n".repeat(50)}`,
    "planning/phases/_template.md": "# Template\n",
    "planning/KICKOFF.md": "# Kickoff\n",
  });
  p.run("tidy");
  const tiers = JSON.parse(p.run("stats", "--json").out);
  assert.equal(tiers.hot.files, 2);
  assert.equal(tiers.warm.files, 2, "the roadmap and the index");
  assert.equal(tiers.cold.files, 2, "the decision and the archive");
  assert.equal(tiers.cold.lines, 51 + 10);
  assert.match(p.run("stats").out, /hot +2 .* read every session\n[\s\S]*Every session reads about \d+ of [\d,]+ tokens \(\d+\.\d%\)\./);
});

test("the built-in decision template is the one the kit ships as a file", (t) => {
  const template = readFileSync(new URL("../template/planning/decisions/_template.md", import.meta.url), "utf8");
  const builtIn = project(t);
  const fromFile = project(t, { "planning/decisions/_template.md": template });
  for (const p of [builtIn, fromFile]) assert.equal(p.run("adr", "Sessions live in cookies", "--tags", "auth").code, 0);
  const name = "planning/decisions/0001-sessions-live-in-cookies.md";
  assert.equal(builtIn.read(name), fromFile.read(name));
});

test("adopt gives older decision records front matter from what they already say", (t) => {
  const p = project(t, {
    "planning/decisions/README.md": "# Decisions\n\nAn index someone wrote by hand.\n",
    "planning/decisions/0001-use-postgres.md": "# 0001 — Use Postgres\n\n**Status:** Accepted (owner, 2026-11-02) · supersedes nothing\n\n## Context\n\nText.\n",
    "planning/decisions/0002-use-redis.md": "# 0002: Use Redis\n\nStatus: Superseded by ADR 0003 (2026-11-20)\nDate: 2026-11-05\n",
    "planning/decisions/0003-queue-in-postgres.md": "# 0003. Queue in Postgres\n\n## Status\n\nProposed\n\n## Context\n\nDecided on 2026-11-20.\n",
    "planning/decisions/0004-no-status-here.md": "# 0004: Something was chosen\n\nJust prose.\n",
    "planning/decisions/0005-new-style.md": adr("0005", "Written with the kit"),
  });
  const before = p.run("check");
  assert.equal(before.code, 1);
  assert.match(before.err, /0001-use-postgres\.md, .*0003-queue-in-postgres\.md and 1 more: no front matter.*plan\.mjs adopt/);
  assert.doesNotMatch(before.err, /decisions\/README\.md/);

  assert.match(p.run("adopt", "--dry-run").out, /would: decisions: 4 records given front matter/);
  assert.doesNotMatch(p.read("planning/decisions/0001-use-postgres.md"), /^---/);

  const result = p.run("adopt");
  assert.equal(result.code, 0, result.err);
  assert.match(result.out, /guessed, have a look: decisions\/0004-no-status-here\.md \(status and date\)/);
  assert.match(p.read("planning/decisions/0001-use-postgres.md"), /^---\nstatus: accepted\ndate: 2026-11-02\ntags: \[\]\npaths: \[\]\n---\n\n# 0001 — Use Postgres\n\n\*\*Status:\*\* Accepted/);
  assert.match(p.read("planning/decisions/0002-use-redis.md"), /^---\nstatus: superseded\ndate: 2026-11-20\ntags: \[\]\npaths: \[\]\nsuperseded-by: 0003\n---\n/);
  assert.match(p.read("planning/decisions/0003-queue-in-postgres.md"), /^---\nstatus: proposed\ndate: 2026-11-20\n/);
  assert.match(p.read("planning/decisions/0004-no-status-here.md"), /^---\nstatus: accepted\ndate: 2026-12-25\n/);

  const index = p.read("planning/decisions/INDEX.md");
  assert.match(index, /\[0001\]\(0001-use-postgres\.md\) Use Postgres/);
  assert.doesNotMatch(index, /Use Redis/);
  assert.equal(p.run("check").code, 0, p.run("check").err);
  assert.match(p.run("adopt").out, /every decision record has front matter/);
});

test("a new decision never takes the number of a record the tool could not read", (t) => {
  const p = project(t, { "planning/decisions/0007-older-record.md": "# 0007: Older record\n\nNo front matter.\n" });
  assert.equal(p.run("adr", "The next one").code, 0);
  assert.ok(p.exists("planning/decisions/0008-the-next-one.md"));
  p.write("planning/STATUS.md", `${p.read("planning/STATUS.md")}\nSee ADR 0007.\n`);
  assert.doesNotMatch(p.run("check").err, /ADR 0007 does not exist/);
});

test("search covers AGENTS.md too, and says where it looked", (t) => {
  const p = project(t, { "AGENTS.md": "# Agents\n\nDecoding has two paths, see decode_fused.go.\n" });
  assert.match(p.run("search", "fused").out, /^AGENTS\.md {2}Agents\n {2}3: Decoding has two paths/);
  assert.match(p.run("search", "zebra").out, /nothing found in planning\/ or AGENTS\.md/);
  assert.doesNotMatch(p.run("search", "fused", "--in", "decisions").out, /AGENTS\.md/);
});

test("adopt points out a record whose status says two things", (t) => {
  const p = project(t, {
    "planning/decisions/0001-dns.md": "# 0001: DNS and storage\n\n**Status:** Accepted for DNS, 2026-11-02 · Proposed for storage\n",
    "planning/decisions/0002-plain.md": "# 0002: Plain\n\n**Status:** Accepted, 2026-11-02 · supersedes the old note\n",
  });
  const { out } = p.run("adopt");
  assert.match(out, /have a look: decisions\/0001-dns\.md \(says accepted and proposed\)/);
  assert.doesNotMatch(out, /0002-plain/);
  assert.match(out, /fill in tags and paths/);
});

test("log, adr and ask write nothing with --dry-run", (t) => {
  const p = project(t);
  const before = p.read("planning/STATUS.md");
  assert.match(p.run("log", "Something changed.", "--dry-run").out, /would: /);
  assert.match(p.run("adr", "Use Postgres", "--dry-run").out, /would: /);
  assert.match(p.run("ask", "Which region?", "--rec", "Frankfurt", "--dry-run").out, /would: /);
  assert.equal(p.read("planning/STATUS.md"), before);
  assert.equal(p.exists("planning/decisions"), false);
  assert.equal(p.exists("planning/questions.md"), false);
});

test("ask counts an old question that has its title inside the bold", (t) => {
  const p = project(t, { "planning/archive/questions-answered.md": "# Answered\n\n- **Q30 DPA notice** no notice\n" });
  assert.match(p.run("ask", "Which region?", "--rec", "Frankfurt").out, /Q31 added/);
});
