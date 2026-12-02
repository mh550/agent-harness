// The retro backlog (ledger/retro-backlog.jsonl): one row per proposal id across runs. No dependencies. Every command
// takes explicit paths; writes go to <store>.tmp, then rename (a reader never sees half a file). The caller holds the
// ledger lock (the driver's ledger(), lib/backlog.sh), not this file. decisions/2026-10-26-retro-backlog.
//
//   merge <store> <proposals.json> <run> <date> → "backlog: <a> new, <s> seen again"; invalid: "backlog: retro-proposals.json
//                                           invalid: <why>", exit 1, store untouched
//   set <store> <id> <status> [--spec <p>] [--pr <u>] [--note <t>] → "backlog: <id> → <status>"; an unknown id or status:
//                                           one line, exit 1
//   list <store> [--jsonl] [--max-bytes <n>] → one line per row (due first, then proposed, most seen first; past the cap at
//                                           least `<id> · <status>` each, ` · due` on a due row), or the ordered rows as JSONL (a cut list ends
//                                           {"more": n}; a triggered row's trigger and state in words); a missing store is "(empty)"
//   import <store> <file.jsonl>           → merge rows by id, a status only forward: "backlog: imported <n> rows (<a> new,
//                                           <u> updated)"; a bad line: exit 1, store untouched
//   trigger <store> <id> <measure> <above|at-least|below|at-most> <bound> --in <k>/<n> | --over <n> --min <m>
//           [--project <name>] [--since <YYYY-MM-DD>] · trigger <store> <id> --clear
//                                         → "backlog: <id> trigger: <in words>" (or "… trigger cleared"); refused: one
//                                           line, exit 1, store untouched (docs/specs/2026-12-02-backlog-triggers.md)
//   evaluate <store> <runs.jsonl> <ledger dir> <run> <date> → each proposed row's trigger read against the ledger (a
//                                           run's summary.json copy only when its measure needs it): "backlog: <id> is
//                                           due · …" per item now due, then "backlog triggers: <r> read · <d> due"; the
//                                           store rewritten only when a row changed; a store that will not parse:
//                                           "backlog triggers: not read (<why>)", exit 1
//   due <store> <harness home>            → one "- Due: **<id>** …" line per proposed row with due, oldest first, with
//                                           its evidence and the next step; nothing when none is due
//   note-due <store> <harness home> <note> → the note with every due line it does not hold put first under
//                                           ## Needs Michael (lib/debrief.sh's guard); the note byte for byte otherwise
//   validate <proposals.json>             → exit 0, or the why line and exit 1
import { readFileSync, writeFileSync, renameSync, existsSync, statSync } from "node:fs";
import { resolve, join, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

export const STATUSES = ["proposed", "specced", "queued", "merged", "dropped"];   // also the list order
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/, MAX_PROPOSALS = 10;
const KEYS = ["id", "title", "first_seen", "runs_seen", "status", "spec", "pr", "note"];
const slug = id => typeof id === "string" && id.length <= 60 && SLUG.test(id);
// one line of at most 200 characters: a retro's title goes into later retros' prompts, where a newline could end the
// fenced list and forge a row
const cut = s => s.length > 200 ? `${s.slice(0, 199)}…` : s;   // also a why line, which goes into harness-log.md
export const oneLine = t => cut(String(t).replace(/[\s\p{Cc}]+/gu, " ").trim());

// a row in the fixed key order, unset links null; the trigger's three keys follow only when set, so a row without one
// keeps the bytes it had before triggers existed
const EXTRA = ["trigger", "read", "due"];
const norm = r => Object.fromEntries([...KEYS.map(k => [k, r[k] ?? null]), ...EXTRA.filter(k => r[k] != null).map(k => [k, r[k]])]);
const without = (r, keys) => Object.fromEntries(Object.entries(r).filter(([k]) => !keys.includes(k)));

// ---- a trigger: the condition a deferred item waits on, as data the driver can evaluate ----
// The closed set: a seventh measure is a code change with its unit test. share: a bound above 1 means nothing.
// pool: its parts are counts a pooled window can sum (the ledger line's two rates have none). kind: a pooled ratio sums
// its numerators and denominators, a pooled count sums itself over the runs pooled.
export const MEASURES = [
  { name: "full_suite_runs_per_session", kind: "ratio", parts: ["suite_runs.full", "suite_runs.sessions"], source: "summary", share: false, pool: true,
    words: "full suite runs per coding session, from the counts" },
  { name: "fix_rounds_opened", kind: "count", parts: ["fix_rounds.opened"], source: "summary", share: false, pool: true, words: "fix rounds opened" },
  { name: "fix_rounds_unfixed", kind: "count", parts: ["fix_rounds.opened", "fix_rounds.fixed"], source: "summary", share: false, pool: true,
    words: "fix rounds that left the red standing" },
  { name: "fix_rounds_unfixed_share", kind: "ratio", parts: ["fix_rounds.opened", "fix_rounds.fixed"], source: "summary", share: true, pool: true,
    words: "the share of fix rounds that left the red standing" },
  { name: "verify_fail_rate", kind: "rate", parts: ["verify_fail_rate"], source: "runs.jsonl", share: true, pool: false, words: "the run's verify fail rate" },
  { name: "first_attempt_pass_rate", kind: "rate", parts: ["first_attempt_pass_rate"], source: "runs.jsonl", share: true, pool: false,
    words: "the run's first-attempt pass rate" },
];
export const OPS = ["above", "at-least", "below", "at-most"];
const MAX_N = 20, NAME = /^[A-Za-z0-9._-]+$/, TKEYS = ["measure", "op", "bound", "window", "project", "since", "set"];
const isDate = d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(`${d}T00:00:00Z`)) &&
  new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) === d;
