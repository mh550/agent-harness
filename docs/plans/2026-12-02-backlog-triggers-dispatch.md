# Backlog triggers: dispatch list (2026-12-02)

**Goal.** Today a harness fix that is deferred "until the data says so" waits for Michael to remember it: its
condition is free text in a note of the retro backlog (`ledger/retro-backlog.jsonl`, `harness backlog`), nothing
evaluates it, and the backlog's one signal (`seen <n>`, the retros that ever named the item) never falls. When this
effort is done, a deferred item carries its condition as data, the driver evaluates it at every run's end from numbers
the ledger already holds, and an item whose condition is met is marked due and put first in the debrief with the
command to paste. Shown by: a real run's `harness-log.md` carrying the evaluation's note, and the two items deferred
on 2026-12-02 (`fix-triage`, `suite-time-budget`) each carrying a trigger the harness reads.

**Sources.** The test suite redesign's dispatch list (`docs/plans/2026-11-03-test-suite-redesign-dispatch.md`),
Decision 49: the finding and the options Michael chose from. `journal/decisions/2026-10-26-retro-backlog.md`: why the
backlog is one row per proposal id and what its statuses mean. The spec this effort's first piece writes
(`docs/specs/2026-12-<dd>-backlog-triggers.md`).

**Start the supervisor** (after a piece ends, or any time to see where things stand):

```bash
cd ~/projects/agent-harness && claude --model claude-fable-5-1 "/supervise docs/plans/2026-12-02-backlog-triggers-dispatch.md"
```

## Status

| # | piece | kind | needs | status | result |
|---|---|---|---|---|---|
| 1 | the spec: what a trigger is, where it is evaluated and how a due item reaches Michael, with the before column read by hand | `claude` session, docs only | – | given 2026-12-02 (Michael has the command) | – |
| 2 | the build: the trigger on the backlog row, the driver's evaluation, the debrief's due section | harness run, one milestone | the spec (1) merged; no run of this repo alive | not started | – |
| 3 | the seed: the two deferred items given their triggers, and the first real evaluation read | Michael, then the supervisor | the build (2) merged and the live checkout level with it | not started | – |

## Decisions (Michael's)

