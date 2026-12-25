// @ts-check
import assert from "node:assert/strict";
import { cpSync, mkdirSync } from "node:fs";
import path from "node:path";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { main, parseArgs, UsageError, VERSION } from "../template/planning/plan.mjs";
import { project, runTool, TOOL } from "./helpers.mjs";

test("help, version and the bare command explain themselves", () => {
  assert.match(runTool(["help"]).out, /Usage: node planning\/plan\.mjs <command>/);
  assert.match(runTool([]).out, /Usage:/);
  assert.equal(runTool(["--version"]).out.trim(), VERSION);
});

test("mistakes in how it is called exit with 2 and say what was wrong", (t) => {
  const p = project(t);
  const unknown = p.run("chekc");
  assert.equal(unknown.code, 2);
  assert.match(unknown.err, /unknown command "chekc"\. Try: node planning\/plan\.mjs help/);
  assert.match(p.run("check", "--verbose").err, /unknown option --verbose/);
  assert.match(p.run("search", "x", "--limit").err, /--limit needs a value/);
  assert.match(runTool(["--dir", path.join(p.root, "nowhere"), "check"]).err, /no planning directory at/);
});

test("parseArgs separates words, values and switches", () => {
  const parsed = parseArgs(["adr", "Use", "Postgres", "--tags=data,infra", "--paths", "db/**", "--proposed", "-"]);
  assert.deepEqual(parsed.positional, ["adr", "Use", "Postgres", "-"]);
  assert.deepEqual(parsed.flags, { tags: "data,infra", paths: "db/**" });
  assert.deepEqual([...parsed.switches], ["proposed"]);
  assert.throws(() => parseArgs(["--nope"]), UsageError);
});

test("without --dir the tool works on the folder it is in", (t) => {
  const p = project(t);
  mkdirSync(p.dir, { recursive: true });
  cpSync(TOOL, path.join(p.dir, "plan.mjs"));
  const { spawnSync } = /** @type {typeof import("node:child_process")} */ (process.getBuiltinModule("node:child_process"));
  const result = spawnSync(process.execPath, ["planning/plan.mjs", "check"], { cwd: p.root, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /within budget/);
});

test("main can be called as a function and returns the exit code", (t) => {
  const p = project(t);
  const original = console.info;
  /** @type {string[]} */
  const printed = [];
  console.info = (/** @type {unknown[]} */ ...parts) => void printed.push(parts.join(" "));
  try {
    assert.equal(main(["--dir", p.dir, "check"]), 0);
  } finally {
    console.info = original;
  }
  assert.match(printed.join("\n"), /within budget/);
});

test("the version is the same in the tool, the package and the plugin", () => {
  const version = (/** @type {string} */ rel) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8")).version;
  const tool = runTool(["--version"]).out.trim();
  assert.deepEqual([version("../package.json"), version("../.claude-plugin/plugin.json")], [tool, tool]);
});
