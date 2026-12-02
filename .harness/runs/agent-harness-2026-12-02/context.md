# Context pack for `C1-04`

Chosen by the harness from entries.jsonl in a fixed order; each item names its line. The full record is entries.jsonl / progress-archive.md.

## Discoveries for this feature

- Discovery (C1-03, affects C1-04): Default (C1-03): section lines print only with a project and only when two groups or more (tiers and answers); a one-group answer prints none. Recorded in journal/decisions/2026-12-02-memory-recurrence.md → entries.jsonl:4
- Discovery (C1-03, affects C1-04): C1-03 step 3's grep `git diff main -- lib/summary.mjs | grep -c 'GRADUATION\|^[-+].*graduation('` prints 2: memoryView's return line (it names graduation()) was changed by C1-02 already (2 at its commit); GRADUATION and graduation() are unchanged → entries.jsonl:4
- Discovery (C1-02, affects C1-03, C1-04): Default (C1-02): the recurrence: line and the restated: mark print only with a project; the all-projects listing is byte for byte today's (review: last). C1-03's decision file records it *default*; rejected: the line last without a project (moves review: off tail -1). → entries.jsonl:3
- Discovery (C1-02, affects C1-04): memory-branch.sh's whole-output check of mp-memory3.out (with a project, facts PR merged) now expects `recurrence: facts landed 1 · with a later run 0 · restated later 0 · runs —` between review: and auto:, the spec's new line; no other assertion changed → entries.jsonl:3
- Discovery (C1-02, affects C1-04): In memory-review.sh's ledger, ea (auto, its failed eviction dropped by verdict) has row applied 2 but memory-result.json applied 1, so the listing reads it unread 1: C1-01's never-guessed rule working as written. The live ledger may show the same for any auto row with fails_dropped → entries.jsonl:3
- Discovery (C1-01, affects C1-02, C1-04): recurrence(rows, merged, facts, runs): facts[run] is the row's applied ops (with op); unread when null or its length differs from row.applied; not_landed is checked before unread → entries.jsonl:2
- Discovery (init, affects run): memory-review.sh pair for C1-02: every proj run's A and B first entries file `the stub's A work sits in work-A.txt at the root (<run> <date>)` with affects project; mr's three-ops land that text, so `touch -d` mr's facts pr-<n>.merged before mp started makes every later run a restated hit → entries.jsonl:1
- Discovery (init, affects run): summary.mjs memory's argv is <memory.jsonl> <gh answers> <n> [<project> [<memory-answers.jsonl> [<policy>]]]; the ledger directory is the seventh; lib/memory.sh has $LEDGER in scope at the call → entries.jsonl:1
- Discovery (init, affects run): lib/curator.mjs `said` and `lineKey` are unexported consts (line 39); C1-01 exports the stamp regex (said's second replace) under one name and keeps `said` using it → entries.jsonl:1
- Discovery (init, affects run): readEntries (lib/entries.mjs:416) is the shape C1-01's runs[].entries takes: file order, a null per invalid line, so a hit's line is index + 1 → entries.jsonl:1
- Discovery (init, affects run): ledger/runs.jsonl's started is summary.json's (segments[0].start, ISO ending .000Z); the stub gh's mergedAt is pr-<n>.merged's mtime as %FT%TZ: compare as Date, never as strings → entries.jsonl:1
- Discovery (init, affects run): the brief's post-merge comparison (harness memory agent-harness vs Read by hand) runs before the merge in C1-04 with the worktree's lib/memory.sh over the live ledger read-only, since the live checkout syncs only when no run is alive; the post-merge command is written for Michael in the review file → entries.jsonl:1

## Promote to Gotchas

- node --input-type=module -e with a lib/*.mjs path as argv[1] runs that module's CLI (isMain): pass paths to an inline node script via env (agent-harness-2026-12-02 2026-12-02) → entries.jsonl:3

## What it builds on

- 2026-12-02 01:17 · C1-01 · passes: recurrence, recurrenceLine and restatedMark in lib/memory.mjs (pure, factKey from entries.mjs); curator.mjs exports STAMP (said's suffix regex, said now uses it, behaviour unchanged). Four unit tests in memory.test.mjs written first (red on the missing export), names in both fixtures. No driver, record, summary, memory.sh or prompt change.; tests 1163 → 1167; files lib/memory.mjs, lib/curator.mjs, tests/unit/memory.test.mjs, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt → entries.jsonl:2
- 2026-12-02 01:37 · C1-02 · passes: harness memory <project> prints recurrence: after review: and before auto:, and a facts PR's line ends · restated: <run> entries.jsonl:<line> per recurring fact. summary.mjs memory reads the ledger's run copies (7th arg, passed by memory.sh), read-only, no new gh call. Default: nothing new without a project. 3 unit tests, 1 stub check (no run added).; tests 1167 → 1170; files lib/summary.mjs, lib/memory.sh, bin/harness, tests/unit/summary.test.mjs, tests/checks/memory-review.sh, … → entries.jsonl:3
- 2026-12-02 02:06 · C1-03 · passes: sectionTally (summary.mjs) and answersBySection (memory.mjs), pure; memoryView prints their indented lines under a tier line and answers: only with a project and only where they split it in two or more (default, keeps every pinned listing). Decision file, architecture and README written for C1's recurrence line, mark and section lines.; tests 1170 → 1173; files lib/summary.mjs, lib/memory.mjs, tests/unit/summary.test.mjs, tests/unit/memory.test.mjs, tests/fixtures/check-names.txt, … → entries.jsonl:4

## Current rules

- The recurrence measure and acceptance per section: `harness memory <project>` reads the ledger's run copies by the fact key, and splits its tallies by section → journal/decisions/2026-12-02-memory-recurrence.md
- The user file keeps what is Michael's everywhere; how a change lands is the project's, run-time rules are the prompts' → journal/decisions/2026-11-11-user-file-homes.md
- A session's environment carries no TMUX; a driver's hangup names itself → journal/decisions/2026-11-10-session-env-no-tmux.md
- The card's verbs: request v2 `merge` and `close` on a memory PR the ledger knows, a close with a reason as a decline → journal/decisions/2026-11-10-review-surface-verbs.md
- The memory event: v2 of the n8n contract on the `memory` kind alone, its object from the record, its title → journal/decisions/2026-11-10-review-surface-event.md
- The thin verify names its missing steps; a comment line is not a Gotcha → journal/decisions/2026-11-09-thin-verify-and-comment-lines.md
- The memory reviewer: one read-only session on what would land, four questions per operation, under the curator's deny list → journal/decisions/2026-11-09-memory-reviewer.md
- The memory reviewer counted: its cost and time beside its verdict, the ledger's rows by tier, and the rule that earns `auto` → journal/decisions/2026-11-09-memory-graduation.md
- The curator's write gate and its prompt say one rule: words may be left out after the first 40 characters, never added → journal/decisions/2026-11-09-curator-gate-words.md
- A claim that never reached the list is named, retried once told, and given up with its reason → journal/decisions/2026-11-09-claim-gap.md
- The memory session and the answers: a denied curator, an `auto` that keeps its body, answers the next curator reads → journal/decisions/2026-11-08-memory-session-and-answers.md

_104 older rules: journal/decisions._