const whole = (x, lo) => Number.isInteger(x) && x >= lo;
// a refused value echoed short, so the why line keeps its tail (the six names) within cut's 200 characters
const show = x => { const s = oneLine(typeof x === "string" ? x : JSON.stringify(x) ?? String(x)); return s.length > 40 ? `${s.slice(0, 39)}…` : s; };

// t → { ok, trigger } in the fixed key order (since and set default to date, project to null) or { ok: false, why }, one line
export function validateTrigger(t, date) {
  const no = why => ({ ok: false, why: cut(why) });
  if (!t || typeof t !== "object" || Array.isArray(t)) return no("a trigger is an object");
  const extra = Object.keys(t).filter(k => !TKEYS.includes(k));
  if (extra.length) return no(`unknown trigger key ${show(extra[0])}`);
  const m = MEASURES.find(x => x.name === t.measure);
  if (!m) return no(`unknown measure ${show(t.measure)}: one of ${MEASURES.map(x => x.name).join(", ")}`);
  if (!OPS.includes(t.op)) return no(`unknown comparison ${show(t.op)}: one of ${OPS.join(", ")}`);
  if (typeof t.bound !== "number" || !Number.isFinite(t.bound)) return no(`bound ${show(t.bound)} is no finite number`);
  if (t.bound < 0) return no(`bound ${t.bound} is negative`);
  if (r4(t.bound) !== t.bound) return no(`bound ${t.bound} has more than four decimals (values are compared at four)`);
  if (m.share && t.bound > 1) return no(`bound ${t.bound} is above 1, and ${m.name} is a share`);
  const w = t.window;
  if (!w || typeof w !== "object" || Array.isArray(w)) return no("a window is {kind: in, k, n} or {kind: over, n, min}");
  const parts = w.kind === "in" ? ["kind", "k", "n"] : w.kind === "over" ? ["kind", "n", "min"] : null;
  if (!parts) return no(`unknown window kind ${show(w.kind)}: in or over`);
  const odd = [...parts.filter(k => !(k in w)).map(k => `no ${k}`), ...Object.keys(w).filter(k => !parts.includes(k)).map(k => `an extra ${k}`)];
  if (odd.length) return no(`window ${w.kind} has ${odd.join(", ")}`);
  if (!whole(w.n, 1)) return no(`window n ${show(w.n)} is no whole number 1 or more`);
  if (w.n > MAX_N) return no(`window n ${w.n} is above ${MAX_N}`);
  let window;
  if (w.kind === "in") {
    if (!whole(w.k, 1)) return no(`window k ${show(w.k)} is no whole number 1 or more`);
    if (w.k > w.n) return no(`window k ${w.k} is above n ${w.n}`);
    window = { kind: "in", k: w.k, n: w.n };
  } else {
    if (!m.pool) return no(`${m.name} has no counts to pool: use --in`);
    if (!whole(w.min, 1)) return no(`window min ${show(w.min)} is no whole number 1 or more`);
    window = { kind: "over", n: w.n, min: w.min };
  }
  const project = t.project ?? null;
  if (project !== null && !(typeof project === "string" && NAME.test(project))) return no(`project ${show(project)} is not a run-id-safe name`);
  const since = t.since ?? date, set = t.set ?? date;
  if (!isDate(since)) return no(`since ${show(since)} is no date (YYYY-MM-DD)`);
  if (!isDate(set)) return no(`set ${show(set)} is no date (YYYY-MM-DD)`);
  return { ok: true, trigger: { measure: m.name, op: t.op, bound: t.bound, window, project, since, set } };
}

// the trigger in words: the listing's field and the CLI's reply. No " · " inside: the listing joins its fields with it
export function triggerText(t) {
  const w = t.window.kind === "in" ? `in ${t.window.k} of the last ${t.window.n} runs with a value`
    : `pooled over the last ${t.window.n} runs with a value (thin under ${t.window.min})`;
  return `${t.measure} ${t.op} ${t.bound} ${w}, ${t.project ? `${t.project}'s runs` : "every project's runs"} since ${t.since}`;
}

