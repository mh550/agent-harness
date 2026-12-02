<!-- harness: rendered from entries.jsonl after every session; edits here are overwritten -->
# Progress — run `agent-harness-2026-12-02` (agent-harness)

What this file is: the journal of this run, newest entry first, rendered by the harness from `entries.jsonl` for Michael's phone. The run builds `docs/specs/2026-12-02-memory-recurrence.md`: one milestone, C1, four features, the review last. `harness memory` gains a `recurrence:` line (per landed fact, the later runs whose entries restate it by the fact key), a `· restated: <run> entries.jsonl:<line>` mark on a facts PR's line, and the `facts:`, `rules:` and `answers:` tallies split by section. Three invariants: the listing writes nothing, makes no gh call it does not make today, and every existing line keeps its text.

How to read the feature list (`feature_list.json`): array order is priority; `after` names what a feature waits on; `passes` flips when a session's fast tier is green; the harness verifies C1 as a whole and merges it into `main`. Each entry below says what a session did, what failed and what it found.

To steer: edit `INBOX.md` on this branch. Change its first line to `status: pause` or `status: stop`, or write an answer under `## Answers`. Every session reads it at startup.

### 2026-12-02 02:21 · C1-04 · passes

Opus review of C1: 0 Critical, 2 Important, 5 Minor. Fixed RED→GREEN: a run with two facts rows is unread (F1), a damaged memory-result.json is unread (F3), a textless op is unread (F4); date test now catches string compare (F5); architecture row (F6). F2 (no line without a project) kept as the recorded default, asked. Live ledger read denied; a rebuilt ledger matches Read by hand (3·2·0).

