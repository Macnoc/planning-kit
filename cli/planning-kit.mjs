#!/usr/bin/env node
// @ts-check
/**
 * planning-kit: puts the kit's templates into a repository, and later upgrades the files
 * the kit owns without touching the ones the project has made its own.
 *
 * It never overwrites a file. It writes only inside the target directory, uses no network
 * and starts no process. What it installs is plain files, so everything it does can also be
 * done by copying the `template/` folder by hand.
 */
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { Changes, check, createContext, rebuildIndexes, UsageError, VERSION } from "../template/planning/plan.mjs";

const TEMPLATE = fileURLToPath(new URL("../template/", import.meta.url));
const MANIFEST = "planning/.kit.json";

/**
 * Files the project owns from the moment they are written. An upgrade never looks at them.
 * Everything else in the template belongs to the kit and is upgraded while it is unmodified.
 */
const PROJECT_OWNED = [
  /^AGENTS\.md$/,
  /^CLAUDE\.md$/,
  /^planning\/(STATUS|ROADMAP|owner|questions|dated)\.md$/,
  /^planning\/plan\.config\.json$/,
  /^planning\/KICKOFF\.md$/,
  /^planning\/phases\/P0-foundation\.md$/,
  /^planning\/decisions\/\d{4}-/,
];

/** Template files in which `{{date}}` stands for the day of the install. */
const DATED = [/^planning\/STATUS\.md$/, /^planning\/decisions\/0001-/];

/**
 * Pointer files for tools that don't read AGENTS.md by themselves. Each one only names
 * AGENTS.md, so the instructions still have one home.
 * @type {Record<string, { file: string, text: string }>}
 */
const POINTERS = {
  aider: { file: ".aider.conf.yml", text: "# Aider reads the project's instructions from AGENTS.md.\nread: AGENTS.md\n" },
  gemini: { file: ".gemini/settings.json", text: `${JSON.stringify({ context: { fileName: ["AGENTS.md"] } }, null, 2)}\n` },
};

const HELP = `planning-kit ${VERSION}

Usage
  planning-kit init [dir] [--agents aider,gemini] [--no-ci] [--dry-run]
  planning-kit upgrade [dir] [--dry-run]

init      Adds AGENTS.md, CLAUDE.md and planning/ to the repository at dir (default: here).
          It never overwrites: a file that is already there is left alone and reported.
upgrade   Replaces the kit's own files (the tool, the guides, the templates) that you have
          not changed. A file you changed stays, and the new version lands beside it as
          <name>.new. A file you deleted stays deleted.

--agents  Also write pointer files for tools that don't read AGENTS.md by themselves.
--no-ci   Leave out .github/workflows/planning.yml.
--date    Use this date for today (YYYY-MM-DD).
`;

/** @param {string | Buffer} content */
const sha256 = (content) => createHash("sha256").update(content).digest("hex");

