// lib/backlog.mjs: the retro backlog's statuses, its merge of proposals, its listing order and a row's trigger.   node --test tests/unit/backlog.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { STATUSES, orderRows, mergeProposals, MEASURES, validateTrigger, triggerText, setTrigger, setStatus, formatRows, parseRows,
  importRows, measuresOf, evaluate, evalNotes, listLines, dueLines, withDue as noteWithDue } from "../../lib/backlog.mjs";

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
    T({ project: "a b" }), T({ extra: 1 }), T({ bound: 0.33333 })]) why(t);
  assert.equal(why(T({ bound: 0.20001 })), "bound 0.20001 has more than four decimals (values are compared at four)");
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

// ---- T1-02: the evaluation (docs/specs/2026-12-02-backlog-triggers.md §T1-02) ----

const BIN = new URL("../../lib/backlog.mjs", import.meta.url).pathname;
const SUM = (o = {}) => ({ suite_runs: { sessions: 4, full: 1, fast: 3, full_per_session: 0.3 }, fix_rounds: { opened: 5, fixed: 3 }, ...o });
const LROW = (o = {}) => ({ run: "r", project: "p", verify_fail_rate: 0.1, first_attempt_pass_rate: 0.75, ...o });
const nul = (ms, names) => names.every(n => ms[n] === null);

test("backlog evaluate: measuresOf gives the six, the suite figure from the counts, no value for a missing row, 0 sessions, 0 opened, a null rate or no summary", () => {
  const m = measuresOf(LROW(), SUM());
  assert.equal(Object.keys(m).join(", "), SIX);
  assert.deepEqual(m.full_suite_runs_per_session, { value: 0.25, num: 1, den: 4 }, "1 in 4 is 0.25, not the rounded 0.3");
  assert.equal(m.fix_rounds_opened.value, 5);
  assert.equal(m.fix_rounds_unfixed.value, 2);
  assert.deepEqual(m.fix_rounds_unfixed_share, { value: 0.4, num: 2, den: 5 });
  assert.deepEqual([m.verify_fail_rate.value, m.first_attempt_pass_rate.value], [0.1, 0.75]);
  assert.equal(measuresOf(LROW(), SUM({ suite_runs: undefined })).full_suite_runs_per_session, null);
  assert.equal(measuresOf(LROW(), SUM({ suite_runs: { sessions: 0, full: 0 } })).full_suite_runs_per_session, null);
  const z = measuresOf(LROW(), SUM({ fix_rounds: { opened: 0, fixed: 0 } }));
  assert.equal(z.fix_rounds_unfixed_share, null);
  assert.deepEqual([z.fix_rounds_opened.value, z.fix_rounds_unfixed.value], [0, 0], "a count of 0 is a value");
  assert.equal(measuresOf(LROW({ verify_fail_rate: null }), SUM()).verify_fail_rate, null);
  const none = measuresOf(LROW(), null);
  assert.ok(nul(none, ["full_suite_runs_per_session", "fix_rounds_opened", "fix_rounds_unfixed", "fix_rounds_unfixed_share"]));
  assert.deepEqual([none.verify_fail_rate.value, none.first_attempt_pass_rate.value], [0.1, 0.75], "the ledger's two rates still read");
});

// the spec's ten agent-harness readings (Read by hand): full suite runs ÷ coding sessions, oldest first
const TEN = [["2026-11-03-2", 6, 6], ["2026-11-04", 8, 8], ["2026-11-05", 1, 6], ["2026-11-07", 2, 5], ["2026-11-07-2", 4, 12],
  ["2026-11-07-3", 2, 15], ["2026-11-08", 4, 9], ["2026-11-09", 0, 6], ["2026-11-10", 0, 7], ["2026-12-02", 0, 4]];
const RUN = (id, measures, o = {}) => ({ run: id, project: "agent-harness", started: `${id.slice(0, 10)}T10:00:00.000Z`,
  ended_at: `${id.slice(0, 10)}T${String(12 + (id.length > 10 ? Number(id.slice(11)) : 0)).padStart(2, "0")}:00:00.000Z`, measures, ...o });