// trigger null clears. Setting one replaces the earlier and drops its read and due: a new condition starts with no
// history. Only a proposed row takes one (the evaluation reads proposed rows only); a clear works on any row.
export function setTrigger(rows, id, trigger, date) {
  const r = rows.find(x => x.id === id);
  if (!r) throw new Error(`unknown id ${id}`);
  if (trigger === null) return rows.map(x => x === r ? without(x, EXTRA) : x);
  if (r.status !== "proposed") throw new Error(`${id} is ${r.status}: a trigger waits on a proposed item`);
  const v = validateTrigger(trigger, date);
  if (!v.ok) throw new Error(v.why);
  return rows.map(x => x === r ? { ...without(x, EXTRA), trigger: v.trigger } : x);
}

// ---- the evaluation: every proposed row's trigger read against the ledger's runs at each run's end (T1-02) ----

const num = x => typeof x === "number" && Number.isFinite(x);
const ratio = (n, d) => num(n) && num(d) && d > 0 ? { value: n / d, num: n, den: d } : null;
const plain = x => num(x) ? { value: x, num: null, den: null } : null;   // a count or a ledger rate
// (ledger row, its copied summary.json or null) → { <measure>: { value, num, den } | null }: null is no value. The suite
// figure from the counts, not the rounded full_per_session; num and den are the counts where the measure has them
export function measuresOf(row, summary) {
  const sr = summary?.suite_runs, fr = summary?.fix_rounds;
  const o = fr && num(fr.opened) ? fr.opened : null, u = o !== null && num(fr.fixed) ? o - fr.fixed : null;
  return { full_suite_runs_per_session: sr ? ratio(sr.full, sr.sessions) : null, fix_rounds_opened: plain(o), fix_rounds_unfixed: plain(u),
    fix_rounds_unfixed_share: u !== null ? ratio(u, o) : null, verify_fail_rate: plain(row?.verify_fail_rate), first_attempt_pass_rate: plain(row?.first_attempt_pass_rate) };
}

// four decimals before a comparison: no floating-point edge at a bound such as 0.2
const r4 = x => Math.round(x * 1e4) / 1e4;
const CMP = { above: (v, b) => v > b, "at-least": (v, b) => v >= b, below: (v, b) => v < b, "at-most": (v, b) => v <= b };
const at = s => { const t = Date.parse(s); return Number.isNaN(t) ? null : t; };
const ratioMeasure = name => MEASURES.find(m => m.name === name)?.kind === "ratio";

// a trigger's scope: its project's runs (every project's for null) started on or after since, oldest end first
export function inScope(t, runs) {
  const from = at(`${t.since}T00:00:00Z`);
  return runs.map((r, i) => [r, i]).filter(([r]) => (t.project === null || r.project === t.project) && at(r.started) !== null && at(r.started) >= from)
    .sort(([a, i], [b, j]) => (at(a.ended_at ?? a.started) - at(b.ended_at ?? b.started)) || i - j).map(([r]) => r);
}

// one trigger over its runs → the reading { met, runs, pooled, thin, no_value }
function reading(t, runs) {
  const scope = inScope(t, runs), m = t.measure, valued = scope.filter(r => r.measures?.[m] != null);
  const win = valued.slice(-t.window.n), oldest = win.length ? scope.indexOf(win[0]) : 0;
  // the five newest a sparse measure passed over (a row's bytes stay bounded however long the scope grows)
  const no_value = scope.filter((r, i) => i >= oldest && r.measures?.[m] == null).map(r => r.run).slice(-5);
  const ok = v => CMP[t.op](r4(v), t.bound);
  const listed = win.map(r => { const x = r.measures[m]; return { run: r.run, value: r4(x.value), num: x.num, den: x.den, meets: t.window.kind === "in" ? ok(x.value) : null }; });
  if (t.window.kind === "in") return { met: win.length >= t.window.k && listed.filter(x => x.meets).length >= t.window.k, runs: listed, pooled: null, thin: false, no_value };
  // pooled: a ratio sums its parts, a count sums itself over the runs pooled (min then bounds the runs)
  const sum = k => win.reduce((a, r) => a + r.measures[m][k], 0);
  const pooled = ratioMeasure(m) ? (() => { const n = sum("num"), d = sum("den"); return { value: d > 0 ? r4(n / d) : null, num: n, den: d }; })()
    : { value: sum("value"), num: sum("value"), den: win.length };
  const thin = pooled.den < t.window.min;
  return { met: !thin && ok(pooled.value), runs: listed, pooled, thin, no_value };
}

