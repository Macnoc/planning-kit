// @ts-check
/**
 * Test helpers: a throwaway project on disk and a way to run the tool against it, the same
 * way a person or CI would.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const TOOL = fileURLToPath(new URL("../template/planning/plan.mjs", import.meta.url));
export const TODAY = "2026-12-25";

export const STATUS = `# STATUS

## Now

- Building the first version.

## Next

1. Ship it.

## Log

- 2026-12-24: Planning set up.
`;

/** @param {string} date @param {string} [text] */
export const logLine = (date, text = "Something changed.") => `- ${date}: ${text}`;

/** A STATUS file whose log holds the given entries, newest first. @param {string[]} entries */
export const statusWith = (entries) => `${STATUS.split("## Log")[0]}## Log\n\n${entries.join("\n")}\n`;

/**
 * @param {string} id  For example "0001".
 * @param {string} title
 * @param {Record<string, string>} [front]  Front matter lines beyond status and date.
 */
export function adr(id, title, front = {}) {
  const fields = { status: "accepted", date: "2026-12-01", ...front };
  const lines = Object.entries(fields).map(([key, value]) => `${key}: ${value}`);
  return `---\n${lines.join("\n")}\n---\n\n# ${id}: ${title}\n\n## Decision\n\nWe do it this way.\n`;
}

/**
 * Makes a project in a temporary folder. Files are given by path from the repository root;
 * null leaves out one of the defaults.
 * @param {import("node:test").TestContext} t
 * @param {Record<string, string | null>} [files]
 */
export function project(t, files = {}) {
  const root = mkdtempSync(path.join(os.tmpdir(), "plan-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  /** @param {string} rel @param {string} text */
  const write = (rel, text) => {
    const file = path.join(root, rel);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  const defaults = { "AGENTS.md": "# Agents\n\nRead planning/STATUS.md first.\n", "planning/STATUS.md": STATUS };
  for (const [rel, text] of Object.entries({ ...defaults, ...files })) {
    if (text !== null) write(rel, text);
  }
  mkdirSync(path.join(root, "planning"), { recursive: true });
  return {
    root,
    dir: path.join(root, "planning"),
    write,
    /** @param {string} rel */
    read: (rel) => readFileSync(path.join(root, rel), "utf8"),
    /** @param {string} rel */
    exists: (rel) => existsSync(path.join(root, rel)),
    /** @param {...string} args */
    run: (...args) => runTool(["--dir", path.join(root, "planning"), "--date", TODAY, ...args]),
  };
}

/** @param {string[]} args @param {string} [input] */
export function runTool(args, input) {
  const result = spawnSync(process.execPath, [TOOL, ...args], { encoding: "utf8", input });
  return { code: result.status, out: result.stdout, err: result.stderr };
}