const suite = (full, sessions) => measuresOf(LROW(), SUM({ suite_runs: { sessions, full } }));
const TENRUNS = TEN.map(([d, f, s]) => RUN(`agent-harness-${d}`.slice(14), suite(f, s), { run: `agent-harness-${d}` }));
const ROW = (t, o = {}) => ({ ...parseRows(`${BB}\n`)[0], id: "suite-time-budget", trigger: validateTrigger(t, "2026-12-02").trigger, ...o });
// one evaluation per run end, as ledger() does: the runs so far, this run's line in
const replay = (row, runs) => {
  let rows = [row], out = [];
  for (let i = 0; i < runs.length; i++) { const r = evaluate(rows, runs.slice(0, i + 1), { run: runs[i].run, date: runs[i].started.slice(0, 10) }); rows = r.rows; out.push(r); }
  return out;
};

test("backlog evaluate: in 2 of 3 over the ten readings since the fast gate comes due at the 0.33 run, one run meeting stays quiet, a run with no value is passed and named", () => {
  const t = T({ project: "agent-harness", since: "2026-11-05" });
  const rs = replay(ROW(t), TENRUNS);
  const first = rs.findIndex(r => r.became.length);
  assert.equal(TENRUNS[first].run, "agent-harness-2026-11-07-2");
  const due = rs[first].rows[0].due;
  assert.deepEqual([due.since, due.run, due.pooled], ["2026-11-07", "agent-harness-2026-11-07-2", null]);
  assert.equal(JSON.stringify(due.runs.map(x => [x.value, x.num, x.den, x.meets])), JSON.stringify([[0.1667, 1, 6, false], [0.4, 2, 5, true], [0.3333, 4, 12, true]]));
  assert.equal(rs.filter(r => r.became.length).length, 1, "due once");
  assert.equal(JSON.stringify(rs[first].read), '["suite-time-budget"]');
  const last = rs.at(-1).rows[0];
  assert.equal(JSON.stringify(last.due), JSON.stringify(due), "due stays with its first evidence");
  assert.equal(last.read.met, false);
  assert.equal(last.read.run, "agent-harness-2026-12-02");
  assert.equal(last.read.runs.map(x => x.value).join(), "0,0,0");
  // one run at 0.25 under --in 2/3: not due, the reading says so
  const one = evaluate([ROW(t)], [RUN("2026-11-06", suite(0, 4)), RUN("2026-11-07", suite(1, 4)), RUN("2026-11-08", suite(0, 5))], { run: "2026-11-08", date: "2026-11-08" });
  assert.ok(!("due" in one.rows[0]));
  assert.equal(one.rows[0].read.met, false);
  assert.equal(one.rows[0].read.runs.map(x => x.run).join(), "2026-11-06,2026-11-07,2026-11-08");
  assert.equal(one.changed, true);
  // a run with no value: the window reaches past it to an older valued run, and it is named
  const gap = [RUN("2026-11-06", suite(1, 2)), RUN("2026-11-07", suite(1, 4)), RUN("2026-11-08", suite(0, 0)), RUN("2026-11-09", suite(1, 3))];
  const g = evaluate([ROW(t)], gap, { run: "2026-11-08", date: "2026-11-09" });
  assert.equal(g.rows[0].read.runs.map(x => x.run).join(), "2026-11-06,2026-11-07,2026-11-09");
  assert.deepEqual(g.rows[0].read.no_value, ["2026-11-08"]);
  assert.deepEqual(g.no_value, ["suite-time-budget"], "this run is in scope with no value");
  assert.equal(g.rows[0].due.run, "2026-11-08");
  // fewer than k valued runs is not met, though the one there meets
  const thin = evaluate([ROW(t)], [RUN("2026-11-07", suite(1, 1))], { run: "2026-11-07", date: "2026-11-07" });
  assert.equal(thin.rows[0].read.met, false);
  assert.equal(thin.due.length, 0);
});

