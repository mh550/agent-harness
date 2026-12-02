# Context pack for `C1-03`

Chosen by the harness from entries.jsonl in a fixed order; each item names its line. The full record is entries.jsonl / progress-archive.md.

## Discoveries for this feature

- Discovery (C1-02, affects C1-03, C1-04): Default (C1-02): the recurrence: line and the restated: mark print only with a project; the all-projects listing is byte for byte today's (review: last). C1-03's decision file records it *default*; rejected: the line last without a project (moves review: off tail -1). → entries.jsonl:3
- Discovery (C1-01, affects C1-02, C1-03): recurrenceLine's `quoted <q>` counts quoted hits, not facts; `runs` counts restated + hit again hits per run, newest run first; hits and later are oldest first (start order, then line) → entries.jsonl:2
- Discovery (init, affects run): memory-review.sh pair for C1-02: every proj run's A and B first entries file `the stub's A work sits in work-A.txt at the root (<run> <date>)` with affects project; mr's three-ops land that text, so `touch -d` mr's facts pr-<n>.merged before mp started makes every later run a restated hit → entries.jsonl:1
- Discovery (init, affects run): summary.mjs memory's argv is <memory.jsonl> <gh answers> <n> [<project> [<memory-answers.jsonl> [<policy>]]]; the ledger directory is the seventh; lib/memory.sh has $LEDGER in scope at the call → entries.jsonl:1
- Discovery (init, affects run): lib/curator.mjs `said` and `lineKey` are unexported consts (line 39); C1-01 exports the stamp regex (said's second replace) under one name and keeps `said` using it → entries.jsonl:1
- Discovery (init, affects run): readEntries (lib/entries.mjs:416) is the shape C1-01's runs[].entries takes: file order, a null per invalid line, so a hit's line is index + 1 → entries.jsonl:1
- Discovery (init, affects run): ledger/runs.jsonl's started is summary.json's (segments[0].start, ISO ending .000Z); the stub gh's mergedAt is pr-<n>.merged's mtime as %FT%TZ: compare as Date, never as strings → entries.jsonl:1
- Discovery (init, affects run): the brief's post-merge comparison (harness memory agent-harness vs Read by hand) runs before the merge in C1-04 with the worktree's lib/memory.sh over the live ledger read-only, since the live checkout syncs only when no run is alive; the post-merge command is written for Michael in the review file → entries.jsonl:1

## Promote to Gotchas

- node --input-type=module -e with a lib/*.mjs path as argv[1] runs that module's CLI (isMain): pass paths to an inline node script via env (agent-harness-2026-12-02 2026-12-02) → entries.jsonl:3

## What it builds on

- 2026-12-02 01:37 · C1-02 · passes: harness memory <project> prints recurrence: after review: and before auto:, and a facts PR's line ends · restated: <run> entries.jsonl:<line> per recurring fact. summary.mjs memory reads the ledger's run copies (7th arg, passed by memory.sh), read-only, no new gh call. Default: nothing new without a project. 3 unit tests, 1 stub check (no run added).; tests 1167 → 1170; files lib/summary.mjs, lib/memory.sh, bin/harness, tests/unit/summary.test.mjs, tests/checks/memory-review.sh, … → entries.jsonl:3

## Lately in the run

- 2026-12-02 01:17 · C1-01 · passes: recurrence, recurrenceLine and restatedMark in lib/memory.mjs (pure, factKey from entries.mjs); curator.mjs exports STAMP (said's suffix regex, said now uses it, behaviour unchanged). Four unit tests in memory.test.mjs written first (red on the missing export), names in both fixtures. No driver, record, summary, memory.sh or prompt change.; tests 1163 → 1167; files lib/memory.mjs, lib/curator.mjs, tests/unit/memory.test.mjs, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt → entries.jsonl:2
- 2026-12-02 01:12 · init · passes: 4 features, one milestone C1 (budget 18): C1-01 recurrence, recurrenceLine, restatedMark in lib/memory.mjs (stamp pattern exported from curator.mjs); C1-02 the recurrence: line and restated: mark in harness memory, one stub check in memory-review.sh, no run added; C1-03 sectionTally, answersBySection, decision file, architecture, README; C1-04 review + live-ledger comparison. → entries.jsonl:1

## Current rules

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
- The tiers and the files: tier 2 is a PR, the twins are guarded, the cap is per operation → journal/decisions/2026-11-08-memory-rules-pr.md
- The memory curator: itemized operations, a tier the driver derives, a protected list that is fixed → journal/decisions/2026-11-07-memory-tiers.md

_102 older rules: journal/decisions._