1. **Open** · May a due item ever start its own work (the harness queueing the item's spec session), or does due
   always end in a command Michael pastes? · waits on it: nothing now; the spec builds the second · options: (a) due
   is announced, Michael pastes; revisit once due has been right three times; (b) the harness queues docs-only spec
   sessions for due items · recommended: (a).
2. **Open** · The deferral rule ("an item is deferred only with a trigger the ledger can compute, or its counter is
   built at the deferral") is a rule of how to work, so its home is Michael's files. · waits on it: nothing in the
   build · options: (a) one line in the supervise skill and one in this repo's `CLAUDE.md` *Where things go*, drafted
   by the supervisor at the effort's end for Michael to place; (b) no written rule: `harness backlog`'s listing
   marks a `proposed` item with a note and no trigger as `untriggered`, and that is the reminder · recommended: both;
   (b) is in the spec's scope as a *default*.
3. **Decided 2026-12-02** · Who notices that a deferred item's time has come: the harness, by a trigger stored on the
   backlog row and evaluated by the driver, announced by the debrief (the redesign list's Decision 49 (a), Michael:
   *"49. Agreed"*). Rejected there: a script Michael runs, a standing instruction to supervisors, the debrief's model
   judging the notes.
4. **Decided 2026-12-02** · This effort has its own short list rather than a row in the redesign's list, which closes
   (the redesign list's Decision 43 (a)).

## Names

| name | what it is |
|---|---|
| the retro backlog | `ledger/retro-backlog.jsonl`, the one list of proposed harness fixes across runs; `harness backlog` lists it, each run's retro adds to it, Michael moves items with `set` and adds them with `import` |
| a trigger | the condition under which a backlog item's time has come, stored on its row as data: a measure, a bound and a window of runs (for example: full suite runs per coding session above 0.2 in two of the last three runs) |
| a measure | one number per run that a trigger reads, from the run's ledger line (`ledger/runs.jsonl`: the verify-fail rate, the first-attempt pass rate) or from the ledger's copy of the run's `summary.json` (suite runs per coding session; fix rounds opened and fixed) |
| due | a backlog item whose trigger is met: marked on its row with the runs and values that met it |
| seen | the count `harness backlog` prints per item: the retros that ever named it; it never falls, which is why it cannot say that a problem stopped |
| the debrief | `harness debrief`: the one read-only session after a queue that tells Michael what happened and what needs him (`lib/debrief.sh`, `prompts/debrief.md`) |
| the before column | what the triggers would have said over the runs already on record, worked out by hand in the spec so the build's result has something to be compared with |
| T1 | the build's one milestone, as the spec names it (the supervisor corrects this row if the spec names it otherwise) |

## Rules for this effort

- **Binds beyond `CLAUDE.md`:** the evaluation is arithmetic in a pure function, never a model's judgment; it adds no
  session, no `gh` call and no notification of its own (a due item rides the debrief that already goes out). A
  session of this effort may run `harness backlog` (the listing only: no `set`, no `import`) and `harness trends`
  beside `status`, `report`, `parked` and `sync`; it never opens a file under `ledger/`.
- **Order:** one piece at a time. The spec session is docs only and may run beside anything; the build runs alone.
- **Check hardest:** that a trigger which is not met stays quiet (an item marked due on thin data is worse than no
  mark: the window is what guards it); that an item with no trigger behaves exactly as today (every existing
  `harness backlog` line and every existing debrief section byte for byte); that due is computed from the ledger,
  not from the run's own state, so it reads the same from any run of any project.
- **When a check misses:** the supervisor says what missed and writes a follow-up piece (measure again, or a fix);
  whether it runs is Michael's.
- **Done when:** every row is done, a real run's `harness-log.md` carries the evaluation's note, and Decisions 1 and
  2 are answered.

## Pieces

### 1 · The spec

**What and why.** A docs-only session writes the spec the build runs from. It decides the trigger's shape, the
measures a trigger may read, where the driver evaluates it and how the debrief shows a due item, and it works out by
hand what the triggers of the two deferred items would have said over the runs on record.
**Produces.** `docs/specs/2026-12-<dd>-backlog-triggers.md`, merged by one PR titled `specs: backlog triggers`; in
the PR body, the `harness queue add` command for the build and the before column's numbers.
**The supervisor checks.** The spec is on `origin/main`; it has one milestone (two at most) with its review feature
last, a `check_budget`, checks written first for every building feature (unit tests for the pure function, a stub
check only for what no unit test can see), a Predictions table whose before column was read by hand with the commands
used, and falsifiers; every *default* is marked; it states the three invariants of this list's rules (no model, no
new session or call, an item without a trigger unchanged); the PR body carries the build's command. The before
column's expected reading, a guess from the run reports: `suite-time-budget`'s trigger not met on the last three runs
of this repo (0 full suite runs per coding session on each), met on none or one of the earlier windows (the runs of
2026-11-07 and 2026-11-08 read 0.4, 0.3 and 0.4); `fix-triage`'s not met anywhere (0 fix rounds opened in every run
that reports the row).
**Takes.** About 1 to 2 h, unattended, beside anything.

```bash
cd ~/projects/agent-harness && claude --model claude-fable-5-1 "$(cat <<'EOF'
You write one spec for agent-harness: backlog triggers, so that a deferred harness fix surfaces by itself when its condition is met, instead of waiting for Michael to remember it. This is the first piece of a three-piece effort (docs/plans/2026-12-02-backlog-triggers-dispatch.md: read it whole first; its Rules bind you). You write no code.

What binds you: CLAUDE.md (this repo's and ~/.claude/CLAUDE.md). Enter a worktree before writing. Never touch real runs or real state; never send a notification. `harness` commands you may run: status, report, parked, sync, `harness backlog` (the listing only: never `set` or `import`) and `harness trends`. Never open a file under ledger/ or journal/raw/: the run records you need are on main under .harness/runs/<run>/ (summary.json, report.md, retro.md).

The finding (the redesign's dispatch list, docs/plans/2026-11-03-test-suite-redesign-dispatch.md, Decision 49): a deferred item's condition is free text in a backlog row's `note`, which nothing evaluates and the listing cuts; the backlog's one signal is `seen <n>`, the retros that ever named an item, which never falls (`suite-time-budget` read seen 12 on 2026-12-02 while the last three runs of this repo each read 0 full suite runs per coding session); the debrief lists every `proposed` item each time; and the rule that reported an item after three retros belonged to a supervisor whose list is closing. Michael's choice, 2026-12-02: the trigger becomes data on the backlog row, the driver evaluates it, the debrief announces it.

Read first: journal/decisions/2026-10-26-retro-backlog.md (why one row per id, the statuses); lib/backlog.mjs and lib/backlog.sh (the row's shape, merge, set, import, list and its byte cap); `ledger()` in lib/driver.sh (about line 334: where a run's ledger line is written, its record copied whole into the ledger and the retro's proposals merged, under the ledger lock) and `retro()` (about line 246: the backlog as the retro prompt gets it); lib/summary.mjs `ledger-line` (what ledger/runs.jsonl holds per run: verify_fail_rate and first_attempt_pass_rate are there; suite runs and fix rounds are not, they are in summary.json as `suite_runs.full_per_session` and `fix_rounds.opened` and `.fixed`, which the ledger's copy of the record holds) and `trends`; lib/debrief.sh, lib/context.sh and prompts/debrief.md (what bash gathers, the note's sections, "For the next interactive session"); prompts/retro.md; tests/unit/backlog.test.mjs, tests/checks/backlog-cli.sh, tests/checks/retro-backlog.sh, tests/checks/queue-debrief.sh; docs/specs/2026-12-02-memory-recurrence.md (the shape your spec takes, and how its listing reads the ledger's run copies without a new call or a write); journal/decisions/2026-11-03-suite-tiers.md (the 30 s rule for a check file's tier).

Write docs/specs/2026-12-<dd>-backlog-triggers.md (today's date) in the recurrence spec's shape: provenance, finding, one milestone (two at most) of three or four features with the review last; for every feature the checks written first (tests/unit/ for a pure function; a tests/checks/ stub check only for what no unit test can see, in the file named for its unit, on existing runs where it can be; a check_budget per milestone) and the files it touches; defaults marked *default*; a Predictions table; falsifiers; an "After the run (Michael)" section. Decide, and say why:
(1) The trigger's shape on a row: a measure by name, a comparison and bound, and a window (met in k of the last n runs), with an optional project. Name the closed set of measures a trigger may read and where each comes from (the ledger line, or the ledger's copy of summary.json). At least: full suite runs per coding session, fix rounds opened, fix rounds that left the red standing (opened less fixed), the verify-fail rate, the first-attempt pass rate. A measure outside the set is refused when the trigger is set, with the set in the message.
(2) How a trigger gets onto a row: a `harness backlog` form (Michael's command) and `import` carrying it; validation there. A row with no trigger behaves exactly as today.
(3) The evaluation: one pure function over the backlog's rows and the runs' measures, called where `ledger()` already merges the retro's proposals, under the same lock, for the rows of every project (the backlog is one across projects). What it writes on a row that becomes due (since when, and the runs and values that met it), one `harness-log.md` note per item that becomes due, and one line saying how many triggers were read and how many are due, every run. Say what happens to due when later runs no longer meet the trigger (default to decide: due stays until Michael moves the item, with a `· no longer met` mark, since a problem that came and went is still news), and to a run with no value for a measure (never counted as meeting or not meeting; named).
(4) The listing: `harness backlog` puts due items first with their evidence; an item `proposed` with a note and no trigger reads `untriggered` (the dispatch list's Decision 2 (b), *default*). Say what replaces lifetime `seen` as the ranking of the rest, if anything (a default to weigh: seen in the last five runs beside the lifetime count; the lifetime count's text unchanged).
(5) The debrief: due items first under what needs Michael, each with its evidence and the command to paste (the item's spec session or its `harness queue add`, from the row's `spec` when it has one; otherwise the line says a spec is the first step). The model is handed the due lines by bash and repeats them; it does not decide what is due. No new notification: the debrief's own carries it.
(6) Read by hand, for the Predictions table's before column: replay the two triggers below over the runs of this repo on record under .harness/runs/ (their summary.json), with the commands you used: `suite-time-budget` (full suite runs per coding session above 0.2, a window you propose and justify: one four-session run with one full suite run reads 0.25) and `fix-triage` (fix rounds that left the red standing, as a share of fix rounds opened, 30 % or more; say what the window must be for a number that is 0 of 0 in most runs). Say for each run whether the trigger would have been met and whether Michael, reading the run then, would have agreed.
Not in this spec: any item's own fix (fix triage, the suite time budget); the harness starting work for a due item (the dispatch list's Decision 1); any change to what a retro proposes or to the statuses; the read-only mode for `harness` commands (the redesign list's Decision 48); a notification of its own.
Falsifiers to write: an item marked due that Michael reads as not due (the window is too short or the bound is wrong: say how the bound is changed and that the mark's evidence makes the miss visible); a trigger met that nobody saw (the debrief did not run, or the note was skipped: where else due shows); an item without a trigger whose listing line changed; the evaluation costing a session, a `gh` call or more than a second per run.

Land it by one PR titled "specs: backlog triggers" (`gh pr merge --merge`), delete the branch, remove the worktree. Put in the PR body: the before column's numbers, and the `harness queue add ~/projects/agent-harness --spec … --brief "…"` command you suggest for the build (the milestone and its features in order; proceed on the defaults the spec marks *default* and record them in journal/decisions/<run date>-backlog-triggers.md; never park; the three invariants; docs/architecture.md and README.md in the same milestone; no `--until`), noting that it runs only when no run of this repo is alive.

Michael reads your messages and your PR with no source file open: call everything by what it is with its code after it ("the slim-suite phase (D6)"), say what a reference says and then where it lives, and give each number with its unit and what it is compared with.

Your closing report: the spec's path and PR number, the before column's numbers, what is Michael's to decide, and as the next step the supervisor's start command: cd ~/projects/agent-harness && claude --model claude-fable-5-1 "/supervise docs/plans/2026-12-02-backlog-triggers-dispatch.md"
EOF
)"
```

### 2 · The build

**What and why.** A harness run of this repo builds the spec: the trigger on the row, the evaluation at each run's
end, the listing and the debrief's due section.
**Produces.** The milestone's PR and the run's record PR, `journal/decisions/<run date>-backlog-triggers.md`,
`docs/architecture.md` and `README.md` updated.
**The supervisor checks.** Every feature passing, the milestone merged, the record PR merged; the check names added
within the spec's budget; the decision file's defaults against the spec (one that contradicts it is a Decision);
`git diff` of `prompts/debrief.md` and `lib/debrief.sh` adds the due section and changes no other section's text;
the run's own `harness-log.md` shows whether the evaluation already ran at its end (it runs with the driver the run
started under, so the first evaluation is expected at the next run, not this one); the spec's Predictions row by row.
**Takes.** A guess from the recurrence measure's run (four features, $17.51, 2.06 h): about 2 to 3 h and $15 to $30.