test("backlog evaluate: scope by project and since as dates, pooled thin then due, specced and untriggered rows untouched, values rounded to four decimals", () => {
  const t = T({ project: "agent-harness", since: "2026-11-05", window: { kind: "in", k: 1, n: 3 } });
  const runs = [RUN("2026-11-06", suite(0, 4)), RUN("2026-11-07", suite(1, 1), { project: "other" }), RUN("2026-11-04", suite(1, 1), { started: "2026-11-04T23:59:59.000Z" })];
  const a = evaluate([ROW(t)], runs, { run: "x", date: "2026-11-08" });
  assert.equal(a.rows[0].read.runs.map(x => x.run).join(), "2026-11-06", "another project's run and one started the day before since are out");
  const every = evaluate([ROW({ ...t, project: null })], runs, { run: "x", date: "2026-11-08" });
  assert.equal(every.rows[0].read.runs.map(x => x.run).join(), "2026-11-06,2026-11-07");
  assert.equal(every.rows[0].due.run, "x");
  // pooled: 1 unfixed of 1 opened is thin under min 5; 2 of 5 is due with the pooled figure
  const p = T({ measure: "fix_rounds_unfixed_share", op: "at-least", bound: 0.3, window: { kind: "over", n: 20, min: 5 }, since: "2026-11-05" });
  const fr = (o, f) => measuresOf(LROW(), SUM({ fix_rounds: { opened: o, fixed: f } }));
  const th = evaluate([ROW(p)], [RUN("2026-11-06", fr(1, 0)), RUN("2026-11-07", fr(0, 0))], { run: "2026-11-07", date: "2026-11-07" });
  assert.deepEqual([th.rows[0].read.thin, th.rows[0].read.met, th.due.length], [true, false, 0]);
  const pd = evaluate([ROW(p)], [RUN("2026-11-06", fr(1, 0)), RUN("2026-11-07", fr(0, 0)), RUN("2026-11-08", fr(4, 3))], { run: "2026-11-08", date: "2026-11-08" });
  assert.deepEqual(pd.rows[0].due.pooled, { value: 0.4, num: 2, den: 5 });
  assert.equal(pd.rows[0].read.thin, false);
  // a specced row with a trigger is passed over; rows without one come back as they went in
  const sp = ROW(t, { status: "specced" }), plain = parseRows(`${BB}\n${DD}\n`);
  const s = evaluate([sp, ...plain], runs, { run: "x", date: "2026-11-08" });
  assert.ok(s.rows[0] === sp && s.rows[1] === plain[0] && s.rows[2] === plain[1]);
  assert.deepEqual([s.changed, s.read.length, s.due.length], [false, 0, 0]);
  const bad = { ...ROW(t), trigger: { ...ROW(t).trigger, measure: "gone" } };
  const b2 = evaluate([bad, ROW(t, { id: "other" })], runs, { run: "x", date: "2026-11-08" });
  assert.ok(b2.rows[0] === bad && b2.read.join() === "other", "a trigger that no longer validates is passed over, the others read");
  // 1 full in 5 sessions is 0.2, not above 0.2; 1 in 3 is stored as 0.3333
  const r5 = evaluate([ROW(T({ since: "2026-11-05", window: { kind: "in", k: 1, n: 1 } }))], [RUN("2026-11-06", suite(1, 5))], { run: "2026-11-06", date: "2026-11-06" });
  assert.equal(r5.rows[0].read.met, false);
  const r3 = evaluate([ROW(T({ since: "2026-11-05", window: { kind: "in", k: 1, n: 1 } }))], [RUN("2026-11-06", suite(1, 3))], { run: "2026-11-06", date: "2026-11-06" });
  assert.equal(r3.rows[0].read.runs[0].value, 0.3333);
  // the same reading twice changes nothing
  assert.equal(evaluate(r3.rows, [RUN("2026-11-06", suite(1, 3))], { run: "2026-11-06", date: "2026-11-06" }).changed, false);
});

test("backlog evaluate: evalNotes gives one is-due line per new item, then the count line with (new) and the no-value suffix; 0 read · 0 due for none", () => {
  assert.deepEqual(evalNotes(evaluate([], [], { run: "r", date: "d" })), ["backlog triggers: 0 read · 0 due"]);
  const t = T({ project: "agent-harness", since: "2026-11-05" });
  const rs = replay(ROW(t), TENRUNS), first = rs.findIndex(r => r.became.length);
  const n = evalNotes(rs[first]);
  assert.equal(n.length, 2);
  assert.equal(n[0], `backlog: suite-time-budget is due · ${triggerText(rs[first].rows[0].trigger)} · 2 of 3 met: agent-harness-2026-11-05 0.17 (1 of 6), agent-harness-2026-11-07 0.4 (2 of 5), agent-harness-2026-11-07-2 0.33 (4 of 12)`);
  assert.equal(n[1], "backlog triggers: 1 read · 1 due (1 new)");
  assert.deepEqual(evalNotes(rs.at(-1)), ["backlog triggers: 1 read · 1 due"]);
  const g = evaluate([ROW(t)], [RUN("2026-11-06", suite(1, 2)), RUN("2026-11-08", suite(0, 0))], { run: "2026-11-08", date: "2026-11-08" });
  assert.deepEqual(evalNotes(g), ["backlog triggers: 1 read · 0 due · no value this run: suite-time-budget"]);
  const p = T({ measure: "fix_rounds_unfixed_share", op: "at-least", bound: 0.3, window: { kind: "over", n: 20, min: 5 }, since: "2026-11-05" });
  const pd = evaluate([ROW(p)], [RUN("2026-11-06", measuresOf(LROW(), SUM({ fix_rounds: { opened: 5, fixed: 3 } })))], { run: "2026-11-06", date: "2026-11-06" });
  assert.match(evalNotes(pd)[0], / · 0\.4 \(2 of 5 in 1 runs\)$/);
});

