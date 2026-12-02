// A run's summary (what got done, why the rest didn't, what it cost) and the cross-run ledger. No dependencies.
//   build <worktree> <run-id> <state dir>   → summary.json on stdout (works for v2 runs too)
//   report [--md] <summary.json>…           → the markdown writeup of one or more runs (with the memory peaks from the
//                                             metrics.jsonl beside each, when there is one); a card on a TTY
//   ledger-line <summary.json> <runs.jsonl> → insert or replace this run's row in the ledger
//   suite-runs <summary.json>               → its Suite runs row's value (the retro prompt's {{SUITE_RUNS}}); none for
//                                             a summary from before C1-05
//   helper-note <run.log>                   → the driver's note when a helper of the log's last segment restarted or
//                                             went off (its count, its first reason); nothing for none
//   checks <summary.json>                   → its Checks row's value (the retro prompt's {{CHECKS}}); none for a summary
//                                             from before the check budget (decisions/2026-11-03-check-budget)
//   checks-diff <base names> <tip names>    → one JSON line {added, replaced, removed}: the check names the tip's
//                                             fixture adds, replaces and removes against the base's (the lane's call)
//   trends <runs.jsonl> [--all] [--md] [--by version] → every run in one table, plus failure causes across runs (on a
//                                             TTY the newest 15 as columns, --all every one); or one row per version
//   calibration <ledger dir> <project>      → one sentence for the initializer: how long features really took
//   memory-line <summary.json> <memory.jsonl> → its memory PRs' rows (facts, rules) inserted or replaced by url (a reused PR's review merged), a note each
//   memory-urls <memory.jsonl> <n> [<project>] → the URLs of the rows memory shows (and a project's graduation
//                                             window's), one per line
//   memory <memory.jsonl> <gh answers.jsonl> <n> [<project> [<memory-answers.jsonl> [<policy> [<ledger dir>]]]]
//                                             → harness memory's lines: the newest n memory PRs, each one's state from
//                                             gh's answer ({url, pr}) read at listing time, its review and override,
//                                             Michael's verdicts marked and tallied; with a project and the ledger
//                                             directory the recurrence: line and each facts PR's `· restated:` mark,
//                                             read from the ledger's run copies (read-only); with a project the section
//                                             lines (sectionTally under a tier line, memory.mjs answersBySection under
//                                             answers:) where they split it in two or more, and the auto: line under its policy
//
// Sources: the committed run record (feature_list.json, metrics.jsonl, harness-log.md), and the local state
// (run.log for wall-clock times, attempts.json, verified-*/merged-*/tests-*/ended markers, logs/*.jsonl); entries.jsonl
// only for what the reviews reported.
import { readFileSync, existsSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { schedule, kindOf } from "./features.mjs";
import { events, outcome, isSession, fixPairs } from "./metrics.mjs";
import { reviewFindings, readEntries } from "./entries.mjs";
import { context, card, table, section, rule, cut, displayWidth } from "./view.mjs";
import { captured, isMain, runCli } from "./cli.mjs";
import { latestAnswers, tierOf as headingTier } from "./curator.mjs";
import { answersBySection, answersTally, recurrence, recurrenceLine, restatedMark } from "./memory.mjs";
import { heldFailed } from "./memreview.mjs";

const read = (p, d = null) => (existsSync(p) ? readFileSync(p, "utf8") : d);
const jsonl = p => (read(p, "") ?? "").split("\n").filter(Boolean).map(l => JSON.parse(l));
// flakes.jsonl is appended by lanes at once: a line that isn't a JSON object (half written, a stray null) is passed over
const tolerant = p => (read(p, "") ?? "").split("\n").filter(Boolean).flatMap(l => {
  try { const o = JSON.parse(l); return o && typeof o === "object" && !Array.isArray(o) ? [o] : []; } catch { return []; } });
const ts = s => new Date(s.replace(" ", "T")).getTime() / 1000;
const r2 = x => Math.round(x * 100) / 100;
const cell = s => String(s).replace(/\|/g, "\\|");   // a table cell: a stop reason may hold |
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Pure: the driver's notes about feature <id> in harness-log.md, matched on the exact id ("1" isn't "11", "c++" is text).
// The un-pass note after a session: the fast gate's (decisions/2026-11-03-fast-gate), a fix feature's gate on its red's
// files (`check <files>`, decisions/2026-11-04-fix-rounds), or the full suite's (a whole-suite fix; an older run).
export const redUnpass = /un-passed: (suite|fast tier|check [^\n]*?) red/;
export const redSuite = (hlog, id) => new RegExp(`(^|\\s)${esc(id)} ${redUnpass.source}`, "m").test(hlog);
export const failedRecheck = (hlog, id) => new RegExp(`: ${esc(id)} failed the re-check`).test(hlog);

/** Pure: the median of the non-null values (mean of the two middles for an even count), rounded; null if none. */
export function median(xs, round = Math.round) {
  const v = xs.filter(x => x != null).sort((a, b) => a - b), m = v.length >> 1;
  return v.length ? round(v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2) : null;
}

/** Pure: token sums of metrics rows (null counts as 0), cache hit rate over the whole input, the highest context. */
export function tokenTotals(rows) {
  const t = { in: 0, cache_read: 0, cache_write: 0, out: 0 }, by_role = {};
  for (const r of rows) {
    const b = (by_role[r.role] ??= { in: 0, cache_read: 0, cache_write: 0, out: 0 });
    for (const [k, f] of [["in", "tokens_in"], ["cache_read", "cache_read"], ["cache_write", "cache_write"], ["out", "tokens_out"]]) {
      t[k] += r[f] ?? 0; b[k] += r[f] ?? 0;
    }
  }
  const input = t.in + t.cache_read + t.cache_write, peaks = rows.map(r => r.context_peak).filter(x => x != null);
  return { ...t, cache_hit_rate: input ? Math.round((t.cache_read / input) * 1000) / 1000 : null,
    context_peak: peaks.length ? Math.max(...peaks) : null, by_role };
}

/** Pure: sessions and driver segments from run.log. */
export function parseRunLog(text) {
  const sessions = [], segments = [];
  let open = null, seg = null;
  for (const line of text.split("\n")) {
    const m = line.match(/^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) (.*)$/);
    if (!m) continue;
    const t = ts(m[1]), msg = m[2];
    if (/^run \S+ on /.test(msg)) { seg = { start: t, end: t }; segments.push(seg); continue; }
    if (seg) seg.end = t;
    let o;
    if (/^initializer · /.test(msg)) open = { kind: "init", feature: null, start: t };
    else if ((o = msg.match(/^session (\d+) · (\S+) · /))) open = { kind: "coding", n: Number(o[1]), feature: o[2], start: t };
    else if ((o = msg.match(/^verify (\S+) · /))) open = { kind: "verify", feature: o[1], start: t };
    else if ((o = msg.match(/^(retro|curator|memory review) · /))) open = { kind: o[1].replace(" ", "-"), feature: null, start: t };
    else if ((o = msg.match(/^ {2}(init|coding|verify|retro|curator|memory-review) exit (\d+)/)) && open) {
      sessions.push({ ...open, wall: t - open.start, exit: Number(o[2]) }); open = null;
    }
  }
  return { sessions, segments };
}

/** Pure: the review gate's measure (M6): the review role's share of the run's cost in % with one decimal (null without a
 *  review session or a cost), the review features with an entry, and those whose every entry giving counts (one at
 *  least) reports 0 Critical, 0 Important: an escalated round's clean verdict doesn't hide what the first round found. */
export function reviewSummary(list, rows, entries) {
  const total = rows.reduce((s, r) => s + (r.cost_usd ?? 0), 0), rv = rows.filter(r => r.role === "review");
  const counts = id => entries.filter(e => e?.feature === id).map(e => reviewFindings(e.summary)).filter(Boolean);
  const ran = list.filter(f => kindOf(f) === "review" && entries.some(e => e?.feature === f.id));
  const nothing = ran.filter(f => { const x = counts(f.id); return x.length && x.every(c => !c.critical && !c.important); });
  return { cost_pct: rv.length && total > 0 ? Math.round((rv.reduce((s, r) => s + (r.cost_usd ?? 0), 0) / total) * 1000) / 10 : null,
    found_nothing: nothing.length, reviews: ran.length };
}

const envRow = r => r.env || (r.cost_usd === 0 && (r.turns ?? 0) <= 1) || (r.kind === "coding" && r.result === "error:success");

/** Pure: lanes from run.log's "lane <m> opened (" / "lane <m> closed (" notes: the most open at once, and lane hours (the
 *  sum of each lane's open-to-close time; a lane still open when its segment's log stops closes at that segment's last line). */
