# Backlog triggers: a deferred item carries its condition as data, the driver evaluates it at every run's end, the debrief announces what is due (2026-12-02)

**Goal.** A harness fix deferred "until the data says so" waits today for Michael to remember it. Its condition is
free text in the `note` of its row in the retro backlog (`ledger/retro-backlog.jsonl`, listed by `harness backlog`);
nothing evaluates it. This spec makes the condition data on the row (a **trigger**: a measure, a comparison and bound,
a window of runs), has the driver evaluate every trigger at every run's end from numbers the ledger already holds,
marks an item whose trigger is met **due** with the runs and values that met it, lists due items first in
`harness backlog`, and hands the debrief its due lines to put first under *Needs Michael* with the command to paste.
One milestone, **T1**, four features, the review last. It adds no session, no `gh` call and no notification, and no
model judges anything.

**Provenance.**

| what | came from |
|---|---|
| the finding and the choice (the trigger is data on the row, the driver evaluates, the debrief announces) | the test suite redesign's dispatch list, Decision 49 (a), Michael 2026-12-02: *"49. Agreed"* (`docs/plans/2026-11-03-test-suite-redesign-dispatch.md`); this effort's list, Decision 3 (`docs/plans/2026-12-02-backlog-triggers-dispatch.md`) |
| the six questions this spec answers, the measures it must at least hold, the falsifiers, what is out of scope | this session's command (the list's piece 1) |
| the three invariants | the list's *Rules for this effort* |
| `untriggered` on a `proposed` item with a note and no trigger | the list's Decision 2 (b), *default* |
| a second window form (pooled); the measure read from counts, not from the rounded figure; `since` on a trigger; the last reading kept on the row; lifetime `seen` left as it is; the bash guard that puts a left-out due line back into the note | this spec session (judgment calls, each marked *default*) |
| the before column | read by hand on `main` at `215dab6d`, 2026-12-02, with the commands under *Read by hand* |

**Source.** `journal/decisions/2026-10-26-retro-backlog.md` (one row per id, the statuses, the driver the only
writer); `lib/backlog.mjs` (`KEYS`, `norm`, `mergeProposals`, `setStatus`, `importRows`, `orderRows`, `line`,
`listLines` and its byte cap); `lib/backlog.sh` (`write`: the ledger lock and the ledger commit); `lib/driver.sh`
(`ledger()`, `retro()`, `finish()`'s order: the record PR, then `ledger`); `lib/summary.mjs` (`suiteRuns`,
`fixRounds`, `build`, the `ledger-line` sub-command); `lib/debrief.sh`, `lib/context.sh` (`context_runs`),
`prompts/debrief.md`, `prompts/retro.md`; `tests/unit/backlog.test.mjs`, `tests/checks/backlog-cli.sh`,
`tests/checks/retro-backlog.sh`, `tests/checks/queue-debrief.sh`; `docs/specs/2026-12-02-memory-recurrence.md` (this
spec's shape); the 22 run records on `main` under `.harness/runs/`; `harness backlog` and `harness trends`.

**Rules.** `CLAUDE.md` binds: worktree only; never touch real runs or real state; never a real notification; fakes
mirror the live API; a pure function's behaviour is a unit test in `tests/unit/`, a stub run only for what no unit
test can see, in the check file named for its unit, its tier by `decisions/2026-11-03-suite-tiers`'s 30 s rule; a
check that duplicates an assertion replaces it; checks are named for the behaviour; `bash -n`, `node --check`; one
decision file, `journal/decisions/<run date>-backlog-triggers.md`; `docs/architecture.md` and `README.md` in the same
milestone as the code. **Proceed on the defaults written here; record them marked *default*; never park.**

**Three invariants no feature may break.** (1) **No model.** Whether an item is due is arithmetic in a pure function
over the backlog's rows and the ledger's numbers; no session decides it, rewords it or may drop it. (2) **No new
session, `gh` call or notification.** The evaluation is one `node` process inside the ledger step the driver already
runs; a due item rides the debrief and its one notification. (3) **An item without a trigger is unchanged, byte for
byte**: its row in the store, its `harness backlog` line and its place among the rows that are not due, the retro
prompt's list, the debrief's context and every existing section of the note. The one difference this spec allows,
because the list's Decision 2 (b) asks for it: a `proposed` row with a note and no trigger gains the suffix
` · untriggered` at the end of its line and nothing else.

## Depends on

- `main` at or after `215dab6d` (the recurrence measure's run and this effort's list merged). Nothing else.
- One run per project (`decisions/2026-10-21-queue-one-run-per-project`): the build starts when no run of this repo
  is alive.

---

## T1 · The trigger on the row, the evaluation at each run's end, the listing and the debrief's due lines

**Finding.** Read on `main`, 2026-12-02.

1. **The condition is prose nothing reads.** `harness backlog` lists 29 rows, 19 of them `proposed`, 12 of those with
   a note. The two items deferred on 2026-12-02 carry their conditions in those notes: `suite-time-budget` ("held
   until a run's Suite runs row reads above 0.2 full runs per coding session") and `fix-triage` ("of the fix rounds
   since run resilience, 30 % or more that le…": `oneLine` cuts a field at 200 characters, so the listing shows half
   the condition).
2. **`seen` cannot say a problem stopped, and neither can a recent `seen`.** `suite-time-budget` reads `seen 12`. It
   was named by 4 of the ledger's 5 newest runs' retros (`agent-harness-2026-11-07-3`, `-11-08`, `-11-09`, `-11-10`;
   not `-12-02`) while the measure it is about read 0 full suite runs per coding session in the newest three. The
   `-11-09` retro named the item to say it had **not** recurred ("full 0, fast 7 over 6 sessions, so the old 800 s
   concern did not recur"), and that naming counted as a sighting. A count of retros that named an item measures
   mentions, in any window.
3. **The numbers a condition needs are already in the ledger.** A run's ledger line (`ledger/runs.jsonl`, written by
   `summary.mjs ledger-line`) holds `project`, `started`, `ended_at`, `verify_fail_rate` and
   `first_attempt_pass_rate`. It does not hold suite runs or fix rounds; those are in the run's `summary.json`
   (`suite_runs.{sessions, full, fast}`, `fix_rounds.{opened, fixed}`), which `ledger()` copies whole to
   `ledger/<project>/<run>/` before it writes the line. No field needs adding.
4. **`suite_runs.full_per_session` is rounded to one decimal** (`suiteRuns`: `Math.round(x * 10) / 10`). One full
   suite run in four coding sessions is 0.25 and reads 0.3; one in six is 0.17 and reads 0.2; six in twenty-five is
   0.24 and reads 0.2, which is not "above 0.2" though the true figure is. A bound compared with the rounded figure
   moves by up to 0.05. The counts (`full`, `sessions`) are in the same object.
5. **`ledger()` is the one place every run passes, under the lock.** It copies the record, writes the ledger line,
   merges the retro's proposals into the backlog and commits, inside `flock` on `ledger.lock`. `harness backlog set`
   and `import` take the same lock.
6. **A note written in `ledger()` does not reach `main`.** `finish()` opens and merges the record PR and only then
   calls `ledger` ("the backlog's and scratch_done's notes come after that copy, on the record branch only (past the
   merge)", `lib/driver.sh`; `docs/architecture.md` says the same). Of the 22 run records on `main`, 3 hold a
   `backlog: <a> new, <s> seen again` line (`-10-28`, `-10-29`, `-10-29-2`, the newest from 2026-10-29); the 19 others hold none,
   and the ledger's copy of the run is taken before the note too. Such a note is readable in the run's `run.log` and
   on the record branch `harness/<run>` until `harness gc` deletes it. This matters to this effort's list, whose
   *Done when* and piece 3 read "a real run's `harness-log.md` on main" for the evaluation's line: that line will not
   be there. T1-02 §5 gives the evaluation a second, durable trace (the last reading on the row, shown by
   `harness backlog`), and *After the run* says which of the list's checks to reword.
7. **The debrief's model is asked to rank the backlog itself.** `prompts/debrief.md` has it list "the open `proposed`
   items, most `runs_seen` first" under *For the next interactive session*: 19 items today, each time, none marked.
   Its *Needs Michael* section decides the notification's priority (`lib/debrief.sh`: anything there but "Nothing."
   makes it high).