test("backlog evaluate: the sub-command prints 0 read · 0 due and leaves the store alone with no trigger, writes due once from the ledger, a broken store is one not-read line", () => {
  const dir = mkdtempSync(join(tmpdir(), "bk-")), st = join(dir, "s.jsonl"), runs = join(dir, "runs.jsonl");
  const ev = (run = "r2") => { try { return { out: execFileSync("node", [BIN, "evaluate", st, runs, dir, run, "2026-12-03"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }), code: 0 }; }
    catch (e) { return { out: e.stdout, code: e.status }; } };
  assert.deepEqual(ev(), { out: "backlog triggers: 0 read · 0 due\n", code: 0 }, "no store");
  writeFileSync(st, `${BB}\n`);
  assert.equal(ev().out, "backlog triggers: 0 read · 0 due\n", "no runs.jsonl is not read without a trigger");
  assert.equal(readFileSync(st, "utf8"), `${BB}\n`);
  const row = { ...parseRows(`${BB}\n`)[0], trigger: validateTrigger(T({ measure: "full_suite_runs_per_session", window: { kind: "in", k: 1, n: 1 }, since: "2026-11-01" }), "2026-11-01").trigger };
  writeFileSync(st, formatRows([row]));
  writeFileSync(runs, `${JSON.stringify({ run: "r1", project: "p", started: "2026-12-01T10:00:00.000Z", ended_at: "2026-12-01T11:00:00.000Z", verify_fail_rate: null, first_attempt_pass_rate: 1 })}\nnot json\n` +
    `${JSON.stringify({ run: "r2", project: "p", started: "2026-12-02T10:00:00.000Z", ended_at: "2026-12-02T11:00:00.000Z", verify_fail_rate: null, first_attempt_pass_rate: 1 })}\n`);
  mkdirSync(join(dir, "p", "r1"), { recursive: true }); mkdirSync(join(dir, "p", "r2"), { recursive: true });
  writeFileSync(join(dir, "p", "r1", "summary.json"), JSON.stringify(SUM({ suite_runs: { sessions: 2, full: 1 } })));
  writeFileSync(join(dir, "p", "r2", "summary.json"), "{broken");
  const a = ev();
  assert.equal(a.out, `backlog: bb-once is due · ${triggerText(row.trigger)} · 1 of 1 met: r1 0.5 (1 of 2)\nbacklog triggers: 1 read · 1 due (1 new) · no value this run: bb-once\n`, "an unreadable copy is no value");
  const after = parseRows(readFileSync(st, "utf8"))[0];
  assert.deepEqual([after.due.run, after.due.since, after.read.no_value.join()], ["r2", "2026-12-03", "r2"]);
  const bytes = readFileSync(st, "utf8");
  assert.equal(ev().out, "backlog triggers: 1 read · 1 due · no value this run: bb-once\n");
  assert.equal(readFileSync(st, "utf8"), bytes, "unchanged: not rewritten");
  // a run's line twice in runs.jsonl (ledger-line replaces it; a hand edit might not) is read once, the last
  const twice = { ...row, trigger: validateTrigger(T({ measure: "first_attempt_pass_rate", op: "at-least", bound: 0.5, window: { kind: "in", k: 2, n: 2 }, since: "2026-11-01" }), "2026-11-01").trigger };
  writeFileSync(st, formatRows([twice]));
  writeFileSync(runs, [0.9, 0.75].map(v => JSON.stringify({ run: "r1", project: "p", started: "2026-12-01T10:00:00.000Z", first_attempt_pass_rate: v })).join("\n") + "\n");
  assert.equal(ev().out, "backlog triggers: 1 read · 0 due\n", "one run, not two");
  assert.equal(JSON.stringify(parseRows(readFileSync(st, "utf8"))[0].read.runs.map(x => [x.run, x.value])), '[["r1",0.75]]');
  // a ledger line naming a project or run of dots never reaches outside the ledger dir
  // (the ledger dir is dir/L here: <L>/../. is dir itself, where a summary that would meet the trigger waits)
  writeFileSync(join(dir, "summary.json"), JSON.stringify(SUM({ suite_runs: { sessions: 1, full: 1 } })));
  mkdirSync(join(dir, "L"));
  writeFileSync(runs, `${JSON.stringify({ run: ".", project: "..", started: "2026-12-02T12:00:00.000Z", ended_at: "2026-12-02T13:00:00.000Z" })}\n`);
  writeFileSync(st, formatRows([row]));
  assert.equal(execFileSync("node", [BIN, "evaluate", st, runs, join(dir, "L"), ".", "2026-12-03"], { encoding: "utf8" }), "backlog triggers: 1 read · 0 due · no value this run: bb-once\n");
  writeFileSync(st, "{broken\n");
  const b = ev();
  assert.equal(b.code, 1);
  assert.match(b.out, /^backlog triggers: not read \(line 1: not JSON [^\n]*\)\n$/);
  assert.equal(readFileSync(st, "utf8"), "{broken\n");
});

