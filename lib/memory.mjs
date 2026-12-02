// Michael's answers to a run's numbered rules and proposals (N2-03): `harness memory accept|decline <run>/<n> --why`
// is one row of <ledger>/memory-answers.jsonl, the latest per <run>/<n>; `harness memory decline <run> --why` is the
// run-level row (the facts PR closed with a reason: n and key null, V2-01); lib/memory.sh holds the ledger lock and commits.
// The next curator reads them in its prompt and apply drops what they closed (lib/curator.mjs answersText, apply).
// decisions/2026-11-08-memory-session-and-answers
//   proposals <memory-result.json> <run> <memory-answers.jsonl> → the run's numbered items, each with any verdict
//   answer <memory-answers.jsonl> <memory-result.json> <project> <run> <n|-> <accepted|declined> <why>
//                                                    → the row written (an earlier one for <run>/<n> replaced; - the
//                                                      run-level row, a decline only), its line;
//                                                      a bad <n> or why: one line, exit 1, the file untouched
// The recurrence measure (docs/specs/2026-12-02-memory-recurrence.md C1-01), pure, for harness memory's listing:
//   recurrence(rows, merged, facts, runs) → per landed fact, the later runs of its project whose entries restate it
//   recurrenceLine(result) → the `recurrence:` line · restatedMark(fact) → a PR line's `restated: <run> entries.jsonl:<line>`
// Acceptance per section (C1-03), pure: answersBySection(rows, runs) → the lines under harness memory's answers: line
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { captured, isMain, runCli } from "./cli.mjs";
import { STAMP, WHY_MAX, badWhy, cut, itemKey, itemSaid, latestAnswers, readJsonl, runLevel } from "./curator.mjs";
import { factKey } from "./entries.mjs";

/** Pure: memory-result.json → its numbered items (the rules, then the proposals: <run>/<n>), each with its key */
export const items = r => [...(r?.rules ?? []), ...(r?.proposed ?? [])].filter(o => Number.isInteger(o?.n))
  .map(o => ({ n: o.n, tier: o.tier, op: o.op, file: o.file, section: o.section, text: o.op === "delete" ? o.anchor : o.text, key: itemKey(o) }))
  .map(x => ({ ...x, said: itemSaid(x) }))
  .sort((x, y) => x.n - y.n);

/** Pure: a result and one verdict → { row } in memory-answers.jsonl's shape, or { why } (no such <n>, a bad why). No n
 *  is the run-level decline: the facts PR closed with a reason (tier 1 is not numbered), its file, section, text and
 *  key null, so apply matches no op by it and declinedRuns reads the close as none (*default*, decisions/2026-11-10-review-surface-verbs) */
export function answerRow(r, { run, project, n, verdict, why, at }) {
  if (n === undefined || n === null) {
    if (verdict !== "declined") return { why: "a run alone takes decline only: accept names <run>/<n>" };
    if (badWhy(why)) return { why: `--why must be one non-blank line of at most ${WHY_MAX} characters` };
    return { row: { run, project, n: null, tier: 1, verdict, why, file: null, section: null, text: null, key: null, at } };
  }
  const xs = items(r), it = xs.find(x => x.n === n);
  const span = xs.length > 1 ? `${run}/${xs[0].n} to ${run}/${xs.at(-1).n}` : `${run}/${xs[0]?.n}`;
  if (!it) return { why: xs.length ? `${run} has no item ${n} (its rules and proposals: ${span}; tier 1 is not numbered)` : `${run} has no item ${n} (it has no numbered rules or proposals)` };
  if (badWhy(why)) return { why: `--why must be one non-blank line of at most ${WHY_MAX} characters` };
  return { row: { run, project, n, tier: it.tier, verdict, why, file: it.file, section: it.section, text: it.text, key: it.key, at } };
}

/** Pure: the rows with <row> in place of an earlier one for its item (<run>/<n> and its key: a continue's renumbered
 *  item under an old number is another item, its answer beside the first's); it goes last, the newest */
export const upsert = (rows, row) => [...rows.filter(r => !(r?.run === row.run && r?.n === row.n && r?.key === row.key)), row];

/** Pure: the answers: tally line over the latest rows (of <runs> when given): a replaced verdict counted once */
export function answersTally(rows, runs) {
  const xs = latestAnswers(rows).filter(r => !runs || runs.includes(r.run)), k = v => xs.filter(r => r.verdict === v).length;
  return `answers: accepted ${k("accepted")} · declined ${k("declined")}`;
}

