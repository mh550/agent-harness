// lib/backlog.mjs: the retro backlog's statuses, its merge of proposals, its listing order and a row's trigger.   node --test tests/unit/backlog.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { STATUSES, orderRows, mergeProposals, MEASURES, validateTrigger, triggerText, setTrigger, setStatus, formatRows, parseRows,
  importRows } from "../../lib/backlog.mjs";

// was the tail of tests/checks/backlog-cli.sh's import check, whose name is the CLI's (decisions/2026-11-03-unit-tier)
test("backlog.mjs: STATUSES in order, mergeProposals adds a new id, orderRows of none is empty", () => {
  assert.equal(STATUSES.join(), "proposed,specced,queued,merged,dropped");
  assert.equal(mergeProposals([], [{ id: "a", title: "t" }], "r", "d").rows.length, 1);
  assert.equal(orderRows([]).length, 0);
});

// ---- T1-01: a trigger on a row (docs/specs/2026-12-02-backlog-triggers.md §T1-01) ----

const SIX = "full_suite_runs_per_session, fix_rounds_opened, fix_rounds_unfixed, fix_rounds_unfixed_share, verify_fail_rate, first_attempt_pass_rate";
const T = (o = {}) => ({ measure: "full_suite_runs_per_session", op: "above", bound: 0.2, window: { kind: "in", k: 2, n: 3 }, ...o });
const why = (t, d = "2026-12-02") => { const v = validateTrigger(t, d); assert.equal(v.ok, false, JSON.stringify(t)); assert.ok(!v.why.includes("\n")); return v.why; };
// tests/checks/backlog-cli.sh's four.jsonl, bb-once: the eight keys a row has today
const BB = '{"id":"bb-once","title":"b","first_seen":{"run":"r1","date":"2026-10-01"},"runs_seen":["r1"],"status":"proposed","spec":null,"pr":null,"note":null}';
const DD = '{"id":"dd-queued","title":"d","first_seen":{"run":"r1","date":"2026-10-01"},"runs_seen":["r1"],"status":"specced","spec":"x","pr":null,"note":null}';

test("backlog trigger: validateTrigger refuses a measure outside the six, a share above 1, k over n, a pooled ledger rate, a bad date", () => {
  assert.equal(MEASURES.map(m => m.name).join(", "), SIX);
  assert.equal(why(T({ measure: "x" })), `unknown measure x: one of ${SIX}`);
  assert.match(why(T({ measure: "fix_rounds_unfixed_share", bound: 1.5 })), /bound 1\.5/);
  assert.match(why(T({ window: { kind: "in", k: 3, n: 2 } })), /k 3 is above n 2/);
  assert.equal(why(T({ measure: "verify_fail_rate", bound: 0.5, window: { kind: "over", n: 5, min: 2 } })), "verify_fail_rate has no counts to pool: use --in");
  assert.match(why(T({ since: "2026-13-40" })), /since 2026-13-40/);
  for (const t of [T({ op: ">" }), T({ bound: -1 }), T({ bound: "0.2" }), T({ window: { kind: "in", k: 1, n: 21 } }),
    T({ window: { kind: "in", k: 1 } }), T({ window: { kind: "in", k: 1, n: 2, min: 1 } }), T({ window: { kind: "over", n: 5, min: 0 } }), T({ window: { kind: "constructor", k: 1, n: 2 } }),
    T({ project: "a b" }), T({ extra: 1 })]) why(t);
  const v = validateTrigger(T(), "2026-12-02");
  assert.equal(JSON.stringify(v), JSON.stringify({ ok: true, trigger: { measure: "full_suite_runs_per_session", op: "above", bound: 0.2,
    window: { kind: "in", k: 2, n: 3 }, project: null, since: "2026-12-02", set: "2026-12-02" } }));
  const p = validateTrigger(T({ measure: "fix_rounds_unfixed_share", op: "at-least", bound: 0.3, window: { kind: "over", n: 20, min: 5 }, project: "agent-harness", since: "2026-11-05" }), "2026-12-02");
  assert.equal(p.ok, true);
  assert.deepEqual([p.trigger.project, p.trigger.since, p.trigger.set], ["agent-harness", "2026-11-05", "2026-12-02"]);
  assert.match(triggerText(v.trigger), /^full_suite_runs_per_session above 0\.2 in 2 of the last 3 runs/);
  assert.match(triggerText(p.trigger), /^fix_rounds_unfixed_share at-least 0\.3 pooled over the last 20 runs/);
  assert.ok(!triggerText(p.trigger).includes(" · "), "the listing joins fields with ' · '");
});

