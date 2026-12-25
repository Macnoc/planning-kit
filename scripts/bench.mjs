#!/usr/bin/env node
// @ts-check
/**
 * bench: shows what a growing project costs to read at the start of a session.
 *
 * It installs the kit into a throwaway folder and plays a project forward: one session a
 * day, each with a log line, finished tasks, and now and then a decision, a question and
 * something for the owner. After every session it runs `tidy`, the way the kit asks. At a
 * few points it measures what every session reads and what the whole folder holds.
 *
 * The project is invented, so the numbers show the shape of the growth and not what your
 * project will measure. Tokens are estimated at four characters each.
 *
 * Usage: node scripts/bench.mjs [sessions]      (default 500)
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { init } from "../cli/planning-kit.mjs";
import { addDecision, addLog, addQuestion, check, createContext, stats, tidy } from "../template/planning/plan.mjs";

const sessions = Number(process.argv[2] ?? 500);
if (!Number.isInteger(sessions) || sessions < 1) {
  console.error("bench: give a number of sessions, like 500");
  process.exit(2);
}

const TAGS = ["api", "data", "auth", "ui", "infra", "process"];
const AREAS = ["billing", "search", "onboarding", "exports", "notifications", "audit log", "permissions", "imports"];
const root = mkdtempSync(path.join(os.tmpdir(), "planning-bench-"));
const planning = path.join(root, "planning");
const start = Date.UTC(2026, 0, 1);

/** @param {number} session */
const dateOf = (session) => new Date(start + session * 86_400_000).toISOString().slice(0, 10);
/** @param {string} rel */
const read = (rel) => readFileSync(path.join(planning, rel), "utf8");
/** @param {string} rel @param {string} text */
const write = (rel, text) => writeFileSync(path.join(planning, rel), text);
/** @template T @param {readonly T[]} list @param {number} i @returns {T} */
const pick = (list, i) => /** @type {T} */ (list[i % list.length]);

/** @type {{ sessions: number, decisions: number, statusLines: number, hot: number, all: number, checkMs: number }[]} */
const rows = [];
/** @param {number} session @param {number} decisions */
function measure(session, decisions) {
  const ctx = createContext(planning, dateOf(session));
  const before = performance.now();
  const { problems } = check(ctx);
  const checkMs = performance.now() - before;
  if (problems.length > 0) throw new Error(`check failed after ${session} sessions:\n${problems.join("\n")}`);
  const tiers = stats(ctx);
  rows.push({
    sessions: session,
    decisions,
    statusLines: read("STATUS.md").split("\n").length - 1,
    hot: tiers.hot.tokens,
    all: tiers.hot.tokens + tiers.warm.tokens + tiers.cold.tokens,
    checkMs,
  });
}

try {
  init(root, { date: dateOf(0), dryRun: false, ci: true, agents: [] });
  // The kickoff, done: the placeholders are filled in and the file is gone.
  rmSync(path.join(planning, "KICKOFF.md"));
  for (const file of [path.join(root, "AGENTS.md"), path.join(planning, "STATUS.md"), path.join(planning, "ROADMAP.md")]) {
    writeFileSync(file, readFileSync(file, "utf8").replaceAll("TODO(kickoff)", "Filled in"));
  }
  write("phases/P1-build.md", "# P1: Build\n\n**Goal:** the product, one area after another.\n**Done when:** every area is live.\n\n## Build\n");
  const points = new Set([0, 10, 50, 100, 250, 500, 1000, 2500, sessions].filter((n) => n <= sessions));
  let decisions = 1;
  measure(0, decisions);

  for (let session = 1; session <= sessions; session++) {
    const ctx = createContext(planning, dateOf(session));
    const area = pick(AREAS, session);

    // The work: two tasks appear, and the two from the session before are finished.
    const phase = read("phases/P1-build.md").replaceAll("- [ ]", "- [x]");
    write("phases/P1-build.md", `${phase}- [ ] ${area}: build the part planned in session ${session}\n- [ ] ${area}: verify it where it runs\n`);

    if (session % 3 === 0) {
      const supersedes = session % 30 === 0 ? [decisions - 5] : [];
      addDecision(ctx, `${area} session ${session} uses approach ${decisions + 1}`, {
        tags: [pick(TAGS, session), pick(TAGS, session + 1)],
        paths: [`src/${area.replace(" ", "-")}/**`],
        supersedes,
      }).changes.apply();
      decisions++;
    }
    if (session % 5 === 0) {
      write("questions.md", read("questions.md").replaceAll("- [ ]", "- [x]"));
      addQuestion(ctx, `Should ${area} be part of the free plan?`, { rec: "Yes, with a limit.", blocks: `the ${area} release` }).changes.apply();
    }
    if (session % 4 === 0) {
      const owner = read("owner.md").replaceAll("- [ ]", "- [x]");
      write("owner.md", owner.replace("## Now\n", `## Now\n\n- [ ] Approve the ${area} release from session ${session}\n`));
    }
    addLog(ctx, `Built the ${area} part from session ${session} and verified it (ADR ${String(decisions).padStart(4, "0")}, #${session}).`).apply();
    tidy(ctx).apply();
    if (points.has(session)) measure(session, decisions);
  }

  const n = (/** @type {number} */ value) => Math.round(value).toLocaleString("en-US");
  console.info("| Sessions | Decisions | STATUS lines | Read every session | Whole folder | Share read | `check` |");
  console.info("| -------: | --------: | -----------: | -----------------: | -----------: | ---------: | ------: |");
  for (const row of rows) {
    const share = ((100 * row.hot) / row.all).toFixed(1);
    console.info(
      `| ${n(row.sessions)} | ${n(row.decisions)} | ${row.statusLines} | ~${n(row.hot)} tokens | ~${n(row.all)} tokens | ${share}% | ${n(row.checkMs)} ms |`,
    );
  }
} finally {
  rmSync(root, { recursive: true, force: true });
}