/** Pure (C1-03): the answers: tally split by tier word (rules, proposal: proposalsView's) and section, over the same
 *  latest rows, one line each in first-seen order (`  rules · ## Code rules: accepted 1 · declined 2`); a run-level
 *  decline is `  the facts PR: declined 1`; none for no answers. The per-section signal for tier 2: no rule reads it */
export function answersBySection(rows, runs) {
  const by = new Map();
  for (const r of latestAnswers(rows).filter(r => !runs || runs.includes(r.run))) {
    const g = runLevel(r) ? "the facts PR" : `${r.tier === 3 ? "proposal" : "rules"} · ${r.section ?? "—"}`;
    (by.get(g) ?? by.set(g, []).get(g)).push(r.verdict);
  }
  const k = (vs, v) => vs.filter(x => x === v).length;
  return [...by].map(([g, vs]) => (g === "the facts PR" ? `  ${g}: declined ${k(vs, "declined")}` : `  ${g}: accepted ${k(vs, "accepted")} · declined ${k(vs, "declined")}`));
}

/** Pure: harness memory proposals' lines: `<run>/<n> · rules|proposal · <file> · <section> · <text>[ · <verdict>: <why>]`,
 *  then the run-level decline's `<run> · the facts PR · declined: <why>` when there is one */
export function proposalsView(r, run, rows) {
  const xs = items(r), mine = latestAnswers(rows).filter(a => a.run === run), whole = mine.find(runLevel);
  const v = new Map(mine.map(a => [`${a.n}\0${a.key}`, a])), of = x => v.get(`${x.n}\0${x.key}`);
  return [...xs.length ? xs.map(x => `${run}/${x.n} · ${x.tier === 3 ? "proposal" : "rules"} · ${x.file} · ${x.section} · ${x.said}${of(x) ? ` · ${of(x).verdict}: ${of(x).why}` : ""}`)
    : [`${run}: no numbered rules or proposals`], ...whole ? [`${run} · the facts PR · declined: ${whole.why}`] : []];
}

// a hit's kinds: a dead end is the incident again; a project discovery with no stamp or its own run's is the fact found
// again; one stamped by another run is a copy of a line (quoted), never counted as recurring
const COUNTS = h => h.kind !== "quoted";
const stampRun = t => String(t ?? "").match(STAMP)?.[0].trim().slice(1).split(" ")[0] ?? null;
const at = s => (typeof s === "string" ? Date.parse(s) : NaN);   // ISO text → ms: started ends .000Z, mergedAt Z
/** Pure (C1-01): the shown facts rows (a rules row passed over), merged (url → the PR's mergedAt, absent when it is not
 *  merged), facts (run → its PR's applied ops [{op, text, file, section, from}], or null when its record cannot say) and
 *  the ledger's runs ([{run, project, started, entries}], entries as readEntries gives them) → { facts: [{ run, url,
 *  key, text, section, landed_at, later, hits: [{ run, line, where, kind }] }], unread, not_landed }. A landed fact is an
 *  add or replace of a merged row; a row whose ops number other than its applied, or with an add or replace without its
 *  text, is unread, never guessed.
 *  Later runs: the row's project's, started after mergedAt (parsed dates), never the landing run; a hit is a text whose
 *  factKey is the fact's: a project discovery (restated, or quoted under another run's stamp) or a dead end's tried or
 *  why (hit again). Hits and later in start order, oldest first (*default*s: decisions/2026-12-02-memory-recurrence) */
export function recurrence(rows, merged, facts, runs) {
  const out = { facts: [], unread: [], not_landed: 0 };
  for (const row of rows ?? []) {
    if (row?.tier === "rules") continue;
    const landed_at = merged?.[row.url];
    if (!landed_at) { out.not_landed++; continue; }
    const ops = facts?.[row.run];
    const lands = o => o?.op === "add" || o?.op === "replace";
    if (!Array.isArray(ops) || ops.some(o => lands(o) && typeof o.text !== "string") || (Number.isInteger(row.applied) && ops.length !== row.applied)) { out.unread.push(row.run); continue; }
    const later = (runs ?? []).filter(r => r?.project === row.project && r.run !== row.run && at(r.started) > at(landed_at))
      .sort((x, y) => at(x.started) - at(y.started));
    for (const o of ops.filter(lands)) {
      const key = factKey(o.text), hits = [];
      for (const r of later) (r.entries ?? []).forEach((e, i) => {
        const hit = (where, kind) => hits.push({ run: r.run, line: i + 1, where, kind });
        for (const d of e?.discoveries ?? []) if (Array.isArray(d?.affects) && d.affects.includes("project") && factKey(d.text) === key) {
          const s = stampRun(d.text); hit("discovery", s && s !== r.run ? "quoted" : "restated");
        }
        for (const d of e?.dead_ends ?? []) for (const w of ["tried", "why"]) if (typeof d?.[w] === "string" && factKey(d[w]) === key) hit(`dead_end.${w}`, "hit again");
      });
      out.facts.push({ run: row.run, url: row.url, key, text: o.text, section: o.section, landed_at, later: later.map(r => r.run), hits });
    }
  }
  return out;
}
/** Pure: recurrence's tally line: `recurrence: facts landed <n> · with a later run <m> · restated later <k> · runs <run>
 *  (<hits>), …` (counting hits per run, newest run first; `runs —` for none), `· quoted <q>` (hits), `· unread <u>` and
 *  `· not landed <p>` only when not zero. `with a later run` is the exposure: no later run, no chance to recur */
