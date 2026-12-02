<!-- harness: rendered from entries.jsonl after every session; edits here are overwritten -->
# Progress — run `agent-harness-2026-12-02` (agent-harness)

What this file is: the journal of this run, newest entry first, rendered by the harness from `entries.jsonl` for Michael's phone. The run builds `docs/specs/2026-12-02-memory-recurrence.md`: one milestone, C1, four features, the review last. `harness memory` gains a `recurrence:` line (per landed fact, the later runs whose entries restate it by the fact key), a `· restated: <run> entries.jsonl:<line>` mark on a facts PR's line, and the `facts:`, `rules:` and `answers:` tallies split by section. Three invariants: the listing writes nothing, makes no gh call it does not make today, and every existing line keeps its text.

How to read the feature list (`feature_list.json`): array order is priority; `after` names what a feature waits on; `passes` flips when a session's fast tier is green; the harness verifies C1 as a whole and merges it into `main`. Each entry below says what a session did, what failed and what it found.

To steer: edit `INBOX.md` on this branch. Change its first line to `status: pause` or `status: stop`, or write an answer under `## Answers`. Every session reads it at startup.

### 2026-12-02 01:17 · C1-01 · passes

recurrence, recurrenceLine and restatedMark in lib/memory.mjs (pure, factKey from entries.mjs); curator.mjs exports STAMP (said's suffix regex, said now uses it, behaviour unchanged). Four unit tests in memory.test.mjs written first (red on the missing export), names in both fixtures. No driver, record, summary, memory.sh or prompt change.

- **Files:** lib/memory.mjs, lib/curator.mjs, tests/unit/memory.test.mjs, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt
- **Verified:** node --test memory+curator: 54/54; fast tier 1167/1167 (check: fast green in 133 s); git diff main --stat on driver/record/summary/memory.sh/prompts empty; LC_ALL=C sort -c clean on both fixtures; node --check both .mjs
- **Tests:** 1163 → 1167
- **Discovery** (affects C1-02, C1-04): recurrence(rows, merged, facts, runs): facts[run] is the row's applied ops (with op); unread when null or its length differs from row.applied; not_landed is checked before unread
- **Discovery** (affects C1-02, C1-03): recurrenceLine's `quoted <q>` counts quoted hits, not facts; `runs` counts restated + hit again hits per run, newest run first; hits and later are oldest first (start order, then line)
- **Discovery** (affects C1-02): curator.mjs STAMP keeps said's leading \s* and trailing \s*$; memory.mjs reads the stamp's run as match[0].trim().slice(1).split(' ')[0]
- **Question for Michael:** Default taken: `quoted <q>` counts quoted hits (each copy of a line seen), not facts with a quoted hit. Keep that, or count facts? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/lib/memory.mjs
- **Proposed change:** C1-03's decision file should also record the quoted-count default (hits, not facts)
- *01-C1-01 · claude-opus-5-5*

### 2026-12-02 01:12 · init · passes

4 features, one milestone C1 (budget 18): C1-01 recurrence, recurrenceLine, restatedMark in lib/memory.mjs (stamp pattern exported from curator.mjs); C1-02 the recurrence: line and restated: mark in harness memory, one stub check in memory-review.sh, no run added; C1-03 sectionTally, answersBySection, decision file, architecture, README; C1-04 review + live-ledger comparison.

- **Discovery** (affects run): memory-review.sh pair for C1-02: every proj run's A and B first entries file `the stub's A work sits in work-A.txt at the root (<run> <date>)` with affects project; mr's three-ops land that text, so `touch -d` mr's facts pr-<n>.merged before mp started makes every later run a restated hit
- **Discovery** (affects run): summary.mjs memory's argv is <memory.jsonl> <gh answers> <n> [<project> [<memory-answers.jsonl> [<policy>]]]; the ledger directory is the seventh; lib/memory.sh has $LEDGER in scope at the call
- **Discovery** (affects run): lib/curator.mjs `said` and `lineKey` are unexported consts (line 39); C1-01 exports the stamp regex (said's second replace) under one name and keeps `said` using it
- **Discovery** (affects run): readEntries (lib/entries.mjs:416) is the shape C1-01's runs[].entries takes: file order, a null per invalid line, so a hit's line is index + 1
- **Discovery** (affects run): ledger/runs.jsonl's started is summary.json's (segments[0].start, ISO ending .000Z); the stub gh's mergedAt is pr-<n>.merged's mtime as %FT%TZ: compare as Date, never as strings
- **Discovery** (affects run): the brief's post-merge comparison (harness memory agent-harness vs Read by hand) runs before the merge in C1-04 with the worktree's lib/memory.sh over the live ledger read-only, since the live checkout syncs only when no run is alive; the post-merge command is written for Michael in the review file
- *00-init · claude-fable-5-1*