// (rows, [{ run, project, started, ended_at, measures }], { run, date }) → { rows, read, due, became, no_value, changed }:
// ids read, now due, due as of this evaluation, and those for which this run is in scope with no value. read is
// replaced each time; due is written once and stays (decisions/2026-12-02-backlog-triggers). Other rows: the same objects
export function evaluate(rows, runs, { run, date }) {
  const read = [], due = [], became = [], no_value = [];
  let changed = false;
  const out = rows.map(r => {
    // a stored trigger that no longer validates (a hand edit, a measure since dropped) is passed over, not the run's others
    if (r.status !== "proposed" || !r.trigger || !validateTrigger(r.trigger, r.trigger.set).ok) return r;
    const g = reading(r.trigger, runs), n = { ...r, read: { run, date, ...g } };
    read.push(r.id);
    if (g.met && !r.due) { n.due = { since: date, run, runs: g.runs, pooled: g.pooled }; became.push(r.id); }
    if (n.due) due.push(r.id);
    if (inScope(r.trigger, runs).some(x => x.run === run && x.measures?.[r.trigger.measure] == null)) no_value.push(r.id);
    if (formatRows([n]) === formatRows([r])) return r;
    changed = true;
    return n;
  });
  return { rows: out, read, due, became, no_value, changed };
}

const v2 = x => String(Math.round(x * 100) / 100);
// a reading (or a due's evidence) in words: "<c> of <w> met: <run> <value> (<num> of <den>), …" for an in window,
// "<value> (<num> of <den> in <w> runs)" or "thin (<den> of the <min> needed)" pooled; five runs at most
export function readingText(g, t) {
  if (!g.runs.length && !g.pooled) return "no run with a value yet";
  if (t.window.kind === "over") {
    if (g.thin) return `thin (${g.pooled.den} of the ${t.window.min} needed)`;
    return ratioMeasure(t.measure) ? `${v2(g.pooled.value)} (${g.pooled.num} of ${g.pooled.den} in ${g.runs.length} runs)` : `${v2(g.pooled.value)} in ${g.runs.length} runs`;
  }
  const one = x => `${x.run} ${v2(x.value)}${x.den != null ? ` (${x.num} of ${x.den})` : ""}`;
  const more = g.runs.length > 5 ? [`+${g.runs.length - 5} more`] : [];
  return `${g.runs.filter(x => x.meets).length} of ${g.runs.length} met: ${[...g.runs.slice(-5).map(one), ...more].join(", ")}`;
}

// harness-log.md's lines: one per item that became due, then the count line, always
export function evalNotes(res) {
  const by = new Map(res.rows.map(r => [r.id, r]));
  const lines = res.became.map(id => { const r = by.get(id); return `backlog: ${id} is due · ${triggerText(r.trigger)} · ${readingText(r.due, r.trigger)}`; });
  return [...lines, `backlog triggers: ${res.read.length} read · ${res.due.length} due${res.became.length ? ` (${res.became.length} new)` : ""}` +
    `${res.no_value.length ? ` · no value this run: ${res.no_value.join(", ")}` : ""}`];
}

export function parseRows(text) {
  return text.split("\n").flatMap((l, i) => {
    if (!l.trim()) return [];
    let r;
    try { r = JSON.parse(l); } catch (e) { throw new Error(`line ${i + 1}: not JSON (${e.message})`); }
    if (!r || typeof r !== "object" || Array.isArray(r)) throw new Error(`line ${i + 1}: not an object`);
    return [r];
  });
}

export const formatRows = rows => rows.map(r => JSON.stringify(norm(r)) + "\n").join("");

// the whole file or nothing, as an invalid entry.json is skipped whole; a repeated id counts once
export function validateProposals(text) {
  let list;
  try { list = JSON.parse(text); } catch (e) { return { ok: false, why: cut(`not JSON: ${e.message}`) }; }
  if (!Array.isArray(list)) return { ok: false, why: "not a JSON list" };
  if (list.length > MAX_PROPOSALS) return { ok: false, why: `${list.length} items, at most ${MAX_PROPOSALS}` };
  for (const [i, p] of list.entries()) {
    const n = i + 1;
    if (!p || typeof p !== "object" || Array.isArray(p)) return { ok: false, why: `item ${n} is not an object` };
    if (p.id === undefined) return { ok: false, why: `item ${n} has no id` };
    if (!slug(p.id)) return { ok: false, why: cut(`item ${n} id ${JSON.stringify(p.id)} is not a kebab-case slug`) };
    if (typeof p.title !== "string" || !p.title.trim()) return { ok: false, why: `item ${n} (${p.id}) has no title` };
    if (p.evidence !== undefined && typeof p.evidence !== "string") return { ok: false, why: `item ${n} (${p.id}) evidence is not a string` };
  }
  const seen = new Set();
  return { ok: true, proposals: list.filter(p => !seen.has(p.id) && seen.add(p.id)).map(p => ({ ...p, title: oneLine(p.title) })) };
}

