// @ts-check
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  appendUnder,
  cut,
  fenceMask,
  findSection,
  globToRegExp,
  listItems,
  parseFrontMatter,
  slugify,
  wrap,
} from "../template/planning/plan.mjs";

/** @param {string} text */
const lines = (text) => text.split("\n");

test("fenceMask marks code blocks, fences included, and tells ``` from ~~~", () => {
  const doc = lines("a\n```sh\n- [x] not a task\n~~~\n```\nb\n~~~\n# not a heading\n~~~");
  assert.deepEqual(fenceMask(doc), [false, true, true, true, true, false, true, true, true]);
});

test("findSection matches a heading by its first words and stops at the next of its level", () => {
  const doc = lines("# T\n\n## Now\n\n- a\n\n### Detail\n\nx\n\n## Log (newest first)\n\n- b");
  assert.deepEqual(findSection(doc, "Now", fenceMask(doc)), { start: 2, end: 10 });
  assert.deepEqual(findSection(doc, "Log", fenceMask(doc)), { start: 10, end: 13 });
  assert.equal(findSection(doc, "Lo", fenceMask(doc)), null, "a prefix of a word is no match");
  assert.equal(findSection(doc, "Blocked", fenceMask(doc)), null);
});

test("findSection ignores headings inside code blocks", () => {
  const doc = lines("```\n## Log\n```\n\n## Log\n\n- a");
  assert.deepEqual(findSection(doc, "Log", fenceMask(doc)), { start: 4, end: 7 });
});

test("listItems keeps wrapped lines and nested items with their item", () => {
  const doc = lines("- [x] one\n      wrapped\n  - [ ] nested\n- [ ] two\n\ntext\n- three");
  const items = listItems(doc, 0, doc.length, fenceMask(doc));
  assert.deepEqual(
    items.map(({ start, end, checked }) => [start, end, checked]),
    [
      [0, 3, true],
      [3, 4, false],
      [6, 7, null],
    ],
  );
});

test("listItems does not let a blank line end an item whose text continues below it", () => {
  const doc = lines("- one\n\n  still one\n\n- two");
  const items = listItems(doc, 0, doc.length, fenceMask(doc));
  assert.deepEqual(items.map(({ start, end }) => [start, end]), [[0, 3], [4, 5]]);
});

test("cut closes the gap a removed block leaves and touches nothing else", () => {
  const doc = lines("# T\n\n\n## A\n\n- x\n\n## B\n\n- y");
  assert.deepEqual(cut(doc, [{ start: 5, end: 6 }]), lines("# T\n\n\n## A\n\n## B\n\n- y"));
  assert.deepEqual(cut(doc, [{ start: 9, end: 10 }]), lines("# T\n\n\n## A\n\n- x\n\n## B"));
  assert.deepEqual(cut(lines("- a\n- b\n- c"), [{ start: 0, end: 1 }, { start: 2, end: 3 }]), ["- b"]);
});

test("appendUnder adds to the end of a section, or makes the section", () => {
  const doc = lines("# A\n\n## Log\n\n- 1\n\n## Other\n\n- o");
  appendUnder(doc, "## Log", ["- 2"]);
  assert.deepEqual(doc, lines("# A\n\n## Log\n\n- 1\n- 2\n\n## Other\n\n- o"));
  appendUnder(doc, "## New", ["- n"]);
  assert.deepEqual(doc.slice(-4), ["", "## New", "", "- n"]);
  const empty = lines("# A\n\n## Log\n## Other");
  appendUnder(empty, "## Log", ["- 1"]);
  assert.deepEqual(empty, lines("# A\n\n## Log\n\n- 1\n\n## Other"));
});

test("parseFrontMatter reads scalars, inline lists and block lists", () => {
  const parsed = parseFrontMatter(
    lines('---\nstatus: accepted\ntags: [api, "data, raw"]\npaths:\n  - "src/**"\n  - docs/\nempty:\n---\n\n# T'),
  );
  assert.deepEqual(parsed?.data, {
    status: "accepted",
    tags: ["api", "data, raw"],
    paths: ["src/**", "docs/"],
    empty: [],
  });
  assert.equal(parsed?.end, 8);
  assert.deepEqual(parsed?.errors, []);
});

test("parseFrontMatter reports what it will not guess at", () => {
  assert.equal(parseFrontMatter(lines("# No front matter")), null);
  assert.match(parseFrontMatter(lines("---\nstatus: accepted"))?.errors[0] ?? "", /never closed/);
  assert.match(parseFrontMatter(lines("---\njust words\n---"))?.errors[0] ?? "", /line 2/);
  assert.match(parseFrontMatter(lines("---\ntags: [a, b\n---"))?.errors[0] ?? "", /doesn't close/);
});

test("wrap breaks on words and indents what follows the first line", () => {
  assert.deepEqual(wrap("- aaa bbb ccc ddd", 9, "  "), ["- aaa bbb", "  ccc ddd"]);
  assert.deepEqual(wrap("short", 80, "  "), ["short"]);
  assert.deepEqual(wrap("a verylongwordthatcannotbreak b", 10, ""), ["a", "verylongwordthatcannotbreak", "b"]);
});

test("globToRegExp handles *, **, ?, {a,b} and a trailing slash", () => {
  /** @param {string} glob @param {string} file */
  const match = (glob, file) => globToRegExp(glob).test(file);
  assert.ok(match("src/**", "src/a/b.ts"));
  assert.ok(match("src/", "src/a/b.ts"));
  assert.ok(match("**/*.sql", "db/migrations/001.sql"));
  assert.ok(match("**/*.sql", "001.sql"));
  assert.ok(match("apps/*/src/**/*.ts", "apps/api/src/users/list.ts"));
  assert.ok(match("file?.md", "file1.md"));
  assert.ok(!match("src/*", "src/a/b.ts"), "* stays inside one folder");
  assert.ok(!match("src/**", "lib/src/a.ts"));
  assert.ok(!match("a.b", "aXb"), "a dot is a dot");
  assert.ok(match("src/{lib,main}.rs", "src/lib.rs"));
  assert.ok(match("src/{lib,main}.rs", "src/main.rs"));
  assert.ok(match("{src/**,tests/*}.rs", "src/a/b.rs"));
  assert.ok(!match("src/{lib,main}.rs", "src/{lib,main}.rs"));
  assert.ok(match("{{name}}/x.md", "{{name}}/x.md"), "braces without a comma are a name");
});

test("slugify makes a file name from any title", () => {
  assert.equal(slugify("Sessions live in cookies, not localStorage"), "sessions-live-in-cookies-not-localstorage");
  assert.equal(slugify("Använd Postgres för köer"), "anvand-postgres-for-koer");
  assert.equal(slugify("!!!"), "decision");
  assert.ok(slugify("x".repeat(200)).length <= 60);
  assert.equal(
    slugify("Pushing a v2 tag is the release, and CI drafts the GitHub release"),
    "pushing-a-v2-tag-is-the-release-and-ci-drafts-the-github",
  );
});