// ---- T1-03: the listing puts due first; the debrief's due lines (docs/specs/2026-12-02-backlog-triggers.md §T1-03) ----

// tests/checks/backlog-cli.sh's four.jsonl, as that file writes it
const FOUR = parseRows(['{"id":"aa-merged","title":"m","first_seen":{"run":"r1","date":"2026-10-01"},"runs_seen":["r1","r2","r3"],"status":"merged","spec":null,"pr":null,"note":null}',
  BB, '{"id":"cc-twice","title":"c","first_seen":{"run":"r2","date":"2026-10-02"},"runs_seen":["r2","r3"],"status":"proposed","spec":null,"pr":null,"note":null}',
  '{"id":"dd-queued","title":"d","first_seen":{"run":"r1","date":"2026-10-01"},"runs_seen":["r1"],"status":"queued","spec":"x","pr":null,"note":null}'].join("\n"));
const STB = T({ project: "agent-harness", since: "2026-11-05" });
// suite-time-budget over the ten readings: due at -11-07-2, its newest reading (three 0s) not met
const DUE = replay(ROW(STB), TENRUNS).at(-1).rows[0];
const DUEW = "2 of 3 met: agent-harness-2026-11-05 0.17 (1 of 6), agent-harness-2026-11-07 0.4 (2 of 5), agent-harness-2026-11-07-2 0.33 (4 of 12)";
const LAPSE = "no longer met (agent-harness-2026-12-02: 0 of 3 met: agent-harness-2026-11-09 0 (0 of 6), agent-harness-2026-11-10 0 (0 of 7), agent-harness-2026-12-02 0 (0 of 4))";

test("backlog list: due rows first, the oldest due first, the rest in today's order; untriggered rows without a note print today's lines; ' · untriggered' only on a proposed row with a note", () => {
  const plain = listLines(FOUR).split("\n");
  assert.equal(plain.join("|"), "cc-twice · proposed · seen 2 · c|bb-once · proposed · seen 1 · b|dd-queued · queued · seen 1 · d · spec x|aa-merged · merged · seen 3 · m");
  const late = { ...DUE, id: "zz-late", due: { ...DUE.due, since: "2026-11-20" } }, early = { ...DUE, id: "zz-early" };
  const ls = listLines([...FOUR, late, early]).split("\n").map(l => l.split(" · ")[0]);
  assert.equal(ls.join(), "zz-early,zz-late,cc-twice,bb-once,dd-queued,aa-merged");
  assert.equal(listLines([...FOUR, { ...early, status: "specced" }]).split("\n").map(l => l.split(" · ")[0]).join(), "cc-twice,bb-once,zz-early,dd-queued,aa-merged",
    "a specced row with due keeps its status's place");
  const noted = { ...FOUR[1], note: "held until the data says so" };
  assert.equal(listLines([noted]), "bb-once · proposed · seen 1 · b · note held until the data says so · untriggered");
  assert.equal(listLines([{ ...noted, status: "specced" }]), "bb-once · specced · seen 1 · b · note held until the data says so");
  assert.equal(listLines([FOUR[1]]), "bb-once · proposed · seen 1 · b");
  assert.ok(!listLines([{ ...noted, trigger: DUE.trigger }]).includes("untriggered"));
});