### T1-01 · The trigger on a row: its shape, the closed set of measures, `harness backlog trigger`, `import` carrying it

**Choice.**

1. **The shape.** A row may carry `trigger`:
   `{ "measure": <name>, "op": "above" | "at-least" | "below" | "at-most", "bound": <number>, "window": <window>,
   "project": <name> | null, "since": "<YYYY-MM-DD>", "set": "<YYYY-MM-DD>" }`. The comparison is a word, not a sign,
   so the command needs no quoting in a shell. `project` limits the runs read to one project's; `null` reads every
   project's (the backlog is one across projects). `since` (*default*: the day the trigger is set) leaves out runs
   that started before it: a deferral is a judgment on the runs so far, and the trigger watches what comes after;
   Michael gives an earlier date when the condition's own words reach back.
2. **Two window forms**, because the two deferred items need different ones (*default*; the decision file records a
   single form as rejected, with the `fix-triage` case):
   - `{ "kind": "in", "k": <k>, "n": <n> }`: **met in k of the last n runs that have a value.** Each run's value is
     compared with the bound by itself. For a figure every run has (suite runs per coding session).
   - `{ "kind": "over", "n": <n>, "min": <m> }`: **the last n runs that have a value, pooled**: the measure's parts
     are summed across them and the one resulting figure is compared with the bound; a pooled denominator under
     `min` is **thin**, which is no value and never met. For a share whose denominator is 0 in most runs (fix
     rounds): a per-run reading would be undefined in most runs and 100 % on one round in the rest.
   `1 ≤ k ≤ n ≤ 20`; `min ≥ 1`.
3. **The closed set of measures** (`MEASURES` in `lib/backlog.mjs`, exported: name, parts, source, what it is in
   words). A run has **no value** for a measure when its source lacks the field or the denominator is 0.

   | measure | value | from | no value when |
   |---|---|---|---|
   | `full_suite_runs_per_session` | `suite_runs.full ÷ suite_runs.sessions`, from the counts (finding 4), not the rounded `full_per_session` | the ledger's copy of `summary.json` | no `suite_runs` (a run before `agent-harness-2026-11-03-2`), or `sessions` 0 |
   | `fix_rounds_opened` | `fix_rounds.opened` (a count) | the copy | no `fix_rounds` (before 2026-11-05) |
   | `fix_rounds_unfixed` | `fix_rounds.opened − fix_rounds.fixed`: rounds that left the red standing (a count) | the copy | no `fix_rounds` |
   | `fix_rounds_unfixed_share` | `(opened − fixed) ÷ opened` | the copy | no `fix_rounds`, or `opened` 0 |
   | `verify_fail_rate` | the ledger line's field | `ledger/runs.jsonl` | `null` (no feature verified or failed) |
   | `first_attempt_pass_rate` | the ledger line's field | `ledger/runs.jsonl` | `null` (no feature tried) |

   A pooled window sums numerators and denominators for the two ratios from the copy and sums the two counts
   (`min` then bounds the number of runs pooled). The two ledger rates have no counts on the line, so a pooled
   window on them is refused (`<measure> has no counts to pool: use --in`). A seventh measure is a code change with
   its unit test, on purpose: the set is what the harness promises it can compute.
4. **`validateTrigger(t)`** (pure) → `{ ok, trigger }` or `{ ok: false, why }`, one line. Refused: a measure outside
   the set (`unknown measure <x>: one of full_suite_runs_per_session, fix_rounds_opened, fix_rounds_unfixed,
   fix_rounds_unfixed_share, verify_fail_rate, first_attempt_pass_rate`); an unknown comparison; a bound that is no
   finite number, is negative, or is above 1 for a share or rate; `k` above `n`, `n` above 20, a missing or extra
   window part; a pooled window on a ledger rate; a `since` that is no date; a `project` that is not a run-id-safe
   name (`[A-Za-z0-9._-]+`).
