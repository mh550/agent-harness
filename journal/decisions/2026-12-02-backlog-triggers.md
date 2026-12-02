# Backlog triggers: a deferred item carries its condition as data on its row, in a closed set of six measures

*(2026-12-02, run `agent-harness-2026-12-02-2`, milestone T1; spec `docs/specs/2026-12-02-backlog-triggers.md`, from
the test suite redesign's dispatch list, Decision 49 (a), Michael 2026-12-02: "49. Agreed", and this effort's list
`docs/plans/2026-12-02-backlog-triggers-dispatch.md`, Decision 3; Michael's brief of 2026-12-02 15:57: build T1, proceed
on the spec's defaults, record them marked *default*, never park; three invariants: no model decides, words or drops
what is due; no new session, `gh` call or notification; a row without a trigger is unchanged byte for byte)*

## Finding

- A harness fix deferred "until the data says so" waits for Michael to remember it: its condition is prose in the
  row's `note` in `ledger/retro-backlog.jsonl`, which nothing reads, and `oneLine` cuts the listing's field at 200
  characters (`fix-triage`'s condition shows half).
- The numbers such a condition needs are already in the ledger: `ledger/runs.jsonl`'s `verify_fail_rate` and
  `first_attempt_pass_rate`, and each run's copied `summary.json` (`suite_runs`, `fix_rounds`).
- The two deferred items need different windows: `suite-time-budget` a figure every run has (full suite runs per
  coding session), `fix-triage` a share whose denominator (fix rounds opened) is 0 in most runs.

## Choice (T1-01: the trigger on the row)

- **A row may carry `trigger`**: `{ measure, op, bound, window, project, since, set }`, `op` a word
  (`above`, `at-least`, `below`, `at-most`) so the command needs no shell quoting, `project` `null` for every
  project's runs. `validateTrigger` in `lib/backlog.mjs` is the one gate (the CLI and `import` both go through it).
- **The closed set of measures** (`MEASURES`): `full_suite_runs_per_session` (from the counts, not the rounded
  figure), `fix_rounds_opened`, `fix_rounds_unfixed`, `fix_rounds_unfixed_share`, `verify_fail_rate`,
  `first_attempt_pass_rate`. A seventh is a code change with its unit test: the set is what the harness promises it
  can compute. A share or rate takes a bound of 0 to 1.
- **Two window forms** (*default*): `{ kind: in, k, n }`, met in k of the last n runs with a value, and
  `{ kind: over, n, min }`, the last n valued runs pooled, thin under `min`; `1 ≤ k ≤ n ≤ 20`, `min ≥ 1`. A pooled
  window on the two ledger rates is refused (`<measure> has no counts to pool: use --in`): the line holds no counts.
- **`since` defaults to the day the trigger is set** (*default*): a deferral is a judgment on the runs so far, and
  the trigger watches what comes after; Michael gives an earlier date when the condition's own words reach back.
- **A trigger waits on a `proposed` row only** (*default*): `<id> is <status>: a trigger waits on a proposed item`.
  The evaluation reads `proposed` rows only, so a trigger elsewhere would be data nothing reads. `--clear` works on
  any row. Setting a trigger replaces the earlier one and removes its `read` and `due`: a new condition starts with
  no history.
- **The three keys `trigger`, `read`, `due` are written only when set** (*default*): `norm` keeps the eight keys in
  their order and appends the three after them, so a row without a trigger serializes to the bytes it had before,
  in the store and in `list --jsonl`.
- **`harness backlog trigger <id> …` and `--clear`** hold the ledger lock and are one ledger commit
  (`ledger: backlog trigger <id>`), as `set` is; anything refused is one line, exit 1, the store's bytes unchanged.
  `harness backlog set` never touches the three keys.
- **`import` carries a trigger**: validated, a bad one failing the whole import with its row number; a known row's
  trigger is replaced when the incoming one differs in a key it gives (its `read` and `due` then go) and kept when
  none comes. **An imported `read` or `due` is dropped** (*default*): only the evaluation writes them.
- **The listing** puts `trigger <in words>` before `note` on a triggered row (it supersedes the note's prose); a row
  without one prints the line it printed before.

## Choice (T1-02: the evaluation at every run's end)

- **`measuresOf`, `evaluate`, `evalNotes`** in `lib/backlog.mjs` are pure; `backlog.mjs evaluate <store> <runs.jsonl>
  <ledger dir> <run> <date>` is the impure edge, called once by `ledger()` in `lib/driver.sh` inside its `flock 9`,
  after `ledger-line` and the proposals' merge, on every run. It reads `runs.jsonl` only when a `proposed` row has a
  trigger, a run's `summary.json` copy only for a run in a trigger's scope whose measure comes from the copy, and
  rewrites the store only when a row changed. No session, `gh` call or notification.
- **A run with no value is neither meeting nor not meeting**: the window is the last `n` runs *that have a value*,
  reaching past a run without one, which the reading names (`no_value`, the five newest: a sparse measure's row stays
  bounded however long its scope grows; T1-04). A run's ledger line is read once, its last (`ledger-line` replaces a
  continued run's; a duplicated line by hand is not counted twice; T1-04). A window of fewer than `k` valued runs is
  not met; a pooled window whose denominator (rounds opened, or runs pooled for a count) is under `min` is thin, not
  met.
- **A value is rounded to four decimals before it is compared** (*default*): no floating-point edge at a bound such as
  0.2; the stored readings hold the same four decimals. **A bound has at most four decimals** (*default*, T1-04):
  `bound 0.20001 has more than four decimals (values are compared at four)`, so a rounded value never misses a finer
  bound (1/3 against `at-least 0.33333`).
- **`due` stays** (*default*): written once, with the run and window that met it, and never removed or rewritten by a
  later evaluation; it goes when Michael sets a new trigger or clears it. `read.met` false beside it is how the
  listing will say `no longer met` (T1-03).
- **The row's `read` is the durable trace** (*default*): the evaluation's notes land in `harness-log.md` after the
  record PR's merge, so they reach the record branch only and never `main`; `read` (which run's end read it, the
  window's runs and values) is in the ledger, readable after `gc` by `harness backlog`.
- **Rows not `proposed` are passed over** (*default*): their trigger stays as history, unread; rows without a trigger
  come back as the same objects, so the store's bytes do not move.

## Choice (T1-03: the listing and the debrief's due lines)

- **Due first.** `orderRows` puts `proposed` rows with `due` first, the oldest `due.since` first; every other row keeps
  today's order (status, lifetime `seen`, age, id), so the listing, the retro's `{{BACKLOG}}` and the debrief's JSONL
  move only for a due row. Past the byte cap a due row's short form is `<id> · <status> · due`.
- **A triggered row's state** follows its trigger, before `note`: `not read yet`, `last read <run>: <reading>` or
  `due since <date> (<run>): <evidence>`, with `· no longer met (<run>: <reading>)` when the newest reading is not met.
  Values print with two decimals at most; evidence names five runs at most, then `+<k> more`. The state is folded to
  one line, not cut at 200 characters (`oneLine`'s cut would halve the evidence; its parts are run ids and numbers).
- **`· untriggered`** (*default*, the list's Decision 2 (b)): a `proposed` row with a note and no trigger ends with it.
  It is the one byte change invariant 3 allows; a row with no note, or in another status, prints today's line.
- **Lifetime `seen` unchanged, no recent count** (*default*): the spec's finding 2, a retro that names an item to say it
  did not recur still counts as a sighting, so a recent count measures mentions; `last read` says whether a problem is
  live.
- **`prompts/retro.md` is not edited** (*default*): the retro gets the new listing through `{{BACKLOG}}` as it is; what
  a retro proposes is out of this spec.
- **`dueLines` writes the line, not a model**: `- Due: **<id>** (<title ≤ 80>) · <trigger> · met at <run>, <date>:
  <evidence>[ · no longer met (…)] · next: <step>`, the step `harness queue add <home> --spec <spec>` then `harness
  backlog set <id> queued` when the row's `spec` is a file in the harness's checkout (relative, no `..`), else "a spec
  is the first step" with the `specced --spec <path>` command. `context_runs` writes them as `## Due backlog items
  (computed by the harness from the ledger)` under the header's bullets, above `## harness status`, so the context's
  cut from the end never reaches them; with none due the section is absent and the context is today's bytes.
- **The prompt asks, bash guarantees** (*default*: the bash guard): `prompts/debrief.md` gains one paragraph under
  *Needs Michael* (copy the lines first, exactly); `withDue` (`backlog.mjs note-due`, run by `lib/debrief.sh` after the
  `CONTINUE:` pass) puts any line the note does not hold first under `## Needs Michael`, replacing a lone
  `Nothing.`, or adds the section; runner.log says how many it put in. A note that holds them is left byte for byte.
  A line counts as held only **under `## Needs Michael` and as computed, save its `· no longer met (…)` part**
  (T1-04): a run that ends while the session writes rereads the row, and only that part may change from the copy
  the session made, which is not doubled. A line reworded, or moved to another section, is not held: the computed
  one goes in first (T1-03 had held any line with the `- Due: **<id>** (` start anywhere in the note, which let a
  session reword the evidence and move it out of *Needs Michael*, the notification then at default priority).
- **The debrief's context lists a triggered row in words** (*default*, T1-04): `list --jsonl` gives a row with a
  trigger as its stored keys without `trigger`, `read` and `due`, then `trigger` (in words) and `state` (the text
  line's `not read yet` · `last read …` · `due since …`), so a due row's stored runs (up to 20 in each of `read` and
  `due`, ~3.5 kB) do not crowd the rows without a trigger out of the 6000-byte cap. A row without a trigger is its
  stored bytes, as before.
- **High priority by the existing rule** (*default*): a due line makes *Needs Michael* non-empty, so the debrief's one
  notification is high while an item is due and `proposed`; the priority code is unchanged, and moving the item ends it.

## Rejected

- **A single window form.** `in` alone cannot read `fix-triage`: of the fix rounds since run resilience most runs
  opened none (no value) and the rest opened one or two, so any per-run share is 0 % or 100 %, and "k of n runs at
  30 % or more" fires on one failed round. `over` alone cannot read `suite-time-budget`'s "two of the last three
  runs", which guards against one session's slip.
- **Three `null` keys on every row.** The first write would rewrite all 29 rows and change every line of the
  debrief's backlog context and the retro's prompt (invariant 3).
- **A trigger on any status.** Nothing would read it; a row moved out of `proposed` keeps its trigger as history.
- **Keeping an imported `read` or `due`.** A seed file could then mark an item due that no evaluation met.
- **Clearing `due` when the window no longer meets it.** The item would vanish between two debriefs and Michael would
  never see that it was due; an item that flickers in and out of a list is one nobody trusts.
- **The rounded figure** (`suite_runs.full_per_session`, one decimal). One full run in four sessions is 0.25 and reads
  0.3; six in twenty-five is 0.24 and reads 0.2, not "above 0.2": a bound would move by up to 0.05. The measure is
  read from the counts beside it.
- **Comparing the unrounded value.** 1 full suite run in 5 sessions would sit on a floating-point edge of "above 0.2"
  for some counts; four decimals is well under any bound's meaning.
- **The note as the only trace.** It does not reach `main` (finding 6 of the spec), and the record branch goes at `gc`.
- **A recent `seen` beside the lifetime count** (T1-03). `suite-time-budget` would read 4 of the last 5 while its
  measure read 0 in the newest three: mentions, not recurrences. It would also change every row's line (invariant 3)
  and make the listing read `runs.jsonl`.
- **The model deciding or wording a due line.** A session can skip, soften or misread one; the lines are computed and
  the guard puts back any the note lacks (invariant 1).
- **A notification of its own for a due item.** The debrief's one notification already goes high on a non-empty
  *Needs Michael* (invariant 2).
- **Reading past runs by default** (`since` before the day it is set). The deferral judged the runs so far; reaching
  back would make a trigger due the moment it is set on the evidence it was deferred on.

Updated in place 2026-12-02: the T1-04 review's fixes (`no_value` the five newest, a run's last ledger line, a bound
of at most four decimals, the JSONL listing in words, a due line held only under Needs Michael as computed); docs/plans/2026-12-02-T1-review.md.