/** The template's files as paths in the installed repository, in a stable order. */
function templateFiles() {
  /** @type {Map<string, string>} */
  const files = new Map();
  /** @param {string} dir */
  const walk = (dir) => {
    for (const entry of readdirSync(path.join(TEMPLATE, dir), { withFileTypes: true })) {
      const rel = path.posix.join(dir, entry.name);
      if (entry.isDirectory()) walk(rel);
      // npm leaves some dot-paths out of a package, so the template spells them "dot-".
      else if (entry.isFile()) files.set(rel.replace(/(^|\/)dot-/g, "$1."), path.join(TEMPLATE, rel));
    }
  };
  walk("");
  return new Map([...files].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

/** The kit's own first decision, whatever number it gets. */
const KIT_DECISION = /^(\d{4})(-project-memory-lives-in-planning-on-a-budget\.md)$/;

/**
 * The number for the kit's own decision: 0001, or the next free one in a project that
 * already has numbered records. null when the project has this record already.
 * @param {string} root
 */
function kitDecisionNumber(root) {
  const dir = path.join(root, "planning/decisions");
  const names = existsSync(dir) ? readdirSync(dir) : [];
  if (names.some((name) => KIT_DECISION.test(name))) return null;
  const numbers = names.map((name) => Number(/^(\d{4})-.*\.md$/.exec(name)?.[1] ?? 0));
  return String(Math.max(0, ...numbers) + 1).padStart(4, "0");
}

/** @param {string} rel @param {string} date */
function templateText(rel, date) {
  const source = templateFiles().get(rel);
  if (source === undefined) throw new Error(`no template for ${rel}`);
  const text = readFileSync(source, "utf8");
  return DATED.some((pattern) => pattern.test(rel)) ? text.replaceAll("{{date}}", date) : text;
}

/** True when something is at the path, also a link that points nowhere. @param {string} file */
function present(file) {
  try {
    lstatSync(file);
    return true;
  } catch {
    return false;
  }
}

/**
 * Writes a file below root, and refuses a path that a symbolic link would take elsewhere.
 * A new file must not exist yet. Replacing is for a file the caller has just read.
 * @param {string} root @param {string} rel @param {string} text
 * @param {"new" | "replace"} [mode]
 */
function writeInside(root, rel, text, mode = "new") {
  const file = path.join(root, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  const inside = path.relative(realpathSync(root), realpathSync(path.dirname(file)));
  if (inside.startsWith("..") || path.isAbsolute(inside)) {
    throw new UsageError(`${rel} would be written outside ${root}. Is a folder on the way a symbolic link?`);
  }
  if (mode === "replace" && lstatSync(file, { throwIfNoEntry: false })?.isFile() === false) {
    throw new UsageError(`${rel} is not a regular file, so it was left alone`);
  }
  writeFileSync(file, text, { flag: mode === "new" ? "wx" : "w" });
}

/**
 * @typedef {object} Manifest
 * @property {string} kit
 * @property {string} version
 * @property {Record<string, string | null>} files  Every kit-owned file the installed version
 *   knew, with the hash it had as installed. null: known, and not written by the kit, because
 *   the project had its own or chose to leave it out.
 */

/**
 * Stands before each hash in the file. Secret scanners take a bare hash beside a name with
 * "api" or "auth" in it (`backend-api.md`) for a leaked key, and fail the project's CI.
 */
const HASH_PREFIX = "sha256:";

/** @param {string} root @returns {Manifest | null} */
function readManifest(root) {
  const file = path.join(root, MANIFEST);
  if (!existsSync(file)) return null;
  /** @type {unknown} */
  let raw;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    throw new UsageError(`${MANIFEST} is not valid JSON`);
  }
  if (typeof raw !== "object" || raw === null) throw new UsageError(`${MANIFEST} must hold a JSON object`);
  const { version, files } = /** @type {Record<string, unknown>} */ (raw);
  if (typeof version !== "string" || typeof files !== "object" || files === null) {
    throw new UsageError(`${MANIFEST} has no version or no files`);
  }
  /** @type {Record<string, string | null>} */
  const hashes = {};
  for (const [rel, hash] of Object.entries(files)) {
    // The manifest is a file in the repository, so its paths are checked like any input.
    const unsafe = path.posix.normalize(rel) !== rel || rel.startsWith("../") || path.isAbsolute(rel);
    if ((typeof hash !== "string" && hash !== null) || unsafe) throw new UsageError(`${MANIFEST}: "${rel}" is not a file of the kit`);
    // 0.1.0 wrote the bare hash.
    hashes[rel] = hash === null ? null : hash.replace(HASH_PREFIX, "");
  }
  return { kit: "planning-kit", version, files: hashes };
}

/** @param {Manifest} manifest */
function manifestText(manifest) {
  const files = Object.fromEntries(
    Object.entries(manifest.files)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([rel, hash]) => [rel, hash === null ? null : `${HASH_PREFIX}${hash}`]),
  );
  return `${JSON.stringify({ kit: manifest.kit, version: manifest.version, files }, null, 2)}\n`;
}

/**
 * @typedef {object} Options
 * @property {string} date
 * @property {boolean} dryRun
 * @property {boolean} ci
 * @property {string[]} agents
 */

/**
 * @param {string} root @param {Options} options
 * @returns {{ written: string[], kept: string[], notes: string[] }}
 */
export function init(root, options) {
  if (!existsSync(root)) throw new UsageError(`no directory at ${root}`);
  if (present(path.join(root, MANIFEST)) || present(path.join(root, "planning/plan.mjs"))) {
    throw new UsageError("the kit is already here. To get a newer version: planning-kit upgrade");
  }
  for (const agent of options.agents) {
    if (!(agent in POINTERS)) throw new UsageError(`--agents knows ${Object.keys(POINTERS).join(" and ")}, not "${agent}"`);
  }

  /** @type {string[]} */
  const written = [];
  /** @type {string[]} */
  const kept = [];
  /** @type {string[]} */
  const notes = [];
  /** @type {Manifest} */
  const manifest = { kit: "planning-kit", version: VERSION, files: {} };

  /** @param {string} rel @param {string} text */
  const add = (rel, text) => {
    if (present(path.join(root, rel))) return kept.push(rel);
    if (!options.dryRun) writeInside(root, rel, text);
    return written.push(rel);
  };

  const number = kitDecisionNumber(root);
  const hasIndex = present(path.join(root, "planning/decisions/INDEX.md"));

  for (const source of templateFiles().keys()) {
    const isDecision = source.startsWith("planning/decisions/0001-");
    if (isDecision && number === null) continue;
    const rel = isDecision && number !== null ? source.replace("/0001-", `/${number}-`) : source;
    const owned = !PROJECT_OWNED.some((pattern) => pattern.test(rel));
    if (!options.ci && rel.startsWith(".github/")) {
      manifest.files[rel] = null;
      continue;
    }
    // Three project-owned files name the kit's decision by its number.
    const plain = templateText(source, options.date);
    const text = owned || rel === "AGENTS.md" || number === null ? plain : plain.replace(/\b0001\b/g, number);
    const before = written.length;
    add(rel, text);
    const wrote = written.length > before;
    if (owned) manifest.files[rel] = wrote ? sha256(text) : null;
    if (!wrote && rel === "AGENTS.md") {
      // The project's own instructions win. The kickoff merges the two.
      add("planning/AGENTS.template.md", text);
      notes.push("AGENTS.md was already here. The kit's version is in planning/AGENTS.template.md, and the kickoff merges them");
    }
    if (!wrote && rel === "planning/README.md") {
      // The other files point to this one for the map and for where a fact goes.
      add("planning/README.template.md", text);
      notes.push("planning/README.md was already here. The kit's version is in planning/README.template.md, and the kickoff merges them");
    }
    if (!wrote && rel === "CLAUDE.md") {
      notes.push("CLAUDE.md was already here. The kickoff moves what it says into AGENTS.md and leaves the line @AGENTS.md");
    }
  }
  for (const agent of options.agents) {
    const pointer = POINTERS[agent];
    if (pointer) add(pointer.file, pointer.text);
  }

  written.push(MANIFEST);
  if (!hasIndex) written.push("planning/decisions/INDEX.md");
  if (!options.dryRun) {
    writeInside(root, MANIFEST, manifestText(manifest));
    // An index to start from, so the first check of a new folder passes. Nothing else is
    // tidied here: what is already in the project is the project's to move.
    if (!hasIndex) {
      const changes = new Changes(createContext(path.join(root, "planning"), options.date));
      rebuildIndexes(changes.ctx, changes);
      changes.apply();
    }
  }
  return { written, kept, notes };
}

/**
 * @param {string} root @param {Options} options
 * @returns {{ replaced: string[], added: string[], conflicts: string[], from: string }}
 */
export function upgrade(root, options) {
  const manifest = readManifest(root);
  if (manifest === null) throw new UsageError(`no ${MANIFEST} here. To install the kit: planning-kit init`);

  /** @type {string[]} */
  const replaced = [];
  /** @type {string[]} */
  const added = [];
  /** @type {string[]} */
  const conflicts = [];
  /** @type {Manifest} */
  const next = { kit: "planning-kit", version: VERSION, files: { ...manifest.files } };

  for (const rel of templateFiles().keys()) {
    if (PROJECT_OWNED.some((pattern) => pattern.test(rel))) continue;
    const text = templateText(rel, options.date);
    const file = path.join(root, rel);
    const installed = manifest.files[rel];

    if (!present(file)) {
      // Deleted or left out on purpose (a profile that doesn't fit, the CI workflow) stays
      // away. A file the installed version did not know is new and is added.
      if (installed !== undefined) continue;
      if (!options.dryRun) writeInside(root, rel, text);
      next.files[rel] = sha256(text);
      added.push(rel);
      continue;
    }
    if (lstatSync(file).isSymbolicLink()) {
      conflicts.push(rel);
      continue;
    }
    const current = sha256(readFileSync(file));
    if (current === sha256(text)) {
      next.files[rel] = current;
    } else if (current === installed) {
      if (!options.dryRun) writeInside(root, rel, text, "replace");
      next.files[rel] = sha256(text);
      replaced.push(rel);
    } else if (installed !== sha256(text)) {
      // Changed by the project, or never recorded: the project's version stays. The hash of
      // what was offered is recorded, so the same text is not offered again next time.
      if (!options.dryRun) writeInside(root, `${rel}.new`, text, "replace");
      next.files[rel] = sha256(text);
      conflicts.push(rel);
    }
  }
  if (!options.dryRun) writeInside(root, MANIFEST, manifestText(next), "replace");
  return { replaced, added, conflicts, from: manifest.version };
}

/** @param {readonly string[]} argv @returns {number} */
export function main(argv) {
  /** @type {string[]} */
  const positional = [];
  /** @type {Options} */
  const options = { date: "", dryRun: false, ci: true, agents: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] ?? "";
    /** @param {string} flag */
    const value = (flag) => {
      const inline = arg.startsWith(`${flag}=`) ? arg.slice(flag.length + 1) : argv[++i];
      if (inline === undefined || inline === "") throw new UsageError(`${flag} needs a value`);
      return inline;
    };
    if (arg === "--help" || arg === "-h") positional.unshift("help");
    else if (arg === "--version" || arg === "-v") positional.unshift("version");
    else if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--no-ci") options.ci = false;
    else if (arg === "--date" || arg.startsWith("--date=")) options.date = value("--date");
    else if (arg === "--agents" || arg.startsWith("--agents=")) {
      options.agents = value("--agents").split(",").map((name) => name.trim().toLowerCase()).filter(Boolean);
    } else if (arg.startsWith("-")) throw new UsageError(`unknown option ${arg}. Try: planning-kit help`);
    else positional.push(arg);
  }
  const [command, dir, ...rest] = positional;
  if (command === "version") {
    console.info(VERSION);
    return 0;
  }
  if (command === undefined || command === "help") {
    console.info(HELP);
    return 0;
  }
  if (rest.length > 0) throw new UsageError(`unexpected "${rest[0]}". Try: planning-kit help`);
  const root = path.resolve(dir ?? ".");
  if (options.date === "") {
    const now = new Date();
    const two = (/** @type {number} */ n) => String(n).padStart(2, "0");
    options.date = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(options.date)) throw new UsageError(`"${options.date}" is not a date (YYYY-MM-DD)`);
  const would = options.dryRun ? "would be " : "";

  if (command === "init") {
    const { written, kept, notes } = init(root, options);
    console.info(`planning-kit: ${written.length} files ${would}written to ${root}`);
    // The names are for deciding. After an install, `git status` shows them.
    if (options.dryRun) for (const rel of written) console.info(`planning-kit: would write ${rel}`);
    for (const rel of kept) console.info(`planning-kit: kept your ${rel}`);
    for (const note of notes) console.info(`planning-kit: ${note}`);
    if (options.dryRun) return 0;
    const { problems } = check(createContext(path.join(root, "planning"), options.date));
    for (const problem of problems) console.info(`planning-kit: to look at: ${problem}`);
    console.info("\nNext: open your coding agent in this repository and tell it:\n\n  Read planning/KICKOFF.md and follow it.\n");
    return 0;
  }
  if (command === "upgrade") {
    const { replaced, added, conflicts, from } = upgrade(root, options);
    console.info(`planning-kit: ${from} to ${VERSION}: ${replaced.length} ${would}replaced, ${added.length} ${would}added`);
    for (const rel of [...replaced, ...added]) console.info(`planning-kit: ${rel}`);
    for (const rel of conflicts) console.info(`planning-kit: you changed ${rel}. Yours stays, and the kit's version is ${would}in ${rel}.new`);
    if (!options.dryRun) console.info("planning-kit: now run: node planning/plan.mjs tidy && node planning/plan.mjs check");
    return 0;
  }
  throw new UsageError(`unknown command "${command}". Try: planning-kit help`);
}

/** True when this file is the program being run, not a module someone imported. */
function isEntryPoint() {
  const script = process.argv[1];
  if (script === undefined) return false;
  try {
    return realpathSync(script) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    if (!(error instanceof UsageError)) throw error;
    console.error(`planning-kit: ${error.message}`);
    process.exitCode = 2;
  }
}
