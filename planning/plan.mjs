#!/usr/bin/env node
// @ts-check
/**
 * The kit's own planning folder uses the tool it ships, from `template/`, so the repository
 * holds one copy of it. In a project that installed the kit, this file is the tool itself.
 */
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { main, UsageError } from "../template/planning/plan.mjs";

try {
  process.exitCode = main(["--dir", path.dirname(fileURLToPath(import.meta.url)), ...process.argv.slice(2)]);
} catch (error) {
  if (!(error instanceof UsageError)) throw error;
  console.error(`planning: ${error.message}`);
  process.exitCode = 2;
}