5. **`harness backlog trigger`**, Michael's command, under the ledger lock and in one ledger commit as `set` is
   (`ledger: backlog trigger <id>`):
   - `harness backlog trigger <id> <measure> <above|at-least|below|at-most> <bound> --in <k>/<n> [--project <name>] [--since <YYYY-MM-DD>]`
   - `harness backlog trigger <id> <measure> <above|at-least|below|at-most> <bound> --over <n> --min <m> [--project <name>] [--since <YYYY-MM-DD>]`
   - `harness backlog trigger <id> --clear`

   It prints `backlog: <id> trigger: <the trigger in words>` (`triggerText`, the words the listing uses). Setting a
   trigger replaces the row's earlier one and removes its `read` and `due` (§6): a new condition starts with no
   history. `--clear` removes all three. Refused, one line, exit 1, the store's bytes unchanged: an unknown id; a
   row that is not `proposed` (`<id> is <status>: a trigger waits on a proposed item`, *default*: the evaluation
   reads `proposed` rows only, so a trigger elsewhere would be data nothing reads); anything `validateTrigger`
   refuses. `harness backlog set` never touches the three keys.
6. **Three optional keys on a row**: `trigger` (Michael's), and `read` and `due` (the evaluation's, T1-02). `norm`
   keeps the eight keys of today in their order and appends `trigger`, `read`, `due` **only when set**: a row with
   none of them serializes to the bytes it has today, in the store and in `list --jsonl` (invariant 3). Rejected:
   three more keys written `null` on every row, which would rewrite all 29 rows at the first write and change every
   line of the debrief's backlog context.
7. **`import` carries a trigger.** A row's `trigger` is validated as above; a bad one fails the whole import with
   its row number, the store untouched, as a bad line does today. A new row takes it. A known row's trigger is
   replaced when the incoming row has one that differs (its `read` and `due` then go, as in §5) and kept when the
   incoming row has none. An incoming `read` or `due` is dropped (*default*: only the evaluation writes them). The
   count line is today's.

**Checks (written first).** Pure, `tests/unit/backlog.test.mjs`:
- a measure outside the set is refused with the six names in the message;
- a bound outside 0 to 1 for a share, `k` above `n`, a pooled window on a ledger rate and a `since` that is no date
  are each refused with one line;
- setting a trigger on a `proposed` row stores it and removes an earlier `read` and `due`; an unknown id and a row
  that is not `proposed` are refused; `--clear` removes all three keys;
- a row with no trigger formats to today's bytes: no `trigger`, `read` or `due` key in the store's line or in
  `--jsonl`;
- `import`: a new row takes its trigger, a known row's differing trigger replaces it and clears `due`, a bad trigger
  fails the whole import, an incoming `due` is dropped.