// a known id gets the run once; its status, title and links stay (evidence stays in the run's retro-proposals.json)
export function mergeProposals(rows, proposals, run, date) {
  const out = rows.map(r => ({ ...r })), byId = new Map(out.map(r => [r.id, r]));
  let added = 0, seen = 0;
  for (const p of proposals) {
    const r = byId.get(p.id);
    if (r) {
      seen++;
      if (!(r.runs_seen ?? []).includes(run)) r.runs_seen = [...(r.runs_seen ?? []), run];
      continue;
    }
    const n = norm({ id: p.id, title: p.title, first_seen: { run, date }, runs_seen: [run], status: "proposed" });
    out.push(n); byId.set(n.id, n); added++;
  }
  return { rows: out, added, seen };
}

// only the links given change
export function setStatus(rows, id, status, links = {}) {
  if (!STATUSES.includes(status)) throw new Error(`status must be one of ${STATUSES.join(", ")}`);
  if (!rows.some(r => r.id === id)) throw new Error(`unknown id ${id}`);
  const set = Object.fromEntries(["spec", "pr", "note"].filter(k => links[k] !== undefined).map(k => [k, links[k]]));
  return rows.map(r => r.id === id ? { ...r, status, ...set } : r);
}

// proposed rows with due first, the oldest due.since first; then today's order: status, more runs_seen, older first_seen, id
const isDue = r => r.status === "proposed" && r.due != null;
export function orderRows(rows) {
  const key = r => [isDue(r) ? 0 : 1, isDue(r) ? `${r.due.since ?? ""}` : "", STATUSES.indexOf(r.status), -(r.runs_seen ?? []).length, r.first_seen?.date ?? "", r.id];
  return [...rows].sort((a, b) => {
    const [x, y] = [key(a), key(b)];
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
    return 0;
  });
}

// by id: a known row moves to a later status only (a re-import never undoes a `set`), takes the links given and keeps
// its own where the row has none, keeps first_seen and title; runs_seen the union in first-seen order. A trigger is
// validated (a bad one fails the whole import); a known row's is replaced when the incoming one differs in a key it
// gives (its read and due then go) and kept when none comes; an incoming read or due is dropped (the evaluation's)
export function importRows(rows, incoming, date) {
  const out = rows.map(r => ({ ...r })), byId = new Map(out.map(r => [r.id, r]));
  let added = 0, updated = 0;
  for (const [i, x0] of incoming.entries()) {
    const n = i + 1, x = without(x0, ["read", "due"]);
    if (!slug(x.id)) throw new Error(`row ${n}: id ${JSON.stringify(x.id)} is not a kebab-case slug`);
    if (!STATUSES.includes(x.status)) throw new Error(`row ${n} (${x.id}): status must be one of ${STATUSES.join(", ")}`);
    if (x.runs_seen !== undefined && !Array.isArray(x.runs_seen)) throw new Error(`row ${n} (${x.id}): runs_seen is not a list`);
    let t = null;
    if (x.trigger != null) {
      const v = validateTrigger(x.trigger, date);
      if (!v.ok) throw new Error(`row ${n} (${x.id}): ${v.why}`);
      t = v.trigger;
    }
    const r = byId.get(x.id);
    if (r) {
      updated++;
      Object.assign(r, { status: STATUSES[Math.max(STATUSES.indexOf(x.status), STATUSES.indexOf(r.status))],
        spec: x.spec ?? r.spec ?? null, pr: x.pr ?? r.pr ?? null, note: x.note ?? r.note ?? null, runs_seen: [...new Set([...(r.runs_seen ?? []), ...(x.runs_seen ?? [])])] });
      const differs = t && (!r.trigger || TKEYS.some(k => (k === "since" || k === "set") && x.trigger[k] === undefined ? false
        : JSON.stringify(t[k]) !== JSON.stringify(r.trigger[k])));
      if (differs) { for (const k of EXTRA) delete r[k]; r.trigger = t; }
      continue;
    }
    if (typeof x.title !== "string" || !x.title.trim()) throw new Error(`row ${n} (${x.id}): no title`);
    const r2 = norm({ ...x, trigger: t, title: oneLine(x.title), first_seen: x.first_seen ?? { run: "import", date }, runs_seen: x.runs_seen ?? [] });
    out.push(r2); byId.set(r2.id, r2); added++;
  }
  return { rows: out, added, updated };
}

// a trigger and its state go before the note: they supersede the note's prose. A proposed row with a note and no
// trigger ends " · untriggered" (decisions/2026-12-02-backlog-triggers); a row with neither prints today's bytes
const lapse = r => r.due && r.read && r.read.met === false ? ` · no longer met (${r.read.run}: ${readingText(r.read, r.trigger)})` : "";
const state = r => r.due ? `due since ${r.due.since} (${r.due.run}): ${readingText(r.due, r.trigger)}${lapse(r)}`
  : r.read ? `last read ${r.read.run}: ${readingText(r.read, r.trigger)}` : "not read yet";