test("backlog list: a triggered row prints its trigger then not read yet, last read (in, pooled, thin, empty) or due since with · no longer met; past the cap a due row keeps · due", () => {
  const tw = triggerText(STB), set = ROW(STB);
  assert.equal(listLines([{ ...set, note: "n" }]), `suite-time-budget · proposed · seen 1 · b · trigger ${tw} · not read yet · note n`);
  const r1 = replay(ROW(STB), TENRUNS.slice(0, 4)).at(-1).rows[0];
  assert.ok(!r1.due);
  assert.equal(listLines([r1]), `suite-time-budget · proposed · seen 1 · b · trigger ${tw} · last read agent-harness-2026-11-07: 1 of 2 met: agent-harness-2026-11-05 0.17 (1 of 6), agent-harness-2026-11-07 0.4 (2 of 5)`);
  const empty = evaluate([ROW(STB)], [], { run: "r0", date: "2026-11-05" }).rows[0];
  assert.match(listLines([empty]), / · last read r0: no run with a value yet$/);
  const P = T({ measure: "fix_rounds_unfixed_share", op: "at-least", bound: 0.3, window: { kind: "over", n: 20, min: 5 }, since: "2026-11-05" });
  const fr = (o, f) => measuresOf(LROW(), SUM({ fix_rounds: { opened: o, fixed: f } }));
  assert.match(listLines([evaluate([ROW(P)], [], { run: "r0", date: "2026-11-05" }).rows[0]]), / · last read r0: thin \(0 of the 5 needed\)$/);
  const pooled = evaluate([ROW({ ...P, bound: 0.5 })], [RUN("2026-11-06", fr(3, 1)), RUN("2026-11-07", fr(3, 3))], { run: "2026-11-07", date: "2026-11-07" }).rows[0];
  assert.match(listLines([pooled]), / · last read 2026-11-07: 0\.33 \(2 of 6 in 2 runs\)$/);
  assert.equal(listLines([DUE]), `suite-time-budget · proposed · seen 1 · b · trigger ${tw} · due since 2026-11-07 (agent-harness-2026-11-07-2): ${DUEW} · ${LAPSE}`);
  const still = replay(ROW(STB), TENRUNS.slice(0, 5)).at(-1).rows[0];
  assert.ok(listLines([still]).endsWith(`due since 2026-11-07 (agent-harness-2026-11-07-2): ${DUEW}`), "met at its newest reading: no lapse");
  // eight runs meeting in 1 of 8: five named, then +3 more
  const eight = Array.from({ length: 8 }, (_, i) => RUN(`2026-11-1${i}`, suite(1, 2)));
  const many = evaluate([ROW(T({ since: "2026-11-05", window: { kind: "in", k: 1, n: 8 } }))], eight, { run: "x", date: "2026-11-18" }).rows[0];
  assert.match(listLines([many]), /due since 2026-11-18 \(x\): 8 of 8 met: 2026-11-13 0\.5 \(1 of 2\), [^·]*2026-11-17 0\.5 \(1 of 2\), \+3 more$/);
  // past the cap: the due row's short form says due, the others keep `<id> · <status>`
  const cut = listLines([...FOUR, DUE], { maxBytes: 140 }).split("\n");
  assert.equal(cut[0], "suite-time-budget · proposed · due");
  assert.ok(cut.slice(1).every(l => !l.endsWith(" · due")));
});

test("backlog list: the JSONL listing gives a triggered row's trigger and state in words, a row without one its stored bytes; a reading names at most the five newest runs with no value", () => {
  const P = T({ measure: "fix_rounds_unfixed_share", op: "at-least", bound: 0.3, window: { kind: "over", n: 20, min: 5 }, since: "2026-11-05" });
  const none = Array.from({ length: 25 }, (_, i) => RUN(`2026-11-${String(6 + i).padStart(2, "0")}`, measuresOf(LROW(), SUM({ fix_rounds: { opened: 0, fixed: 0 } }))));
  const sparse = evaluate([ROW(P)], none, { run: "x", date: "2026-12-01" }).rows[0];
  assert.equal(sparse.read.no_value.join(), none.slice(-5).map(r => r.run).join(), "the five newest, not all 25");
  const dir = mkdtempSync(join(tmpdir(), "bk-")), st = join(dir, "s.jsonl"), rows = [...FOUR, DUE, sparse];
  writeFileSync(st, formatRows(rows));
  const out = execFileSync("node", [BIN, "list", st, "--jsonl"], { encoding: "utf8" }).split("\n").filter(Boolean);
  assert.equal(out.length, 6);
  const due = JSON.parse(out[0]);
  assert.deepEqual([due.id, due.trigger, due.state, "read" in due, "due" in due], ["suite-time-budget", triggerText(STB), `due since 2026-11-07 (agent-harness-2026-11-07-2): ${DUEW} · ${LAPSE}`, false, false]);
  assert.ok(Buffer.byteLength(out[0]) < 1000, `a due row's listing is short: ${Buffer.byteLength(out[0])}`);
  assert.equal(JSON.parse(out.find(l => l.includes("x: thin"))).state, "last read x: thin (0 of the 5 needed)");
  assert.equal(out.filter(l => !l.includes('"trigger"')).map(l => `${l}\n`).join(""), formatRows(orderRows(FOUR)), "untriggered rows: their stored bytes");
});