The command is the spec session's, from its PR body; the supervisor copies it here when the spec has merged, and
Michael pastes it when no run of this repo is alive (the runner is off: `harness queue start` follows the add).

### 3 · The seed

**What and why.** Michael gives the two deferred items their triggers with the command the build added, and the
supervisor reads the first real evaluation.
**Produces.** `harness backlog` listing `fix-triage` and `suite-time-budget` each with its trigger, neither due; the
next run's `harness-log.md` (any project) carrying the evaluation's line.
**The supervisor checks.** Michael's paste of the listing against the spec's before column (neither item due today);
after the next run of any project, that run's `harness-log.md` on main for the line saying how many triggers were
read and how many are due; the next debrief's note for the due section (or its absence when none is due).
**Takes.** Two commands, a minute; the first real evaluation comes with the next run, whenever that is.

The commands are written here by the supervisor when the build has merged (their form is the spec's).

## Log

- **2026-12-02** (written by the redesign's supervisor, session 32, at Michael's ask: *"49. Agreed. Help me get
  started on this process"*). The list written and landed with the redesign list's update; the spec session's
  command given. A correction to what that supervisor told Michael the same day: the ledger line of a run
  (`ledger/runs.jsonl`) holds the verify-fail rate and the first-attempt pass rate but not suite runs or fix rounds;
  those are in the run's `summary.json`, which the ledger copies whole, so they are readable without a new field,
  and fix rounds that left a red standing is computable (opened less fixed). Box: RUNNING 0, QUEUED 0, runner off.