const has = x => x != null && x !== "";
// one line, not cut: run ids and two-decimal values, five runs at most
const fold = t => String(t).replace(/[\s\p{Cc}]+/gu, " ").trim();
const line = r => [r.id, r.status, `seen ${(r.runs_seen ?? []).length}`, oneLine(r.title ?? ""),
  ...["spec", "pr"].filter(k => has(r[k])).map(k => `${k} ${oneLine(r[k])}`),
  ...(r.trigger ? [`trigger ${oneLine(triggerText(r.trigger))}`, fold(state(r))] : []),
  ...(has(r.note) ? [`note ${oneLine(r.note)}`] : []),
  ...(r.status === "proposed" && has(r.note) && !r.trigger ? ["untriggered"] : [])].join(" · ");
const bytes = s => Buffer.byteLength(s);
// a triggered row as the JSONL listing gives it (the debrief's context): its trigger and state in the text line's words,
// not the stored runs, so a due row does not crowd the rows under the cap out (T1-04)
const brief = r => ({ ...without(r, EXTRA), trigger: triggerText(r.trigger), state: fold(state(r)) });

// whole lines only. Past maxBytes every row keeps at least `<id> · <status>` (what a retro reuses and cites), full
// lines going to the first rows that fit; when even those don't fit, as many as do beside "… (<n> more rows)"
export function listLines(rows, { maxBytes = Infinity } = {}) {
  const o = orderRows(rows), ls = o.map(line), short = o.map(r => `${r.id} · ${r.status}${isDue(r) ? " · due" : ""}`);
  if (!ls.length) return "(empty)";
  const b = l => bytes(l + "\n"), sum = a => a.reduce((n, l) => n + b(l), 0);
  if (sum(ls) <= maxBytes) return ls.join("\n");
  let rest = sum(short), used = 0;
  if (rest <= maxBytes) return ls.map((l, i) => { rest -= b(short[i]); const x = used + b(l) + rest <= maxBytes ? l : short[i]; used += b(x); return x; }).join("\n");
  const more = k => `… (${ls.length - k} more rows)`;
  let k = 0;
  while (k < ls.length && used + b(short[k]) + b(more(k + 1)) <= maxBytes) used += b(short[k++]);
  return [...short.slice(0, k), more(k)].join("\n");
}

// ---- the debrief's due lines: computed here, put first under Needs Michael, never worded by a model (T1-03) ----

const title80 = t => { const s = oneLine(t ?? ""); return s.length > 80 ? `${s.slice(0, 79)}…` : s; };
// a spec names a file in the harness's checkout: relative, no "..", a plain path (pasted unquoted), there (the CLI's
// check; dueLines takes it as given)
export const specFile = (home, s) => typeof s === "string" && /^[A-Za-z0-9._/-]+$/.test(s) && !isAbsolute(s) && !s.split("/").includes("..") &&
  (() => { try { return statSync(join(home, s)).isFile(); } catch { return false; } })();
// (rows, { home, specIsFile }) → one markdown line per proposed row with due, oldest first, ready to paste
export function dueLines(rows, { home, specIsFile }) {
  return orderRows(rows).filter(isDue).map(r => {
    const next = has(r.spec) && specIsFile(r.spec) ? `\`harness queue add ${home} --spec ${r.spec}\` then \`harness backlog set ${r.id} queued\``
      : `a spec is the first step; when it is written: \`harness backlog set ${r.id} specced --spec <path>\``;
    return `- Due: **${r.id}** (${title80(r.title)}) · ${triggerText(r.trigger)} · met at ${r.due.run}, ${r.due.since}: ${readingText(r.due, r.trigger)}${lapse(r)} · next: ${next}`;
  });
}

