// @ts-check
import assert from "node:assert/strict";
import { test } from "node:test";
import { project } from "./helpers.mjs";

// The helpers run the tool on 2026-12-25.
const DATED = `# Dated

What ends on a date.

- [ ] 2027-09-24: iOS signing certificate. Renew it in the developer portal.
- [ ] 2027-01-08: Client secret for Sign in with Apple. Sign a new one with
      \`scripts/apple-secret\`, then set it in the host's settings.
- [ ] 2026-12-20: The debug endpoint is open. Remove the route.
- [x] 2026-12-26: Trial of the search service. Ended.
- [ ] 2026-12-25: The rate limiter is off for the import.
`;

test("due names what ends within two weeks or is late, the latest first", (t) => {
  const p = project(t, { "planning/dated.md": DATED });
  const { code, out } = p.run("due");
  assert.equal(code, 0);
  assert.deepEqual(out.trimEnd().split("\n"), [
    "planning: 3 due within 14 days or late. Renew or remove it, or tell the owner. Then tick the line",
    "  planning/dated.md:8  2026-12-20, 5 days ago: The debug endpoint is open. Remove the route.",
    "  planning/dated.md:10  2026-12-25, today: The rate limiter is off for the import.",
    "  planning/dated.md:6  2027-01-08, in 14 days: Client secret for Sign in with Apple. Sign a new one with `scripts/apple-secret`, then set it in the host's settings.",
  ]);
});

test("due looks as far ahead as it is told, and says when the next one is", (t) => {
  const p = project(t, { "planning/dated.md": "# Dated\n\n- [ ] 2027-09-24: iOS signing.\n" });
  assert.equal(p.run("due").out, "planning: nothing in planning/dated.md is due within 14 days. Next: 2027-09-24\n");
  assert.match(p.run("due", "--days", "300").out, /2027-09-24, in 273 days: iOS signing\./);
  for (const days of ["-1", "1.5", "soon", ""]) assert.equal(p.run("due", `--days=${days}`).code, 2, days);
});

test("due says how to begin when the file is missing, and what to do about a line without a date", (t) => {
  const none = project(t).run("due");
  assert.equal(none.code, 0);
  assert.match(none.out, /there is no planning\/dated\.md\. .+ "- \[ \] 2027-03-01: what ends/);
  const p = project(t, { "planning/dated.md": "# Dated\n\n- [ ] The trial ends in March.\n- [ ] 2027-02-30: No such day.\n" });
  const { out } = p.run("due");
  assert.match(out, /dated\.md:3 {2}no date, so nothing will remind of it: The trial ends in March\./);
  assert.match(out, /dated\.md:4 {2}no date/);
});

test("check notes what is due, and a date that passes never fails a build", (t) => {
  const p = project(t, { "planning/dated.md": `${DATED}- [ ] The trial ends in March.\n` });
  const { code, out } = p.run("check");
  assert.equal(code, 0);
  assert.match(out, /dated\.md: 3 due within 14 days or late, 1 without a date\. Run: node planning\/plan\.mjs due/);
  const quiet = project(t, { "planning/dated.md": "# Dated\n\n- [ ] 2027-09-24: iOS signing.\n" });
  assert.doesNotMatch(quiet.run("check").out, /dated\.md:/);
});

test("tidy archives a line that is ticked and leaves the rest as it was", (t) => {
  const p = project(t, { "planning/dated.md": DATED });
  assert.match(p.run("tidy").out, /dated\.md: 1 ticked item moved to archive\/2026-12\.md/);
  assert.equal(p.read("planning/dated.md"), DATED.replace(/^- \[x\].*\n/m, ""));
  assert.match(p.read("planning/archive/2026-12.md"), /## Dated, done\n\n- \[x\] 2026-12-26: Trial of the search service\. Ended\./);
  assert.match(p.run("tidy").out, /nothing to do/);
});

test("a key in the list is found like in any other planning file", (t) => {
  const p = project(t, { "planning/dated.md": `# Dated\n\n- [ ] 2027-01-08: sk_live_${"a1B2".repeat(6)}\n` });
  assert.match(p.run("check").err, /dated\.md:3: looks like a Stripe live key/);
});
