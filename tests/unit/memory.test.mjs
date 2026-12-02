// lib/memory.mjs: Michael's answers to a run's numbered rules and proposals (the rows, the replace, the tally, the
// proposals view) and harness memory's listing with them.   node --test tests/unit/memory.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { answerRow, answersBySection, answersTally, items, main, proposalsView, recurrence, recurrenceLine, restatedMark, upsert } from "../../lib/memory.mjs";
import { memoryView } from "../../lib/summary.mjs";
import { factKey } from "../../lib/entries.mjs";
import { itemKey } from "../../lib/curator.mjs";

const RULE = { op: "add", file: "CLAUDE.md", section: "## Code rules", text: "stub proposal: run the stub suite before each commit", tier: 2, why: "w", from: "entries.jsonl:2", n: 1 };
const PROP = { op: "add", file: "CLAUDE.md", section: "## Live system", text: "deploy only through scripts/deploy.sh from git", tier: 3, why: "w", from: "entries.jsonl:3", n: 2 };
const RESULT = { ops: 3, applied: [{ op: "add", file: "CLAUDE.md", section: "## Gotchas", text: "a fact (mp 2026-11-08)", tier: 1 }], rules: [RULE], proposed: [PROP], dropped: [], run: "mp" };
const AT = "2026-11-08T12:00:00.000Z";

test("memory.mjs: answerRow is {run, project, n, tier, verdict, why, file, section, text, key, at} from the result's item", () => {
  const { row } = answerRow(RESULT, { run: "mp", project: "proj", n: 1, verdict: "declined", why: "the suite runs itself", at: AT });
  assert.equal(Object.keys(row).join(), "run,project,n,tier,verdict,why,file,section,text,key,at");
  assert.equal(JSON.stringify(row), JSON.stringify({ run: "mp", project: "proj", n: 1, tier: 2, verdict: "declined", why: "the suite runs itself", file: "CLAUDE.md",
    section: "## Code rules", text: RULE.text, key: itemKey(RULE), at: AT }));
  assert.equal(answerRow(RESULT, { run: "mp", project: "proj", n: 2, verdict: "accepted", why: "x", at: AT }).row.tier, 3);
  // an <n> the run has not (tier 1 is never numbered), and a why that is not one line of at most 300 characters
  assert.equal(answerRow(RESULT, { run: "mp", project: "proj", n: 9, verdict: "accepted", why: "x", at: AT }).why, "mp has no item 9 (its rules and proposals: mp/1 to mp/2; tier 1 is not numbered)");
  assert.equal(answerRow({ ...RESULT, rules: [], proposed: [] }, { run: "mp", project: "proj", n: 1, verdict: "accepted", why: "x", at: AT }).why, "mp has no item 1 (it has no numbered rules or proposals)");
  assert.equal(answerRow(RESULT, { run: "mp", project: "proj", n: 1, verdict: "declined", why: "a\nb", at: AT }).why, "--why must be one non-blank line of at most 300 characters");
  assert.equal(answerRow(RESULT, { run: "mp", project: "proj", n: 1, verdict: "declined", why: "x".repeat(301), at: AT }).why, "--why must be one non-blank line of at most 300 characters");
  assert.equal(items(RESULT).map(i => `${i.n}:${i.tier}`).join(), "1:2,2:3");
});

test("memory.mjs: a row replaces an earlier one for the same <run>/<n>; the answers: tally counts a replaced verdict once", () => {
  const r = (n, verdict, run = "mp") => answerRow(RESULT, { run, project: "proj", n, verdict, why: "x", at: AT }).row;
  let rows = upsert([], r(1, "declined"));
  rows = upsert(rows, r(2, "accepted"));
  rows = upsert(rows, r(1, "accepted"));
  assert.equal(rows.map(x => `${x.n}:${x.verdict}`).join(), "2:accepted,1:accepted");
  assert.equal(answersTally(rows), "answers: accepted 2 · declined 0");
  // a file appended by hand twice for one item: its last row alone counts
  assert.equal(answersTally([r(1, "declined"), r(1, "accepted"), r(2, "declined")]), "answers: accepted 1 · declined 1");
  assert.equal(answersTally([r(1, "declined"), r(1, "declined", "other")], ["mp"]), "answers: accepted 0 · declined 1");   // over the shown runs
  assert.equal(answersTally([]), "answers: accepted 0 · declined 0");
});

