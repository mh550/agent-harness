<!-- harness: rendered from entries.jsonl after every session; edits here are overwritten -->
# Progress — run `agent-harness-2026-12-02-2` (agent-harness)

What this file is: the journal of this run, newest entry first, rendered by the harness from `entries.jsonl` for Michael's phone. The run builds `docs/specs/2026-12-02-backlog-triggers.md`: one milestone, T1, four features, the review last. A retro backlog row may carry a trigger (a measure, a comparison and bound, a window of runs); the driver evaluates every trigger at each run's end from the ledger's numbers, marks a met item `due` with its evidence, `harness backlog` lists due items first, and the debrief puts their lines first under Needs Michael with the command to paste. Three invariants: no model decides or words what is due; no new session, gh call or notification; an item without a trigger is unchanged byte for byte save ` · untriggered`.

How to read the feature list (`feature_list.json`): array order is priority; `after` names what a feature waits on; `passes` flips when a session's fast tier is green; the harness verifies T1 as a whole and merges it into `main`. Each entry below says what a session did, what failed and what it found.

To steer: edit `INBOX.md` on this branch. Change its first line to `status: pause` or `status: stop`, or write an answer under `## Answers`. Every session reads it at startup.

### 2026-12-02 16:19 · init · passes

4 features, one milestone T1 (check budget 24): T1-01 the trigger on a row (MEASURES, validateTrigger, harness backlog trigger, import), one stub check; T1-02 measuresOf, evaluate, evalNotes and the call in ledger(), two stub checks on existing runs; T1-03 the listing (due first, untriggered), dueLines, the context section, the prompt paragraph, withDue, docs; T1-04 the Opus review.

- **Discovery** (affects run): retro-backlog.sh's bk runs set no STUB_RUN_SUITE: lane.sh gives suite_full null without check-runs rows, so suite_runs.sessions is likely 0 and fix_rounds.opened 0; first_attempt_pass_rate is set once a feature is tried. Read $T/ledger/proj/bk1/summary.json before picking the stub trigger's measure
- **Discovery** (affects run): retro-backlog.sh's check 'a malformed retro-proposals.json is noted … the backlog unchanged' takes sha256sum of the store before bk3 and after: once no-retry-on-denial carries a trigger, bk3's evaluation rewrites its read, so the comparison must drop .read (jq del) in T1-02
- **Discovery** (affects run): retro-backlog.sh: after the seed import no-retry-on-denial is the only proposed row (1 proposed, 7 queued); the lc ledger ($T/live/ledger) check expects git log -2 to be set|import, so a trigger-commit assertion goes after it; the dry run is after bk3 and before bk4
- **Discovery** (affects run): queue-debrief.sh: the STUB_DEBRIEF_NEEDS=1 debrief (after the 'default priority when nothing needs Michael' check) is the one whose Needs Michael is non-empty and already Priority: high; its stub note's section reads 'parky B: set the gatus vars (progress.md)'. Later checks need git status --porcelain of $T/ledger empty, so a planted store must be removed after the check
- **Discovery** (affects run): lib/debrief.sh's priority rule (NM=awk over ## Needs Michael) drops only Nothing./none lines and '- Queued|Not queued:' lines: a '- Due: **id**' line makes the notification high with no code change
- **Discovery** (affects run): context_runs (lib/context.sh) writes the header bullets (Covers, Queue runner, Spend, Usage-limit window, rate-limit info) then '## harness status': the Due section goes between them; CMAX cuts from the end; the backlog block is `backlog.mjs list --jsonl --max-bytes 6000` fenced
- **Discovery** (affects run): lib/backlog.sh write() is `write <commit msg> <node args…>` under flock on $STATE_ROOT/ledger.lock; a USAGE variable set for the call is appended to a refused call's one line; ledger() in lib/driver.sh already adds the store to the commit's paths when it exists
- **Discovery** (affects run): ledger() in lib/driver.sh runs `SUM ledger-line` then the merge inside flock 9; the ledger row has project and run, so a run's copy is <ledger dir>/<project>/<run>/summary.json; the stub summary of a run with no retro still exists (bk3 has STUB_RETRO_PROPOSALS=bad)
- **Discovery** (affects run): tests/fixtures/check-names-fast.txt lists unit test names too (backlog.mjs's is there); a new unit name goes in both fixtures, a new slow stub check's name in check-names.txt only; both LC_ALL=C sorted
- **Discovery** (affects run): the step lint flags 'under|within|at most <n> <s|m|h>' as unreproducible: state time bounds as 'a timeout of 900 s' or 'a budget of 1 s', and counts as the command that prints them
- *00-init · claude-fable-5-1*
