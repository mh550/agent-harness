# The recurrence measure and acceptance per section: `harness memory <project>` reads the ledger's run copies by the fact key, and splits its tallies by section

*(2026-12-02, run `agent-harness-2026-12-02`, milestone C1; spec `docs/specs/2026-12-02-memory-recurrence.md`, from
`journal/learning/2026-11-07-memory-curator.md` §10 rows 3 and 4; Michael's brief of 2026-12-02 00:53: build it in
full, proceed on the spec's defaults, record them marked *default*, never park; three invariants: the listing writes
nothing, makes no `gh` call it does not make today, and every existing line keeps its text)*

## Finding

- Two of §10's measurement points were marked *to build* and nothing read them: **recurrence** (a fact that landed in
  `## Gotchas` appearing again in a later run's `dead_ends` or `discoveries`, the only direct measure of whether a
  revision helped) and **acceptance per tier and per section** (the graduation signal for tier 2).
- The record already holds both. `ledger()` copies a run record whole into `ledger/<project>/<run>/`, so a run's
  `memory-result.json` `applied` (or, before the follow-up, `memory-ops.json`) says what its facts PR carried, its
  `entries.jsonl` what a later session filed, and `ledger/runs.jsonl` when each run started. `harness memory` already
  asks `gh pr view <url> --json state,mergedAt,commits` per shown row, and `mergedAt` is in the answer. Every ledger
  row since the follow-up has `sections`; every `memory-answers.jsonl` row has `tier` and `section`.
- A session's project fact ends with its own run's stamp, `(<run> <date>)` (`prompts/coding.md`), so a text carrying
  another run's stamp is a copy of a line `CLAUDE.md` holds, not a finding.

## Choice

- **`recurrence(rows, merged, facts, runs)`** in `lib/memory.mjs` (pure): per landed fact of a shown facts row, the
  later runs of its project whose entries carry its `factKey`, each hit with its run, `entries.jsonl` line, where and
  kind; `recurrenceLine` and `restatedMark` render it. The stamp pattern is exported from `lib/curator.mjs` (`STAMP`,
  the one `said` strips), not written twice.
- **The match is `factKey` exactly** (*default*), as the pack's `Promote to Gotchas` finds a fact once per key, and no
  fuzzier match. A fact shorter than 40 characters keys with its stamp, so a later restatement of it is missed: the
  documented cost of the default.
- **A run before the landing never counts** (*default*): later runs are the row's project's runs whose `started` is
  after the PR's `mergedAt`, compared as parsed dates (`started` ends `.000Z`, `mergedAt` `Z`), never the landing run
  itself, never a run with no `started`.
- **The landing time is the PR's `mergedAt`** (*default*), from the answer `harness memory` already asks `gh` for.
- **`merged edited` lands the op's text** (*default*): Michael's edit of PR #137 kept its fact; an edit that rewrote a
  fact's first 40 characters is missed.
- **A row with no `memory-result.json`** reads its `memory-ops.json`'s tier-1 ops (`tierOf`) when they number the
  row's `applied` (*default*, PR #137's record); otherwise, or when nothing can be read, the row is `unread`, listed and
  never guessed. A PR not merged counts in `not landed`.
- **Unread, never guessed, three more ways** (*default*, the C1-04 review: docs/plans/2026-12-02-C1-review.md): a
  `memory-result.json` that is there but damaged (never read from the `memory-ops.json` before it); an add or replace
  with no text; and every facts row of a run that has two in `memory.jsonl` (a continue's new PR beside its first: the
  run's one `memory-result.json` says only its latest segment's ops, so neither row's facts can be told apart).
  Rejected: reading the newest row from `memory-result.json` (it needs facts keyed by PR, a change to `recurrence`'s
  shape, for a case the ledger has never held).
- **Three kinds of hit** (*default*): `hit again` (a dead end's `tried` or `why`: the incident again), `restated` (a
  project discovery with no stamp or its own run's) and `quoted` (a project discovery stamped by another run: reported,
  never counted as recurring).
- **Scope** (*default*): the `recurrence:` line is over the shown rows, as the other tallies are; the later runs are
  all of the project's in the ledger, shown or not.
- **Nothing new for a project with no row, and nothing new without a project** (*default*): the `recurrence:` line
  prints only when a project's listing shows a facts row (after `review:`, before `auto:`, which stays last); the
  all-projects listing is byte for byte today's.
- **`sectionTally(shown, tier)`** in `lib/summary.mjs` and **`answersBySection(rows, runs)`** in `lib/memory.mjs`
  (pure): a tier's shown rows grouped by each heading of their `sections`, counted by state as the tier's line is
  (`  ## How to verify: merged unchanged 2 · edited 0 · closed 1 · open 0`); the latest answers grouped by tier word and
  section (`  rules · ## Code rules: accepted 1 · declined 2`, a run-level decline `  the facts PR: declined 1`). A facts
  row with no `sections` reads `## Gotchas`, a rules row `—`.
- **A PR of two sections counts once under each** (*default*): the PR is the unit Michael merges, edits or closes; the
  finer unit is the answers' split.
- **Section lines only where they split their line in two or more, and only with a project** (*default*): one group
  would repeat the line above it, so the facts tier prints none today; the same rule holds under `answers:` (a listing
  whose answers are all of one tier and section prints none), and the all-projects listing stays today's, as for
  `recurrence:`. This keeps every listing an existing check or unit test pins (an answered run of one section, with
  and without a project) byte for byte as it was.
- **Read-only, no new call**: `lib/memory.sh` passes `$LEDGER` to `summary.mjs memory` as its seventh argument and
  makes no other change; nothing is written, no ledger field is added, `ledger()` and what a run record holds do not
  change, nor the curator, the reviewer's questions or the graduation rule (`auto:` reads none of the new lines).

## Rejected

- **A fuzzier key** (edit distance, word overlap, a model's judgment): no threshold is right without data, and a
  fuzzy match makes the measure argue with itself; the key is the one the pack and the curator's gate already use, so a
  miss here is a miss there too, and the first falsifier will show it.
- **The ledger row carrying the fact texts**: a new ledger field the run copy already holds, written at every
  `finish`, and stale for every row written before it.
- **The landing read from the row's `at`**: `at` is when the run's ledger row was written, not when the PR merged; a
  run that started between the two would count against a line it never had.
- **A cache file** of the computed recurrence: the listing would write, and its answer would go stale with every new
  run; reading the copies costs one pass over a project's records per listing.
- **Always printing the facts tier's one section** (and an answers line for one group): it repeats the line above it,
  and changes every existing listing's text for no information.
- **The answers' section lines from the first answer, with or without a project** (the spec's "After the run" reading):
  it changes the all-projects listing and the lines an existing check pins for a one-section answer; the per-run
  `· <k> answered` mark and `harness memory proposals <run>` still say which item one answer was.

Updated in place 2026-12-15: abandoned, code removed (decisions/2026-12-15-memory-abandoned).