export function recurrenceLine(r) {
  const fs = r?.facts ?? [], recurs = fs.filter(f => f.hits.some(COUNTS)), per = new Map();
  // newest run first: each later list is a tail of its project's runs in start order, so a run's distance from its end ranks it
  const age = new Map(fs.flatMap(f => f.later.map((run, i) => [run, f.later.length - 1 - i])));
  for (const h of fs.flatMap(f => f.hits.filter(COUNTS))) per.set(h.run, (per.get(h.run) ?? 0) + 1);
  const runs = [...per].sort(([x], [y]) => age.get(x) - age.get(y)).map(([run, k]) => `${run} (${k})`).join(", ") || "—";
  const q = fs.reduce((a, f) => a + f.hits.filter(h => !COUNTS(h)).length, 0), u = r?.unread?.length ?? 0, p = r?.not_landed ?? 0;
  return `recurrence: facts landed ${fs.length} · with a later run ${fs.filter(f => f.later.length).length} · restated later ${recurs.length} · runs ${runs}`
    + (q ? ` · quoted ${q}` : "") + (u ? ` · unread ${u}` : "") + (p ? ` · not landed ${p}` : "");
}
/** Pure: a fact's mark for its PR's line: `restated: <run> entries.jsonl:<line>` for its newest counting hit, ` +<k>` for
 *  the k more; "" for a fact that does not recur */
export function restatedMark(f) {
  const hs = (f?.hits ?? []).filter(COUNTS), h = hs.at(-1);
  return h ? `restated: ${h.run} entries.jsonl:${h.line}${hs.length > 1 ? ` +${hs.length - 1}` : ""}` : "";
}

export const main = captured(([cmd, ...a], _io, say) => {
  if (cmd === "proposals" && a.length === 3) { say(proposalsView(JSON.parse(readFileSync(a[0], "utf8")), a[1], readJsonl(a[2])).join("\n")); return 0; }
  if (cmd === "answer" && a.length === 7 && /^([1-9]\d*|-)$/.test(a[4]) && ["accepted", "declined"].includes(a[5])) {
    const [file, res, project, run, n, verdict, why] = a;
    const { row, why: bad } = answerRow(JSON.parse(readFileSync(res, "utf8")), { run, project, n: n === "-" ? null : Number(n), verdict, why, at: new Date().toISOString() });
    if (bad) { say(bad); return 1; }
    // the file is rewritten whole: a line that is no JSON row (a hand edit) would be lost, so it stops the write
    const torn = existsSync(file) ? readFileSync(file, "utf8").split("\n").findIndex(l => { try { return l.trim() !== "" && !(JSON.parse(l) instanceof Object); } catch { return true; } }) : -1;
    if (torn >= 0) { say(`${file} line ${torn + 1} is not a JSON row: fix or remove it by hand first`); return 1; }
    // written whole and renamed: a reader never sees half a file (the caller holds the ledger lock)
    writeFileSync(`${file}.tmp`, upsert(readJsonl(file), row).map(r => JSON.stringify(r)).join("\n") + "\n");
    renameSync(`${file}.tmp`, file);
    say(row.n === null ? `memory: ${run} ${verdict} · the facts PR · ${cut(why, 60)}` : `memory: ${run}/${row.n} ${verdict} · ${row.section} · ${cut(row.text, 60)}`);
    return 0;
  }
  console.error("usage: memory.mjs proposals <memory-result.json> <run> <answers.jsonl> | answer <answers.jsonl> <memory-result.json> <project> <run> <n|-> <accepted|declined> <why>");
  return 2;
});

if (isMain(import.meta.url)) runCli(main);