One stub check, in `tests/checks/retro-backlog.sh` (slow already; no run added; beside the file's `harness backlog
set` checks): `harness backlog trigger` on a seeded row prints the trigger in words, `harness backlog` shows it, an
unknown measure exits 1 with the set in its one line and the store byte-identical, and with `LEDGER_COMMIT=1` the
write is one ledger commit of the store alone. This is what no unit test sees: `bin/harness`, `lib/backlog.sh`'s
case, the lock and the commit.

**Files.** `lib/backlog.mjs` (`MEASURES`, `validateTrigger`, `triggerText`, `setTrigger`, `norm`, `importRows`, the
`trigger` sub-command, the usage header), `lib/backlog.sh` (the `trigger` case and usage), `bin/harness` (the usage
lines for `backlog`), `tests/unit/backlog.test.mjs`, `tests/checks/retro-backlog.sh`, `tests/fixtures/check-names.txt`.

### T1-02 · The evaluation: one pure function over the rows and the runs' measures, in `ledger()` under its lock

**Choice.**

1. **`measuresOf(ledgerRow, summary)`** (pure) → `{ <measure>: { value, num, den } | null }` for the six measures,
   `summary` `null` when the copy is missing or unreadable (the four from the copy are then no value). `num` and
   `den` are the counts where the measure has them, so evidence can say "1 of 4".
2. **`evaluate(rows, runs, { run, date })`** (pure, exported). `runs` is the ledger's runs,
   `[{ run, project, started, ended_at, measures }]`. For every row that is `proposed` and has a trigger:
   - **in scope**: the runs of the trigger's project (every project's when `null`) whose `started` falls on or
     after `since` (dates compared as dates, not as strings of different formats), ordered by `ended_at`;
   - **the window**: the last `n` of the in-scope runs **that have a value**. A run with no value is never counted
     as meeting or as not meeting: the window reaches past it to an older valued run, and it is named in the
     reading (`no_value`: the in-scope runs without a value that are newer than the window's oldest run);
   - **met**: for `in`, `k` or more of the window's runs meet the bound (a window of fewer than `k` valued runs is
     never met: `k` is the guard against thin data, and the window need not be full); for `over`, the pooled figure
     meets the bound and the pooled denominator is `min` or more (below it: thin, not met). A value is rounded to
     four decimals before it is compared (*default*: no floating-point edge at a bound such as 0.2);
   - **`read`** on the row, replaced at every evaluation:
     `{ run, date, met, runs: [{ run, value, num, den, meets }], pooled: { value, num, den } | null, thin, no_value }`:
     which run's end read it, and what the window held;
   - **`due`** on the row, written once, when `met` is true and the row has none:
     `{ since: <date>, run: <the run whose end read it>, runs: […the window's runs and values…], pooled }`: since
     when, and the runs and values that met it.
   It returns `{ rows, read: <triggers read>, due: <rows now due>, became: [<rows that became due now>],
   no_value: [<ids for which this run is in scope and has no value>], changed }`.
3. **Due stays** (*default*): once written, `due` is not removed or rewritten by any later evaluation; it goes when
   Michael sets a new trigger or clears it, and it stops being shown and announced when he moves the item out of
   `proposed`. When a later reading is not met, the listing and the debrief line add `· no longer met` with that
   reading (derived from `due` and `read`, no fourth key). A problem that came and went is still news, and an item
   that flickers in and out of a list is one nobody trusts. Rejected: clearing `due` when the window no longer
   meets it (the item would vanish between two debriefs and Michael would never see it was due).
4. **Not read**: a row that is not `proposed` (its trigger stays on the row as history and is passed over). Rows
   without a trigger are returned as the same objects, and `changed` is false when no row's serialization differs,
   in which case the store is **not rewritten**.
5. **Two traces, because the note alone does not reach `main` (finding 6).** `evalNotes(result)` (pure) gives the
   `harness-log.md` lines:
   - one per item that became due at this run's end:
     `backlog: <id> is due · <trigger in words> · <evidence>`;
   - one every run, last: `backlog triggers: <r> read · <d> due`, with ` (<b> new)` when an item became due and
     ` · no value this run: <id>, <id>` when this run is in a trigger's scope and has no value for its measure. With
     no store or no trigger it reads `backlog triggers: 0 read · 0 due`.

   The durable trace is the row's `read`: `harness backlog` prints `last read <run>: <reading>` for every triggered
   row (T1-03), from the ledger, readable after `gc` and from any session allowed the listing.
6. **Where it runs.** `backlog.mjs evaluate <store> <runs.jsonl> <ledger dir> <run> <date>` is the impure edge: it
   reads the store; when no `proposed` row has a trigger it prints the count line and reads nothing else; otherwise
   it reads `runs.jsonl` and, only for the runs in some trigger's scope and only when that trigger's measure comes
   from the copy, `<ledger dir>/<project>/<run>/summary.json`; it writes the store (tmp, then rename) only when
   `changed`. `ledger()` calls it once, inside its `flock 9` block, after `ledger-line` (so this run's line is in)
   and after the proposals' merge, **on every run**, with or without a retro, and notes each line it prints; the
   store is already among the commit's paths when it exists. A failure (a store that will not parse, a crash) is
   one note, `backlog triggers: not read (<why>)`, and the run finishes as usual, as a bad proposals file does.
   Every project's run evaluates every project's triggers: the result is computed from the ledger, so it is the
   same from any run.
7. **What it costs.** One `node` start and, at most, the `summary.json` copies of the runs in scope (42 runs in the
   ledger today; the 18 on `main` are 12 kB or less each; a trigger's `since` bounds the reach). No session, no `gh`, no network.

**Checks (written first).** Pure, `tests/unit/backlog.test.mjs`:
- `measuresOf` gives the six measures from a ledger row and a summary, the suite figure from the counts (1 full in
  4 sessions is 0.25, not 0.3), and no value for a missing `suite_runs`, 0 sessions, 0 rounds opened, a `null` rate
  and a missing summary;
- met in `k` of the last `n` valued runs writes `due` with the date, the run and the window's values; `k − 1`
  meeting leaves the row not due with a `read` that says so (one run at 0.25 under `--in 2/3` stays quiet);
- a run with no value is neither meeting nor not meeting: the window reaches past it, and it is named in `no_value`;
- another project's runs and runs started before `since` are outside the window; a trigger with no project reads
  every project's runs;
- a pooled window sums the parts across runs: under `min` it is thin and not met (1 unfixed of 1 opened), at `min`
  and over the bound it is due (2 of 5);
- `due` stays, with its first evidence, when later runs no longer meet the trigger, and `read.met` is false;
- a row that is not `proposed` is not read; rows without a trigger come back as they went in and `changed` is false;
- `evalNotes`: one line per item that became due, the count line always, `0 read · 0 due` for no trigger, the
  `no value this run` suffix.

Two stub checks, in `tests/checks/retro-backlog.sh`, **on the file's existing runs** (no run added): before the
`bk2` run the check gives the row `bk1` created a trigger that any stub run with a tried feature meets
(`first_attempt_pass_rate at-least 0 --in 1/1`, or the measure the stub's `summary.json` is seen to carry: the
session reads one first, never guesses the shape).
- `bk2`'s `harness-log.md` holds `backlog: no-retry-on-denial is due` once and `backlog triggers: 1 read · 1 due
  (1 new)`, the store's row has `due.run` `bk2`, and `bk3`'s log holds `1 read · 1 due` with no `is due` line;
- `bk1`'s log (no trigger anywhere) holds `backlog triggers: 0 read · 0 due`, and the store after `bk1` is the
  bytes the merge alone wrote (the existing `1 new, 0 seen again` check's row, no new key).

These are what no unit test sees: that `ledger()` calls it on a run's real ledger line and copy, under the lock,
and notes what it prints. If the stub's summaries carry no measure a trigger can meet, the first check asserts the
`read` on the row instead of `due`, and the entry's `checks` field says so.

**Files.** `lib/backlog.mjs` (`measuresOf`, `evaluate`, `evalNotes`, the `evaluate` sub-command), `lib/driver.sh`
(`ledger()`: the call and its notes; the comment above `ledger` in `finish`), `tests/unit/backlog.test.mjs`,
`tests/checks/retro-backlog.sh`, `tests/fixtures/check-names.txt`.

### T1-03 · The listing puts due first with its evidence; the debrief is handed its due lines

**Choice.**

1. **`harness backlog`'s order.** Rows that are `proposed` and `due` come first, the oldest `due.since` first; every
   other row follows in exactly today's order (status, then lifetime `seen`, then age, then id).
2. **A triggered row's line** is today's line with two fields put before `note` (the trigger supersedes the note's
   prose, so it is read first): `trigger <trigger in words>`, then one of
   - `not read yet` (no evaluation since it was set);
   - `last read <run>: <reading>`, the reading being `<c> of <w> met: <run> <value> (<num> of <den>), …` for an `in`
     window, `<value> (<num> of <den> in <w> runs)` or `thin (<den> of the <min> needed)` for a pooled one, and
     `no run with a value yet` for an empty window;
   - `due since <date> (<run>): <evidence>`, and after it `· no longer met (<run>: <reading>)` when the newest
     reading is not met.
   Values print with two decimals at most; evidence names five runs at most, `+<k> more` after them. Past the byte
   cap a due row's short form is `<id> · <status> · due`.
3. **`untriggered`** (*default*, the list's Decision 2 (b)): a `proposed` row with a note and no trigger ends
   ` · untriggered`. Today that is 12 of the 19 `proposed` rows, 10 after the seed. A row with no note, and a row in
   any other status, prints today's bytes.
4. **Nothing replaces lifetime `seen`, and no recent count is added** (*default*; the text `seen <n>` and the order
   it gives the rows that are not due are unchanged). The default this session was asked to weigh, "seen in the
   last five runs beside the lifetime count", is rejected on the evidence of finding 2: `suite-time-budget` would
   read 4 of the last 5 while its measure read 0 in the last three, because a retro that names an item to say it
   did not recur still counts. What tells Michael whether a problem is live is the trigger's `last read`, and an
   item worth ranking by recency is an item worth a trigger. It would also change every row's line (invariant 3)
   and need the listing to read `runs.jsonl`.
5. **The retro's prompt** gets the same listing through the same call (`{{BACKLOG}}`); `prompts/retro.md` is not
   edited (*default*: what a retro proposes is out of scope, and a due item listed first with its evidence is one
   more status to cite, which the prompt already asks for).
6. **`dueLines(rows, { home, specIsFile })`** (pure) → one markdown line per `proposed` row with `due`, oldest
   first, complete and ready to paste into the note:
   `- Due: **<id>** (<title, 80 characters at most>) · <trigger in words> · met at <due.run>, <due.since>: <evidence>[ · no longer met (<run>: <reading>)] · next: <step>`
   The step comes from the row's `spec`: when it names a file in the harness's checkout,
   `` `harness queue add <home> --spec <spec>` then `harness backlog set <id> queued` ``; otherwise (no spec, or a
   spec that is words such as "retro-fixes R3") `a spec is the first step; when it is written:
   `harness backlog set <id> specced --spec <path>``. `backlog.mjs due <store> <harness home>` prints them (nothing
   for none).
7. **The context.** `context_runs` (`lib/context.sh`) writes a section `## Due backlog items (computed by the
   harness from the ledger)` holding those lines, **directly under the header's bullets and above `## harness
   status`**, so the context's byte cap, which cuts from the end, never cuts it; with nothing due the section is
   absent and the context is byte for byte today's. `harness context` gets it too, being the same function.
8. **The prompt.** `prompts/debrief.md` gains one paragraph inside `## Needs Michael`, after the existing text, and
   no other change: when the Context has `## Due backlog items`, its lines go first in this section, copied exactly
   as they are, before anything else; the harness computed them, so the session does not judge, reword, add or drop
   one.
9. **The guard, in bash, because a model can skip a line.** `withDue(note, lines)` (pure): any due line the note
   does not hold verbatim is put first under `## Needs Michael` (a lone `Nothing.` there is replaced; a note with
   no such section gets one before `## For the next interactive session`, or at its end); a note that holds them
   all, and any note when nothing is due, comes back byte for byte. `lib/debrief.sh` runs it on the note's body
   after the `CONTINUE:` pass and logs `debrief: <n> due line(s) put into the note (the session left them out)` to
   `runner.log`.
10. **No new notification, and no change to the old one's code.** A due line under *Needs Michael* makes that
    section non-empty, so by the rule `lib/debrief.sh` has today the debrief's one notification is high priority
    for as long as an item is due and `proposed` (*default*: that is what "needs Michael" means; moving the item
    ends it).

**Checks (written first).** Pure, `tests/unit/backlog.test.mjs`:
- `listLines` puts due rows first, the oldest due first, and the rest in today's order; rows with no trigger and no
  note print the lines `tests/checks/backlog-cli.sh`'s fixture expects today;
- a `proposed` row with a note and no trigger ends ` · untriggered`; the same row `specced`, and a `proposed` row
  with no note, do not;
- a triggered row prints its trigger and `not read yet`, then `last read <run>: …` after an evaluation; a due row
  whose newest reading is not met carries `· no longer met`; past the byte cap a due row keeps `· due`;
- `dueLines` gives the evidence and the `harness queue add … --spec` step when the spec is a file, and "a spec is
  the first step" when the row has none or its spec is not a file; nothing for no due row;
- `withDue` puts a missing due line first under `## Needs Michael` and replaces `Nothing.`; a note that has the
  lines, and any note with no due line, is unchanged byte for byte.

Two stub checks, no run added:
- in `tests/checks/retro-backlog.sh`, on the file's existing `harness debrief --dry-run`: with the due row T1-02's
  check left, the context has `## Due backlog items` above `## harness status` with the row's line; a second
  dry run after `harness backlog trigger <id> --clear` has no such section;
- in `tests/checks/queue-debrief.sh`, on a debrief the file already runs: a due row is planted in the test ledger
  before it, the stub session's note does not repeat the line, and the written `debrief.md` carries it first under
  `## Needs Michael` with the `runner.log` line. The debrief is chosen so no existing check's expectation of an
  empty *Needs Michael* or of the notification's priority moves; if every one depends on it, the row is planted
  before the file's last debrief and that check's expectation moves in the same commit, named in the entry's
  `checks` field.

`tests/checks/backlog-cli.sh` (the fast file that pins today's listing lines) is not edited and stays green: it is
the byte-for-byte guard of invariant 3.

**Files.** `lib/backlog.mjs` (`orderRows`, `line`, `listLines`, `dueLines`, `withDue`, the `due` and `note-due`
sub-commands), `lib/context.sh` (the section), `lib/debrief.sh` (the guard and its log line), `prompts/debrief.md`
(the one paragraph), `tests/unit/backlog.test.mjs`, `tests/checks/retro-backlog.sh`,
`tests/checks/queue-debrief.sh`, `tests/fixtures/check-names.txt`, `docs/architecture.md` (the *Retro backlog*
state row: the three keys and who writes each; the driver's end sequence: the evaluation in `ledger()` and where
its notes land; the debrief's context and note; `harness backlog trigger`), `README.md` (*Retro backlog*: how to
give an item a trigger, the measures table, how to read `last read`, `due` and `untriggered`, what to do with a due
line), `journal/decisions/<run date>-backlog-triggers.md` (finding · choice · rejected: one window form; the rounded
figure; three `null` keys on every row; clearing `due` when it lapses; a recent `seen`; the model deciding or
wording a due line; a notification of its own; reading past runs by default).

### T1-04 · Review (Opus)

Sized to the milestone: an Opus reader of T1's diff, the review feature last. Hardest, in the list's order of
*Check hardest*:

- **A trigger that is not met stays quiet.** One run over the bound under `--in 2/3`, a pooled share under `min`,
  a window of fewer than `k` valued runs, a run with no value, a run of another project and a run before `since`:
  each read at the function and tried against the unit tests' fixtures with one number moved.
- **An item with no trigger is unchanged.** `git diff` of `tests/checks/backlog-cli.sh` is empty and the file is
  green; a store of rows without triggers hashes the same before and after `evaluate` and after `merge`; the
  rendered retro prompt and `harness debrief --dry-run` of a test ledger with no trigger are byte for byte those of
  `main` (run both from a scratch checkout of each and `cmp`), save ` · untriggered` on the rows that qualify.
- **Due is computed from the ledger, not from the run's own state.** `evaluate`'s inputs are the store, `runs.jsonl`
  and the copies under the ledger directory, nothing from `$STATE`, `$REC` or `$SCRATCH`
  (`grep -n 'STATE\|REC\|SCRATCH' ` on the call in `ledger()`); evaluating the same test ledger from two different
  runs' ends gives the same `due` and `read.runs`.
- **Invariant 2**: `grep -n 'GH\|notify\|session \|CLAUDE' ` over the diff of `lib/driver.sh`, `lib/backlog.sh`,
  `lib/context.sh` and `lib/debrief.sh`, each hit read.
- **`prompts/debrief.md` and `lib/debrief.sh`**: the diff adds the paragraph, the guard and its log line, and
  changes no other section's text.
- **The cost**: `time node lib/backlog.mjs evaluate` on a scratch ledger of 50 runs with two triggers, five times;
  the median goes in the review file against the falsifier's one second.
- The comparison at the bound (0.2 against one full run in five sessions), the date comparison (`started` ends
  `.000Z`), a continued run counted once (its ledger line is replaced, not appended).

Findings are fixed in the same feature; the review's file is `docs/plans/<run date>-T1-review.md`.

---

## Read by hand (2026-12-02, `main` at `215dab6d`): the before column

**The commands.** Read-only, from a worktree of this repo; the ledger only through `harness backlog` and
`harness trends`.

- `harness backlog`: the 29 rows, the two deferred items' notes and `seen` counts.
- `harness trends --md | tail -40`: the ledger's 42 runs in order; the newest 17 rows are all this repo's, so
  the replay over this repo's records is also the replay over every project's since then.
- For each of the 22 directories under `.harness/runs/`:
  `jq -r '[.run, .started, .ended_at, .end_reason, .suite_runs.sessions, .suite_runs.full, .suite_runs.fast, .suite_runs.full_per_session, .fix_rounds.opened, .fix_rounds.fixed, .verify_fail_rate, .first_attempt_pass_rate] | @tsv' .harness/runs/<run>/summary.json`.
- `jq -r '.[] | select(.id == "suite-time-budget") | .evidence' .harness/runs/<run>/retro-proposals.json`: what each
  run's retro said when it raised the item.
- `grep -c ' · backlog: [0-9]' .harness/runs/*/harness-log.md`: which records on `main` hold a ledger-step note
  (finding 6: 3 of 22).

**What the records hold.** 22 run directories: 4 without a `summary.json` on `main` (`-10-19`, `-10-25-lifecycle`,
`-10-25-memory`, `-10-26-2`), 8 with one and no `suite_runs` (`-10-21-measure` to `-11-03`), 10 with a suite figure
(from `-11-03-2`), 8 of those with the `fix_rounds` row (from `-11-05`). The 12 runs without a suite figure have no
value and are in no window.

**`suite-time-budget`: `full_suite_runs_per_session above 0.2`, in 2 of the last 3 runs, project `agent-harness`.**
Why this window: one run can cross the bound on one session's slip (one full suite run in a four-session run is
0.25), so one run alone must not mark the item; two of three says the sessions do it as a habit. Three and not five,
because this repo's runs come in bursts weeks apart (none between 2026-11-11 and 2026-12-02) and a longer window
would hold runs from before the last change to the suite. The fast gate (`decisions/2026-11-03-fast-gate`: a coding
session runs the fast tier, the full suite runs at verify) is what makes 0.2 a meaningful bound; the first run under
it is `-11-05`.

| run (`agent-harness-…`) | full suite runs ÷ coding sessions | above 0.2 | the window after this run (last 3 valued) | trigger met | would Michael have agreed, reading the run then |
|---|---|---|---|---|---|
| `2026-11-03-2` | 6 ÷ 6 = 1.00 | yes | 1.00 | no (1 of 1; 2 needed) | not a fair question: before the fast gate one full run per session was the rule (`decisions/2026-10-31-one-full-run`) |
| `2026-11-04` | 8 ÷ 8 = 1.00 | yes | 1.00, 1.00 | **yes, becomes due** if the trigger reached back this far | as above; the retro's evidence ("8 coding sessions at 1 full suite each … 3.61 h of 5.54 h wall") is the cost the fast gate was then being built against, so he would have read it as already in hand |
| `2026-11-05` | 1 ÷ 6 = 0.17 (the report reads 0.2) | no | 1.00, 1.00, 0.17 | yes (2 of 3) | the first run under the fast gate and under the bound; the window still holds the two old runs |
| `2026-11-07` | 2 ÷ 5 = 0.40 | yes | 1.00, 0.17, 0.40 | yes (2 of 3) | yes: "S4-05: suite ran 2x (1310 s) in the session" |
| `2026-11-07-2` | 4 ÷ 12 = 0.33 | yes | 0.17, 0.40, 0.33 | **yes (2 of 3): becomes due here** when the trigger starts at the fast gate | yes: "M2-05 suite ran 2x (1436 s) and M3-04 2x (2074 s) vs 113 s for a single run in every other session" |
| `2026-11-07-3` | 2 ÷ 15 = 0.13 | no | 0.40, 0.33, 0.13 | yes (2 of 3) | yes, on the two runs before it; this run alone was under the bound |
| `2026-11-08` | 4 ÷ 9 = 0.44 | yes | 0.33, 0.13, 0.44 | yes (2 of 3) | yes: "N1-04 attempt 1: suite ran 2x (1491 s)" |
| `2026-11-09` | 0 ÷ 6 = 0 | no | 0.13, 0.44, 0 | no (1 of 3): `· no longer met` | yes, not due: the retro itself says "the old 800 s concern did not recur" |
| `2026-11-10` | 0 ÷ 7 = 0 | no | 0.44, 0, 0 | no (1 of 3) | yes, not due: the retro raised two fast-tier double runs of 267 s and 275 s, which is not what the item is about |
| `2026-12-02` | 0 ÷ 4 = 0 | no | 0, 0, 0 | no (0 of 3) | yes: it is what he decided on 2026-12-02 (held) |

Read three ways, by where the trigger starts:
- **from the fast gate** (`since 2026-11-05`, the fair replay): 8 readings; not met at the first two, **met at 3**
  (`-11-07-2`, `-11-07-3`, `-11-08`: due since 2026-11-07, on evidence Michael would have agreed with), not met at
  the last 3. Under "due stays" the item would still read due today with `· no longer met (agent-harness-2026-12-02:
  0 of 3 met)`. With a window of 1 of 1 it would have come due one run earlier (`-11-07`, 2 full in 5), on one run.
- **from the first run with a figure** (`since 2026-11-03`): 10 readings, met at 6, the first of them on two runs
  from before the bound meant anything. This is why `since` defaults to the day the trigger is set.
- **as the seed will set it** (`since` the seed's day): no run in scope; the listing reads `not read yet`. Today's
  window without `since` is 0, 0, 0: not met.

This differs from the list's guess for piece 1 ("met on none or one of the earlier windows"): it is met on three of
the windows since the fast gate, because the runs of 2026-11-07 and 2026-11-08 follow one another closely enough
that two of the three share every window between them.

**`fix-triage`: `fix_rounds_unfixed_share at-least 0.3`, pooled over the last 20 runs with a value, at least 5 fix
rounds opened among them, every project.** What the window must be for a number that is 0 of 0 in most runs: pooled,
with a floor on the denominator. A per-run share has no value in a run that opened no round and is 100 % in a run
whose one round failed, so no "k of n runs" reading of it is safe. Pooled, the note's own words are the measure ("of
the fix rounds since run resilience, 30 % or more"); the floor of 5 means one round that left a red standing can
never mark the item (1 of 5 is 20 %); it takes two (2 of 5 is 40 %, 2 of 6 is 33 %). Twenty runs so that rare rounds
can add up; `since` bounds how far back.

| runs | fix rounds opened | fixed | left the red standing | pooled share | trigger met | would Michael have agreed |
|---|---|---|---|---|---|---|
| the 8 runs that report the row (`-11-05` to `-12-02`), each | 0 | 0 | 0 | none (0 of 0) | no, at each of the 8 readings: thin (0 of the 5 needed) | yes: no fix round has opened since the row exists, so there is nothing to triage |
| the 14 earlier runs | no row | | | no value | not read | |

## Milestones

| M | Contents | After | `check_budget` |
|---|---|---|---|
| T1 | T1-01 the trigger on the row (`MEASURES`, `validateTrigger`, `harness backlog trigger`, `import`); T1-02 `measuresOf`, `evaluate`, `evalNotes` and the call in `ledger()`; T1-03 the listing, `dueLines`, the context's section, the prompt's paragraph and `withDue`; `journal/decisions/<run date>-backlog-triggers.md`; architecture and README; T1-04 review | `[]` | 24 |

Four features, the review last. The suite ends green; the fast tier stands under a coding session's `passes`, the
full suite at verify. `lib/driver.sh` and the slow files `tests/checks/retro-backlog.sh` and
`tests/checks/queue-debrief.sh` change, so T1-01 and T1-02 run `bash tests/run.sh retro-backlog` and T1-03 runs that
and `bash tests/run.sh queue-debrief` before the session ends. No check file is added, so no tier is declared. The
budget covers the 18 unit tests and 5 stub checks named above and one to spare; a milestone over it says why in its
last coding entry's `checks` field.

## Predictions (for the retro and the supervisor; against the listing after the seed and the runs after it)

| Measure | before (read by hand, 2026-12-02) | after T1 and the seed |
|---|---|---|
| deferred items whose condition the harness reads | 0 of 2 (prose in two notes, one cut at 200 characters) | **2 of 2**, each with `trigger …` in `harness backlog` |
| `suite-time-budget`'s reading today | by hand: not met, 0 of 3 runs above 0.2 (0 full suite runs in 4, 7 and 6 coding sessions) | **`not read yet` after the seed; `last read <run>: 0 of 1 met` after the next run of this repo** unless that run is above 0.2, and then still not due (1 of 1; 2 needed) |
| `suite-time-budget` over the record | met at 3 of the 8 readings since the fast gate, first at `agent-harness-2026-11-07-2`, each time on evidence Michael agreed with; not met at the newest 3 | not replayed by the harness (`since` starts at the seed); the unit tests replay these ten values as a fixture |
| `fix-triage`'s reading today | by hand: not met, 0 left standing of 0 opened in 8 runs | **`last read <run>: thin (0 of the 5 needed)`**, not due, until five fix rounds have opened |
| lifetime `seen` beside the measure | `suite-time-budget`: `seen 12`, named by 4 of the newest 5 runs' retros, measure 0 in the newest 3 | `seen 12` unchanged; the reading beside it says what the measure is |
| `harness backlog` lines that change for rows without a trigger | – | **12 gain ` · untriggered` (10 after the seed); the other 17 are byte for byte today's**; the order of the rows that are not due is today's |
| sessions, `gh` calls and notifications the evaluation adds per run | – | **0, 0, 0** |
| the evaluation's wall time per run | – | **under 0.3 s** (one `node` start; today at most 42 small files); the review's five timings on 50 runs are the first measure |
| `harness-log.md` lines added per run | – | **1 every run** (`backlog triggers: <r> read · <d> due`), 1 more per item that becomes due; on the record branch and in `run.log`, not on `main` (finding 6) |
| what the debrief says about the backlog | every `proposed` item, 19 today, in one list under *For the next interactive session*, none marked | the same list, and **due items first under *Needs Michael***, each with its evidence and command; 0 today |
| a due mark Michael reads as wrong, over the next ten runs | – | **measured, not predicted**; the first one is read against its evidence before a bound or window is changed |

**Falsifiers.**

- **An item marked due that Michael reads as not due** (the window is too short or the bound is wrong). The mark's
  evidence makes the miss visible: the `due` on the row, the listing's line and the debrief's line name the runs and
  each value with its counts ("0.25 (1 of 4)"), so he sees which run and which number tripped it. He changes it
  with the command that set it (`harness backlog trigger <id> <measure> above <new bound> --in <k>/<n> …`), which
  replaces the trigger and removes the mark; `--clear` removes the trigger. One such miss is recorded in the
  decision file with the evidence line; two on the same measure is a finding about the measure (first suspect:
  the window form).
- **A trigger met that nobody saw** (the debrief did not run, as after a run started by hand or a debrief that
  failed, or the note was skipped). Where else due shows: the row itself, so `harness backlog` lists it first every
  time until Michael moves it; the next debrief, since the due lines come from the store, not from the runs a
  debrief covers; the bash guard, which puts the line into the note when the session leaves it out, with a
  `runner.log` line that says so; the retro prompt of every later run, which lists it first; and the run's own
  `backlog: <id> is due` note in `run.log` and on its record branch. If an item sits due across two debriefs
  without Michael having seen either line, the announcement is in the wrong place, and that is the list's
  Decision 1 reopened with evidence.
- **An item without a trigger whose listing line changed** by anything but the ` · untriggered` suffix on a
  `proposed` row with a note; or whose row in the store gained a key; or a debrief context that differs with
  nothing due (`tests/checks/backlog-cli.sh` unedited and green, the review's `cmp`).
- **The evaluation costing a session, a `gh` call or more than a second per run** (invariant 2 broke, or the reach
  is unbounded: read only the runs after the oldest `since`, then cap the runs read per trigger).
- **A reading that differs between two runs' ends on the same ledger** (something of the run's own state got in).
- **`untriggered` on rows whose notes are not conditions** read as noise (10 of the 12 notes today are not conditions the ledger can compute: remarks such
  as "not immediate", not deferrals): the mark then needs a way to say "no condition, on purpose", or to go; that
  is the list's Decision 2 with the count in hand.

## Not in this spec

Any item's own fix (fix triage, the suite time budget). The harness starting work for a due item (the list's
Decision 1): due always ends in a command Michael pastes. Any change to what a retro proposes, to
`prompts/retro.md` or to the statuses. The read-only mode for `harness` commands (the redesign list's Decision 48).
A notification of its own. A measure outside the six, a trigger of two conditions joined, a trigger on a row that
is not `proposed`. Moving `ledger()` before the record PR so its notes reach `main` (finding 6: the order exists so
the ledger's copy holds the record PR's note; changing it is its own decision). No new ledger field and no change to
what a run record or its copy holds.

## After the run (Michael)

- **The seed** (the list's piece 3), two commands on the live checkout once the build has merged and the checkout
  is level with it; each makes one `ledger: backlog trigger …` commit:
  ```bash
  harness backlog trigger suite-time-budget full_suite_runs_per_session above 0.2 --in 2/3 --project agent-harness
  harness backlog trigger fix-triage fix_rounds_unfixed_share at-least 0.3 --over 20 --min 5 --since 2026-11-05
  ```
  The second reaches back to the first run that reports fix rounds, as its note's "since run resilience" does;
  every round counted so far is 0 of 0, so it reads thin, not due. Then `harness backlog`: both rows carry
  `trigger …` and `not read yet`, neither is first in the list.
- **Reading the listing.** `last read <run>: 1 of 3 met: …` is how close an item is. A row listed first with `due
  since <date> (<run>): …` is one whose condition was met; `· no longer met` after it means it has since lapsed and
  is still yours to judge. `· untriggered` marks a `proposed` item with a note and no trigger.
- **When an item is due.** The debrief's *Needs Michael* opens with its line and the command. With a spec on the
  row: paste the `harness queue add`, then `harness backlog set <id> queued`. Without: a spec session first, then
  `harness backlog set <id> specced --spec <path>`. Reading it as not due: `harness backlog trigger <id> …` with
  the new bound or window (the mark goes), or `--clear`.
- **Where the evaluation's line is.** `backlog triggers: <r> read · <d> due` is in each run's `run.log` and on its
  record branch until `harness gc`, not in the run's record on `main`. The trace that lasts is `last read <run>` in
  `harness backlog`.
- **The dispatch list** (`docs/plans/2026-12-02-backlog-triggers-dispatch.md`), for the supervisor: the *Names*
  row T1 stands; *Done when* and piece 3's check read the evaluation in `harness backlog`'s `last read <run>` for a
  real run (and on the record branch while it exists) instead of "`harness-log.md` on main"; piece 2's command is
  this spec's PR body's; Decisions 1 and 2 are still Michael's, the second with the `untriggered` count (12 rows,
  10 of them not conditions the ledger can compute).