// a due line without its " · no longer met (…)": the one part a run's end may reword after the session copied the line
const unlapse = l => l.replace(/ · no longer met \(.*?\)(?= · next: )/, "");
// the same lone "Nothing." lib/debrief.sh's priority rule passes over
const NOTHING = /^[-*_ ]*(nothing|none)\.?[*_\s]*$/i, HEAD = /^## /;
// (note, lines) → the note with every line it does not hold put first under ## Needs Michael (a lone Nothing. there
// replaced; no such section: one before ## For the next interactive session, or at the end); else the note as given.
// Held: under ## Needs Michael, verbatim save the lapse (the session copied it before a run's end reread the row)
export function withDue(note, lines) {
  const ls = note.split("\n"), bare = ls.map(l => l.replace(/\r$/, ""));
  const nm = bare.findIndex(l => /^## needs michael/i.test(l)), nmEnd = nm < 0 ? nm : bare.findIndex((l, i) => i > nm && HEAD.test(l));
  const held = nm < 0 ? [] : bare.slice(nm + 1, nmEnd < 0 ? bare.length : nmEnd).map(unlapse);
  const missing = lines.filter(l => !held.includes(unlapse(l)));
  if (!missing.length) return note;
  const h = bare.findIndex(l => /^## needs michael/i.test(l));
  if (h >= 0) {
    let i = h + 1, end;
    while (i < ls.length && !ls[i].trim()) i++;
    if (i === ls.length) i = h + 1;   // an empty section ends the note: the lines go before its trailing blank lines
    for (end = i; end < ls.length && !HEAD.test(ls[end]); end++);
    const body = ls.slice(i, end).map((l, k) => [l, i + k]).filter(([l]) => l.trim());
    if (body.length === 1 && NOTHING.test(body[0][0])) ls.splice(body[0][1], 1, ...missing);
    else ls.splice(i, 0, ...missing, ...(i === end && i < ls.length ? [""] : []));
    return ls.join("\n");
  }
  const f = ls.findIndex(l => /^## for the next interactive session/i.test(l));
  if (f >= 0) { ls.splice(f, 0, "## Needs Michael", "", ...missing, ""); return ls.join("\n"); }
  const head = note.replace(/\s*$/, "");
  return `${head ? `${head}\n\n` : ""}## Needs Michael\n\n${missing.join("\n")}\n`;
}

const readRows = p => existsSync(p) ? parseRows(readFileSync(p, "utf8")) : [];
function writeRows(p, rows) { writeFileSync(`${p}.tmp`, formatRows(rows)); renameSync(`${p}.tmp`, p); }
const today = () => new Date().toISOString().slice(0, 10);
const fail = msg => { console.error(`backlog: ${msg}`); return 1; };

function main([cmd, ...args]) {
  try {
    switch (cmd) {
      case "merge": {
        const [store, file, run, date] = args;
        if (!date) return fail("usage: merge <store> <proposals.json> <run> <date>");
        const v = validateProposals(existsSync(file) ? readFileSync(file, "utf8") : "");
        if (!v.ok) { console.log(`backlog: retro-proposals.json invalid: ${v.why.split("\n")[0]}`); return 1; }
        const { rows, added, seen } = mergeProposals(readRows(store), v.proposals, run, date);
        writeRows(store, rows);
        console.log(`backlog: ${added} new, ${seen} seen again`);
        return 0;
      }
      case "validate": {
        const v = validateProposals(existsSync(args[0] ?? "") ? readFileSync(args[0], "utf8") : "");
        if (!v.ok) { console.log(v.why.split("\n")[0]); return 1; }
        return 0;
      }
      case "set": {
        const [store, id, status, ...rest] = args, links = {};
        if (!status) return fail("usage: set <store> <id> <status> [--spec <p>] [--pr <u>] [--note <t>]");
        for (let i = 0; i < rest.length; i += 2) {
          const k = rest[i].replace(/^--/, "");
          if (!["spec", "pr", "note"].includes(k) || rest[i + 1] === undefined) return fail(`set: unknown or empty option ${rest[i]}`);
          links[k] = rest[i + 1];
        }
        writeRows(store, setStatus(readRows(store), id, status, links));
        console.log(`backlog: ${id} → ${status}`);
        return 0;
      }
      case "list": {
        const [store, ...rest] = args, mb = rest.indexOf("--max-bytes");
        const maxBytes = mb >= 0 ? Number(rest[mb + 1]) : Infinity, rows = readRows(store ?? "");
        if (rest.includes("--jsonl")) {   // whole rows that fit in maxBytes (one too big is skipped), then {"more": n} if any didn't
          let out = "", more = 0;
          const tail = n => `${JSON.stringify({ more: n })}\n`;
          const ls = orderRows(rows).map(r => r.trigger ? `${JSON.stringify(brief(r))}\n` : formatRows([r]));
          if (bytes(ls.join("")) <= maxBytes) { process.stdout.write(ls.join("")); return 0; }
          for (const l of ls) if (bytes(out + l + tail(rows.length)) <= maxBytes) out += l; else more++;
          process.stdout.write(out + tail(more));
        } else console.log(listLines(rows, { maxBytes }));
        return 0;
      }
      case "import": {
        const [store, file] = args;
        if (!file) return fail("usage: import <store> <file.jsonl>");
        const incoming = parseRows(readFileSync(file, "utf8"));
        const { rows, added, updated } = importRows(readRows(store), incoming, today());
        writeRows(store, rows);
        console.log(`backlog: imported ${incoming.length} rows (${added} new, ${updated} updated)`);
        return 0;
      }
      case "trigger": {
        const [store, id, ...rest] = args;
        const usage = "usage: trigger <store> <id> <measure> <above|at-least|below|at-most> <bound> --in <k>/<n> | --over <n> --min <m> [--project <name>] [--since <YYYY-MM-DD>] | trigger <store> <id> --clear";
        if (!id || !rest.length) return fail(usage);
        if (rest[0] === "--clear") {
          if (rest.length > 1) return fail(usage);
          writeRows(store, setTrigger(readRows(store), id, null, today()));
          console.log(`backlog: ${id} trigger cleared`);
          return 0;
        }
        const [measure, op, b, ...opts] = rest, o = {};
        if (b === undefined) return fail(usage);
        for (let i = 0; i < opts.length; i += 2) {
          const k = opts[i].startsWith("--") ? opts[i].slice(2) : "";
          if (!["in", "over", "min", "project", "since"].includes(k) || k in o || opts[i + 1] === undefined) return fail(`trigger: unknown, repeated or empty option ${opts[i]}`);
          o[k] = opts[i + 1];
        }
        const num = s => /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : s;   // a word stays a word, for validateTrigger's line
        let window;
        if (o.in !== undefined && o.over === undefined && o.min === undefined) {
          const mm = /^(\d+)\/(\d+)$/.exec(o.in);
          if (!mm) return fail(`trigger: --in takes <k>/<n>, not ${o.in}`);
          window = { kind: "in", k: Number(mm[1]), n: Number(mm[2]) };
        } else if (o.over !== undefined && o.min !== undefined && o.in === undefined) window = { kind: "over", n: num(o.over), min: num(o.min) };
        else return fail("trigger: give --in <k>/<n>, or --over <n> --min <m>");
        const t = { measure, op, bound: num(b), window, ...(o.project !== undefined && { project: o.project }), ...(o.since !== undefined && { since: o.since }) };
        const rows = setTrigger(readRows(store), id, t, today());
        writeRows(store, rows);
        console.log(`backlog: ${id} trigger: ${triggerText(rows.find(r => r.id === id).trigger)}`);
        return 0;
      }
      case "evaluate": {
        const [store, runsFile, ledgerDir, run, date] = args;
        if (!date) return fail("usage: evaluate <store> <runs.jsonl> <ledger dir> <run> <date>");
        let rows;
        try { rows = readRows(store); } catch (e) { console.log(`backlog triggers: not read (${oneLine(e.message)})`); return 1; }
        const ts = rows.filter(r => r.status === "proposed" && r.trigger && validateTrigger(r.trigger, r.trigger.set).ok).map(r => r.trigger);
        let runs = [];
        if (ts.length) {   // the ledger's lines (one that isn't a row passed over), a copy read only when a trigger needs it
          const lines = existsSync(runsFile) ? readFileSync(runsFile, "utf8").split("\n") : [];
          const parsed = lines.flatMap(l => { try { const r = JSON.parse(l); return r && typeof r === "object" && !Array.isArray(r) ? [r] : []; } catch { return []; } });
          // a run read once, from its last line (ledger-line replaces a continued run's; a hand edit might not)
          const ledger = parsed.filter((r, i) => !parsed.slice(i + 1).some(x => x.run === r.run && x.project === r.project));
          const part = x => typeof x === "string" && NAME.test(x) && !/^\.+$/.test(x);   // a path part, never ..
          const copy = r => { if (!part(r.project) || !part(r.run)) return null;
            try { return JSON.parse(readFileSync(`${ledgerDir}/${r.project}/${r.run}/summary.json`, "utf8")); } catch { return null; } };
          const needs = r => ts.some(t => MEASURES.find(m => m.name === t.measure).source === "summary" && inScope(t, [r]).length);
          runs = ledger.map(r => ({ run: r.run, project: r.project, started: r.started, ended_at: r.ended_at, measures: measuresOf(r, needs(r) ? copy(r) : null) }));
        }
        const res = evaluate(rows, runs, { run, date });
        if (res.changed) writeRows(store, res.rows);
        for (const l of evalNotes(res)) console.log(l);
        return 0;
      }
      case "due": case "note-due": {
        const [store, home, note] = args;
        if (!home || (cmd === "note-due" && !note)) return fail(`usage: ${cmd === "due" ? "due <store> <harness home>" : "note-due <store> <harness home> <note>"}`);
        const ls = dueLines(readRows(store), { home, specIsFile: s => specFile(home, s) });
        if (cmd === "due") process.stdout.write(ls.map(l => `${l}\n`).join(""));
        else process.stdout.write(withDue(readFileSync(note, "utf8"), ls));
        return 0;
      }
      default:
        console.error("usage: backlog.mjs merge|set|list|import|trigger|evaluate|due|note-due|validate …");
        return 2;
    }
  } catch (e) { return fail(e.message.split("\n")[0]); }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) process.exit(main(process.argv.slice(2)));
