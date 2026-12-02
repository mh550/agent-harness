# Context pack for `T1-03`

Chosen by the harness from entries.jsonl in a fixed order; each item names its line. The full record is entries.jsonl / progress-archive.md.

## Discoveries for this feature

- Discovery (T1-02, affects T1-03): readingText(g, trigger) in lib/backlog.mjs gives the reading/evidence words T1-03 needs ('<c> of <w> met: …', pooled, thin, 'no run with a value yet'); reuse it for last read and due lines → entries.jsonl:3
- Discovery (T1-02, affects T1-03): after bk2 in retro-backlog.sh, no-retry-on-denial carries trigger, read and due (due.run bk2); bk3 rereads it (1 read · 1 due); the dry-run debrief after bk3 sees that row due → entries.jsonl:3
- Discovery (T1-02, affects T1-03, T1-04): every run's harness-log.md now ends with a 'backlog triggers: …' note, so every run gets a 'HARNESS: ledger notes' record commit; the full suite was green with it → entries.jsonl:3
- Discovery (T1-01, affects T1-02, T1-03): setTrigger(rows, id, trigger|null, date) throws one-line Errors; validateTrigger(t, date) fills since/set with date; triggerText has no ' · ' inside (the listing's separator) → entries.jsonl:2
- Discovery (T1-01, affects T1-03): line() in lib/backlog.mjs already prints `trigger <triggerText>` between pr and note; T1-03 adds not read yet / last read / due after it → entries.jsonl:2
- Discovery (init, affects run): retro-backlog.sh's bk runs set no STUB_RUN_SUITE: lane.sh gives suite_full null without check-runs rows, so suite_runs.sessions is likely 0 and fix_rounds.opened 0; first_attempt_pass_rate is set once a feature is tried. Read $T/ledger/proj/bk1/summary.json before picking the stub trigger's measure → entries.jsonl:1
- Discovery (init, affects run): retro-backlog.sh's check 'a malformed retro-proposals.json is noted … the backlog unchanged' takes sha256sum of the store before bk3 and after: once no-retry-on-denial carries a trigger, bk3's evaluation rewrites its read, so the comparison must drop .read (jq del) in T1-02 → entries.jsonl:1
- Discovery (init, affects run): retro-backlog.sh: after the seed import no-retry-on-denial is the only proposed row (1 proposed, 7 queued); the lc ledger ($T/live/ledger) check expects git log -2 to be set|import, so a trigger-commit assertion goes after it; the dry run is after bk3 and before bk4 → entries.jsonl:1
- Discovery (init, affects run): queue-debrief.sh: the STUB_DEBRIEF_NEEDS=1 debrief (after the 'default priority when nothing needs Michael' check) is the one whose Needs Michael is non-empty and already Priority: high; its stub note's section reads 'parky B: set the gatus vars (progress.md)'. Later checks need git status --porcelain of $T/ledger empty, so a planted store must be removed after the check → entries.jsonl:1
- Discovery (init, affects run): lib/debrief.sh's priority rule (NM=awk over ## Needs Michael) drops only Nothing./none lines and '- Queued|Not queued:' lines: a '- Due: **id**' line makes the notification high with no code change → entries.jsonl:1
- Discovery (init, affects run): context_runs (lib/context.sh) writes the header bullets (Covers, Queue runner, Spend, Usage-limit window, rate-limit info) then '## harness status': the Due section goes between them; CMAX cuts from the end; the backlog block is `backlog.mjs list --jsonl --max-bytes 6000` fenced → entries.jsonl:1
- Discovery (init, affects run): lib/backlog.sh write() is `write <commit msg> <node args…>` under flock on $STATE_ROOT/ledger.lock; a USAGE variable set for the call is appended to a refused call's one line; ledger() in lib/driver.sh already adds the store to the commit's paths when it exists → entries.jsonl:1
- Discovery (init, affects run): ledger() in lib/driver.sh runs `SUM ledger-line` then the merge inside flock 9; the ledger row has project and run, so a run's copy is <ledger dir>/<project>/<run>/summary.json; the stub summary of a run with no retro still exists (bk3 has STUB_RETRO_PROPOSALS=bad) → entries.jsonl:1
- Discovery (init, affects run): tests/fixtures/check-names-fast.txt lists unit test names too (backlog.mjs's is there); a new unit name goes in both fixtures, a new slow stub check's name in check-names.txt only; both LC_ALL=C sorted → entries.jsonl:1
- Discovery (init, affects run): the step lint flags 'under|within|at most <n> <s|m|h>' as unreproducible: state time bounds as 'a timeout of 900 s' or 'a budget of 1 s', and counts as the command that prints them → entries.jsonl:1

## What it builds on

- 2026-12-02 16:54 · T1-02 · passes: measuresOf, evaluate, readingText, evalNotes (pure) and the evaluate sub-command in lib/backlog.mjs; ledger() in lib/driver.sh calls it once inside its flock on every run after ledger-line and the merge, noting each line. due is written once and stays; read is replaced. Decision file, architecture and README updated.; tests 2065 → 2072; files lib/backlog.mjs, lib/driver.sh, tests/unit/backlog.test.mjs, tests/checks/retro-backlog.sh, tests/fixtures/check-names.txt, … → entries.jsonl:3

## Lately in the run

- 2026-12-02 16:30 · T1-01 · passes: A backlog row carries a trigger: MEASURES (six), validateTrigger, triggerText, setTrigger in lib/backlog.mjs; norm appends trigger/read/due only when set; `harness backlog trigger … | --clear` under the lock as one ledger commit; import validates and carries a trigger, drops read/due; the listing shows `trigger <words>` before note. Decision file written.; tests 2061 → 2065; files lib/backlog.mjs, lib/backlog.sh, bin/harness, tests/unit/backlog.test.mjs, tests/checks/retro-backlog.sh, … → entries.jsonl:2
- 2026-12-02 16:19 · init · passes: 4 features, one milestone T1 (check budget 24): T1-01 the trigger on a row (MEASURES, validateTrigger, harness backlog trigger, import), one stub check; T1-02 measuresOf, evaluate, evalNotes and the call in ledger(), two stub checks on existing runs; T1-03 the listing (due first, untriggered), dueLines, the context section, the prompt paragraph, withDue, docs; T1-04 the Opus review. → entries.jsonl:1

## Current rules

- The recurrence measure and acceptance per section: `harness memory <project>` reads the ledger's run copies by the fact key, and splits its tallies by section → journal/decisions/2026-12-02-memory-recurrence.md
- Harness commands are ruled by what they do; a supervisor queues a piece on Michael's yes → journal/decisions/2026-12-02-harness-commands-by-effect.md
- Backlog triggers: a deferred item carries its condition as data on its row, in a closed set of six measures → journal/decisions/2026-12-02-backlog-triggers.md
- The user file keeps what is Michael's everywhere; how a change lands is the project's, run-time rules are the prompts' → journal/decisions/2026-11-11-user-file-homes.md
- A session's environment carries no TMUX; a driver's hangup names itself → journal/decisions/2026-11-10-session-env-no-tmux.md
- The card's verbs: request v2 `merge` and `close` on a memory PR the ledger knows, a close with a reason as a decline → journal/decisions/2026-11-10-review-surface-verbs.md
- The memory event: v2 of the n8n contract on the `memory` kind alone, its object from the record, its title → journal/decisions/2026-11-10-review-surface-event.md
- The thin verify names its missing steps; a comment line is not a Gotcha → journal/decisions/2026-11-09-thin-verify-and-comment-lines.md
- The memory reviewer: one read-only session on what would land, four questions per operation, under the curator's deny list → journal/decisions/2026-11-09-memory-reviewer.md
- The memory reviewer counted: its cost and time beside its verdict, the ledger's rows by tier, and the rule that earns `auto` → journal/decisions/2026-11-09-memory-graduation.md
- The curator's write gate and its prompt say one rule: words may be left out after the first 40 characters, never added → journal/decisions/2026-11-09-curator-gate-words.md

_106 older rules: journal/decisions._
