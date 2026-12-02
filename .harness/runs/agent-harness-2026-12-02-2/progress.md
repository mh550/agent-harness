<!-- harness: rendered from entries.jsonl after every session; edits here are overwritten -->
# Progress — run `agent-harness-2026-12-02-2` (agent-harness)

What this file is: the journal of this run, newest entry first, rendered by the harness from `entries.jsonl` for Michael's phone. The run builds `docs/specs/2026-12-02-backlog-triggers.md`: one milestone, T1, four features, the review last. A retro backlog row may carry a trigger (a measure, a comparison and bound, a window of runs); the driver evaluates every trigger at each run's end from the ledger's numbers, marks a met item `due` with its evidence, `harness backlog` lists due items first, and the debrief puts their lines first under Needs Michael with the command to paste. Three invariants: no model decides or words what is due; no new session, gh call or notification; an item without a trigger is unchanged byte for byte save ` · untriggered`.

How to read the feature list (`feature_list.json`): array order is priority; `after` names what a feature waits on; `passes` flips when a session's fast tier is green; the harness verifies T1 as a whole and merges it into `main`. Each entry below says what a session did, what failed and what it found.

To steer: edit `INBOX.md` on this branch. Change its first line to `status: pause` or `status: stop`, or write an answer under `## Answers`. Every session reads it at startup.

### 2026-12-02 17:21 · T1-04 · passes

Opus review of T1: 0 Critical, 2 Important, 7 Minor. Fixed RED→GREEN: no_value grew without bound and the JSONL listing's due rows crowded untriggered ones out of the debrief context (now 5 newest; trigger/state in words); withDue held a reworded line anywhere (now Needs Michael only, as computed save the lapse); 4-decimal bound; a run's last ledger line.

- **Files:** lib/backlog.mjs, tests/unit/backlog.test.mjs, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt, docs/plans/2026-12-02-T1-review.md, docs/architecture.md, README.md, journal/decisions/2026-12-02-backlog-triggers.md
- **Verified:** backlog.test.mjs 16/16 (4 red first); retro-backlog 17/17 and queue-debrief 73/73; backlog-cli 13/13 and its diff empty; cmp against a main worktree: list --jsonl identical, list identical save ' · untriggered' (2 lines); evaluate median 0.038 s on 50 runs; fast tier green, 1189 tests
- **Tests:** 1187 → 1189
- **Dead end:** a 30-run unit fixture with dates as 6 + i % 20 — the dates wrapped, so scope order was not array order; 25 runs on distinct days instead
- **Discovery** (affects project): list --jsonl prints a triggered row's trigger and state in words, not read/due; untriggered rows are stored bytes (agent-harness-2026-12-02-2 2026-12-02)
- **Discovery** (affects project): withDue holds a due line only under ## Needs Michael, as computed minus its no-longer-met part (agent-harness-2026-12-02-2 2026-12-02)
- **Question for Michael:** Default taken: a trigger's bound may have at most four decimals (values compare at four), and the debrief context's JSONL gives a triggered row in words, not its stored runs. Keep both? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/docs/plans/2026-12-02-T1-review.md, /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/journal/decisions/2026-12-02-backlog-triggers.md
- **Proposed change:** The seed (two harness backlog trigger commands) is written for Michael in docs/plans/2026-12-02-T1-review.md, not run
- *04-T1-04 · claude-opus-5-5*

### 2026-12-02 17:09 · T1-03 · passes

harness backlog lists due rows first with trigger, not read yet / last read / due since (· no longer met), ' · untriggered' on a proposed row with a note; dueLines and withDue with the due and note-due sub-commands; context_runs writes ## Due backlog items above ## harness status; prompts/debrief.md one paragraph; lib/debrief.sh's guard logs to runner.log. Docs and decision file done.

- **Files:** lib/backlog.mjs, lib/context.sh, lib/debrief.sh, prompts/debrief.md, tests/unit/backlog.test.mjs, tests/checks/retro-backlog.sh, tests/checks/queue-debrief.sh, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt, docs/architecture.md, README.md, journal/decisions/2026-12-02-backlog-triggers.md
- **Verified:** fast tier 1187/1187 (was 1182); bash tests/run.sh retro-backlog 18/18 and queue-debrief 74/74 after the last code edit; both new stub checks seen red first (16/17, 72/73); git diff main -- tests/checks/backlog-cli.sh empty, backlog-cli 12 checks green; an Opus review's 2 real findings fixed with asserts
- **Tests:** 2072 → 2079
- **Dead end:** oneLine on the listing's state field — its 200-character cut halves a due row's evidence; the state is folded to one line, not cut
- **Discovery** (affects T1-04): withDue counts a due line held verbatim or by its '- Due: **<id>** (' start: a run ending during the debrief session rewrites read, so the lapse text can differ from the session's copy
- **Discovery** (affects T1-04): specFile accepts only a relative plain path ([A-Za-z0-9._/-], no ..) that is a file under the home; the dueLines command prints home unquoted
- **Discovery** (affects T1-04): orderRows puts proposed+due rows first, so list --jsonl (the debrief context) and {{BACKLOG}} move for due rows only; past the byte cap a due row's short form ends ' · due'
- **Question for Michael:** Default kept: a due item makes the debrief's one notification high priority (existing Needs Michael rule) for as long as it is due and proposed. Keep it, or should a due item only go high on the debrief where it first became due? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/journal/decisions/2026-12-02-backlog-triggers.md, /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/lib/debrief.sh
- *03-T1-03 · claude-opus-5-5*

