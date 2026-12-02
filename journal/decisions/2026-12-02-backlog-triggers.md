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

## Rejected

- **A single window form.** `in` alone cannot read `fix-triage`: of the fix rounds since run resilience most runs
  opened none (no value) and the rest opened one or two, so any per-run share is 0 % or 100 %, and "k of n runs at
  30 % or more" fires on one failed round. `over` alone cannot read `suite-time-budget`'s "two of the last three
  runs", which guards against one session's slip.
- **Three `null` keys on every row.** The first write would rewrite all 29 rows and change every line of the
  debrief's backlog context and the retro's prompt (invariant 3).
- **A trigger on any status.** Nothing would read it; a row moved out of `proposed` keeps its trigger as history.
- **Keeping an imported `read` or `due`.** A seed file could then mark an item due that no evaluation met.