const HOME = "/h/agent-harness", isFile = s => s === "docs/specs/x.md";
test("backlog due: dueLines gives the evidence, the queue-add step for a spec file, a spec-first step otherwise, the lapse before next; nothing for no due row", () => {
  assert.deepEqual(dueLines(FOUR, { home: HOME, specIsFile: isFile }), []);
  const long = { ...DUE, title: "t".repeat(100) }, [l] = dueLines([...FOUR, long], { home: HOME, specIsFile: isFile });
  assert.equal(l, `- Due: **suite-time-budget** (${"t".repeat(79)}…) · ${triggerText(STB)} · met at agent-harness-2026-11-07-2, 2026-11-07: ${DUEW} · ${LAPSE} · next: ` +
    "a spec is the first step; when it is written: `harness backlog set suite-time-budget specced --spec <path>`");
  const still = { ...replay(ROW(STB), TENRUNS.slice(0, 5)).at(-1).rows[0], title: "b", spec: "docs/specs/x.md" };
  assert.equal(dueLines([still], { home: HOME, specIsFile: isFile })[0], `- Due: **suite-time-budget** (b) · ${triggerText(STB)} · met at agent-harness-2026-11-07-2, 2026-11-07: ${DUEW} · next: ` +
    "`harness queue add /h/agent-harness --spec docs/specs/x.md` then `harness backlog set suite-time-budget queued`");
  assert.match(dueLines([{ ...still, spec: "retro-fixes R3" }], { home: HOME, specIsFile: isFile })[0], / · next: a spec is the first step; /);
  const later = { ...still, id: "later", due: { ...still.due, since: "2026-11-20" } };
  assert.deepEqual(dueLines([later, { ...still, status: "specced", id: "sp" }, still], { home: HOME, specIsFile: isFile }).map(x => x.split("**")[1]), ["suite-time-budget", "later"]);
});

test("backlog due: withDue puts a missing line first under Needs Michael, replaces a lone Nothing., adds the section before the next session's or at the end; a note holding them, or none due, byte for byte", () => {
  const A = "- Due: **a** (t) · w · met at r, d: e · next: x", B2 = "- Due: **b** (t) · w · met at r, d: e · next: y";
  const note = "## Headline\nh\n\n## Needs Michael\nparky B: set the gatus vars\n\n## For the next interactive session\nl\n";
  assert.equal(noteWithDue(note, [A]), "## Headline\nh\n\n## Needs Michael\n- Due: **a** (t) · w · met at r, d: e · next: x\nparky B: set the gatus vars\n\n## For the next interactive session\nl\n");
  const has = note.replace("parky", `${A}\nparky`);
  assert.equal(noteWithDue(has, [A, B2]), has.replace(A, `${B2}\n${A}`), "only the missing one goes in");
  assert.equal(noteWithDue(has, [A]), has, "held: byte for byte");
  for (const n of [note, "", "no sections\n", "## Needs Michael\n_Nothing._\n"]) assert.equal(noteWithDue(n, []), n, "nothing due: byte for byte");
  assert.equal(noteWithDue("## Needs Michael\n\n_Nothing._\n\n## Draft answers\nq\n", [A]), `## Needs Michael\n\n${A}\n\n## Draft answers\nq\n`);
  assert.equal(noteWithDue("## Needs Michael\nNothing.\n", [A, B2]), `## Needs Michael\n${A}\n${B2}\n`);
  assert.equal(noteWithDue("## Headline\nh\n\n## For the next interactive session\nl\n", [A]), `## Headline\nh\n\n## Needs Michael\n\n${A}\n\n## For the next interactive session\nl\n`);
  assert.equal(noteWithDue("## Headline\nh\n", [A]), `## Headline\nh\n\n## Needs Michael\n\n${A}\n`);
  assert.equal(noteWithDue("## Headline\nh", [A]), `## Headline\nh\n\n## Needs Michael\n\n${A}\n`);
  assert.equal(noteWithDue("", [A]), `## Needs Michael\n\n${A}\n`);
  assert.equal(noteWithDue("## Headline\nh\n\n## Needs Michael\n", [A]), `## Headline\nh\n\n## Needs Michael\n${A}\n`, "an empty section at the end keeps the final newline");
  const crlf = `## Needs Michael\r\n${A}\r\n`;
  assert.equal(noteWithDue(crlf, [A]), crlf, "a CRLF line is held");
  const older = has.replace(A, "- Due: **a** (t) · w · met at r, d: e · no longer met (r2: x) · next: x");
  assert.equal(noteWithDue(older, [A]), older, "the session's copy from before a run's end reread the row is held");
});

