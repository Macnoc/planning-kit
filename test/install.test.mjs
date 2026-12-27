// @ts-check
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { TODAY } from "./helpers.mjs";

const KIT = fileURLToPath(new URL("../cli/planning-kit.mjs", import.meta.url));

/** @param {import("node:test").TestContext} t @param {Record<string, string>} [files] */
function repo(t, files = {}) {
  const root = mkdtempSync(path.join(os.tmpdir(), "kit-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  /** @param {string} rel @param {string} text */
  const write = (rel, text) => {
    mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    writeFileSync(path.join(root, rel), text);
  };
  for (const [rel, text] of Object.entries(files)) write(rel, text);
  /** @param {string} program @param {string[]} args */
  const spawn = (program, args) => {
    const result = spawnSync(process.execPath, [program, ...args], { encoding: "utf8", cwd: root });
    return { code: result.status, out: result.stdout, err: result.stderr };
  };
  return {
    root,
    write,
    /** @param {string} rel */
    read: (rel) => readFileSync(path.join(root, rel), "utf8"),
    /** @param {string} rel */
    exists: (rel) => existsSync(path.join(root, rel)),
    /** @param {...string} args */
    kit: (...args) => spawn(KIT, [...args, "--date", TODAY]),
    /** @param {...string} args */
    plan: (...args) => spawn(path.join(root, "planning/plan.mjs"), ["--date", TODAY, ...args]),
    manifest: () => /** @type {{ version: string, files: Record<string, string | null> }} */ (JSON.parse(readFileSync(path.join(root, "planning/.kit.json"), "utf8"))),
  };
}

/** @param {string} text */
const sha256 = (text) => createHash("sha256").update(text).digest("hex");

test("init gives an empty repository a planning folder that passes its own check", (t) => {
  const r = repo(t);
  const result = r.kit("init");
  assert.equal(result.code, 0, result.err);
  assert.match(result.out, /Read planning\/KICKOFF\.md and follow it/);
  assert.doesNotMatch(result.out, /to look at/);

  assert.match(r.read("planning/STATUS.md"), /- 2026-12-25: Planning set up \(ADR 0001\)\./);
  assert.match(r.read("planning/decisions/0001-project-memory-lives-in-planning-on-a-budget.md"), /^date: 2026-12-25$/m);
  assert.match(r.read("planning/decisions/_template.md"), /date: \{\{date\}\}/);
  assert.equal(r.read("CLAUDE.md").trim(), "@AGENTS.md");
  assert.ok(r.exists(".github/workflows/planning.yml") && r.exists("planning/decisions/INDEX.md"));

  const check = r.plan("check");
  assert.equal(check.code, 0, check.err);
  assert.match(check.out, /kickoff is not finished/);
  assert.equal(r.plan("tidy").out.trim(), "planning: tidy, nothing to do");
  // What AGENTS.md tells every session to run first works from day one.
  assert.match(r.read("AGENTS.md"), /node planning\/plan\.mjs due/);
  assert.match(r.plan("due").out, /nothing in planning\/dated\.md is due/);
});

test("the installed tool is the whole tool: it runs with nothing else from the kit", (t) => {
  const r = repo(t, { "go.mod": "module example.com/thing\n\ngo 1.27\n", "main.go": "package main\n" });
  r.kit("init");
  assert.ok(!r.exists("package.json") && !r.exists("node_modules"));
  assert.equal(r.plan("log", "First line.").code, 0);
  assert.equal(r.plan("adr", "The service is written in Go", "--paths", "**/*.go").code, 0);
  assert.match(r.plan("context", "main.go").out, /0002-the-service-is-written-in-go\.md/);
  assert.equal(r.plan("check").code, 0);
});

test("after the kickoff, a placeholder that is left is a problem", (t) => {
  const r = repo(t);
  r.kit("init");
  rmSync(path.join(r.root, "planning/KICKOFF.md"));
  const check = r.plan("check");
  assert.equal(check.code, 1);
  assert.match(check.err, /AGENTS\.md:\d+: still says TODO\(kickoff\)/);
  // Nothing else is wrong with the templates: every problem is a placeholder.
  const others = check.err.split("\n").filter((line) => line !== "" && !/TODO\(kickoff\)|\d+ problems\./.test(line));
  assert.deepEqual(others, []);
});

test("init never overwrites what the project already has", (t) => {
  const r = repo(t, {
    "AGENTS.md": "# Our rules\n",
    "CLAUDE.md": "Be kind.\n",
    "planning/STATUS.md": "# STATUS\n\n## Now\n\n- Ours.\n\n## Next\n\n1. Ours.\n\n## Log\n\n- 2026-12-01: Ours.\n",
    "planning/guides/security.md": "# Our security guide\n",
  });
  const result = r.kit("init");
  assert.equal(result.code, 0, result.err);
  assert.equal(r.read("AGENTS.md"), "# Our rules\n");
  assert.equal(r.read("CLAUDE.md"), "Be kind.\n");
  assert.match(r.read("planning/STATUS.md"), /- Ours\./);
  assert.equal(r.read("planning/guides/security.md"), "# Our security guide\n");
  assert.match(r.read("planning/AGENTS.template.md"), /## Every session/);
  assert.match(result.out, /kept your AGENTS\.md/);
  assert.match(result.out, /AGENTS\.md was already here/);
  assert.equal(r.manifest().files["planning/guides/security.md"], null);
  assert.equal("AGENTS.md" in r.manifest().files, false);
});

test("init refuses a second run, an unknown tool and a directory that isn't there", (t) => {
  const r = repo(t);
  assert.equal(r.kit("init").code, 0);
  const again = r.kit("init");
  assert.equal(again.code, 2);
  assert.match(again.err, /already here.*planning-kit upgrade/);
  assert.equal(repo(t).kit("init", "--agents", "emacs").code, 2);
  assert.equal(repo(t).kit("init", "nowhere").code, 2);
  assert.equal(repo(t).kit("frobnicate").code, 2);
  assert.equal(repo(t).kit("init", "--colour").code, 2);
});

test("--dry-run writes nothing, --no-ci leaves the workflow out, --agents adds pointers", (t) => {
  const dry = repo(t);
  const plan = dry.kit("init", "--dry-run").out;
  assert.match(plan, /files would be written/);
  assert.deepEqual(readdirSync(dry.root), []);

  // It names every file, and an install then writes exactly those.
  const named = [...plan.matchAll(/^planning-kit: would write (.+)$/gm)].map((match) => match[1]);
  const done = repo(t);
  done.kit("init");
  const all = readdirSync(done.root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(done.root, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));
  assert.deepEqual(named.sort(), all.sort());

  const r = repo(t);
  r.kit("init", "--no-ci", "--agents", "aider,gemini");
  assert.ok(!r.exists(".github"));
  assert.match(r.read(".aider.conf.yml"), /^read: AGENTS\.md$/m);
  assert.deepEqual(JSON.parse(r.read(".gemini/settings.json")), { context: { fileName: ["AGENTS.md"] } });
  // Left out on purpose stays left out.
  assert.equal(r.kit("upgrade").code, 0);
  assert.ok(!r.exists(".github"));
});

test("init will not write through a symbolic link that leaves the repository", { skip: process.platform === "win32" }, (t) => {
  const r = repo(t);
  const outside = repo(t);
  symlinkSync(outside.root, path.join(r.root, "planning"));
  const result = r.kit("init");
  assert.equal(result.code, 2);
  assert.match(result.err, /would be written outside/);
  assert.deepEqual(readdirSync(outside.root), []);
});

test("upgrade replaces what you left alone, keeps what you changed, and respects a deletion", (t) => {
  const r = repo(t);
  r.kit("init");
  const manifest = r.manifest();

  // An older kit: these files had other content, and the manifest says so.
  const old = "# An older version of this file\n";
  for (const rel of ["planning/guides/testing.md", "planning/guides/review.md"]) {
    r.write(rel, old);
    manifest.files[rel] = sha256(old);
  }
  r.write("planning/guides/review.md", "# Review, the way we do it here\n"); // changed by the project
  rmSync(path.join(r.root, "planning/guides/profiles/game.md")); // deleted on purpose
  rmSync(path.join(r.root, "planning/guides/profiles/cli.md")); // not known to the older kit
  delete manifest.files["planning/guides/profiles/cli.md"];
  manifest.version = "0.0.9";
  r.write("planning/.kit.json", JSON.stringify(manifest));
  const status = r.read("planning/STATUS.md");
  const dated = "# Dated\n\n- [ ] 2027-09-24: iOS signing. Renew it in the developer portal.\n";
  r.write("planning/dated.md", dated);
  r.write("AGENTS.md", "# Ours now\n");

  assert.match(r.kit("upgrade", "--dry-run").out, /1 would be replaced, 1 would be added/);
  assert.equal(r.read("planning/guides/testing.md"), old);

  const result = r.kit("upgrade");
  assert.equal(result.code, 0, result.err);
  assert.match(result.out, /0\.0\.9 to \d+\.\d+\.\d+: 1 replaced, 1 added/);
  assert.match(r.read("planning/guides/testing.md"), /^# Testing/);
  assert.equal(r.read("planning/guides/review.md"), "# Review, the way we do it here\n");
  assert.match(r.read("planning/guides/review.md.new"), /^# Review/);
  assert.match(result.out, /you changed planning\/guides\/review\.md/);
  assert.ok(!r.exists("planning/guides/profiles/game.md"));
  assert.ok(r.exists("planning/guides/profiles/cli.md"));
  assert.equal(r.read("AGENTS.md"), "# Ours now\n");
  assert.equal(r.read("planning/STATUS.md"), status);
  assert.equal(r.read("planning/dated.md"), dated);
  assert.ok(!r.exists("planning/dated.md.new"));
  assert.notEqual(r.manifest().version, "0.0.9");
  // The older manifest had bare hashes. Those trip secret scanners, so they are written marked.
  for (const hash of Object.values(r.manifest().files)) if (hash !== null) assert.match(hash, /^sha256:[0-9a-f]{64}$/);

  // A second run has nothing left to do, and doesn't offer the same text again.
  rmSync(path.join(r.root, "planning/guides/review.md.new"));
  const again = r.kit("upgrade").out;
  assert.match(again, /0 replaced, 0 added/);
  assert.doesNotMatch(again, /you changed/);
  assert.ok(!r.exists("planning/guides/review.md.new"));
});

test("upgrade needs an install, and refuses a manifest that names files outside", (t) => {
  const bare = repo(t);
  assert.equal(bare.kit("upgrade").code, 2);
  const r = repo(t);
  r.kit("init");
  r.write("planning/.kit.json", JSON.stringify({ version: "0.0.1", files: { "../elsewhere.md": "abc" } }));
  const result = r.kit("upgrade");
  assert.equal(result.code, 2);
  assert.match(result.err, /is not a file of the kit/);
});

test("the kit's own planning folder passes the check it ships", () => {
  const own = fileURLToPath(new URL("../planning/plan.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [own, "check"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
});

test("init in a project with its own planning folder changes none of its files", (t) => {
  const log = Array.from({ length: 12 }, (_, i) => `- 2026-12-${String(24 - i).padStart(2, "0")}: Entry ${i}.`).join("\n");
  const mine = {
    "planning/README.md": "# How we plan\n",
    "planning/STATUS.md": `# STATUS\n\n## Now\n\n- Ours.\n\n## Next\n\n1. Ours.\n\n## Log\n\n${log}\n`,
    "planning/owner.md": "# Owner\n\n- [x] Finished.\n- [ ] Open.\n",
    "planning/phases/P1-build.md": "# P1\n\n## Build\n\n- [x] Finished.\n- [ ] Open.\n",
    "planning/decisions/INDEX.md": "# Our index, by hand\n",
    "planning/decisions/0001-use-postgres.md": "# 0001: Use Postgres\n\n**Status:** Accepted · 2026-11-02\n",
    "planning/decisions/0007-queue-in-postgres.md": "# 0007: Queue in Postgres\n\n**Status:** Accepted · 2026-11-03\n",
  };
  const r = repo(t, mine);
  const result = r.kit("init");
  assert.equal(result.code, 0, result.err);
  for (const [rel, text] of Object.entries(mine)) assert.equal(r.read(rel), text, rel);
  assert.match(r.read("planning/README.template.md"), /Where a fact goes/);
  // The kit's own record takes the next free number, and says so.
  assert.ok(!r.exists("planning/decisions/0001-project-memory-lives-in-planning-on-a-budget.md"));
  assert.match(r.read("planning/decisions/0008-project-memory-lives-in-planning-on-a-budget.md"), /^# 0008: Project memory/m);
  assert.match(r.read("planning/phases/P0-foundation.md"), /\*\*Decisions:\*\* 0008\./);

  // The hand-written index is replaced only when the owner's agent asks, and is kept.
  assert.equal(r.plan("adopt").code, 0);
  assert.equal(r.read("planning/archive/decisions/INDEX.md"), "# Our index, by hand\n");
  assert.match(r.read("planning/decisions/INDEX.md"), /Use Postgres[\s\S]*Queue in Postgres[\s\S]*0008/);
});