- **Files:** lib/memory.mjs, lib/summary.mjs, tests/unit/memory.test.mjs, tests/unit/summary.test.mjs, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt, docs/architecture.md, README.md, journal/decisions/2026-12-02-memory-recurrence.md, docs/plans/2026-12-02-C1-review.md
- **Verified:** node --test unit tier 621/621 (F1/F3/F4 red first; F5 red under a string-compare mutation, reverted); tests/run.sh memory-review 30/30, memory-requests 15/15, memory-branch 33/33; check.sh --fast green, 1174 tests; rebuilt-ledger listing byte for byte the same before and after the fixes
- **Tests:** 1173 → 1174
- **Dead end:** HARNESS_LEDGER=~/projects/agent-harness/ledger bash lib/memory.sh agent-harness (step 4's live read) — denied by the permission classifier (CLAUDE.md forbids reading ledger/); not worked around: rebuilt a ledger from the worktree's tracked .harness/runs with ledger-line/memory-line and a stub gh with the spec's mergedAt
- **Discovery** (affects run): memory-line keeps a run's earlier-URL facts row beside a continue's new PR: memory.jsonl can hold two facts rows for one run; recurrence now reads such a run as unread
- **Discovery** (affects project): The live ledger is unreadable from a session (classifier deny): a check over it is rebuilt from .harness/runs/* via summary.mjs ledger-line and memory-line (agent-harness-2026-12-02 2026-12-02)
- **Question for Michael:** F2: the spec's after-the-run note says `harness memory` (no project) prints the recurrence: line too, and the answers: section line from the first answer; C1-02/C1-03 chose instead (default) no new line without a project and none for one group, keeping memory-review.sh's tail -1 review: check and memory-branch.sh's whole-output checks. Keep the default (recommended), or print both and update those checks? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/docs/plans/2026-12-02-C1-review.md, /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/journal/decisions/2026-12-02-memory-recurrence.md
- **Question for Michael:** After the merge, run `harness memory agent-harness` and compare its recurrence: line with `facts landed 3 · with a later run 2 · restated later 0 · runs —` (with a later run 3 if agent-harness-2026-12-02 is in runs.jsonl): this session could not read the live ledger. Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/docs/plans/2026-12-02-C1-review.md
- **Proposed change:** C1-04 step 4 (and future specs' live-ledger comparisons) should name a rebuilt ledger from .harness/runs/* or leave the live read to Michael: a session's read of ~/projects/agent-harness/ledger is denied
- *04-C1-04 · claude-opus-5-5*

### 2026-12-02 02:06 · C1-03 · passes

sectionTally (summary.mjs) and answersBySection (memory.mjs), pure; memoryView prints their indented lines under a tier line and answers: only with a project and only where they split it in two or more (default, keeps every pinned listing). Decision file, architecture and README written for C1's recurrence line, mark and section lines.

- **Files:** lib/summary.mjs, lib/memory.mjs, tests/unit/summary.test.mjs, tests/unit/memory.test.mjs, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt, journal/decisions/2026-12-02-memory-recurrence.md, docs/architecture.md, README.md
- **Verified:** 3 unit tests written first, red on the missing exports; unit tier 620/620; bash tests/run.sh memory (all six memory files) 108/108; check.sh --fast green, 1173 tests; git diff main shows no existing test assertion edited; an Opus review found no Critical or Important issue (its push simplification applied).
- **Tests:** 1170 → 1173
- **Dead end:** answers section lines whenever there are answers, as spec §C1-03.3 says — summary.test.mjs:557/671 (from main) and memory-branch.sh mp-memory3 pin listings with answers byte for byte; gated on a project and two groups or more instead
- **Discovery** (affects C1-04): Default (C1-03): section lines print only with a project and only when two groups or more (tiers and answers); a one-group answer prints none. Recorded in journal/decisions/2026-12-02-memory-recurrence.md
- **Discovery** (affects C1-04): C1-03 step 3's grep `git diff main -- lib/summary.mjs | grep -c 'GRADUATION\|^[-+].*graduation('` prints 2: memoryView's return line (it names graduation()) was changed by C1-02 already (2 at its commit); GRADUATION and graduation() are unchanged
- **Question for Michael:** Default: the section lines under rules: and answers: print only in `harness memory <project>` and only when there are two groups or more, so one declined answer prints no section line (the spec's After the run says from your first accept|decline). This keeps every existing listing assertion byte for byte. Keep it, or print an answers line from the first answer (one existing check's expected output gains a line)? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/journal/decisions/2026-12-02-memory-recurrence.md, /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/lib/summary.mjs
- **Proposed change:** C1-03 step 3's graduation grep cannot print 0 once C1-02 edits memoryView's return line (it names graduation()); `git diff main -- lib/summary.mjs | grep -c '^[-+]\(export const GRADUATION\|export const graduationRows\|export function graduation\)'` (0 here) says what it means
- *03-C1-03 · claude-opus-5-5*

### 2026-12-02 01:37 · C1-02 · passes

harness memory <project> prints recurrence: after review: and before auto:, and a facts PR's line ends · restated: <run> entries.jsonl:<line> per recurring fact. summary.mjs memory reads the ledger's run copies (7th arg, passed by memory.sh), read-only, no new gh call. Default: nothing new without a project. 3 unit tests, 1 stub check (no run added).

- **Files:** lib/summary.mjs, lib/memory.sh, bin/harness, tests/unit/summary.test.mjs, tests/checks/memory-review.sh, tests/checks/memory-branch.sh, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt
- **Verified:** Units written first, 3 red then green (summary+memory: 56/56). run.sh memory-review 29/29 (+conformance), run.sh memory-branch 32/32, check.sh --fast green 1170 tests. The grep audit adds no $GH/writeFileSync/renameSync/>> hit; existing hits are the answer sub-command, ledger-line/memory-line, the one gh pr view loop and >> to its mktemp file. The new check proved the ledger hashes the same before and after, and gh.log matches the listing before it line for line.
- **Tests:** 1167 → 1170
- **Dead end:** printing recurrence: in the all-projects listing too (last line there) — memory-review.sh's existing harness memory check asserts tail -1 of the no-project listing is review:; C1-04 requires it unchanged
- **Dead end:** node --input-type=module -e '…' "$HERE/../lib/memory.mjs" … in a check — a module path in argv[1] makes that module's isMain true: memory.mjs ran its CLI and printed usage; pass paths through env
- **Discovery** (affects C1-03, C1-04): Default (C1-02): the recurrence: line and the restated: mark print only with a project; the all-projects listing is byte for byte today's (review: last). C1-03's decision file records it *default*; rejected: the line last without a project (moves review: off tail -1).
- **Discovery** (affects C1-04): memory-branch.sh's whole-output check of mp-memory3.out (with a project, facts PR merged) now expects `recurrence: facts landed 1 · with a later run 0 · restated later 0 · runs —` between review: and auto:, the spec's new line; no other assertion changed
- **Discovery** (affects C1-04): In memory-review.sh's ledger, ea (auto, its failed eviction dropped by verdict) has row applied 2 but memory-result.json applied 1, so the listing reads it unread 1: C1-01's never-guessed rule working as written. The live ledger may show the same for any auto row with fails_dropped
- **Discovery** (affects project): node --input-type=module -e with a lib/*.mjs path as argv[1] runs that module's CLI (isMain): pass paths to an inline node script via env (agent-harness-2026-12-02 2026-12-02)
- **Question for Michael:** Default taken: harness memory prints the recurrence: line and the · restated: mark only with a project (harness memory <project>), never in the all-projects listing, so that listing keeps review: last. Keep it so, or print the line in the all-projects listing too (it would then be the last line)? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/lib/summary.mjs, /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/tests/checks/memory-review.sh
- **Proposed change:** C1-02 step 1 should say the recurrence: line prints only with a project (no auto: line exists without one, and memory-review.sh asserts review: is the no-project listing's last line)
- **Proposed change:** C1-04 step 3 should also name memory-branch.sh's harness memory check, whose expected project listing gained the recurrence: line in C1-02
- *02-C1-02 · claude-opus-5-5*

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