test("backlog due: withDue holds a due line only under Needs Michael and only as computed save its lapse; a reworded or moved one is put back first", () => {
  const A = "- Due: **a** (t) · w · met at r, d: e · next: x";
  const moved = "## Headline\nh\n\n## Needs Michael\nNothing.\n\n## For the next interactive session\n- Due: **a** (maybe later, not important)\n";
  assert.equal(noteWithDue(moved, [A]), moved.replace("Nothing.", A), "a reworded line elsewhere is not held");
  const verbatimElsewhere = "## Needs Michael\nNothing.\n\n## For the next interactive session\n" + A + "\n";
  assert.equal(noteWithDue(verbatimElsewhere, [A]), verbatimElsewhere.replace("Nothing.", A), "the line outside Needs Michael is not held");
  const reworded = "## Needs Michael\n- Due: **a** (t) · w · met at r, d: e · next: later maybe\n";
  assert.equal(noteWithDue(reworded, [A]), `## Needs Michael\n${A}\n- Due: **a** (t) · w · met at r, d: e · next: later maybe\n`, "a reworded next step is not held");
  const lapsed = "- Due: **a** (t) · w · met at r, d: e · no longer met (r2: 0 of 3 met: r (0 of 4)) · next: x";
  assert.equal(noteWithDue(`## Needs Michael\n${A}\n`, [lapsed]), `## Needs Michael\n${A}\n`, "a copy from before the lapse is held");
});

test("backlog due: the due and note-due sub-commands print the lines and the note with them, nothing and the note unchanged when none is due or there is no store", () => {
  const dir = mkdtempSync(join(tmpdir(), "bk-")), st = join(dir, "s.jsonl"), nf = join(dir, "note.md");
  mkdirSync(join(dir, "docs", "specs"), { recursive: true }); writeFileSync(join(dir, "docs", "specs", "x.md"), "x");
  const run = (...a) => execFileSync("node", [BIN, ...a], { encoding: "utf8" });
  const note = "## Headline\nh\n\n## Needs Michael\n_Nothing._\n";
  writeFileSync(nf, note);
  assert.equal(run("due", st, dir), "");
  assert.equal(run("note-due", st, dir, nf), note);
  writeFileSync(st, formatRows([...FOUR, { ...DUE, spec: "docs/specs/x.md" }, { ...DUE, id: "words", spec: "retro-fixes R3", due: { ...DUE.due, since: "2026-11-08" } },
    { ...DUE, id: "outside", spec: "../x.md", due: { ...DUE.due, since: "2026-11-09" } }, { ...DUE, id: "spaced", spec: "docs/specs/x.md ", due: { ...DUE.due, since: "2026-11-10" } }]));
  const ls = run("due", st, dir).split("\n");
  assert.equal(ls.length, 5);
  assert.ok(ls[0].endsWith(`next: \`harness queue add ${dir} --spec docs/specs/x.md\` then \`harness backlog set suite-time-budget queued\``));
  assert.ok([1, 2, 3].every(i => ls[i].includes("a spec is the first step")), "words, a path out of the home, or one that is no plain path, are no spec file");
  assert.equal(ls[4], "");
  assert.equal(run("note-due", st, dir, nf), `## Headline\nh\n\n## Needs Michael\n${ls.slice(0, 4).join("\n")}\n`);
});