### 2026-12-02 16:54 · T1-02 · passes

measuresOf, evaluate, readingText, evalNotes (pure) and the evaluate sub-command in lib/backlog.mjs; ledger() in lib/driver.sh calls it once inside its flock on every run after ledger-line and the merge, noting each line. due is written once and stays; read is replaced. Decision file, architecture and README updated.

- **Files:** lib/backlog.mjs, lib/driver.sh, tests/unit/backlog.test.mjs, tests/checks/retro-backlog.sh, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt, journal/decisions/2026-12-02-backlog-triggers.md, docs/architecture.md, README.md
- **Verified:** 5 unit tests and 2 stub checks written first and seen red (missing exports; retro-backlog 14/16). Final: unit 9/9; bash tests/run.sh retro-backlog 16/16; check.sh --fast green, 1182 tests; full suite 2072/2072 (816 s) on the tree before the review fixes.
- **Tests:** 2065 → 2072
- **Discovery** (affects T1-03): readingText(g, trigger) in lib/backlog.mjs gives the reading/evidence words T1-03 needs ('<c> of <w> met: …', pooled, thin, 'no run with a value yet'); reuse it for last read and due lines
- **Discovery** (affects T1-03): after bk2 in retro-backlog.sh, no-retry-on-denial carries trigger, read and due (due.run bk2); bk3 rereads it (1 read · 1 due); the dry-run debrief after bk3 sees that row due
- **Discovery** (affects T1-03, T1-04): every run's harness-log.md now ends with a 'backlog triggers: …' note, so every run gets a 'HARNESS: ledger notes' record commit; the full suite was green with it
- **Discovery** (affects T1-04): evaluate passes over a stored trigger that no longer validates (validateTrigger(t, t.set)); the CLI refuses a '.'/'..' project or run as a path part, as summary.mjs does
- **Proposed change:** Review nit left: readingText shows the newest five runs and then '+k more', as the spec words it, though the runs left out are older ones; T1-03 could print '+k older' first if Michael prefers.
- *02-T1-02 · claude-opus-5-5*

### 2026-12-02 16:30 · T1-01 · passes

A backlog row carries a trigger: MEASURES (six), validateTrigger, triggerText, setTrigger in lib/backlog.mjs; norm appends trigger/read/due only when set; `harness backlog trigger … | --clear` under the lock as one ledger commit; import validates and carries a trigger, drops read/due; the listing shows `trigger <words>` before note. Decision file written.

- **Files:** lib/backlog.mjs, lib/backlog.sh, bin/harness, tests/unit/backlog.test.mjs, tests/checks/retro-backlog.sh, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt, journal/decisions/2026-12-02-backlog-triggers.md, README.md, docs/architecture.md
- **Verified:** 3 unit tests (written first, red on the missing exports) + 1 stub check in retro-backlog.sh (red against main's lib/backlog.sh, 13/14; then 14/14); fast tier green 1177 tests after the last edit; an Opus review: fixed a window kind 'constructor' throwing and option names taken without --.
- **Tests:** 2061 → 2065
- **Discovery** (affects T1-02): The T1-01 stub check leaves a trigger first_attempt_pass_rate at-least 0 --in 1/1 on no-retry-on-denial in $T/live/ledger's store only; bk4 runs on that ledger, so T1-02's evaluation will read it there
- **Discovery** (affects T1-02, T1-03): setTrigger(rows, id, trigger|null, date) throws one-line Errors; validateTrigger(t, date) fills since/set with date; triggerText has no ' · ' inside (the listing's separator)
- **Discovery** (affects T1-03): line() in lib/backlog.mjs already prints `trigger <triggerText>` between pr and note; T1-03 adds not read yet / last read / due after it
- **Question for Michael:** Should `import` refuse a trigger on a row that is not proposed, as `harness backlog trigger` does? Default kept: import carries it (a row moved on keeps its trigger as history; refusing would break re-importing an exported backlog). Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/lib/backlog.mjs
- **Proposed change:** The review noted --over n --min m with min above n on a count measure validates though it can never be met; the spec asks only min ≥ 1. T1-04 may want to refuse it.
- *01-T1-01 · claude-opus-5-5*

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
