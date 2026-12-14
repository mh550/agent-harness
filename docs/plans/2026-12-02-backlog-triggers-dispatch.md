# Backlog triggers: dispatch list (2026-12-02)

**Outcome (2026-12-14: this list is closed).** The triggers are built and seeded (pieces 1 to 3, PRs #207, #210, #211): `suite-time-budget` and `fix-triage` carry triggers the driver reads at every run's end. Two rows were still open and moved to the prune effort (`docs/plans/2026-12-14-prune-dispatch.md`): the first real reading of the seed (row 3) is read at that effort's removal run (its piece 4), and the read-only mode (row 4, spec PR #215, unbuilt) is its piece 7, after the removal run cuts the verbs its table lists. Decision 2's draft rule lines were not written; the `untriggered` mark stands as built.

**Goal.** Today a harness fix that is deferred "until the data says so" waits for Michael to remember it: its
condition is free text in a note of the retro backlog (`ledger/retro-backlog.jsonl`, `harness backlog`), nothing
evaluates it, and the backlog's one signal (`seen <n>`, the retros that ever named the item) never falls. When this
effort is done, a deferred item carries its condition as data, the driver evaluates it at every run's end from numbers
the ledger already holds, and an item whose condition is met is marked due and put first in the debrief with the
command to paste. Shown by: `harness backlog` carrying a real run's reading (`last read <run>: …`) on a seeded item,
and the two items deferred on 2026-12-02 (`fix-triage`, `suite-time-budget`) each carrying a trigger the harness
reads. (Reworded 2026-12-02 by Decision 5 (a): the evaluation's `harness-log.md` note lives on the record branch only.)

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
| 1 | the spec: what a trigger is, where it is evaluated and how a due item reaches Michael, with the before column read by hand | `claude` session, docs only | – | done 2026-12-02 | PR #207 (`specs: backlog triggers`, merged 16:56 UTC, 36 min after the command was given against 1 to 2 h expected: held). One milestone (T1), four features with the review (T1-04) last, `check_budget` 24 (18 unit tests, 5 stub checks, 1 spare), 13 defaults marked, the three invariants stated, checks written first for each building feature, falsifiers, the PR body carrying the build's command. The before column replayed by the supervisor from the 22 run records on main: run for run the spec's table. `suite-time-budget` (above 0.2 in 2 of the last 3 runs): not met today, 0 of 3 (held); met at 3 of the 8 windows since the fast gate (the list guessed none or one: a guess, not a check). `fix-triage` (30 % of rounds pooled, floor 5): not met anywhere, 0 of 0 (held). The spec's finding 6 (the evaluation's note never reaches main) is Decision 5. |
| 2 | the build: the trigger on the backlog row, the driver's evaluation, the debrief's due section | harness run, one milestone | the spec (1) merged; no run of this repo alive | done 2026-12-02 | run `agent-harness-2026-12-02-2` (queued by Michael; 4/4 passing; the milestone T1 merged by PR #210 and the record by PR #211, both at 17:55 local; $22.12 against $15 to $30 expected and 1.96 h wall against 2 to 3 h: both held). Checks +20 against a budget of 24: held. The decision file (`journal/decisions/2026-12-02-backlog-triggers.md`) records every default the spec marks and three beyond it, none against the spec (Decision 6). The diff of `prompts/debrief.md` and `lib/debrief.sh` adds the one paragraph, the bash guard and one header comment line, no other section's text: held. The run's own `harness-log.md` carries no evaluation line, as expected: it ran under the driver from before the build. The T1 review (Opus, `docs/plans/2026-12-02-T1-review.md`) found 0 Critical and 2 Important (a sparse trigger's reading grew with every run and pushed rows without a trigger out of the debrief's 6000-byte context; a due line the session reworded or moved out of *Needs Michael* counted as held), both fixed in the run with a unit test each; 7 Minor: 2 fixed, 1 applied, 4 left with reasons. Predictions checkable before the seed: 12 rows gain ` · untriggered` and the other 17 print byte for byte the old line (held: the supervisor's diff of `harness backlog` before and after `harness sync`); the evaluation's median 0.038 s on a 50-run ledger against under 0.3 s (held: the review's five timings); 0 sessions, `gh` calls and notifications added (held: the review's grep and the unit tests). |
| 3 | the seed: the two deferred items given their triggers, and the first real evaluation read | Michael, then the supervisor | the build (2) merged and the live checkout level with it | seeded 2026-12-02; waits on the next run of any project for the first reading | Michael pasted the seed command at about 18:30 local and the listing back. Against the expectation: each command printed `backlog: <id> trigger: <in words>` (held); both rows carry `trigger …` and `not read yet` (held); the rows ending ` · untriggered` fell from 12 to 10 (held); `suite-time-budget` sits where it sat before the build, first by `seen 12` under today's order, not as due (the expectation's "neither is first" was loose: the check is that neither moved); `fix-triage` in its old place. `suite-time-budget`'s trigger reads "agent-harness's runs since 2026-12-02", `fix-triage`'s "every project's runs since 2026-11-05": the spec's seed. Still to read: the next run's `last read <run>` on both items, and the next debrief's *Needs Michael* (no due section expected). |
| 4 | the read-only mode of the CLI: with `HARNESS_READONLY=1`, `bin/harness` refuses every verb that writes, starts or answers, so "a session may run any `harness` command that only lists or shows" (`decisions/2026-12-02-harness-commands-by-effect`) is enforced by the tool and not only by prose | `claude` spec session, docs only; then a harness run whose row this list's supervisor adds when the spec lands | the build (2) merged, since both change `bin/harness` | given 2026-12-02 (Michael started the spec session at about 18:45 local, beside the seed; a `claude` session, so `harness status` cannot see it: the supervisor looks for the PR `specs: harness read-only mode` and `docs/specs/2026-12-<dd>-harness-readonly.md`) | added 2026-12-02 by the test suite redesign's supervisor at Michael's ask (that list's Decision 48), as that list closed |

## Decisions (Michael's)

1. **Decided 2026-12-02** (Michael: *"1. let's do A"*, after the breakdown below) · (a): due is announced in the
   debrief's *Needs Michael* with the command, and Michael pastes it; the harness starts nothing for a due item.
   Revisit once due has been right three times. · *The question as it was:* May a due item ever start its own work (the harness queueing the item's spec session), or does due
   always end in a command Michael pastes? · waits on it: nothing now; the spec builds the second · options: (a) due
   is announced, Michael pastes; revisit once due has been right three times; (b) the harness queues docs-only spec
   sessions for due items · recommended: (a). · **The breakdown Michael asked for (2026-12-02, session 2):**
   (a) *announce only, as built*: the debrief's *Needs Michael* opens with the due line and the command; costs one
   paste per due item; a wrong due mark costs nothing but a read; the effort's rule "no new session" and the
   debrief's shape stay as they are. Its weakness is the one the effort set out to fix, a step that waits on Michael,
   but now the step is a paste in front of him, not a memory. (b) *the harness queues the item's spec session*: the
   debrief already queues work by itself (its `CONTINUE:` lines become `harness queue add --continue` runs), so the
   path exists, but the queue holds harness runs, not `claude` sessions, so a due item's spec would be written by a
   docs-only harness run (about $5 and 30 min, going by piece 1's spec session) that Michael reads anyway before he
   queues the build; it saves him the one paste and spends a run on every due mark, right or wrong, while the bound
   and window are untested on real runs (the spec's Predictions make the wrong-mark rate a thing to measure over the
   next ten runs); it also rewrites the effort's rule and a line of `prompts/debrief.md` so a model may start a
   session from a computed line. (c) *a middle: a needs card beside the debrief line*: due also opens a card, so
   `harness status`'s NEEDS YOU count and `harness needs` show it between debriefs, not only the debrief's note;
   still no session; a small build (one more `backlog.mjs` caller in `ledger()`). Recommended: (a) now, (c) worth a
   row if a due item is ever missed between debriefs, (b) only after due has been right three times and a spec says
   how a wrong mark is undone (the queued run stopped, the backlog row moved back).
2. **Decided 2026-12-02** (Michael: *"2, 5, and 6: go with your recommended choice"*; the recommendation in that
   session's report: keep the mark and judge it after the seed has sat in the listing a few debriefs) · (b) stands as
   built: ` · untriggered` marks a `proposed` row with a note and no trigger, 10 rows after the seed; judged again at
   the effort's end, when the supervisor also drafts (a), the one line for the supervise skill and one for this
   repo's `CLAUDE.md`, for Michael to place or decline. · *The question as it was:* The deferral rule ("an item is deferred only with a trigger the ledger can compute, or its counter is
   built at the deferral") is a rule of how to work, so its home is Michael's files. · waits on it: nothing in the
   build · options: (a) one line in the supervise skill and one in this repo's `CLAUDE.md` *Where things go*, drafted
   by the supervisor at the effort's end for Michael to place; (b) no written rule: `harness backlog`'s listing
   marks a `proposed` item with a note and no trigger as `untriggered`, and that is the reminder · recommended: both;
   (b) is in the spec's scope as a *default*. · **Evidence from the spec (2026-12-02):** `untriggered` would mark 12 of
   the 19 `proposed` rows today (10 after the seed), and 10 of those 12 notes are remarks ("not immediate"), not
   conditions the ledger can compute, so the mark may read as noise; the spec names this as a falsifier and says the
   mark then needs a way to say "no condition, on purpose", or to go. The build proceeds on (b) as specced; the
   answer can come at the effort's end with the listing in hand, or before the build is pasted, in which case the
   supervisor adds one sentence to the brief. · **The listing after the build (2026-12-02, session 2):** 12 rows end
   ` · untriggered` today, as the spec predicted: `suite-time-budget` and `fix-triage` (both lose it at the seed),
   `base-branch-runs-reverted`, `restrict-merge-tree-base`, `slot-copy-overwritten-on-merge`, `cli-verbiage-and-syntax`,
   `git-provider-migration`, `rebase-pending-card`, `rename-to-orchestrator`, `review-model-knob`, `gc-says-kept`,
   `needs-close-after-record`. The listing is in hand (`harness backlog`), so the answer can come now.
3. **Decided 2026-12-02** · Who notices that a deferred item's time has come: the harness, by a trigger stored on the
   backlog row and evaluated by the driver, announced by the debrief (the redesign list's Decision 49 (a), Michael:
   *"49. Agreed"*). Rejected there: a script Michael runs, a standing instruction to supervisors, the debrief's model
   judging the notes.
4. **Decided 2026-12-02** · This effort has its own short list rather than a row in the redesign's list, which closes
   (the redesign list's Decision 43 (a)).
5. **Decided 2026-12-02** (Michael: *"2, 5, and 6: go with your recommended choice"*) · (a): the goal's "shown by",
   *Done when* and piece 3's checks now read the evaluation in `harness backlog`'s `last read <run>` for a real run,
   and the `backlog triggers: <r> read · <d> due` line on the run's record branch while it exists; reworded in the
   same session. · *The question as it was:* Where the evaluation's trace is read. This list's *Done when* and piece 3 read "a real run's
   `harness-log.md` carries the evaluation's note" and "on main". The spec's finding 6: the driver's ledger step runs
   after the run's record PR has merged, so a note written there lands on the record branch (`harness/<run>`, until
   `harness gc`) and in `run.log`, never in the record on main (19 of the 22 records on main hold no backlog note for
   this reason). The spec therefore keeps the last reading on the backlog row, which `harness backlog` prints as
   `last read <run>: …`, as the durable trace. · waits on it: the wording of piece 3's check and of *Done when*; the
   build does not · options: (a) reword both to read the evaluation in `harness backlog`'s `last read <run>` for a
   real run, and the `backlog triggers: <r> read · <d> due` line on that run's record branch while it exists;
   (b) move the ledger step before the record PR so the note reaches main (the spec puts this out of scope: the order
   exists so the ledger's copy holds the record PR's note; its own decision) · recommended: (a); the supervisor
   changes the two sentences when Michael agrees. · **2026-12-02, session 2:** the build run's record branch was
   already deleted when the supervisor looked (gc ran with the debrief at 17:56, a minute after the run ended), so
   option (a)'s "while it exists" is an hour or so in practice and the trace that lasts is `last read <run>` alone;
   the spec's *After the run* section asks the supervisor for the same rewording. Still recommended: (a).

6. **Decided 2026-12-02** (Michael: *"2, 5, and 6: go with your recommended choice"*) · (a): all three stay as
   built. · *The question as it was:* Three defaults the build took that the spec does not name (the run asked about each in its entries):
   (i) `import` carries a trigger onto a row of any status, where `harness backlog trigger` refuses one on a row that
   is not `proposed` (a re-imported export keeps its history; the evaluation reads `proposed` rows only, so nothing
   reads the trigger there); (ii) a trigger's bound may have at most four decimals, since values are compared at four
   (`bound 0.20001 has more than four decimals` is refused); (iii) the debrief's context lists a triggered row in words
   (its trigger and its state) instead of its stored runs, so a due row cannot crowd the others out of the 6000-byte
   cap (the review's finding I1). · waits on it: nothing; all three are on main with their tests · options: (a) keep
   all three; (b) name one to change, as a follow-up piece · recommended: (a).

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
| T1 | the build's one milestone, as the spec names it: T1-01 the trigger on the row, T1-02 the evaluation, T1-03 the listing and the debrief's due lines, T1-04 the review |
| an `in` window | a trigger's window form "met in k of the last n runs that have a value" (`--in k/n`), each run compared with the bound by itself; for a figure every run has |
| a pooled window | the other form (`--over n --min m`): the measure's parts summed over the last n runs with a value and the one figure compared with the bound; a pooled denominator under m is **thin**, which is no value and never met; for a share that is 0 of 0 in most runs |
| `since` | the date on a trigger before which runs are left out; the day the trigger is set unless given |
| the last reading (`read`, `last read <run>: …`) | what the evaluation wrote on the row at the newest run's end: which runs were in the window and their values, met or not; the trace that lasts, printed by `harness backlog` |
| `· no longer met` | the mark after a due item whose newest reading is not met; due stays until Michael moves the item or changes its trigger |
| `untriggered` | the suffix on a `proposed` row with a note and no trigger (Decision 2 (b), a spec default) |
| the bash guard (`withDue`) | the step in `lib/debrief.sh` after the debrief session: `backlog.mjs note-due` puts a computed due line the session's note lacks first under *Needs Michael*, and runner.log says how many it put in |
| the T1 review | `docs/plans/2026-12-02-T1-review.md`: the Opus review of the build (T1-04), its findings I1, I2 (Important, fixed) and M1 to M7 (Minor), its timings on a 50-run ledger, and the seed's commands as it checked them |
| `no_value` | the runs in a trigger's scope that had no value for its measure, named in a reading (the five newest, after the review) |
| the live checkout | `~/projects/agent-harness` on `main`, where the ledger lives and the driver runs from; `harness sync` levels it with origin when no run is alive (the runner does it by itself while it is on) |
| the fast gate | the 2026-11-03 decision that a coding session runs the fast tier and the full suite runs at verify; the first run under it is `agent-harness-2026-11-05`, which is why 0.2 full suite runs per coding session is a meaningful bound |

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
- **Done when:** every row is done, `harness backlog` carries a real run's reading (`last read <run>: …`) on a seeded
  item (and that run's record branch, while it exists, holds the `backlog triggers: <r> read · <d> due` line), and
  Decisions 1 and 2 are answered. (Reworded 2026-12-02 by Decision 5 (a); Decision 2 was answered the same day.)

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

The command, from the spec's PR body (PR #207). Paste it when no run of this repo is alive (`harness status` reads
RUNNING 0 for agent-harness; it did on 2026-12-02 at the time it was copied here). The runner is off, so
`harness queue start` follows the add.

```bash
cd ~/projects/agent-harness && harness queue add ~/projects/agent-harness --spec docs/specs/2026-12-02-backlog-triggers.md --brief "Build milestone T1 of docs/specs/2026-12-02-backlog-triggers.md, its features in order: T1-01 (the trigger on a backlog row: the six measures, validateTrigger, harness backlog trigger, import carrying it), T1-02 (measuresOf, evaluate and evalNotes, called in ledger() under its lock at every run's end), T1-03 (the listing with due first and untriggered, dueLines, the debrief context's section, the one paragraph in prompts/debrief.md, withDue in lib/debrief.sh), T1-04 (the Opus review). Write each feature's checks first, as the spec names them, within the check budget of 24. Proceed on every default the spec marks *default* and record each, marked *default*, in journal/decisions/<run date>-backlog-triggers.md. Never park. The three invariants hold in every feature: no model decides, words or drops what is due; no new session, gh call or notification; an item without a trigger is unchanged byte for byte (tests/checks/backlog-cli.sh is not edited and stays green), save the ' · untriggered' suffix the spec allows. Update docs/architecture.md and README.md in the same milestone as the code." && harness queue start
```

### 3 · The seed

**What and why.** Michael gives the two deferred items their triggers with the command the build added, and the
supervisor reads the first real evaluation.
**Produces.** `harness backlog` listing `fix-triage` and `suite-time-budget` each with its trigger, neither due; after
the next run of any project, the same listing carrying `last read <run>: …` on both items (the evaluation's own line,
`backlog triggers: 2 read · 0 due`, is on that run's record branch and in its `run.log`, not on main: Decision 5).
**The supervisor checks.** Michael's paste of the listing against the spec's before column (neither item due today);
after the next run of any project, `harness backlog` for `last read <run>: …` on both items (`suite-time-budget`: no
reading unless the run is this repo's, since its trigger is scoped to agent-harness; `fix-triage`: `thin (0 of the 5
needed)` unless fix rounds opened), and the `backlog triggers: 2 read · 0 due` line in that run's `harness-log.md` on
its record branch (`origin/harness/<run>`) while the branch exists; the next debrief's note for the due section (or
its absence when none is due). Reworded 2026-12-02 by Decision 5 (a).
**Takes.** Two commands, a minute; the first real evaluation comes with the next run, whenever that is.

The commands, in the form the spec's *After the run* section gives, checked on 2026-12-02 by the supervisor against
the usage the build ships (`harness backlog trigger <id> <measure> <above|at-least|below|at-most> <bound> --in <k>/<n>
| --over <n> --min <m> [--project <name>] [--since <YYYY-MM-DD>]`): final. Each makes one `ledger: backlog trigger …`
commit on the live checkout. The first starts watching at the day it is set (`since` defaults to it); the second
reaches back to 2026-11-05, the first run that reports fix rounds, as its note's "since run resilience" does.

```bash
cd ~/projects/agent-harness && harness sync && harness backlog trigger suite-time-budget full_suite_runs_per_session above 0.2 --in 2/3 --project agent-harness && harness backlog trigger fix-triage fix_rounds_unfixed_share at-least 0.3 --over 20 --min 5 --since 2026-11-05 && harness backlog
```

Expected: each command prints `backlog: <id> trigger: <the trigger in words>`; in the listing both rows carry
`trigger …` and `not read yet` (the build evaluates only at a run's end, never at set time), neither has moved from
its place under today's order (`suite-time-budget` was already first, by `seen 12`), and the rows ending
` · untriggered` fall from 12 to 10. Read 2026-12-02: all held.

### 4 · The read-only mode

**What it is for.** Since 2026-12-02 the rule for `harness` commands is by effect: any session may run one that only
lists or shows (`journal/decisions/2026-12-02-harness-commands-by-effect.md`). Today that rule is prose, enforced by
Claude Code's permission classifier reading `CLAUDE.md`. This piece makes the CLI itself hold it: one variable, one
table of every verb, a refusal before any side effect, and a check that fails when a new verb is not in the table.

**Needs.** The build (2) merged: it adds a verb (`harness backlog trigger`) the table must hold.

**Kind.** A `claude` session that writes the spec (docs only, 1 to 2 h, one PR titled
`specs: harness read-only mode`), then a harness run. The supervisor adds the run's row and block when the spec is on
main, with the command from the spec PR's body.

**The supervisor checks (the spec).** Every verb and form in `harness help` has a row in the spec's table (count them);
each row marked as writing cites the line that writes; `sync`, `gc`, `context`, `debrief --dry-run` and the listings
that call `gh` are each classified with a reason; the checks are named for behaviour and written first; a Predictions
table exists; the PR body carries a `harness queue add … && harness queue start` command.

```bash
cd ~/projects/agent-harness && claude --model claude-fable-5-1 "$(cat <<'EOF'
You are writing a spec, docs only, for the agent-harness repo. Read CLAUDE.md first; it binds you. Work in a worktree
(EnterWorktree), never in the live checkout. You may run a `harness` command that only lists or shows; never open
ledger/ or journal/raw/; start, continue, queue, answer, stop or merge nothing. You do not need to run the suite.

Read: journal/decisions/2026-12-02-harness-commands-by-effect.md (the rule this enforces, and what it is not),
bin/harness whole (every verb and form), `harness help`, docs/architecture.md where it lists the CLI, and
docs/specs/2026-12-02-backlog-triggers.md as the model for a spec's shape (milestone, features with the review last,
checks written first, check_budget, defaults marked *default*, Predictions, falsifiers).

The goal: with HARNESS_READONLY=1 in its environment, bin/harness refuses, before any side effect, every verb and
verb form that writes state, the ledger or a run's files, that starts, continues, queues, answers, pauses, stops or
merges a run, that sends a notification, or that asks gh to change anything; and it runs every verb that only lists or
shows exactly as today.

The spec must hold:
1. A table with one row per verb and form in `harness help`: reads or writes, and for a write the file and line that
   does it. Say explicitly how you class the awkward ones and why: sync (pulls, pushes ledger commits), gc, context
   (writes a bundle under state), debrief --dry-run, queue list and show, status (any cache it writes), and the
   listings that call gh to read (memory).
2. Where the refusal lives: one table in one place, consulted before dispatch. A verb the table does not hold must
   fail a check, so the table cannot go stale the way the prose lists did. The refusal's message (it names the verb
   and the variable) and its exit code.
3. The checks, written first and named for the behaviour, in tests/checks or tests/unit by the repo's rules, with a
   check budget. Include: a refused verb leaves the state directory and the ledger byte for byte unchanged.
4. A Predictions table: at least the listing's wall time unchanged within noise, the number of verbs classified, the
   checks added against the budget.
5. What it is not: no change to permission settings; not a security boundary (a session can unset the variable); it
   guards against mistakes and gives prompts and the classifier one thing to name. Say who sets the variable (a
   default: nothing sets it; a later decision of Michael's may set it for supervisor sessions).
6. One milestone, its features in order, an Opus review last; every choice you make for Michael marked *default*.

Write docs/specs/2026-12-<dd>-harness-readonly.md. Open a PR titled "specs: harness read-only mode" and merge it
yourself (gh pr merge --merge), delete the branch, remove the worktree. The PR body carries the exact command that
builds it, in the form: cd ~/projects/agent-harness && harness queue add ~/projects/agent-harness --spec <the spec>
--brief "<the brief>" && harness queue start. Tell Michael in plain words what you chose and what is his to decide.
EOF
)"
```

## Log

- **2026-12-02** (the supervisor, session 2, continued). Michael answered Decisions 2, 5 and 6 with the recommended
  options and asked for Decision 1's breakdown (written into the decision: announce only, the harness queues a spec
  run, or a needs card beside the debrief line; (a) still recommended). Decision 5 (a) applied: the goal's "shown
  by", *Done when* and piece 3's *Produces* and checks now read the trace in `harness backlog`'s `last read <run>`.
  The seed (piece 3) was pasted by Michael and its listing read: both triggers set in words, both `not read yet`,
  untriggered 12 to 10, neither row moved; the piece waits on the next run of any project for the first reading. The
  read-only spec session (piece 4) is his to start. Box: RUNNING 0, QUEUED 0, runner off. Later the same session:
  Michael decided Decision 1 (a) and started piece 4's spec session; every Decision is now closed, so *Done when*
  waits on the rows and the first real reading alone.
- **2026-12-02** (the supervisor, session 2). The build (piece 2) is done: run `agent-harness-2026-12-02-2`, which
  Michael queued, ended done at 17:55 (4/4, T1 merged by PR #210, the record by PR #211; $22.12 and 1.96 h against
  $15 to $30 and 2 to 3 h: held). Its block's checks all held: +20 checks against 24; every spec default recorded and
  three beyond it (Decision 6); the debrief diff adds only the paragraph, the guard and a comment line; no
  evaluation line in the run's own log, as expected. The T1 review's two Important findings (the context overflow,
  the held-line test) were fixed in the run. The live checkout stood 2 ahead and 29 behind origin (the runner is
  off, so nothing had leveled it since the run); the supervisor ran `harness sync` (pulled 29, pushed 2 ledger
  commits) and diffed `harness backlog` before and after: 12 rows gain ` · untriggered`, 17 byte for byte (the spec's
  prediction: held). The 16 backlog unit tests pass on main. The record branch was already gone (Decision 5's
  evidence). Pieces 3 (the seed, Michael's hand step) and 4 (the read-only spec session, Michael's) are ready; the
  rules let the spec session run beside the seed. Box: RUNNING 0, QUEUED 0, runner off.
- **2026-12-02** (the supervisor, session 1). The spec (piece 1) is done: PR #207 merged 16:56 UTC, 36 min after
  the command was given. Its block's checks all held: one milestone T1 with the review last, `check_budget` 24,
  13 defaults marked, the three invariants, checks written first, a Predictions table with the before column read by
  hand and its commands, falsifiers, the build's command in the PR body. The before column replayed from the 22 run
  records on main matched the spec run for run (`suite-time-budget` 0 of 3 today: held; met at 3 of 8 windows since
  the fast gate, where the list had guessed none or one; `fix-triage` 0 of 0 everywhere: held); `harness backlog`
  read 29 rows, 19 `proposed`, 12 with a note, `suite-time-budget` `seen 12`, as the spec says. Two things a green
  row hides, both now Decisions: the evaluation's `harness-log.md` note never reaches main (Decision 5, the list's
  *Done when* and piece 3's check need rewording) and `untriggered` would mark 12 rows, 10 of them not conditions
  (Decision 2's evidence). The build's command copied into piece 2, the seed's into piece 3 (the spec's form).
  Box: RUNNING 0, QUEUED 0, runner off; piece 2 is ready.
- **2026-12-02** (written by the redesign's supervisor, session 32, at Michael's ask: *"49. Agreed. Help me get
  started on this process"*). The list written and landed with the redesign list's update; the spec session's
  command given. A correction to what that supervisor told Michael the same day: the ledger line of a run
  (`ledger/runs.jsonl`) holds the verify-fail rate and the first-attempt pass rate but not suite runs or fix rounds;
  those are in the run's `summary.json`, which the ledger copies whole, so they are readable without a new field,
  and fix rounds that left a red standing is computable (opened less fixed). Box: RUNNING 0, QUEUED 0, runner off.