test("backlog trigger: setTrigger sets on a proposed row and drops read and due, refuses an unknown id or a specced row, clears; a row without one keeps today's bytes", () => {
  const rows = parseRows(`${BB}\n${DD}\n`);
  rows[0].read = { run: "r0" }; rows[0].due = { since: "2026-11-01" };
  const set = setTrigger(rows, "bb-once", T(), "2026-12-02");
  assert.equal(set[0].trigger.measure, "full_suite_runs_per_session");
  assert.ok(!("read" in set[0]) && !("due" in set[0]));
  assert.throws(() => setTrigger(rows, "no-such", T(), "2026-12-02"), /^Error: unknown id no-such$/);
  assert.throws(() => setTrigger(rows, "dd-queued", T(), "2026-12-02"), /^Error: dd-queued is specced: a trigger waits on a proposed item$/);
  assert.throws(() => setTrigger(rows, "bb-once", T({ measure: "x" }), "2026-12-02"), /unknown measure x/);
  assert.equal(formatRows(set).split("\n")[0], BB.slice(0, -1) + `,"trigger":${JSON.stringify(set[0].trigger)}}`, "the three keys follow the eight");
  // setStatus keeps the three keys
  const kept = setStatus([{ ...set[0], read: { run: "r1" }, due: { since: "d" } }], "bb-once", "specced", { spec: "s.md" })[0];
  assert.deepEqual(Object.keys(kept).filter(k => ["trigger", "read", "due"].includes(k)), ["trigger", "read", "due"]);
  const cleared = setTrigger([{ ...set[0], read: { run: "r1" }, due: { since: "d" } }, rows[1]], "bb-once", null, "2026-12-02");
  assert.equal(formatRows(cleared), `${BB}\n${DD}\n`, "--clear removes trigger, read and due: the row is today's bytes");
  assert.equal(formatRows(parseRows(`${BB}\n`)), `${BB}\n`);
  const dir = mkdtempSync(join(tmpdir(), "bk-")), st = join(dir, "s.jsonl");
  writeFileSync(st, formatRows(cleared));
  assert.equal(execFileSync("node", [new URL("../../lib/backlog.mjs", import.meta.url).pathname, "list", st, "--jsonl"], { encoding: "utf8" }), `${BB}\n${DD}\n`);
});

test("backlog trigger: importRows carries a trigger, replaces a differing one and clears read and due, keeps one the row lacks, fails whole on a bad one, drops read and due", () => {
  const D = "2026-12-02", rows = parseRows(`${BB}\n`);
  const nw = { id: "new-one", title: "n", status: "proposed", trigger: T(), read: { run: "x" }, due: { since: "x" } };
  const a = importRows(rows, [nw], D);
  const n1 = a.rows.find(r => r.id === "new-one");
  assert.equal(n1.trigger.since, D);
  assert.ok(!("read" in n1) && !("due" in n1), "an incoming read or due is dropped");
  assert.deepEqual([a.added, a.updated], [1, 0]);
  const withDue = a.rows.map(r => r.id === "new-one" ? { ...r, read: { run: "r9" }, due: { since: "2026-12-01" } } : r);
  const same = importRows(withDue, [{ id: "new-one", status: "proposed", trigger: T() }], "2026-12-09").rows.find(r => r.id === "new-one");
  assert.equal(JSON.stringify(same), JSON.stringify(withDue.find(r => r.id === "new-one")), "the same trigger again keeps the row and its due");
  const kept = importRows(withDue, [{ id: "new-one", status: "proposed", read: { run: "zz" } }], D).rows.find(r => r.id === "new-one");
  assert.deepEqual([kept.trigger.bound, kept.read.run, kept.due.since], [0.2, "r9", "2026-12-01"], "no incoming trigger keeps its own");
  const repl = importRows(withDue, [{ id: "new-one", status: "proposed", trigger: T({ bound: 0.3 }) }], D).rows.find(r => r.id === "new-one");
  assert.equal(repl.trigger.bound, 0.3);
  assert.ok(!("read" in repl) && !("due" in repl), "a differing trigger clears read and due");
  const before = JSON.stringify(withDue);
  assert.throws(() => importRows(withDue, [{ id: "bb-once", status: "proposed" }, { id: "bad-one", title: "b", status: "proposed", trigger: T({ measure: "x" }) }], D),
    /^Error: row 2 \(bad-one\): unknown measure x: one of /);
  assert.equal(JSON.stringify(withDue), before, "the rows untouched");
  assert.equal(formatRows(importRows(rows, [{ id: "bb-once", status: "proposed" }], D).rows), `${BB}\n`, "a row without a trigger stays today's bytes");
  const dir = mkdtempSync(join(tmpdir(), "bk-")), st = join(dir, "s.jsonl"), inc = join(dir, "i.jsonl");
  writeFileSync(st, `${BB}\n`); writeFileSync(inc, `${JSON.stringify(nw)}\n${JSON.stringify({ id: "bb-once", status: "proposed" })}\n`);
  assert.equal(execFileSync("node", [new URL("../../lib/backlog.mjs", import.meta.url).pathname, "import", st, inc], { encoding: "utf8" }), "backlog: imported 2 rows (1 new, 1 updated)\n");
});