test("memory.mjs: proposalsView lists each numbered item with its tier, section and text, and its verdict", () => {
  const rows = [answerRow(RESULT, { run: "mp", project: "proj", n: 1, verdict: "declined", why: "the suite runs itself", at: AT }).row];
  assert.equal(proposalsView(RESULT, "mp", rows).join("\n"), [`mp/1 · rules · CLAUDE.md · ## Code rules · ${RULE.text} · declined: the suite runs itself`,
    `mp/2 · proposal · CLAUDE.md · ## Live system · ${PROP.text}`].join("\n"));
  assert.equal(proposalsView({ ...RESULT, rules: [], proposed: [] }, "mp", []).join("\n"), "mp: no numbered rules or proposals");
  assert.equal(proposalsView({ ...RESULT, rules: [{ ...RULE, op: "delete", anchor: "bash only", text: undefined }], proposed: [] }, "mp", []).join("\n"), "mp/1 · rules · CLAUDE.md · ## Code rules · delete: bash only");
});

test("memory.mjs main: answer appends the row (an earlier one for that <run>/<n> replaced) and prints its line; a bad <n> or a torn line in the file is one line, exit 1", () => {
  const d = mkdtempSync(join(tmpdir(), "memory-"));
  try {
    const res = join(d, "memory-result.json"), file = join(d, "memory-answers.jsonl");
    writeFileSync(res, JSON.stringify(RESULT));
    const one = main(["answer", file, res, "proj", "mp", "1", "declined", "the suite runs itself"], { env: {} });
    assert.equal(`${one.rc} ${one.out}`, `0 memory: mp/1 declined · ## Code rules · ${RULE.text}\n`);
    main(["answer", file, res, "proj", "mp", "1", "accepted", "fine"], { env: {} });
    const rows = readFileSync(file, "utf8").trim().split("\n").map(l => JSON.parse(l));
    assert.equal(rows.map(x => `${x.n}:${x.verdict}:${x.why}`).join(), "1:accepted:fine");
    const bad = main(["answer", file, res, "proj", "mp", "9", "accepted", "x"], { env: {} });
    assert.equal(`${bad.rc} ${bad.out}`, "1 mp has no item 9 (its rules and proposals: mp/1 to mp/2; tier 1 is not numbered)\n");
    assert.equal(main(["proposals", res, "mp", join(d, "missing.jsonl")], { env: {} }).out.split("\n").length, 3);
    // a line that is no JSON row (a hand edit gone wrong) is never erased by the rewrite: one line, exit 1, the file as it was
    writeFileSync(file, `{"run":"mp",\n${readFileSync(file, "utf8")}`);
    const before = readFileSync(file, "utf8"), torn = main(["answer", file, res, "proj", "mp", "2", "declined", "y"], { env: {} });
    assert.equal(`${torn.rc} ${torn.out}`, `1 ${file} line 1 is not a JSON row: fix or remove it by hand first\n`);
    assert.equal(readFileSync(file, "utf8") === before, true);
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test("memory.mjs: a continue's renumbered item is another item: its answer never replaces the first one's, nor shows its verdict", () => {
  const first = answerRow(RESULT, { run: "mp", project: "proj", n: 1, verdict: "declined", why: "no", at: AT }).row;
  const next = { ...RESULT, rules: [{ ...RULE, text: "another rule entirely, in other words than the first", n: 1 }], proposed: [] };   // the continue's mp/1
  assert.equal(proposalsView(next, "mp", [first]).join("\n"), "mp/1 · rules · CLAUDE.md · ## Code rules · another rule entirely, in other words than the first");
  const rows = upsert([first], answerRow(next, { run: "mp", project: "proj", n: 1, verdict: "accepted", why: "ok", at: AT }).row);
  assert.equal(rows.map(r => `${r.n}:${r.verdict}`).join(), "1:declined,1:accepted");
  assert.equal(answersTally(rows), "answers: accepted 1 · declined 1");
});

// ---- the run-level decline (V2-01, docs/specs/2026-11-10-review-surface.md §V2-02 3): the facts PR closed with a why ----
const RUN_ROW = { run: "mp", project: "proj", n: null, tier: 1, verdict: "declined", why: "these facts are stale", file: null, section: null, text: null, key: null, at: AT };

test("memory.mjs: answerRow without n is the run-level row {run, project, n: null, tier: 1, verdict: declined, why, …: null, at}; upsert replaces an earlier one of its run and leaves its numbered rows", () => {
  const { row } = answerRow(RESULT, { run: "mp", project: "proj", verdict: "declined", why: "these facts are stale", at: AT });
  assert.equal(JSON.stringify(row), JSON.stringify(RUN_ROW));
  assert.equal(JSON.stringify(answerRow(null, { run: "mp", project: "proj", n: null, verdict: "declined", why: "these facts are stale", at: AT }).row), JSON.stringify(RUN_ROW), "no result needed");
  assert.equal(answerRow(RESULT, { run: "mp", project: "proj", verdict: "accepted", why: "x", at: AT }).why, "a run alone takes decline only: accept names <run>/<n>");
  for (const why of ["a\nb", "a\u2028b", "a\u001b[2Jb"]) assert.equal(answerRow(RESULT, { run: "mp", project: "proj", verdict: "declined", why, at: AT }).why, "--why must be one non-blank line of at most 300 characters");
  const numbered = answerRow(RESULT, { run: "mp", project: "proj", n: 1, verdict: "declined", why: "x", at: AT }).row;
  let rows = upsert([numbered], RUN_ROW);
  rows = upsert(rows, { ...RUN_ROW, why: "second thoughts" });
  rows = upsert(rows, { ...RUN_ROW, run: "mo" });
  assert.equal(rows.map(r => `${r.run}/${r.n}:${r.why}`).join(), "mp/1:x,mp/null:second thoughts,mo/null:these facts are stale");
});

test("memory.mjs: proposalsView and answersTally count a run-level row as one declined answer of its run", () => {
  assert.equal(answersTally([RUN_ROW]), "answers: accepted 0 · declined 1");
  assert.equal(answersTally([RUN_ROW, { ...RUN_ROW, why: "again" }]), "answers: accepted 0 · declined 1", "replaced, counted once");
  assert.equal(answersTally([RUN_ROW], ["mo"]), "answers: accepted 0 · declined 0");
  assert.equal(proposalsView(RESULT, "mp", [RUN_ROW]).join("\n"), [`mp/1 · rules · CLAUDE.md · ## Code rules · ${RULE.text}`,
    `mp/2 · proposal · CLAUDE.md · ## Live system · ${PROP.text}`, "mp · the facts PR · declined: these facts are stale"].join("\n"));
  assert.equal(proposalsView({ ...RESULT, rules: [], proposed: [] }, "mp", [RUN_ROW]).join("\n"), "mp: no numbered rules or proposals\nmp · the facts PR · declined: these facts are stale");
  assert.equal(proposalsView(RESULT, "mo", [RUN_ROW]).length, 2, "another run's row is not this one's");
});

test("memory.mjs main: answer with - for <n> writes the run-level row beside the run's numbered ones and prints its line", () => {
  const d = mkdtempSync(join(tmpdir(), "memory-"));
  try {
    const res = join(d, "memory-result.json"), file = join(d, "memory-answers.jsonl");
    writeFileSync(res, JSON.stringify(RESULT));
    main(["answer", file, res, "proj", "mp", "1", "declined", "x"], { env: {} });
    const one = main(["answer", file, res, "proj", "mp", "-", "declined", "these facts are stale"], { env: {} });
    assert.equal(`${one.rc} ${one.out}`, "0 memory: mp declined · the facts PR · these facts are stale\n");
    const rows = readFileSync(file, "utf8").trim().split("\n").map(l => JSON.parse(l));
    assert.equal(rows.map(x => `${x.n}:${x.tier}:${x.key}`).join(), "1:2:" + itemKey(RULE) + ",null:1:null");
    assert.equal(main(["answer", file, res, "proj", "mp", "-", "accepted", "x"], { env: {} }).rc, 1);
  } finally { rmSync(d, { recursive: true, force: true }); }
});

// recurrence (C1-01): a landed fact and the later runs of its project whose entries restate it, by factKey
const URL = "https://github.com/o/r/pull/7", FACT = "the stub's A work sits in work-A.txt at the root (mp 2026-11-08)";
const ROW = { run: "mp", project: "proj", tier: "facts", url: URL, applied: 1 };
const OP = { op: "add", file: "CLAUDE.md", section: "## Gotchas", text: FACT, from: "entries.jsonl:2" };
const disc = (text, affects = ["project"]) => ({ discoveries: [{ text, affects }] });
const LATER = [
  { run: "mq", project: "proj", started: "2026-11-09T08:00:00.000Z", entries: [{ summary: "x" }, null, disc("the stub's A work sits in work-A.txt at the root (mq 2026-11-09)")] },
  { run: "mr", project: "proj", started: "2026-11-10T08:00:00.000Z", entries: [{ dead_ends: [{ tried: "The stub's `A` work sits in work-A.txt at the root, moved", why: "w" }] },
    { dead_ends: [{ tried: "t", why: "the stub's A work sits in work-A.txt at the root again" }] }, disc(FACT.replace("(mp", "(ms"), ["C1-02"])] },
];

test("memory.mjs: recurrence lists a later run's project discovery of the fact's key as restated and its dead ends' tried or why as hit again, each at its entries.jsonl line; a feature-only discovery is no hit", () => {
  const r = recurrence([ROW], { [URL]: "2026-11-08T10:00:00Z" }, { mp: [OP] }, LATER);
  assert.equal(r.facts.length, 1);
  const f = r.facts[0];
  assert.equal(`${f.run} ${f.url} ${f.key} ${f.text} ${f.section} ${f.landed_at}`, `mp ${URL} ${factKey(FACT)} ${FACT} ## Gotchas 2026-11-08T10:00:00Z`);
  assert.equal(f.later.join(), "mq,mr");
  assert.equal(f.hits.map(h => `${h.run}:${h.line}:${h.where}:${h.kind}`).join(), "mq:3:discovery:restated,mr:1:dead_end.tried:hit again,mr:2:dead_end.why:hit again");
  assert.equal(`${r.unread.length} ${r.not_landed}`, "0 0");
});

test("memory.mjs: recurrence counts only runs of the project started after mergedAt (parsed dates), never the landing run; an earlier run's stamp is quoted, not recurring; a fact under 40 characters keys with its stamp", () => {
  const same = disc("the stub's A work sits in work-A.txt at the root (x 2026-11-08)");
  const runs = [{ run: "mp", project: "proj", started: "2026-11-09T00:00:00.000Z", entries: [same] },   // the landing run, continued
    { run: "m0", project: "proj", started: "2026-11-08T09:59:59.000Z", entries: [same] },   // before the merge
    { run: "m1", project: "proj", started: "2026-11-08T10:00:00.000Z", entries: [same] },   // the same instant: never later
    { run: "m2", project: "proj", entries: [same] },                                         // no started
    { run: "m3", project: "other", started: "2026-11-09T00:00:00.000Z", entries: [same] }];
  const none = recurrence([ROW], { [URL]: "2026-11-08T10:00:00Z" }, { mp: [OP] }, runs).facts[0];
  assert.equal(`${none.later.length} ${none.hits.length}`, "0 0");
  // where string order and time order disagree: .500Z sorts before Z as text, yet is half a second after the merge
  const half = recurrence([ROW], { [URL]: "2026-11-08T10:00:00Z" }, { mp: [OP] }, [{ run: "mh", project: "proj", started: "2026-11-08T10:00:00.500Z", entries: [same] }]).facts[0];
  assert.equal(`${half.later.join()} ${half.hits.length}`, "mh 1");
  // a copy of the landed line, with mp's stamp, is quoted; the same text with mq's own stamp is restated
  const q = [{ run: "mq", project: "proj", started: "2026-11-09T08:00:00.000Z", entries: [disc(FACT)] }];
  const quoted = recurrence([ROW], { [URL]: "2026-11-08T10:00:00Z" }, { mp: [OP] }, q);
  assert.equal(quoted.facts[0].hits.map(h => h.kind).join(), "quoted");
  assert.equal(restatedMark(quoted.facts[0]), "");
  assert.equal(recurrenceLine(quoted), "recurrence: facts landed 1 · with a later run 1 · restated later 0 · runs — · quoted 1");
  const own = [{ ...q[0], entries: [disc(FACT.replace("(mp", "(mq"))] }];
  assert.equal(recurrence([ROW], { [URL]: "2026-11-08T10:00:00Z" }, { mp: [OP] }, own).facts[0].hits.map(h => h.kind).join(), "restated");
  // the default's documented miss: a short fact's key holds its stamp, so its restatement with another stamp is no hit
  const short = { ...OP, text: "keep it short (mp 2026-11-08)" };
  const s = recurrence([ROW], { [URL]: "2026-11-08T10:00:00Z" }, { mp: [short] }, [{ ...q[0], entries: [disc("keep it short (mq 2026-11-09)")] }]);
  assert.equal(`${s.facts[0].later.join()} ${s.facts[0].hits.length}`, "mq 0");
});

test("memory.mjs: recurrence lists an unreadable row in unread and a PR not merged in not_landed, lands no delete, and lands a merged edited row's op text", () => {
  const rows = [ROW, { ...ROW, run: "mu", url: `${URL}0` }, { ...ROW, run: "mn", url: `${URL}1` }, { ...ROW, run: "md", url: `${URL}2`, applied: 2 }];
  const facts = { mp: [OP], mu: null, mn: [OP], md: [{ ...OP, op: "delete", text: undefined, anchor: FACT }, { ...OP, op: "replace", text: "a replaced line that is long enough to key (md 2026-11-08)" }] };
  const merged = { [URL]: "2026-11-08T10:00:00Z", [`${URL}0`]: "2026-11-08T10:00:00Z", [`${URL}2`]: "2026-11-08T10:00:00Z" };
  const r = recurrence(rows, merged, facts, LATER);
  assert.equal(r.facts.map(f => `${f.run}:${f.key}`).join(), `mp:${factKey(FACT)},md:${factKey("a replaced line that is long enough to key")}`);
  assert.equal(`${r.unread.join()} ${r.not_landed}`, "mu 1");
  // a count of readable facts that differs from the row's applied is unread, never guessed
  assert.equal(recurrence([{ ...ROW, applied: 2 }], merged, { mp: [OP] }, LATER).unread.join(), "mp");
  // an add or replace with no text is no readable fact: its row is unread, its other ops not landed alone
  assert.equal(recurrence([{ ...ROW, applied: 2 }], merged, { mp: [OP, { ...OP, text: undefined }] }, LATER).unread.join(), "mp");
  assert.equal(recurrenceLine(r), "recurrence: facts landed 2 · with a later run 2 · restated later 1 · runs mr (2), mq (1) · unread 1 · not landed 1");
});

test("memory.mjs: recurrenceLine prints runs — with no recurring fact and its optional parts only when not zero; restatedMark names the newest counting hit with +<k>", () => {
  assert.equal(recurrenceLine(recurrence([], {}, {}, [])), "recurrence: facts landed 0 · with a later run 0 · restated later 0 · runs —");
  const none = recurrence([ROW], { [URL]: "2026-11-08T10:00:00Z" }, { mp: [OP] }, []);
  assert.equal(recurrenceLine(none), "recurrence: facts landed 1 · with a later run 0 · restated later 0 · runs —");
  assert.equal(restatedMark(none.facts[0]), "");
  const r = recurrence([ROW], { [URL]: "2026-11-08T10:00:00Z" }, { mp: [OP] }, LATER);
  assert.equal(recurrenceLine(r), "recurrence: facts landed 1 · with a later run 1 · restated later 1 · runs mr (2), mq (1)");
  assert.equal(restatedMark(r.facts[0]), "restated: mr entries.jsonl:2 +2");
  assert.equal(restatedMark(recurrence([ROW], { [URL]: "2026-11-08T10:00:00Z" }, { mp: [OP] }, LATER.slice(0, 1)).facts[0]), "restated: mq entries.jsonl:3");
});

// acceptance per section (C1-03): the answers: tally split by tier word and section, under the answers: line
test("memory.mjs: answersBySection counts the latest verdict per <run>/<n> by tier word and section, a replaced verdict once, the run-level decline as the facts PR, no line for no answers; memoryView prints them under answers: with a project when they are two or more", () => {
  const RULE2 = { ...RULE, text: "every check names its behaviour, never its feature id", n: 3 }, R2 = { ...RESULT, rules: [RULE, RULE2] };
  const a = (r, run, n, verdict) => answerRow(r, { run, project: "proj", n, verdict, why: "x", at: AT }).row;
  const rows = [a(R2, "mp", 1, "accepted"), a(R2, "mp", 2, "declined"), a(R2, "mp", 3, "declined"), a(R2, "mp", 1, "declined"), a({ ...R2, run: "mo" }, "mo", 1, "accepted"),
    a(R2, "mp", null, "declined"), a({ ...R2, run: "mx" }, "mx", 1, "declined")];
  assert.equal(answersBySection(rows, ["mp", "mo"]).join("\n"), ["  proposal · ## Live system: accepted 0 · declined 1", "  rules · ## Code rules: accepted 1 · declined 2", "  the facts PR: declined 1"].join("\n"));
  assert.equal(answersTally(rows, ["mp", "mo"]), "answers: accepted 1 · declined 4", "the tally line counts what the section lines split");
  assert.equal(answersBySection(rows).length, 3, "no runs: every run's");
  assert.equal(answersBySection([], ["mp"]).length, 0);
  assert.equal(answersBySection(rows, ["mz"]).length, 0);
  // memoryView: directly under the answers: line; none with no answers
  const fr = { run: "mp", project: "proj", tier: "facts", url: "u1", applied: 1, dropped: 0, proposed: 1, at: "1" }, out = memoryView([fr], {}, 10, "proj", rows);
  const i = out.findIndex(l => l.startsWith("answers: "));
  assert.equal(out.slice(i, i + 4).join("\n"), ["answers: accepted 0 · declined 4", "  proposal · ## Live system: accepted 0 · declined 1", "  rules · ## Code rules: accepted 0 · declined 2", "  the facts PR: declined 1"].join("\n"));
  assert.match(out[i + 4], /^review: /);
  assert.ok(!memoryView([fr], {}, 10, "proj").some(l => l.startsWith("  ")), "no answers: no section line");
  assert.ok(!memoryView([fr], {}, 10, "", rows).some(l => l.startsWith("  ")), "no project: today's lines (C1-02's default)");
  assert.ok(!memoryView([fr], {}, 10, "proj", rows.slice(0, 1)).some(l => l.startsWith("  ")), "one tier and section: it would repeat the answers: line");
});