export function laneSpans(text) {
  const open = new Map();
  let max = 0, secs = 0, last = null;
  const closeAll = () => { for (const t of open.values()) secs += last - t; open.clear(); };
  for (const line of text.split("\n")) {
    const m = line.match(/^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) (.*)$/);
    if (!m) continue;
    const t = ts(m[1]), msg = m[2];
    let o;
    if (/^run \S+ on /.test(msg)) closeAll();
    last = t;
    if ((o = msg.match(/^lane (\S+) opened \(/)) && !open.has(o[1])) { open.set(o[1], t); max = Math.max(max, open.size); }
    else if ((o = msg.match(/^lane (\S+) closed \(/)) && open.has(o[1])) { secs += t - open.get(o[1]); open.delete(o[1]); }
  }
  closeAll();
  return { max_open: max, lane_hours: r2(secs / 3600) };
}

/** Pure: flakes.jsonl's rows (check.sh's rerun-greens) as {count, names: {<name>: <rows naming it>}}; a whole-suite
 *  rerun (no names) counts as "whole suite", a fast tier's (`tier: "fast"`) as "the fast tier". */
export function flakes(rows) {
  const names = {};
  for (const r of rows) for (const n of r.names?.length ? r.names : [r.tier === "fast" ? "the fast tier" : "whole suite"]) names[n] = (names[n] ?? 0) + 1;
  return { count: rows.length, names };
}

/** Pure: harness-log.md's resolve-session resolutions (lib/resolve.sh's callers' notes), in order, as
 *  [{milestone, files}] with files as the note has them ("a.txt, b.txt"). */
export function resolutions(hlog) {
  return [...hlog.matchAll(/^- [^·\n]*· (\S+): \S+ merged in by a resolve session \((.*); [^;\n]+, \d+ min\); /gm)]
    .map(([, milestone, files]) => ({ milestone, files }));
}

/** Pure: {resolved, escalated, sessions}: the resolutions noted, the milestones whose conflict went to Michael (lane
 *  rebase or merge_one's `<m> conflicts with <main>; not merged`, a lane verify's `<main> conflicts with
 *  harness-lane/<run>/<m>;`; the record branch's isn't a milestone's), and metrics rows of kind resolve. */
export function conflicts(hlog, rows) {
  const to = new Set([...hlog.matchAll(/· (\S+) conflicts with \S+; not merged \(needs Michael\)/g)].map(o => o[1]));
  for (const o of hlog.matchAll(/· \S+ conflicts with harness-lane\/[^/\s]+\/([^\s;]+);/g)) to.add(o[1]);
  return { resolved: resolutions(hlog).length, escalated: to.size, sessions: rows.filter(r => r.kind === "resolve").length };
}

// by count, most first, then by name (C order)
const byCount = o => Object.entries(o).sort(([a, x], [b, y]) => y - x || (a < b ? -1 : a > b ? 1 : 0));

/** Pure: full and fast suite runs per coding session (decisions/2026-10-31-one-full-run, decisions/2026-11-03-fast-gate),
 *  over the real coding rows that carry suite_full (lib/lane.sh's counts from check-runs.log); a row from before C1-05,
 *  or one rebuilt from run.log, has none and counts nothing; one from before T2-03 has no suite_fast and counts 0 fast.
 *  The per-session figures to one decimal, 0 for no such row. */
export function suiteRuns(rows) {
  const cs = rows.filter(r => r.kind === "coding" && !r.env && typeof r.suite_full === "number");
  const sum = k => cs.reduce((s, r) => s + (r[k] ?? 0), 0), per = x => (cs.length ? Math.round(x / cs.length * 10) / 10 : 0);
  const full = sum("suite_full"), fast = sum("suite_fast");
  return { sessions: cs.length, full, fast, runs: sum("suite_runs"), full_per_session: per(full), fast_per_session: per(fast) };
}

/** Pure: the Suite runs row's value (the report and the retro prompt print the same); a summary.json from before T2-03
 *  has no fast figures: 0. */
export function suiteRunsLine(r) {
  return r.sessions ? `${r.full_per_session} full and ${r.fast_per_session ?? 0} fast per coding session (${r.full} full, ${r.fast ?? 0} fast in ${r.sessions}; ${r.runs} runs in all)` : "0";
}

/** Pure: the fix rounds of a run from metrics.jsonl's fix_round and fix_result rows (decisions/2026-11-04-fix-rounds):
 *  a round is fixed when the fix_result of its milestone and round says so (the next verify's suite was green); one
 *  still open, or whose result names a failure, is opened only. Milestones in the order their first round opened. */
export function fixRounds(rows) {
  const out = { opened: 0, fixed: 0, by_milestone: {} };
  for (const p of fixPairs(rows)) for (const c of [out, (out.by_milestone[p.milestone] ??= { opened: 0, fixed: 0 })]) { c.opened++; if (p.fixed) c.fixed++; }
  return out;
}

/** Pure: the Fix rounds row's value. */
export function fixRoundsLine(r) {
  return r.opened ? `${r.opened} opened · ${r.fixed} fixed (${Object.entries(r.by_milestone).map(([m, x]) => `${m} ${x.fixed} of ${x.opened}`).join(", ")})` : "0";
}

// a check-name fixture's names: one per line, blank lines and repeats passed over
const names = t => [...new Set(t.split("\n").filter(l => l.trim()))];
/** Pure: the check names a tip's fixture adds, replaces and removes against a base's (tests/fixtures/check-names.txt:
 *  one name per line, C-sorted; decisions/2026-11-03-check-budget). A removed and an added name in the same hunk (a run
 *  of changed lines between two names both sides hold, or between one and the file's edge, as `git diff` shows a name
 *  changed in place) pair as one replaced; the rest are added and removed. The hunks are read by position in the files,
 *  so an unsorted side pairs where its lines fall; common names in another order on the two sides pair nothing: the
 *  sets' counts. */
export function checksDiff(baseText, tipText) {
  const b = names(baseText), t = names(tipText), bs = new Set(b), ts = new Set(t);
  const removed = b.filter(x => !ts.has(x)).length, added = t.filter(x => !bs.has(x)).length;
  if (b.filter(x => ts.has(x)).join("\n") !== t.filter(x => bs.has(x)).join("\n")) return { added, replaced: 0, removed };
  let i = 0, j = 0, replaced = 0, r = 0, a = 0;
  const flush = () => { replaced += Math.min(r, a); r = 0; a = 0; };
  while (i < b.length || j < t.length) {
    if (i < b.length && !ts.has(b[i])) { r++; i++; }
    else if (j < t.length && !bs.has(t[j])) { a++; j++; }
    else { flush(); i++; j++; }   // the same name on both sides ends the hunk
  }
  flush();
  return { added: added - replaced, replaced, removed: removed - replaced };
}

/** Pure: the Checks row's value (the report, the retro prompt's {{CHECKS}} and the verify note's counts print the same):
 *  `+a ~b −c`, then each milestone's with its budget (over it: `, over`); for a run with no milestone's count (a project
 *  without the fixture) the suite's count, end − start; `not counted` for neither. */
export function checksLine(c) {
  const abc = x => `+${x.added} ~${x.replaced} −${x.removed}`;
  if (c.source === "fixture") {
    const ms = Object.entries(c.by_milestone ?? {}).map(([m, x]) => `${m} ${abc(x)}${x.budget == null ? "" : `, budget ${x.budget}${x.added > x.budget ? ", over" : ""}`}`);
    return `${abc(c)}${ms.length ? ` (${ms.join("; ")})` : ""}`;
  }
  if (c.source === "counts") return `${c.added < 0 ? `−${-c.added}` : `+${c.added}`} (the suite's count, ${c.from} → ${c.to})`;
  return "not counted";
}

// The run's check names (decisions/2026-11-03-check-budget): the lanes' checks-<m> files (each milestone's fixture diff
// at its verified verdict, with its budget) summed, in the list's milestone order; without any (a project without the
// fixture, or no milestone verified), the suite's count end − start; without both counts, none.
function checksOf(state, milestones, tests) {
  const by = {};
  for (const m of milestones) { const t = read(join(state, `checks-${m}`)); if (t) { try { by[m] = JSON.parse(t); } catch { /* half written */ } } }
  const ms = Object.values(by), sum = k => ms.reduce((s, x) => s + (x[k] ?? 0), 0);
  if (ms.length) return { added: sum("added"), replaced: sum("replaced"), removed: sum("removed"), source: "fixture", by_milestone: by };
  if (tests.start != null && tests.end != null) return { added: tests.end - tests.start, source: "counts", from: tests.start, to: tests.end };
  return { source: "none" };
}

// helper_failed's line in run.log (lib/record.sh): the stamp, then `helper restarted: <why>` or `helper off: <why>`
const helperRe = /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d helper (restarted|off): (.*)$/m;

/** Pure: the resident helpers' health from run.log's text (decisions/2026-11-03-resident-helper): how many
 *  `helper restarted:` and `helper off:` lines it holds, the driver's and every lane's, and each distinct reason with its
 *  count, in the order first seen. */
export function helperHealth(text) {
  const h = { restarts: 0, off: 0, whys: {} };
  for (const [, word, why] of text.matchAll(new RegExp(helperRe.source, "gm"))) {
    h[word === "off" ? "off" : "restarts"]++; h.whys[why] = (h.whys[why] ?? 0) + 1;
  }
  return h;
}

/** Pure: the Helper row's value: the reasons by count, most first. */
export function helperLine(h) {
  return h.restarts || h.off ? `${h.restarts} restart${h.restarts === 1 ? "" : "s"} · ${h.off} off (${byCount(h.whys).map(([w, k]) => k > 1 ? `${w} ×${k}` : w).join(", ")})`
    : "0 restarts";
}

/** Pure: the driver's note at a segment's end, from run.log's text: the last segment's (from its last `run <id> on` line;
 *  a log without one is one segment) restarts and offs and its first reason; "" when it has none. */
export function helperNote(text) {
  const starts = [...text.matchAll(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d run \S+ on /gm)], seg = text.slice(starts.at(-1)?.index ?? 0);
  const h = helperHealth(seg);
  return h.restarts || h.off ? `helper: ${h.restarts} restarted, ${h.off} off in this segment (first: ${seg.match(helperRe)[2]}); see run.log` : "";
}

/** Pure: the debrief's flakers, from a project's ledgered summaries: the names in the flakes of <min> or more of the
 *  <last> newest by ended_at (one without it oldest), one line each "<name> ×<runs>"; none: ["(none)"]. */
export function flakers(summaries, last = 5, min = 2) {
  const runs = {};
  const newest = [...summaries].sort((a, b) => (b.ended_at ?? "").localeCompare(a.ended_at ?? "")).slice(0, last);
  for (const s of newest) for (const n of Object.keys(s.flakes?.names ?? {})) runs[n] = (runs[n] ?? 0) + 1;
  const ls = byCount(runs).filter(([, k]) => k >= min).map(([n, k]) => `${n} ×${k}`);
  return ls.length ? ls : ["(none)"];
}

// ---- the curator's acceptance counted (M3-03, decisions/2026-11-07-memory-policy) ----
const MEMORY_KEYS = ["ops", "applied", "dropped", "proposed", "pr", "rules", "rules_pr", "sections"];
const memoryDefault = k => (k === "pr" || k === "rules_pr" ? null : k === "sections" ? { facts: [], rules: [] } : 0);
/** <state dir>'s memory.json (the driver's memory_json) → its keys (the rules PR's beside the facts PR's, N1-01), invalid
 *  left out; null with no file or a bad one */
function memoryOf(state) {
  let m; try { m = JSON.parse(read(join(state, "memory.json"), "null")); } catch { return null; }
  if (!m || typeof m !== "object" || Array.isArray(m)) return null;
  // the review's keys (decisions/2026-11-09-memory-reviewer) only when the review was reached: an older file has none;
  // its cost, wall and model (decisions/2026-11-09-memory-graduation; 0, 0 and null when no session ran; a file from R1
  // has no cost or wall, so none is read: R2's review, M2), the ids (the
  // input's, and the failed ones with their question) only when the file has them: a row needs them to split by tier
  const ids = Array.isArray(m.reviewed_ids) && Array.isArray(m.failed_ids) ? { reviewed_ids: m.reviewed_ids, failed_ids: m.failed_ids } : {};
  return { ...Object.fromEntries(MEMORY_KEYS.map(k => [k, m[k] ?? memoryDefault(k)])),
    ...(Number.isInteger(m.reviewed) ? { reviewed: m.reviewed, held: m.held ?? 0, failed: m.failed ?? 0, review: m.review ?? "ok", merged_by: m.merged_by ?? null,
      ...(Number.isFinite(m.review_cost_usd) ? { review_cost_usd: m.review_cost_usd } : {}), ...(Number.isFinite(m.review_s) ? { review_s: m.review_s } : {}),
      review_model: m.review_model ?? null, fails_dropped: m.fails_dropped === true, ...ids } : {}) };
}
const reviewTail = m => (!Number.isInteger(m.reviewed) ? "" : m.review !== "ok" ? ` · review none (${m.review})`
  : ` · review ${heldFailed(m.held, m.failed)}${Number.isFinite(m.review_cost_usd) ? ` · ${money(m.review_cost_usd)} · ${Math.round((m.review_s ?? 0) / 60)} min` : ""}`);
export const memoryLine = m => `${m.applied} applied · ${m.rules ?? 0} rules · ${m.dropped} dropped · ${m.proposed} proposals · PR ${m.pr ?? "none"} · rules PR ${m.rules_pr ?? "none"}${reviewTail(m)}`;
/** Pure: the ledger's memory.jsonl rows for a summary, one per PR its curator opened (or reused): the facts PR's
 *  (tier facts) then the rules PR's (tier rules), each with the `##` sections its ops touched; none without a PR */
export const memoryRows = (s, at) => {
  const m = s.memory, sec = t => (Array.isArray(m?.sections?.[t]) ? m.sections[t] : []);
  return [...(m?.pr ? [{ run: s.run, project: s.project, tier: "facts", url: m.pr, ops: m.ops, applied: m.applied, dropped: m.dropped, proposed: m.proposed, sections: sec("facts"), ...tierReview(m, "facts"), at }] : []),
    ...(m?.rules_pr ? [{ run: s.run, project: s.project, tier: "rules", url: m.rules_pr, ops: m.ops, rules: m.rules ?? 0, dropped: m.dropped, proposed: m.proposed, sections: sec("rules"), ...tierReview(m, "rules"), at }] : [])];
};
/** Pure: a row's review fields (decisions/2026-11-09-memory-graduation): its own tier's ops counted from the input's
 *  facts/* or rules/* ids, none held or failed without a review; merged_by the facts row's alone (the driver never
 *  merges the rules PR); nothing for a summary without the ids (before R2), which harness memory reads as unreviewed */
function tierReview(m, tier) {
  if (!Number.isInteger(m.reviewed) || !Array.isArray(m.reviewed_ids) || !Array.isArray(m.failed_ids)) return {};
  const mine = id => String(id).startsWith(`${tier}/`), reviewed = m.reviewed_ids.filter(mine).length;
  const failed_ids = m.review === "ok" ? m.failed_ids.filter(mine) : [], failed = failed_ids.length;
  return { reviewed, held: m.review === "ok" ? reviewed - failed : 0, failed, review: m.review, failed_ids,
    merged_by: tier === "facts" ? m.merged_by ?? null : null, fails_dropped: tier === "facts" && m.fails_dropped === true, review_cost_usd: m.review_cost_usd ?? 0 };
}
// a segment's part of its PR's review: whether its tier landed anything (a segment that added no commit left the PR as it
// was) and its review fields as its row carries them
const REVIEW_PART = ["reviewed", "held", "failed", "review", "failed_ids", "merged_by", "fails_dropped"];
const partOf = r => ({ landed: (r.tier === "rules" ? r.rules : r.applied) > 0, ...Object.fromEntries(REVIEW_PART.filter(k => k in r).map(k => [k, r[k]])) });
/** Pure (R2's review, I1): a PR's memory.jsonl row after segment <seg> wrote <row> over <old> (its row so far, or null).
 *  A continue reuses its PR, so the review fields count every segment that landed a commit on it, each kept under its
 *  segment in `segments` (a rerun of one replaces its own part); one landed segment unreviewed (no fields, or a review
 *  none) makes the row unreviewed, its review that segment's why; fails_dropped only when every failed op was dropped.
 *  The counts and sections stay the latest segment's; a row with no review on either side is <row> as before R2 */
export function memoryMerge(old, row, seg) {
  if (!Number.isInteger(row.reviewed) && !old?.segments && !Number.isInteger(old?.reviewed)) return row;
  const parts = { ...(old ? old.segments ?? { _: partOf(old) } : {}), [seg]: partOf(row) }, all = Object.values(parts);
  const use = all.some(p => p.landed) ? all.filter(p => p.landed) : [parts[seg]];
  const sum = k => use.reduce((a, p) => a + (Number.isInteger(p[k]) ? p[k] : 0), 0), fails = use.filter(p => p.failed > 0);
  const bad = use.find(p => !Number.isInteger(p.reviewed) || p.review !== "ok");
  return { ...row, reviewed: sum("reviewed"), held: sum("held"), failed: sum("failed"), review: bad ? bad.review ?? "an earlier segment was not reviewed" : "ok",
    failed_ids: use.flatMap(p => (Array.isArray(p.failed_ids) ? p.failed_ids : [])), merged_by: [...use].reverse().find(p => p.merged_by)?.merged_by ?? null,
    fails_dropped: fails.length > 0 && fails.every(p => p.fails_dropped === true), segments: parts };
}
/** Pure: gh pr view --json state,mergedAt,commits and the PR's tier (facts, the default, or rules) → open · closed ·
 *  merged unchanged · merged edited (unknown: no answer). Unchanged: every commit is the driver's (memory: <run>: <n>
 *  facts, or … rules on harness-rules/<run>, as memory_foreign reads them; a continue adds one per segment), edited:
 *  Michael's or anyone's commit beside them (default) */
export function memoryState(pr, run, tier = "facts") {
  if (!pr?.state) return "unknown";
  if (pr.state === "MERGED" || pr.mergedAt) {
    const word = tier === "rules" ? "rules" : "facts", branch = tier === "rules" ? "harness-rules" : "harness-memory";
    // GitHub's Update branch merge brings main in and edits nothing: neither the driver's nor an edit
    const own = new RegExp(`^memory: ${esc(run)}: \\d+ ${word}$`), update = new RegExp(`^Merge branch '[^']+' into ${branch}/${esc(run)}$`);
    const cs = (Array.isArray(pr.commits) ? pr.commits : []).map(c => c?.messageHeadline ?? "").filter(h => !update.test(h));
    return cs.length && cs.every(h => own.test(h)) ? "merged unchanged" : "merged edited";
  }
  return pr.state === "CLOSED" ? "closed" : "open";
}
/** Pure: harness memory's lines: the newest <n> rows (by at; of <project> when given: memoryShown, the urls memory.sh
 *  asks gh about), one line each with its state from <gh> (url → gh's answer), its review (`held h · failed f`, or
 *  `unreviewed` for a row before R2 or a review none) and Michael's override when one applies (memoryOverride), a run's
 *  first line marked `· <k> answered` when Michael answered k of its items (<answers>, memory-answers.jsonl's rows),
 *  then the counts over those: one line per tier, the answers: line (the shown runs' verdicts, a replaced one once) and
 *  the review: line; with a project, the auto: line last (graduation under its <policy>); (none) for no rows. With a
 *  project, <recur> (memory.mjs recurrence over the shown facts rows, C1-02) and a facts row shown, each facts PR's line
 *  ends `· restated: <run> entries.jsonl:<line>` per fact of it that recurs, and the recurrence: line comes after review:
 *  and before auto: (*default*: none without a project, whose listing keeps review: last; later runs are a project's) */
export const memoryShown = (rows, n, project = "") => rows.map((r, i) => [r, i]).filter(([r]) => !project || r.project === project)
  .sort(([x, i], [y, j]) => String(y.at ?? "").localeCompare(String(x.at ?? "")) || j - i).slice(0, n).map(([r]) => r);   // newest first; a tie: the later row
const tierOf = r => (r.tier === "rules" ? "rules" : "facts");   // a row before N1-01 carries no tier: a facts row
// a row the reviewer read: its fields (R2-01) and a verdict; a row before R2 and a review none are unreviewed
const reviewedRow = r => Number.isInteger(r?.reviewed) && Number.isInteger(r?.held) && Number.isInteger(r?.failed) && r.review === "ok";
const countedRow = r => reviewedRow(r) && r.reviewed > 0;   // one op or more reviewed: the window's, and a hold to close against
// the runs with a declined row: a closed PR of one was closed for its reason (tier 1 is never numbered: any row of the run)
const declinedRuns = answers => new Set(latestAnswers(answers).filter(a => a.verdict === "declined").map(a => a.run));
/** Pure (decisions/2026-11-09-memory-graduation): a row, its state (memoryState) and the declined runs → Michael's
 *  override of the reviewer, read now and never written back: `merged against a fail` (merged unchanged over a fail, by
 *  anyone but the driver, and not of a commit the fails were dropped from: `fails_dropped`, auto's landing by verdict,
 *  whoever merged it), `closed against a hold` (merged
 *  edited or closed, every reviewed op held; a closed PR of a run with a declined row is none), else null */
export function memoryOverride(r, state, declined = new Set()) {
  if (!reviewedRow(r)) return null;
  if (state === "merged unchanged" && r.failed > 0 && r.merged_by !== "driver" && r.fails_dropped !== true) return "merged against a fail";
  if ((state === "merged edited" || (state === "closed" && !declined.has(r.run))) && countedRow(r) && r.failed === 0) return "closed against a hold";
  return null;
}
export const GRADUATION = { window: 8, ops: 10, held_pct: 90, overrides: 1, revisit_pct: 80 };
/** Pure: the window `auto` is read over: <project>'s newest reviewed facts PRs, at most 8 */
export const graduationRows = (rows, project) => memoryShown(rows.filter(r => tierOf(r) === "facts" && countedRow(r)), GRADUATION.window, project);
/** Pure: the rule that earns `auto` (decisions/2026-11-09-memory-graduation): over <project>'s last 8 reviewed facts PRs
 *  (the ledger's rows: the hold counts), at least 10 ops reviewed, at least 90 % held and at most one override (the
 *  only number that needs gh's <states>, url → memoryState) → earned, else not yet; a project on auto under 80 % held
 *  reads revisit (a word: turning auto off is Michael's). A PR gh gave no state for is an override unread, so never
 *  earned (`· unknown <k>`); the per cent is rounded down, never shown at a threshold the counts missed (R2's review,
 *  M1, M3). { word, held, reviewed, pct, overrides, unknown, prs, line } */
export function graduation(rows, states = {}, answers = [], project, policy = "pr") {
  const G = GRADUATION, w = graduationRows(rows, project), declined = declinedRuns(answers);
  const reviewed = w.reduce((a, r) => a + r.reviewed, 0), held = w.reduce((a, r) => a + r.held, 0);
  const overrides = w.filter(r => memoryOverride(r, states[r.url], declined)).length, pct = reviewed ? Math.floor((100 * held) / reviewed) : 0;
  const unknown = w.filter(r => !states[r.url] || states[r.url] === "unknown").length;
  const word = policy === "auto" && reviewed > 0 && 100 * held < G.revisit_pct * reviewed ? "revisit"
    : w.length >= G.window && reviewed >= G.ops && 100 * held >= G.held_pct * reviewed && overrides <= G.overrides && !unknown ? "earned" : "not yet";
  return { word, held, reviewed, pct, overrides, unknown, prs: w.length,
    line: `auto: ${word} (held ${held} of ${reviewed} · ${pct} % · overrides ${overrides} of ${w.length} reviewed PRs · window ${G.window}${unknown ? ` · unknown ${unknown}` : ""})` };
}
// rows with their state (memoryState's word) → a tier line's counts
const stateCounts = rs => {
  const k = st => rs.filter(r => r.state === st).length;
  return `merged unchanged ${k("merged unchanged")} · edited ${k("merged edited")} · closed ${k("closed")} · open ${k("open")}${k("unknown") ? ` · unknown ${k("unknown")}` : ""}`;
};
/** Pure (C1-03): a tier's shown rows (each with its state) grouped by each heading in their sections, first-seen order,
 *  each group counted as the tier's line counts, one line each indented two spaces (`  ## How to verify: merged
 *  unchanged 2 · edited 0 · closed 1 · open 0`). A PR of two sections counts under each (*default*: the PR is the unit
 *  Michael merges or closes); a facts row with none reads `## Gotchas` (tier 1's one heading), a rules row with none `—` */
export function sectionTally(shown, tier) {
  const by = new Map();
  for (const r of shown.filter(r => tierOf(r) === tier)) {
    const ss = Array.isArray(r.sections) && r.sections.length ? r.sections : [tier === "rules" ? "—" : "## Gotchas"];
    for (const s of new Set(ss)) (by.get(s) ?? by.set(s, []).get(s)).push(r);
  }
  return [...by].map(([s, rs]) => `  ${s}: ${stateCounts(rs)}`);
}
export function memoryView(rows, gh, n, project = "", answers = [], policy = "pr", recur = null) {
  const stateOf = r => memoryState(gh[r.url], r.run, tierOf(r)), declined = declinedRuns(answers);
  const shown = memoryShown(rows, n, project).map(r => ({ ...r, tier: tierOf(r), state: stateOf(r) }));
  if (!shown.length) return ["(none)"];
  for (const r of shown) r.override = memoryOverride(r, r.state, declined);
  // section lines (C1-03) only where they split the line above them, two groups or more, and only with a project
  // (*default*s: one group would repeat its line; the all-projects listing stays today's, as for recurrence:)
  const split = ls => (project && ls.length > 1 ? ls : []);
  const tally = t => [`${t}: ${stateCounts(shown.filter(r => r.tier === t))}`, ...split(sectionTally(shown, t))];
  const rd = shown.filter(reviewedRow), sum = k => rd.reduce((a, r) => a + r[k], 0), ov = o => shown.filter(r => r.override === o).length;
  const review = `review: held ${sum("held")} · failed ${sum("failed")} · overrides ${ov("merged against a fail") + ov("closed against a hold")} (merged against a fail ${ov("merged against a fail")} · edited or closed against a hold ${ov("closed against a hold")}) · unreviewed ${shown.length - rd.length}`;
  const runs = [...new Set(shown.map(r => r.run))], count = new Map();
  for (const a of latestAnswers(answers)) count.set(a.run, (count.get(a.run) ?? 0) + 1);
  const mark = r => { const k = count.get(r.run); count.delete(r.run); return k ? ` · ${k} answered` : ""; };   // the run's first line alone
  const col = r => (reviewedRow(r) ? `held ${r.held} · failed ${r.failed}` : "unreviewed");
  const states = project ? Object.fromEntries(graduationRows(rows, project).map(r => [r.url, stateOf(r)])) : {};
  // the recurrence measure only for a project with a facts row shown: a rules line never carries the mark
  const facts = recur && project && shown.some(r => r.tier === "facts") ? recur.facts ?? [] : null;
  const restated = r => (facts && r.tier === "facts" ? facts.filter(f => f.url === r.url).map(restatedMark).filter(Boolean).map(m => ` · ${m}`).join("") : "");
  return [...shown.map(r => (r.tier === "rules"
    ? `${r.run} · ${r.project} · rules · ${r.rules ?? 0} · ${(Array.isArray(r.sections) && r.sections.length ? r.sections : ["—"]).join(", ")} · ${col(r)} · ${r.url} · ${r.state}`
    : `${r.run} · ${r.project} · facts · ${r.applied}/${r.dropped}/${r.proposed} · ${col(r)} · ${r.url} · ${r.state}`) + mark(r) + (r.override ? ` · override: ${r.override}` : "") + restated(r)),
  ...tally("facts"), ...tally("rules"), answersTally(answers, runs), ...split(answersBySection(answers, runs)), review, ...(facts ? [recurrenceLine(recur)] : []), ...(project ? [graduation(rows, states, answers, project, policy).line] : [])];
}

/** The memory sub-command's reading for the recurrence measure (C1-02), read-only and never an error: the shown facts
 *  rows' merged PRs (gh's answers' mergedAt), what each landed (its run copy's memory-result.json `applied`; with no
 *  memory-result.json, memory-ops.json's tier-1 ops, before the follow-up), runs.jsonl's runs of their projects and
 *  each one's entries.jsonl (readEntries), only for the runs started after the first landing. A missing or damaged file
 *  is an unread row or a run with no entries; so is a run with two facts rows in memory.jsonl (<all>: a continue's new
 *  PR beside its first), whose one memory-result.json says only its latest segment's ops. */
function recurrenceRead(ledger, shown, gh, all) {
  const name = s => typeof s === "string" && /^[A-Za-z0-9._-]+$/.test(s) && !/^\.+$/.test(s);   // a path part, never ..
  const json = p => { try { return JSON.parse(readFileSync(p, "utf8")); } catch { return undefined; } };
  const entries = p => { try { return readEntries(p); } catch { return []; } };
  const merged = {}, facts = {}, projects = new Set(shown.map(r => r.project)), seen = new Set(), twice = new Set();
  for (const r of all.filter(r => r && typeof r === "object" && tierOf(r) === "facts")) { const k = `${r.project}\0${r.run}`; (seen.has(k) ? twice : seen).add(k); }
  for (const r of shown) {
    const pr = gh[r.url];
    if (pr?.state !== "MERGED" || typeof pr.mergedAt !== "string") continue;
    merged[r.url] = pr.mergedAt;
    if (!name(r.project) || !name(r.run) || twice.has(`${r.project}\0${r.run}`)) { facts[r.run] = null; continue; }
    // a damaged memory-result.json is unread (null), never read from the ops before the follow-up (undefined: no file)
    const dir = join(ledger, r.project, r.run), res = existsSync(join(dir, "memory-result.json")) ? json(join(dir, "memory-result.json")) ?? null : undefined;
    const ops = res === undefined ? json(join(dir, "memory-ops.json")) : undefined;
    facts[r.run] = Array.isArray(res?.applied) ? res.applied
      : Array.isArray(ops) ? ops.filter(o => typeof o?.section === "string" && headingTier(o.section) === 1) : null;
  }
  const first = Math.min(...Object.values(merged).map(Date.parse).filter(Number.isFinite));   // no run before it can count: its entries are not read
  const runs = tolerant(join(ledger, "runs.jsonl")).filter(r => projects.has(r?.project) && name(r.project) && name(r.run) && typeof r.started === "string" && Date.parse(r.started) > first)
    .map(r => ({ run: r.run, project: r.project, started: r.started, entries: entries(join(ledger, r.project, r.run, "entries.jsonl")) }));
  return recurrence(shown, merged, facts, runs);
}

export function build(wt, run, state) {
  const dir = join(wt, ".harness/runs", run);
  const list = JSON.parse(read(join(dir, "feature_list.json"), '{"features":[]}')).features;
  // a fix round's two rows are no session's: counted on their own (fix_rounds), in no cost, time or session figure
  const metrics = jsonl(join(dir, "metrics.jsonl")), rows = metrics.filter(isSession);
  const log = read(join(dir, "harness-log.md"), "");
  const hlog = log.replace(/(stopped by Michael): .*/g, "$1");   // a stop reason's words are Michael's, never a feature's cause
  const runLog = read(join(state, "run.log"), "");
  const { sessions, segments } = parseRunLog(runLog);
  const att = JSON.parse(read(join(state, "attempts.json"), "{}"));
  const parked = JSON.parse(read(join(state, "parked.json"), "{}"));
  const maxAtt = Number((read(join(state, "max-attempts"), "2") ?? "2").trim());
  const marker = (name) => existsSync(join(state, name));
  const num = (name) => { const v = read(join(state, name)); return v ? Number(v.trim()) : null; };

  // match each logged session to its metrics row (same kind and feature, in order)
  const used = new Set();
  for (const s of sessions) {
    const i = rows.findIndex((r, j) => !used.has(j) && r.kind === s.kind && (s.kind === "init" || s.kind === "retro" || s.kind === "curator" || s.kind === "memory-review" || r.feature === s.feature));
    if (i >= 0) { used.add(i); s.row = rows[i]; }
    else if (s.kind === "coding" && existsSync(join(state, "logs"))) {   // a session the v2 driver didn't record
      const f = readdirSync(join(state, "logs")).find(n => n === `${String(s.n).padStart(2, "0")}-${s.feature}.jsonl`);   // not its .prompt.md
      const o = f ? outcome(events(join(state, "logs", f))) : null;
      s.row = { kind: "coding", feature: s.feature, cost_usd: o?.cost ?? 0, turns: o?.turns ?? 0, env: !!o?.api_error, final: o?.final ?? "" };
    }
  }
  // v2 rows carry no "env": read the transcript to see whether the session ended on an API error (a usage limit)
  const logs = existsSync(join(state, "logs")) ? readdirSync(join(state, "logs")) : [];
  for (const s of sessions.filter(s => s.kind === "coding" && s.row && !("env" in s.row))) {
    const f = logs.find(n => n === `${String(s.n).padStart(2, "0")}-${s.feature}.jsonl`);
    if (f && outcome(events(join(state, "logs", f))).api_error) s.row = { ...s.row, env: true };
  }
  const all = sessions.filter(s => s.row).map(s => ({ ...s.row, wall_s: s.row.wall_s ?? s.wall, exit: s.row.exit ?? s.exit, start: s.start }));
  // rows without a run.log line (shouldn't happen), but a resume's (R2): its cost is the run's, it is never a session
  for (const r of rows.filter((r, j) => !used.has(j) && r.kind !== "entry-resume")) all.push(r);
  const resumes = rows.filter(r => r.kind === "entry-resume");
  const roleOf = (k, id) => k === "coding" ? kindOf(list.find(f => f.id === id) ?? {}) : k;   // a resume's k is its session's
  for (const r of all) { r.env = envRow(r); r.role = roleOf(r.kind, r.feature); }
  for (const r of resumes) r.role = roleOf(r.role, r.feature);

  const verified = new Set(), merged = new Set();
  for (const m of new Set(list.map(f => f.milestone))) {
    if (marker(`verified-${m}`) || new RegExp(`· ${esc(m)} verified`).test(hlog)) verified.add(m);
    if (marker(`merged-${m}`) || new RegExp(`· ${esc(m)} merged into`).test(hlog)) merged.add(m);
  }
  // How the run ended: the driver writes "ended" before the summary; older runs only have their log's last
  // "run ended (<reason>): …" line.
  const ended = read(join(state, "ended"))?.trim()
    ?? [...log.matchAll(/run ended \((.*?)\): /g)].at(-1)?.[1] ?? "running";
  const endReason = ended.replace(/ · \d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/, "");   // only the date: a stop reason may hold " · 2026-"
  const endKind = endReason.replace(/^(stopped by Michael):.*/s, "$1");   // the reason's own words never match a keyword below

  const { blocked } = schedule(list, att, maxAtt, new Set(Object.keys(parked)));
  const blockedBy = new Map(blocked);
  const segStart = segments.at(-1)?.start ?? 0;
  const cause = (f) => {
    if (parked[f.id]) return ["waiting on Michael", parked[f.id].why ?? ""];
    const ss = all.filter(r => r.kind === "coding" && r.feature === f.id);
    const last = ss.at(-1);
    // refusals in an earlier segment explain that segment's end, not this one's (unless this one ended on the limit too)
    const stale = last?.env && (last.start ?? Infinity) < segStart && !/usage limit/.test(endKind);
    if (!ss.length || stale) {
      if (!blockedBy.has(f.id) || !/no feature left|blocked|waiting on Michael/.test(endKind)) return ["not reached", `run ended: ${endReason}`];
      const by = blockedBy.get(f.id);
      return ["blocked", `waits on ${by}, which ${parked[by] ? "is waiting on Michael" : "was given up"}`];
    }
    if (last.env) {
      const cut = ss.some(r => r.env && r.cost_usd > 0);
      return ["usage limit", cut ? "cut off mid-session by the usage limit" : `${ss.filter(r => r.env).length} session(s) refused by the usage limit`];
    }
    if (last.exit === 124) return ["timeout", `session timed out after ${Math.round((last.wall_s ?? 0) / 60)} min`];
    if (/max_turns/.test(last.result ?? "")) return ["max turns", ""];
    if (/budget/.test(last.result ?? "")) return ["budget", ""];
    if (redSuite(hlog, f.id)) return ["red suite", "the suite was red after its session"];
    if (failedRecheck(hlog, f.id)) return ["failed verify", "the verify session found a step that doesn't hold"];
    return ["not done", (last.final ?? "").replace(/\s+/g, " ").slice(0, 200)];
  };

  const paid = [...all, ...resumes];   // what the run spent: a resume's cost and tokens too; its wall time is the driver's
  const cost = paid.reduce((s, r) => s + (r.cost_usd ?? 0), 0);
  const byRole = {};
  for (const r of paid) byRole[r.role] = r2((byRole[r.role] ?? 0) + (r.cost_usd ?? 0));
  const byModel = {};
  for (const r of paid) byModel[r.model ?? "?"] = r2((byModel[r.model ?? "?"] ?? 0) + (r.cost_usd ?? 0));
  const timeByRole = {};
  for (const r of all) timeByRole[r.role] = r2((timeByRole[r.role] ?? 0) + (r.wall_s ?? 0) / 3600);
  const wall = segments.reduce((s, g) => s + (g.end - g.start), 0) / 3600;
  const sessionsH = all.reduce((s, r) => s + (r.wall_s ?? 0), 0) / 3600;
  const passing = list.filter(f => f.passes);
  const featureCost = id => r2(all.filter(r => r.kind === "coding" && r.feature === id).reduce((s, r) => s + (r.cost_usd ?? 0), 0));
  const count = re => (hlog.match(re) ?? []).length;
  const nVerified = passing.filter(f => verified.has(f.milestone)).length;
  const tokens = tokenTotals(paid);
  const realCoding = all.filter(r => r.kind === "coding" && !r.env);
  const tried = list.filter(f => realCoding.some(r => r.feature === f.id));
  // rework: a feature the suite or a verify sent back, or that took more than one real session; a review gate's Opus
  // round (noted "review <id>: …; one round on <model>") is not a second try
  const rounds = id => count(new RegExp(`· review ${esc(id)}: [^\n]*; one round on `, "g"));
  const rework = list.filter(f => redSuite(hlog, f.id) || failedRecheck(hlog, f.id) || realCoding.filter(r => r.feature === f.id).length - rounds(f.id) > 1).map(f => f.id);
  const failed = count(/failed the re-check/g);
  const memory = memoryOf(state);

  return {
    run, project: wt.split("/").at(-2), branch: `harness/${run}`,
    started: segments[0] ? new Date(segments[0].start * 1000).toISOString() : null,
    ended_at: segments.at(-1) ? new Date(segments.at(-1).end * 1000).toISOString() : null,
    end_reason: endReason, continuations: Math.max(0, segments.length - 1),
    features: { total: list.length, passing: passing.length, verified: nVerified,
      merged: passing.filter(f => merged.has(f.milestone)).length },
    milestones: [...new Set(list.map(f => f.milestone))].map(m => {
      const fs = list.filter(f => f.milestone === m);
      return { id: m, features: fs.length, passing: fs.filter(f => f.passes).length, verified: verified.has(m), merged: merged.has(m) };
    }),
    tests: { start: num("tests-start"), end: num("tests-end") },
    flakes: flakes(tolerant(join(state, "green", "flakes.jsonl"))),
    fix_rounds: fixRounds(metrics),
    suite_runs: suiteRuns(all),
    ...memory ? { memory } : {},   // the curator's counts and PR; no key for a run whose curator wrote no memory.json
    checks: checksOf(state, [...new Set(list.map(f => f.milestone).filter(Boolean))], { start: num("tests-start"), end: num("tests-end") }),
    conflicts: conflicts(hlog, rows), resolutions: resolutions(hlog),
    cost: { total: r2(cost), per_passing_feature: passing.length ? r2(cost / passing.length) : null, by_role: byRole, by_model: byModel,
      manager: 0 },
    time: { wall_h: r2(wall), sessions_h: r2(sessionsH), driver_h: r2(Math.max(0, wall - sessionsH)), by_role_h: timeByRole },
    lanes: { ...laneSpans(runLog), wall_hours: r2(wall) },
    helper: helperHealth(runLog),
    tokens,
    per_verified_feature: { cost: nVerified ? r2(cost / nVerified) : null,
      tokens: nVerified ? Math.round((tokens.in + tokens.cache_read + tokens.cache_write + tokens.out) / nVerified) : null },
    orientation: { tokens: median(realCoding.map(r => r.orient_tokens)), turns: median(realCoding.map(r => r.orient_turns)),
      seconds: median(realCoding.map(r => r.orient_s), r2) },
    rework,
    first_attempt_pass_rate: tried.length ? r2(tried.filter(f => f.passes && !rework.includes(f.id)).length / tried.length) : null,
    verify_fail_rate: failed + nVerified ? r2(failed / (failed + nVerified)) : null,
    review: reviewSummary(list, paid, readEntries(join(dir, "entries.jsonl")).filter(e => e?.kind === "coding")),
    harness: { version: read(join(state, "harness-version"))?.trim() || null,
      dirty: marker("harness-dirty") ? read(join(state, "harness-dirty")).trim() === "1" : null },
    sessions: { total: all.length, real: all.filter(r => !r.env).length, environmental: all.filter(r => r.env).length },
    guards: { repairs: count(/restored the feature list/g), red_unpass: count(new RegExp(redUnpass.source, "g")),
      verify_failed: failed, limit_waits: count(/hit a limit/g), verify_escalations: count(/re-running on/g),
      merges: count(/merged into/g) },
    features_detail: list.map(f => {
      const [c, detail] = f.passes ? [null, null] : cause(f);
      return { id: f.id, milestone: f.milestone, kind: kindOf(f), model: f.model ?? null, passes: !!f.passes,
        verified: !!f.passes && verified.has(f.milestone), merged: !!f.passes && merged.has(f.milestone),
        sessions: all.filter(r => r.kind === "coding" && r.feature === f.id && !r.env).length,
        refused: all.filter(r => r.kind === "coding" && r.feature === f.id && r.env).length,
        minutes: Math.round(all.filter(r => r.kind === "coding" && r.feature === f.id).reduce((s, r) => s + (r.wall_s ?? 0), 0) / 60),
        cost: featureCost(f.id), cause: c, detail };
    }),
  };
}

const money = x => (x == null ? "–" : `$${x.toFixed(2)}`);
const kilo = x => (x == null ? "–" : x >= 999950 ? `${(x / 1e6).toFixed(1)}M` : x >= 999.95 ? `${(x / 1e3).toFixed(1)}k` : `${x}`);
const rate = x => (x == null ? "–" : x.toFixed(2));

/** Pure: ledger rows grouped by the harness that drove them (version, +dirty), in order of first appearance; rows
 *  from before E1-07 have no version and group as "–". Missing keys count as null. */
export function byVersion(rows) {
  const groups = new Map();
  for (const r of rows) {
    const k = r.harness_version ? `${r.harness_version}${r.harness_dirty ? "+dirty" : ""}` : "–";
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  const sum = (rs, k) => rs.reduce((a, r) => a + (r[k] ?? 0), 0), keep = x => x;
  return ["| Harness | Runs | Passing | $/passing feature | Cache hit (median) | Orientation tokens (median) | First-attempt (median) |",
    "|---|---|---|---|---|---|---|",
    ...[...groups].map(([k, rs]) => {
      const p = sum(rs, "passing"), c = sum(rs, "cost");
      return `| ${k} | ${rs.length} | ${p}/${sum(rs, "total")} | ${money(p ? c / p : null)} | ${rate(median(rs.map(r => r.cache_hit_rate), keep))} | ${kilo(median(rs.map(r => r.orient_tokens)))} | ${rate(median(rs.map(r => r.first_attempt_pass_rate), keep))} |`;
    })];
}

// The table's rows, [markdown label, value, view label]: the markdown and the TTY card print the same values
function reportRows(s) {
  const causes = {};
  for (const f of s.features_detail.filter(f => !f.passes)) causes[f.cause] = (causes[f.cause] ?? 0) + 1;
  const ms = s.milestones;
  const roles = ["init", "plan", "build", "fix", "review", "check", "docs", "verify", "resolve", "retro", "curator", "memory-review"].filter(r => s.cost.by_role[r] != null);
  const tests = s.tests.start != null || s.tests.end != null ? `${s.tests.start ?? "?"} → ${s.tests.end ?? "?"} (baseline at run start → end)` : "not recorded";
  return [
    ["Passing", `**${s.features.passing}/${s.features.total}** · verified ${s.features.verified} (${ms.filter(m => m.verified).map(m => m.id).join(", ") || "none"}) · merged ${s.features.merged} (${ms.filter(m => m.merged).map(m => m.id).join(", ") || "none"})`, "passing"],
    ["Tests", tests, "tests"],
    // no row for a summary written before the rerun guard (N1-04)
    ...(s.flakes ? [["Flakes", s.flakes.count ? `${s.flakes.count} · ${byCount(s.flakes.names).map(([n, k]) => k > 1 ? `${n} ×${k}` : n).join(", ")}` : "0", "flakes"]] : []),
    // no row for a summary written before fix rounds (decisions/2026-11-04-fix-rounds)
    ...(s.fix_rounds ? [["Fix rounds", fixRoundsLine(s.fix_rounds), "fix rounds"]] : []),
    // no row for a summary written before C1-05
    ...(s.suite_runs ? [["Suite runs", suiteRunsLine(s.suite_runs), "suite runs"]] : []),
    // no row for a summary written before the check budget (decisions/2026-11-03-check-budget)
    ...(s.checks ? [["Checks", checksLine(s.checks), "checks"]] : []),
    // no row for a summary without the curator's memory.json (before M3-03, or no curator)
    ...(s.memory ? [["Memory", memoryLine(s.memory), "memory"]] : []),
    // no row for a summary written before conflict resolution (N2-05)
    ...(s.conflicts ? [["Conflicts", s.conflicts.resolved ? `${s.conflicts.resolved} resolved by sessions (${(s.resolutions ?? []).map(r => `${r.milestone}: ${r.files}`).join("; ")}), ${s.conflicts.escalated} to Michael`
      : `0 resolved, ${s.conflicts.escalated} to Michael`, "conflicts"]] : []),
    ["Spend", `**${money(s.cost.total)}** total · **${money(s.cost.per_passing_feature)}** per passing feature`, "spend"],
    ["Spend by role", `${roles.map(r => `${r} ${money(s.cost.by_role[r])}`).join(" · ")} · manager (the bash driver) $0.00`, "by role"],
    ...(s.review?.cost_pct != null ? [["Review share", `${s.review.cost_pct} % of the run's cost · ${s.review.found_nothing} of ${s.review.reviews} reviews found nothing Critical or Important`, "review"]] : []),
    // summaries written before E1-06 have no tokens or quality keys: no rows for them
    ...(s.tokens ? [["Tokens", `${kilo(s.tokens.in + s.tokens.cache_read + s.tokens.cache_write)} in (cache hit ${rate(s.tokens.cache_hit_rate)}) · context peak ${kilo(s.tokens.context_peak)} · orientation ${kilo(s.orientation.tokens)} tokens / ${s.orientation.turns ?? "–"} turns (median) · per verified feature ${kilo(s.per_verified_feature.tokens)} tokens, ${money(s.per_verified_feature.cost)}`, "tokens"],
      ["Quality", `first-attempt pass rate ${rate(s.first_attempt_pass_rate)} · rework ${s.rework.join(", ") || "none"} · verify-fail rate ${rate(s.verify_fail_rate)}`, "quality"]] : []),
    ["Time", `${s.time.wall_h} h wall: sessions ${s.time.sessions_h} h (${Object.entries(s.time.by_role_h).map(([r, h]) => `${r} ${h}`).join(", ")}), driver ${s.time.driver_h} h`, "time"],
    // no row for a summary written before lanes (P2-06), nor for a run whose log has no lane notes (before P1)
    ...(s.lanes?.max_open ? [["Lanes", `at most ${s.lanes.max_open} open at once · ${s.lanes.lane_hours} lane hours in ${s.lanes.wall_hours} h wall`, "lanes"]] : []),
    // no row for a summary written before the helpers' health was in it (decisions/2026-11-03-resident-helper)
    ...(s.helper ? [["Helper", helperLine(s.helper), "helper"]] : []),
    ["Sessions", `${s.sessions.total} (${s.sessions.real} real, ${s.sessions.environmental} refused by limits/API errors)`, "sessions"],
    ["Ended", `${s.end_reason}${s.continuations ? ` (after ${s.continuations} continuation${s.continuations > 1 ? "s" : ""})` : ""}`, "ended"],
    ["Not passing", Object.entries(causes).map(([c, n]) => `${c} ${n}`).join(" · ") || "none", "not passing"],
  ];
}

const peakLine = r => `${r.feature ?? r.role ?? r.kind} · ${r.model} · ${r.mem_peak_mb} MB`;
const sessionsOf = f => `${f.sessions}${f.refused ? ` + ${f.refused} refused` : ""}`;

/** Pure: the writeup of one run's summary.json; <metrics> (its metrics.jsonl rows) adds the sessions whose scope peaked
 *  over 2 GB (decisions/2026-10-25-session-memory-peaks), which summary.json doesn't carry. */
export function report(s, metrics = []) {
  const lines = [
    `## ${s.run} · ${s.project}`, "",
    `| | |`, `|---|---|`,
    // a stop reason may hold |, and a helper's reason (a bad header's bytes); no other value can: one cell
    ...reportRows(s).map(([label, v]) => `| ${label} | ${label === "Ended" || label === "Helper" ? cell(v) : v} |`),
  ];
  const open = s.features_detail.filter(f => !f.passes);
  if (open.length) {
    lines.push("", "| Feature | Cause | Detail | Sessions | $ |", "|---|---|---|---|---|");
    for (const f of open) lines.push(`| ${f.id} | ${f.cause} | ${(f.detail ?? "").replace(/\|/g, "/")} | ${sessionsOf(f)} | ${money(f.cost)} |`);
  }
  const peaks = metrics.filter(r => r.mem_peak_mb > 2048);
  if (peaks.length) lines.push("", "### Memory peaks over 2 GB", "", ...peaks.map(r => `- ${peakLine(r)}`));
  return lines.join("\n");
}

/** Pure: report() for a person at a terminal (U3-07): the same values as a card (no ** marks), the features not passing
 *  as columns, the memory peaks as a section. Lines, each within ctx.width. */
export function reportView(s, metrics, ctx) {
  // ** is the markdown's bold in the two rows it marks; anywhere else (a stop reason) it is the text's own
  const plain = (label, v) => ["passing", "spend"].includes(label) ? v.replace(/\*\*/g, "") : v;
  const out = card(`${s.run} · ${s.project}`, reportRows(s).map(([, value, label]) => ({ label, value: plain(label, value) })), ctx);
  const open = s.features_detail.filter(f => !f.passes);
  if (open.length) out.push("", section("NOT PASSING", open.length, "", ctx), ...table(open.map(f => ({ id: f.id, cause: f.cause, detail: f.detail ?? "",
    sessions: sessionsOf(f), cost: money(f.cost) })), [{ key: "id", cut: false }, { key: "cause", max: 24 }, { key: "detail", flex: true },
    { key: "sessions", align: "right" }, { key: "cost", align: "right" }], ctx));
  const peaks = metrics.filter(r => r.mem_peak_mb > 2048);
  if (peaks.length) out.push("", section("MEMORY PEAKS OVER 2 GB", peaks.length, "", ctx), ...peaks.map(r => cut(peakLine(r), ctx.width, ctx)));
  return out;
}

// the trends table's last line, over every row
function trendsTotal(rows) {
  const tot = {};
  for (const r of rows) for (const [c, n] of Object.entries(r.causes)) tot[c] = (tot[c] ?? 0) + n;
  const p = rows.reduce((s, r) => s + r.passing, 0), c = rows.reduce((s, r) => s + r.cost, 0);
  return `${rows.length} runs · ${p} features passed · ${money(c)} · ${money(p ? c / p : null)} per passing feature · not passing by cause: ${Object.entries(tot).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join(", ") || "none"}`;
}

const causeList = r => Object.entries(r.causes).map(([c, n]) => `${c} ${n}`).join(", ") || "–";

/** Pure: trends for a person (U3-07): the newest 15 ledger rows by ended_at (every row with all) as columns under a
 *  header row, "<k> older: harness trends --all" when some were left out, then the total line over all rows. */
export function trendsView(rows, { all = false } = {}, ctx) {
  const at = r => (r.ended_at ? new Date(r.ended_at).getTime() || 0 : 0);
  const shown = [...rows].sort((x, y) => at(y) - at(x)).slice(0, all ? rows.length : 15), k = rows.length - shown.length;
  const head = { run: "run", project: "project", pass: "passing", tests: "tests", cost: "$", per: "$/f", wall: "wall h", ended: "ended", causes: "not passing" };
  const body = shown.map(r => ({ run: r.run, project: r.project, pass: `${r.passing}/${r.total}`, tests: `${r.tests_start ?? "?"} → ${r.tests_end ?? "?"}`,
    cost: money(r.cost), per: money(r.per_passing), wall: String(r.wall_h ?? "–"), ended: r.end_reason ?? "", causes: causeList(r) }));
  const right = ["pass", "cost", "per", "wall"];
  // narrow (a phone): no project (a run id names it), tests, $/f or wall, and the causes before the flex, so a run is
  // its line and the ended line below
  const keys = ctx.narrow ? ["run", "pass", "cost", "causes", "ended"] : ["run", "project", "pass", "tests", "cost", "per", "wall", "ended", "causes"];
  const cols = keys.map(key => ({ key, ...key === "run" ? { cut: false } : {},
    ...key === "ended" ? { flex: true } : { align: right.includes(key) ? "right" : "left" }, ...key === "causes" ? { max: ctx.narrow ? 16 : 30 } : {} }));
  // the total line kept whole: its parts filled into lines of the width, a part wider than that (many causes) at its ", "
  const fill = (parts, j) => parts.reduce((ls, p) => {
    if (ls.length && displayWidth(`${ls.at(-1)}${j}${p}`) <= ctx.width) ls[ls.length - 1] += `${j}${p}`;
    else { if (ls.length && j === ", ") ls[ls.length - 1] += ","; ls.push(p); }   // a list broken mid-way keeps its comma
    return ls;
  }, []);
  const total = fill(trendsTotal(rows).split(" · "), " · ")
    .flatMap(l => displayWidth(l) <= ctx.width ? [l] : fill(l.split(", "), ", ")).map(l => cut(l, ctx.width, ctx));
  return [...table([head, ...body], cols, ctx), ...k ? [`${k} older: harness trends --all`] : [], rule(ctx), ...total];
}

export const main = captured(([cmd, ...a], io, say) => {
  if (cmd === "build") { say(JSON.stringify(build(resolve(a[0]), a[1], resolve(a[2])), null, 2)); return 0; }
  const ctx = context({ env: io.env ?? process.env, isTTY: io.isTTY, columns: io.columns });
  if (cmd === "report") {   // --md: the markdown even on a TTY (finish's report.md)
    const md = a.includes("--md") || !ctx.tty, files = a.filter(x => x !== "--md");
    const one = p => [JSON.parse(readFileSync(p, "utf8")), jsonl(join(dirname(p), "metrics.jsonl"))];
    say(files.map(p => md ? report(...one(p)) : reportView(...one(p), ctx).join("\n")).join("\n\n")); return 0;
  }
  if (cmd === "helper-note") { const n = helperNote(read(a[0], "")); if (n) say(n); return 0; }
  if (cmd === "suite-runs") { const r = JSON.parse(readFileSync(a[0], "utf8")).suite_runs; if (r) say(suiteRunsLine(r)); return 0; }
  if (cmd === "checks") { const c = JSON.parse(readFileSync(a[0], "utf8")).checks; if (c) say(checksLine(c)); return 0; }
  if (cmd === "checks-diff") { say(JSON.stringify(checksDiff(readFileSync(a[0], "utf8"), readFileSync(a[1], "utf8")))); return 0; }
  if (cmd === "ledger-line") {
    const s = JSON.parse(readFileSync(a[0], "utf8"));
    const causes = {};
    for (const f of s.features_detail.filter(f => !f.passes)) causes[f.cause] = (causes[f.cause] ?? 0) + 1;
    const row = { run: s.run, project: s.project, started: s.started, ended_at: s.ended_at, end_reason: s.end_reason,
      continuations: s.continuations, ...s.features, tests_start: s.tests.start, tests_end: s.tests.end,
      cost: s.cost.total, per_passing: s.cost.per_passing_feature, by_role: s.cost.by_role, wall_h: s.time.wall_h,
      sessions: s.sessions, guards: s.guards, causes,
      // E1-07: which harness ran it, and the run's telemetry (summaries from before E1-06 have none: null)
      harness_version: s.harness?.version ?? null, harness_dirty: s.harness?.dirty ?? null,
      tokens: s.tokens ? { in: s.tokens.in, cache_read: s.tokens.cache_read, cache_write: s.tokens.cache_write, out: s.tokens.out } : null,
      cache_hit_rate: s.tokens?.cache_hit_rate ?? null, context_peak: s.tokens?.context_peak ?? null,
      per_verified: s.per_verified_feature ?? null, orient_tokens: s.orientation?.tokens ?? null,
      first_attempt_pass_rate: s.first_attempt_pass_rate ?? null, rework: s.rework?.length ?? null,
      verify_fail_rate: s.verify_fail_rate ?? null, review_cost_pct: s.review?.cost_pct ?? null, memory: s.memory ?? null };
    const rows = jsonl(a[1]).filter(r => r.run !== s.run);
    rows.push(row);
    writeFileSync(a[1], rows.map(r => JSON.stringify(r)).join("\n") + "\n");
    return 0;
  }
  if (cmd === "memory-line") {   // the ledger's memory.jsonl (ledger() holds its lock); a line that isn't a row is passed over
    const rows = memoryRows(JSON.parse(readFileSync(a[0], "utf8")), new Date().toISOString());
    if (!rows.length) return 0;
    // a continue's reused PR: its row merged with the earlier segments' (memoryMerge), keyed by this segment
    const urls = new Set(rows.map(r => r.url)), had = tolerant(a[1]), seg = String(JSON.parse(readFileSync(a[0], "utf8")).continuations ?? 0);
    const merged = rows.map(r => memoryMerge(had.findLast(o => o?.url === r.url) ?? null, r, seg));
    writeFileSync(a[1], [...had.filter(r => !urls.has(r.url)), ...merged].map(r => JSON.stringify(r)).join("\n") + "\n");
    for (const row of rows) say(row.tier === "rules" ? `ledger: memory rules PR ${row.url} in memory.jsonl (${row.rules} rules · ${row.sections.join(", ") || "—"})`
      : `ledger: memory PR ${row.url} in memory.jsonl (${row.applied} applied · ${row.dropped} dropped · ${row.proposed} proposals)`);
    return 0;
  }
  if (cmd === "memory-urls") {   // the rows shown, then (with a project) the graduation window's past them
    const rows = tolerant(a[0]), us = new Set([...memoryShown(rows, Number(a[1]) || 10, a[2] ?? ""), ...(a[2] ? graduationRows(rows, a[2]) : [])].map(r => r.url));
    for (const u of us) say(u); return 0;
  }
  if (cmd === "memory") {   // <memory.jsonl> <gh answers> <n> [<project> [<memory-answers.jsonl> [<policy> [<ledger dir>]]]]: a missing file is no rows
    const [file, answers, n, project, verdicts, policy, ledger] = a, gh = {}, rows = tolerant(file);
    for (const r of tolerant(answers)) if (r?.url) gh[r.url] = r.pr;
    const shown = ledger && project ? memoryShown(rows, Number(n) || 10, project).filter(r => tierOf(r) === "facts") : [];   // a project's alone
    say(memoryView(rows, gh, Number(n) || 10, project ?? "", verdicts ? tolerant(verdicts) : [], policy || "pr", shown.length ? recurrenceRead(ledger, shown, gh, rows) : null).join("\n")); return 0;
  }
  if (cmd === "trends") {
    const rows = jsonl(a[0]), opt = a.slice(1), by = opt.indexOf("--by");
    if (by >= 0 && opt[by + 1] === "version") opt.splice(by, 2, "--by-version");
    if (opt.some(o => !["--all", "--md", "--by-version"].includes(o))) { console.error("usage: summary.mjs trends <runs.jsonl> [--all] [--md] [--by version]"); return 2; }
    // --by version keeps its markdown on a TTY (decisions/2026-10-27-read-views)
    if (opt.includes("--by-version")) { say(byVersion(rows).join("\n")); return 0; }
    if (ctx.tty && !opt.includes("--md")) { say(trendsView(rows, { all: opt.includes("--all") }, ctx).join("\n")); return 0; }
    say("| Run | Project | Passing | tests (baseline → end) | $ | $/feature | Wall h | Ended | Not passing |\n|---|---|---|---|---|---|---|---|---|");
    for (const r of rows) say(`| ${r.run} | ${r.project} | ${r.passing}/${r.total} (merged ${r.merged}) | ${r.tests_start ?? "?"} → ${r.tests_end ?? "?"} | ${money(r.cost)} | ${money(r.per_passing)} | ${r.wall_h} | ${cell(r.end_reason)} | ${causeList(r)} |`);
    say(`\n${trendsTotal(rows)}`);
    return 0;
  }
  if (cmd === "flakers") {   // <ledger>/<project>: the debrief's flakes block
    const d = a[0], ss = existsSync(d) ? readdirSync(d).map(r => { try { return JSON.parse(read(join(d, r, "summary.json"), "null")); } catch { return null; } }) : [];
    say(flakers(ss.filter(s => s && typeof s === "object")).join("\n")); return 0;
  }
  if (cmd === "calibration") {
    const [dir, project] = a, mins = { all: [], project: [] };
    for (const p of existsSync(dir) ? readdirSync(dir) : []) {
      const pd = join(dir, p);
      if (!existsSync(pd) || p.endsWith(".jsonl")) continue;
      for (const r of readdirSync(pd)) {
        const s = JSON.parse(read(join(pd, r, "summary.json"), "null"));
        for (const f of s?.features_detail ?? []) if (f.passes && f.sessions && f.minutes) {
          mins.all.push(f.minutes); if (p === project) mins.project.push(f.minutes);
        }
      }
    }
    const q = (xs, p) => [...xs].sort((x, y) => x - y)[Math.min(xs.length - 1, Math.floor(p * xs.length))];
    const line = (xs, what) => `${what}: ${xs.length} passing features, median ${q(xs, 0.5)} min, 90th percentile ${q(xs, 0.9)} min`;
    say(mins.all.length ? [mins.project.length ? line(mins.project, `this project`) : null, line(mins.all, "all projects")]
      .filter(Boolean).join("; ") + ". Size features against these numbers, not guesses." : "no earlier runs are recorded yet.");
    return 0;
  }
  console.error("usage: summary.mjs build|report|ledger-line|memory-line|memory|trends|flakers|calibration …");
  return 2;
});

if (isMain(import.meta.url)) runCli(main);
