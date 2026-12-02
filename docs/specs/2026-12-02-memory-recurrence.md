# The recurrence measure: whether a landed fact is restated by a later run, and which sections Michael accepts, read from the ledger by `harness memory` (2026-12-02)

**Goal.** `journal/learning/2026-11-07-memory-curator.md` §10 names six measurement points for the memory work. Four
are read today: `harness memory`'s tally lines (row 1), the report's `Memory` row and the drop reasons (row 2) and
each spec's Predictions table (row 6). Two are marked *to build* and
nothing reads them: **recurrence** (row 3: a fact that landed in `## Gotchas` still appearing in later runs'
`dead_ends` or `discoveries`, "the only direct measure of 'did the revision help'" and the evidence that would let a
rule graduate) and **acceptance per tier and per section** (row 4: "the graduation signal for tier 2"). The follow-up
run made both readable (the rules PR counted apart, `sections` on every ledger row, `memory-answers.jsonl` rows with
`tier` and `section`) and named them F3e, "after three or more curator runs". There are four on record. This spec
builds the two readers, in one milestone, **C1**: a pure function that gives, per landed fact, the later runs of its
project whose entries restate it by the fact key, with the run and the `entries.jsonl` line; `harness memory`'s
`recurrence:` line and a mark on each listed PR with a fact restated since; and the `facts:`, `rules:` and `answers:`
tallies split by section. It adds no session, no driver step, no ledger field, no `gh` call and no write.

**Provenance.**

| what | came from |
|---|---|
| the two measures and why each is the right one | §10 rows 3 and 4 of the learning file (Michael's walkthrough, 2026-11-07), §13 item 8 |
| "after three or more curator runs" | `docs/specs/2026-11-07-memory-followup.md`, *Not in this spec*; the dispatch list's row F3e |
| the match is the fact key, as the pack's `Promote to Gotchas` finds a fact once per key | this session's command (Michael, 2026-12-01); `lib/entries.mjs` `factKey`, `pack` |
| the three defaults (the key and no fuzzier match; a run before the landing never counts; nothing new for a project with no row) and the three falsifiers | this session's command |
| the landing time is the PR's `mergedAt`, from the answer `harness memory` already asks `gh` for; three kinds of hit (`restated`, `hit again`, `quoted`) told apart by the `(<run> <date>)` stamp; the exposure count (`with a later run`); a row whose facts cannot be read is `unread`, never guessed | this spec session (judgment calls, each marked *default*) |
| the before column | read by hand on `main` at `2433e34c`, 2026-12-02, with the commands under *Read by hand* |

**Source.** `journal/learning/2026-11-07-memory-curator.md` §10, §12 ("outcome-validated graduation (recurrence)"),
§13 item 8; `docs/specs/2026-11-07-memory-curator.md` (M3 §3, the counter), `docs/specs/2026-11-07-memory-followup.md`
(N1-01: `memory-result.json` in the record, `sections` per row; N2-03: the answers rows),
`docs/specs/2026-11-08-memory-reviewer.md` (R2-01: the rows' review fields; R2-02: the columns, the `review:` and
`auto:` lines); `lib/entries.mjs` (`factText`, `factKey`, `pack`'s `first` map, `readEntries`); `lib/curator.mjs`
(`apply`'s result: `applied`, `rules`, `proposed`, `dropped`, each op with `op`, `file`, `section`, `text`, `from`,
an eviction's `evicted`; `tierOf`; `lineKey`, `said`); `lib/summary.mjs` (`memoryRows`, `memoryMerge`, `memoryState`,
`memoryShown`, `memoryView`, the `memory` and `memory-urls` sub-commands); `lib/memory.mjs` (`answersTally`,
`answerRow`); `lib/memory.sh` (the one `gh pr view <url> --json state,mergedAt,commits` per shown row);
`lib/driver.sh` (`ledger()`, `curator()`); `prompts/coding.md` (a project fact ends `(<run> <date>)`); the four runs'
records on `main` under `.harness/runs/agent-harness-2026-11-{07-3,08,09,10}/`; `harness memory`'s output.

**Rules.** `CLAUDE.md` binds: worktree only; never touch real runs or real state; never a real notification; fakes
mirror the live API; a pure function's behaviour is a unit test in `tests/unit/`, a stub run only for what no unit
test can see, in the check file named for its unit, its tier by `decisions/2026-11-03-suite-tiers`'s 30 s rule; a
check that duplicates an assertion replaces it and the old name leaves the fixture in the same commit; checks are
named for the behaviour; `bash -n`, `node --check`; one decision file, `journal/decisions/<run date>-memory-recurrence.md`;
`docs/architecture.md` and `README.md` in the same milestone as the code. **Proceed on the defaults written here;
record them marked *default*; never park.**

**Three invariants no feature may break.** (1) **Read-only.** `harness memory`'s listing writes nothing: no ledger
row, no field, no cache file; what it prints is computed at listing time and thrown away, as the PR state is. (2) **No
new `gh` call.** The listing asks `gh` once per shown row (and, with a project, per graduation-window row) today; it
asks exactly as often after this spec. (3) **Every existing line keeps its text.** The per-PR lines gain a suffix
only when a fact was restated; the `facts:`, `rules:`, `answers:`, `review:` and `auto:` lines are byte for byte what
they are now; the new lines come after or under them.

## Depends on

- `main` at or after the review-surface run (`agent-harness-2026-11-10`, PR #181 merged). Nothing else: the reviewer
  and the follow-up are merged, and this spec touches none of their behaviour.
- One run per project (`decisions/2026-10-21-queue-one-run-per-project`): the run starts when no run of this repo is
  alive.

---

## C1 · The two readers: recurrence by the fact key, acceptance by section

**Finding.** Read on `main`, 2026-12-02.

1. **The record already holds everything the measure needs; nothing reads it.** A landed fact's text is the `text` of
   an op in its run's `memory-result.json` `applied` (N1-01; `lib/curator.mjs` `apply`), with its `section`, `file`
   and `from`. A later run's findings are its `entries.jsonl`: a `discoveries[]` item with `affects: ["project"]` is a
   fact the session filed for promotion, and a `dead_ends[]` item's `tried` and `why` say what it tried that failed.
   `factKey` (the first 40 characters of the text with case, backticks, emphasis and spacing aside) is the key the
   pack uses to show a fact once and the curator uses for its gate, dedupe and anchors. No function puts the three
   together.
2. **Where the entries come from: the ledger's copy of each run record, which is whole.** `ledger()` in
   `lib/driver.sh` (line 332; not `lib/record.sh`, which only names the `LEDGER` path) copies the run record entire,
   `cp -r "$REC/." "$LEDGER/<project>/<run>/"`, at every `finish`. So the copy holds `entries.jsonl`,
   `memory-ops.json`, `memory-result.json` (from the follow-up on), `memory.md` and `summary.json`, and
   `ledger/runs.jsonl` holds each run's `project` and `started`. `harness memory proposals <run>` already reads the
   copy's `memory-result.json` (`lib/memory.sh` `result_of`), which is the precedent for reading it here.
   **The copy must gain nothing, and the driver's copy step does not change.** Two limits follow from what the copy
   holds, and the measure reports both instead of guessing (C1-01 §2): a run from before the follow-up has no
   `memory-result.json` (one row in the whole ledger today: `agent-harness-2026-11-07-3`, PR #137; `harness memory
   proposals agent-harness-2026-11-07-3` says so), and a continued run's `memory-result.json` is its latest
   segment's (`curator()` replaces or removes it each segment), as the row's `applied` is (`memoryMerge`: "the counts
   and sections stay the latest segment's").
3. **When a fact landed is known without a new call.** A fact is in front of a later session only once its PR is
   merged. `harness memory` already asks `gh pr view <url> --json state,mergedAt,commits` for every row it shows;
   `mergedAt` is in the answer and is read today only as "merged or not" (`memoryState`).
4. **A session's project fact carries its own run's stamp.** `prompts/coding.md` has a session end a project fact with
   `(<run> <date>)`, and all three landed facts' entries do (`entries.jsonl:12`, `:4`, `:8` of their runs). So a later
   run that finds the thing again files it with *its* stamp, and a text that carries an *earlier* run's stamp is a
   copy of the line as `CLAUDE.md` holds it. That is a deterministic way to tell a restated incident from a quoted
   line, with no judgement.
5. **Acceptance per section is in the ledger and not printed.** Every row since the follow-up has `sections`;
   `memoryView` prints a rules row's sections in its line and tallies by tier only. `memory-answers.jsonl` rows carry
   `tier` and `section`; `answersTally` counts verdicts with neither. For the facts tier the split is one section by
   construction (`tierOf`: tier 1 is the heading `Gotchas` and nothing else), so the section split carries
   information for the rules tier and the answers, which is where §10 row 4 wants it ("`## How to verify` may earn
   auto before `## Code rules`").

### C1-01 · The pure function: per landed fact, the later runs whose entries restate it, by the fact key

**Choice.**

1. **`recurrence(rows, merged, facts, runs)`** in `lib/memory.mjs` (pure, exported, unit-tested; `factKey` imported
   from `lib/entries.mjs`, the one definition).
   - `rows`: the `memory.jsonl` rows to read (the caller passes the shown facts rows; a rules row is passed over).
   - `merged`: url → the PR's `mergedAt` (ISO), absent for a PR that is open, closed or unanswered.
   - `facts`: run → the facts its PR carries, `[{ text, file, section, from }]`, or `null` for *unread* (§2).
   - `runs`: the ledger's runs, `[{ run, project, started, entries }]`, `entries` as `readEntries` gives them (file
     order, a `null` for a line that is no valid entry, so a hit's line number is the file's).
   It returns `{ facts: [{ run, url, key, text, section, landed_at, later: [<run>…], hits: [{ run, line, where, kind }] }],
   unread: [<run>…], not_landed: <n> }`.
2. **What a landed fact is.** An op in `memory-result.json` `applied` with `op` `add` or `replace` (a `delete` lands no
   line) of a facts row whose PR is merged. *Default*: `merged edited` counts as landed with the op's text (Michael's
   edit of PR #137 kept the fact and put an evicted line back; an edit that rewrote a fact's first 40 characters is
   missed, and the first falsifier is where that shows). A row is **unread**, listed by run and never guessed, when
   its record cannot say what landed: no `memory-result.json` and no usable fallback, or a count of readable facts
   that differs from the row's `applied`. The one fallback (*default*): a record with `memory-ops.json` and no
   `memory-result.json` (before the follow-up) gives its ops whose section is tier 1 by `tierOf`, when they number
   the row's `applied`; PR #137's record reads this way (two ops, one under `## Gotchas`, `applied` 1). A row whose PR
   is open, closed or unanswered is **not landed**: counted in `not_landed`, no fact listed.
3. **Which runs are later** (*default*, this session's command: a run before the fact landed never counts): the runs
   of the row's `project` whose `started` is after the PR's `mergedAt`, the landing run itself never (a continue of
   it after the merge states its own fact). A run with no `started` is passed over. A run that started between the
   PR's opening and its merge did not have the line and does not count.
4. **What a hit is.** In a later run's entry, a text whose `factKey` equals the fact's (*default*: `factKey` exactly
   as the pack uses it, no fuzzier match): a `discoveries[]` item's `text` when its `affects` includes `"project"`,
   or a `dead_ends[]` item's `tried` or its `why`. Each hit names its `run`, the 1-based `line` of `entries.jsonl`,
   `where` (`discovery`, `dead_end.tried`, `dead_end.why`) and its `kind`:
   - **`hit again`**: a dead end. By the entry schema it is something this session tried and that failed: the
     incident happened again with the line in `CLAUDE.md`.
   - **`restated`**: a project discovery whose text carries no stamp or the entry's own run's stamp: the session
     found the fact again and filed it as new.
   - **`quoted`**: a project discovery whose trailing `(<run> <date>)` names a run other than the entry's own (the
     stamp is read with the suffix pattern `lib/curator.mjs` `said` strips, exported from there rather than written
     twice): a copy of a line some earlier run stated. Reported apart and **never counted as recurring**.
   A fact **recurs** when it has one `hit again` or `restated` hit or more. A curator op dropped as `already in ##
   Gotchas` needs no reading of its own: its `from` entry's discovery is the same text and is a hit by this rule.
5. **`recurrenceLine(result)`** → the tally line, in one fixed shape:
   `recurrence: facts landed <n> · with a later run <m> · restated later <k> · runs <run> (<hits>), <run> (<hits>)`
   with `· quoted <q>`, `· unread <u>` and `· not landed <p>` appended only when not zero, `runs —` when `k` is 0.
   `with a later run` is the exposure: a fact no run has followed cannot recur, and `0 of 0` must not read as a
   result (§10's habit line). `restated later` counts facts, the run list counts hits per run, newest run first.
6. **`restatedMark(fact)`** → the suffix for a PR's line, `restated: <run> entries.jsonl:<line>` for the newest hit
   that counts, `+<k>` after it for further ones; `""` for a fact that does not recur.

**Checks (written first).** Pure, `tests/unit/memory.test.mjs`:
- a later run's project discovery with the fact's key is one `restated` hit naming the run and the `entries.jsonl`
  line, counted past a `null` line;
- a later run's dead end whose `tried` or `why` carries the key is `hit again`, `where` saying which;
- a discovery of that key with `affects` naming a feature only is no hit;
- a run that started before `mergedAt`, the landing run's own later entry and another project's run are no hit, and
  none of them is in `later`;
- a discovery carrying an earlier run's stamp is `quoted` and the fact does not recur; the same text with the entry's
  own run's stamp is `restated`;
- a fact shorter than 40 characters keys with its stamp, so a later run's restatement of it is missed (the behaviour
  the default has, written down so the first falsifier can cite it);
- a row with no `memory-result.json` reads its tier-1 ops from `memory-ops.json` when they number its `applied`, and
  is `unread` when they do not; a `delete` lands no fact; an open or unanswered PR is `not_landed`;
- `recurrenceLine` prints the fixed shape with `runs —` for none, the optional parts only when not zero, and
  `restatedMark` the newest counting hit with `+<k>`.

**Files.** `lib/memory.mjs` (`recurrence`, `recurrenceLine`, `restatedMark`, the header's usage lines),
`lib/curator.mjs` (the stamp pattern exported; no behaviour change), `tests/unit/memory.test.mjs`.

### C1-02 · `harness memory`: the `recurrence:` line and the mark, from the ledger's copies and the answers already asked

**Choice.**

1. **The reading** stays in the two places it is today. `lib/memory.sh` passes the ledger's directory to
   `summary.mjs memory` as one more argument (after the policy); it makes no new call and reads nothing itself. The
   `memory` sub-command (the impure edge, as it reads `memory.jsonl` now) reads, for the shown facts rows only,
   `<ledger>/<project>/<run>/memory-result.json` (else `memory-ops.json`), `<ledger>/runs.jsonl` for the project's
   runs and their `started`, and `<ledger>/<project>/<later run>/entries.jsonl` through `readEntries`. A missing or
   damaged file is an unread row or a run with no entries, never an error line: the listing's exit code and its
   other lines do not depend on this reading. `merged` is built from the `gh` answers file the sub-command already
   takes (`{url, pr}` rows: `pr.mergedAt`).
2. **`memoryView`** takes the `recurrence` result as its last argument (absent: no line, no mark, so every existing
   caller and test prints as before) and prints:
   - on a facts PR's line, after the state and any `override:`, `· restated: <run> entries.jsonl:<line>` for each of
     its facts that recurs (`restatedMark`); a rules line never carries it;
   - the `recurrence:` line after the `review:` line and before the `auto:` line, so `auto:` stays last
     (`tail -1`, the reviewer spec's checks, R2-02).
3. **Scope** (*default*): the line is over the shown rows, as the other tallies are (`--last <n>`, a project when
   given); the later runs are all of the project's in the ledger, shown or not.
4. **When it prints** (*default*, this session's command): only when the listing shows one facts row or more. A
   project with no memory PR prints `(none)` and nothing new; a listing of rules rows alone prints no `recurrence:`
   line.
5. **What it costs**: no `gh` call, no write (invariants 1 and 2); the files of the shown rows' projects are read
   once per listing (today: `agent-harness` has 21 run records on `main`, of about 10 to 20 entries each).

**Checks (written first).** Pure, `tests/unit/summary.test.mjs`: `memoryView` with a recurrence result puts the mark
on the facts line after `override:` and never on a rules line; the `recurrence:` line sits after `review:` and before
`auto:`; without the argument the output is byte for byte today's (the existing fixture's lines); rows of rules alone
and no rows print no `recurrence:` line. One stub check, in `tests/checks/memory-review.sh` (slow already; **no run
added**: it reads the file's existing runs on `proj`, with the stub `gh`'s `pr-<n>.merged` file dated before a later
run's `started`, the knob the file's override check already uses): `harness memory proj` prints a `recurrence:` line
whose landed and restated counts are those `memory.mjs`'s function gives for the test ledger's copies, a facts line
carries `restated: <run> entries.jsonl:<line>` for the stub's project fact a later run files again, `gh.log` holds
one `pr view` per listed URL and no more than the listing before it, and the test ledger's files hash the same
before and after the listing. This is the one behaviour no unit test can see: that the shell passes the ledger and
the listing reads the copies the driver really wrote. If the file's runs give no pair that fits, the check goes in
`tests/checks/memory-branch.sh` on its continued run instead; a new stub run is the last resort and is named in the
entry's `checks` field with its seconds.

**Files.** `lib/memory.sh` (the ledger argument; the header comment), `lib/summary.mjs` (`memoryView`'s argument and
the two prints; the `memory` sub-command's reading; the usage header), `bin/harness` (the usage line for `memory`, if
it names the tally lines), `tests/unit/summary.test.mjs`, `tests/checks/memory-review.sh`,
`tests/fixtures/check-names.txt`.

### C1-03 · Acceptance per tier and per section: the `facts:`, `rules:` and `answers:` tallies split by section

**Choice.**

1. **`sectionTally(shown, tier)`** in `lib/summary.mjs` (pure, exported): the shown rows of a tier grouped by each
   heading in their `sections`, each group counted by state exactly as the tier's line counts, in first-seen order.
   A PR whose ops touch two sections counts once under each (*default*: the PR is the unit Michael merges, edits or
   closes; the finer unit is the answers split of §3). A facts row with no `sections` (before the follow-up) reads
   as `## Gotchas`, which `tierOf` makes the only heading a facts PR can touch; a rules row with none reads as `—`.
2. **Printed under the tier's line, indented two spaces, one line per section**:
   `  ## How to verify: merged unchanged 2 · edited 0 · closed 1 · open 0` (with `· unknown <k>` as the tier's line
   has it). *Default*: a tier whose rows name one section prints no section line, since it would repeat the line
   above it; so the facts tier prints none today and the rules tier prints them from its second section on. The
   decision file records the alternative (always print) as rejected for the facts tier only.
3. **`answersBySection(rows, runs)`** in `lib/memory.mjs` (pure, exported, beside `answersTally` and over the same
   latest rows): one line per tier and section under the `answers:` line,
   `  rules · ## Code rules: accepted 1 · declined 2`, `  proposal · ## Live system: accepted 0 · declined 1`, the
   tier words `proposalsView` uses; a run-level decline (no section: the facts PR closed with a reason) is
   `  the facts PR: declined 1`. No section lines when there are no answers.
4. **When it prints**: only under a tier line that has a row, so a project with no memory PR prints nothing new, and
   a listing whose rows carry no second section and no answers prints exactly today's lines.
5. **What it is for, and what it is not.** These lines are the per-section graduation *signal* §10 row 4 names. They
   feed no rule: the `auto:` line, its window and its numbers are untouched, and nothing here makes a rules PR
   mergeable by the driver.

**Checks (written first).** Pure, `tests/unit/summary.test.mjs`: `sectionTally` groups rules rows by section with the
tier line's counts, counts a two-section PR under both, reads a facts row without `sections` as `## Gotchas` and a
rules row without as `—`; `memoryView` prints the section lines under `rules:` for two sections and none for a tier
of one section, and the `facts:`, `rules:`, `answers:`, `review:` lines are unchanged beside them.
`tests/unit/memory.test.mjs`: `answersBySection` counts the latest verdict per item by tier and section, a replaced
verdict once, the run-level decline as `the facts PR`, and nothing for no answers. No stub run: every input is a row
the unit tests build.

**Files.** `lib/summary.mjs` (`sectionTally`, `memoryView`), `lib/memory.mjs` (`answersBySection`),
`tests/unit/summary.test.mjs`, `tests/unit/memory.test.mjs`, `docs/architecture.md` (`harness memory`'s row: the
`recurrence:` line, the mark, the section lines; the ledger files table: what the listing reads from a run's copy;
one sentence that the copy step is unchanged), `README.md` (`harness memory`: how to read the new lines),
`journal/decisions/<run date>-memory-recurrence.md` (finding · choice · rejected: a fuzzier key; the ledger row
carrying the fact texts; the landing read from the row's `at`; a cache file; always printing the facts tier's one
section).

### C1-04 · Review (Opus: answer 2)

Sized to the milestone: an Opus reader of C1's diff, the review feature last. Hardest: that the listing makes no new
`gh` call and no write on any path (`grep -n '\$GH\|writeFileSync\|renameSync\|>>' lib/memory.sh lib/summary.mjs
lib/memory.mjs`, each hit read); that a run before the landing can never count (the comparison is `started` against
`mergedAt`, both parsed as dates, not compared as strings of different formats: the ledger's `started` ends
`.000Z`, `gh`'s `mergedAt` ends `Z`); that a `quoted` hit is never in the count; that an unread row is reported and
never read as "no recurrence"; that every existing line of `harness memory` is byte for byte what it was (the
existing unit fixtures and the reviewer spec's stub checks unchanged and green); that the review-surface reader of
`harness memory`, if any (`grep -rn "harness memory\|memory.sh" lib/ prompts/ docs/specs/2026-11-10-review-surface.md`),
parses no line by position that the new lines move. The first reading of the real ledger (`harness memory
agent-harness` after the merge) is compared with *Read by hand* below; a difference is a finding. Findings are fixed
in the same feature; the review's file is `docs/plans/<run date>-C1-review.md`.

---

## Read by hand (2026-12-02, `main` at `2433e34c`): the before column

**The commands.** Read-only, from a worktree of this repo; the ledger only through `harness memory`.

- `harness memory` and `harness memory agent-harness`: the three rows, their states and the tally lines.
- `gh pr view <n> --json number,state,mergedAt,commits` for 137, 169 and 181: the landing times.
- `cat .harness/runs/<run>/memory-ops.json`, `memory-result.json`, `memory.md` for the four runs: what applied.
- `jq -r '[.run, .started, .ended_at] | @tsv' .harness/runs/<run>/summary.json`: each run's start.
- A throwaway node script importing `factKey` from `lib/entries.mjs`: for each landed fact, every later run's
  `discoveries[]` with `affects: ["project"]` and every `dead_ends[]` `tried` and `why`, compared by key.
- A reader's looser check: `grep -ci 'namelint\|sit inside another'` over the three later runs' `entries.jsonl`, and
  `grep -c 'exit 124\|MET limit'` over `agent-harness-2026-11-10`'s.
- `harness memory proposals agent-harness-2026-11-10` and `… agent-harness-2026-11-07-3`: the ledger's copy has
  `memory-result.json` for the first and none for the second.

**Recurrence.** Four curator runs, three memory PRs, three landed facts (the 11-08 run's one op was dropped, no PR).

| landed fact (key) | from | PR · merged | later runs | texts compared | hits by key | looser read |
|---|---|---|---|---|---|---|
| `a check file name may not hold or sit in` | `agent-harness-2026-11-07-3` `entries.jsonl:12` | #137 · 2026-11-08T07:45:14Z · merged edited | 3 (11-08, started 07:48:49Z, 11-09, 11-10) | 47 (22 + 13 + 12) | 0 | 0 lines |
| `a stub exit 1 with no result line under ` | `agent-harness-2026-11-09` `entries.jsonl:4` | #169 · 2026-11-10T17:56:20Z · merged unchanged | 1 (11-10) | 12 | 0 | 0 lines |
| `a check may not read docs/plans or docs/` | `agent-harness-2026-11-10` `entries.jsonl:8` | #181 · 2026-11-11T17:45:45Z · merged unchanged | 0 | 0 | 0 | none to read |

So the line this spec builds would read today: `recurrence: facts landed 3 · with a later run 2 · restated later 0 ·
runs —`. It rests on four fact-run pairs and 59 texts. No run of this project has started since 2026-11-11, so the
third fact has had no exposure at all. *(inferred)* until more runs follow: zero of two is no evidence that the lines
prevented their incidents, only that nothing contradicts it.

One thing the hand reading showed that the key cannot: the 11-08 run's curator named the first fact as the anchor of
an eviction three minutes after it landed (the op was dropped, `not stated by entries.jsonl:4`). That is §10 row 5
(staleness churn), not recurrence, and the measure rightly does not count it.

**Acceptance per section.**

| tier | section | merged unchanged | edited | closed | open | read from |
|---|---|---|---|---|---|---|
| facts | `## Gotchas` | 2 (#169, #181) | 1 (#137; its row predates `sections`, its op's section in `memory-ops.json`) | 0 | 0 | `harness memory`; the runs' `summary.json` `memory.sections` |
| rules | none | 0 | 0 | 0 | 0 | no rules PR has ever opened (the 11-07-3 run's one tier-2 op was dropped) |
| answers | none | accepted 0 | declined 0 | | | `harness memory`'s `answers:` line |

So today's listing gains the `recurrence:` line and no section line: one facts section, no rules row, no answer.

## Milestones

| M | Contents | After | `check_budget` |
|---|---|---|---|
| C1 | `recurrence`, `recurrenceLine`, `restatedMark` and `answersBySection` in `lib/memory.mjs`; the stamp pattern exported from `lib/curator.mjs`; `sectionTally` and `memoryView`'s recurrence argument, mark and lines in `lib/summary.mjs`; the ledger argument in `lib/memory.sh` and the sub-command's reading; `journal/decisions/<run date>-memory-recurrence.md`; architecture and README; C1-04 review | `[]` | 18 |

Four features, the review last. The suite ends green; the fast tier stands under a coding session's `passes`, the
full suite at verify. `lib/memory.sh` and the slow file `tests/checks/memory-review.sh` change, so C1-02 runs
`bash tests/run.sh memory-review` before its session ends. The budget covers the unit tests named above and one stub check; a
milestone over it says why in its last coding entry's `checks` field.

## Predictions (for the retro and the supervisor; against the listing after this run and the runs after it)

Every row names the measurement point of `journal/learning/2026-11-07-memory-curator.md` §10 it moves.

| Measure | before (read by hand, 2026-12-02) | after C1 | §10 point |
|---|---|---|---|
| landed facts whose recurrence the harness reads | 0 of 3 (a hand script, once) | **3 of 3 on every listing**; `unread 0` for `agent-harness` (PR #137's row through the `memory-ops.json` fallback) | row 3, *recurrence*: built |
| `harness memory agent-harness`'s recurrence line on the first listing after the merge | by hand: landed 3 · with a later run 2 · restated later 0 | **the same three numbers, unless a run has started since** (then `with a later run 3`); a difference is a bug, not a finding | row 3 |
| a restatement located | not located by anything | **run and `entries.jsonl:<line>` on the PR's line** | row 3: the evidence a rule's graduation would cite, by line |
| a quoted line counted as recurring | not told apart by anything | **0: `quoted` is counted apart** | row 3, and §10's habit line: the number is not inflated by copies |
| acceptance read per section | per tier only (facts 2 unchanged · 1 edited; rules 0) | **per tier and section; today no new line** (one facts section, no rules row); the first rules PR's second section prints it | row 4, *acceptance per tier and per section*: built |
| Michael's verdicts read per section | `answers: accepted 0 · declined 0`, no section | **one line per tier and section from the first answer on** | row 4: the finer unit (per item, not per PR) |
| `gh` calls and writes per listing | one `pr view` per shown row; no write | **the same count; no write** | row 1, *merged unchanged / edited / closed / open*: the reading it shares the call with is unchanged |
| the listing's wall time | 1.5 s (`time harness memory`, three rows, three `gh` calls) | **under 2 s** with every later run of the project read (21 records on `main` today) | row 6, *the spec's Predictions*: the cost row |
| facts restated later, over the next five runs of this project | 0 of 2 exposed | **measured, not predicted**; one or more is the first real evidence either way, and is read by hand at its line before anything is concluded | row 3; and row 5, *staleness churn*: a fact both restated and later evicted is the case to read first |

**Falsifiers.**

- **A restatement the key misses that a reader sees** (the key is too strict). Known ways in: a later session words
  the finding differently in its first 40 characters; a dead end's `tried` starts with what was tried, not with the
  fact; a fact under 40 characters keys with its stamp; Michael's edit rewrote the line's start. The first loosening
  is free and exact: key on `lineKey` (the text without its list marker and stamp, as the curator's anchors do). The
  second, looser key would be the fact's *referents*: its backticked spans and its path, flag and function tokens
  (what the reviewer's question 2 greps), a hit being an entry text that holds two or more of them, or the only one
  when the fact has one. What it would cost: it is no longer the pack's key, so the measure and the pack could
  disagree about what "the same fact" is; common referents (`tests/checks`, `CLAUDE.md`) match everywhere, so it
  needs a stop list and a threshold, both tuned by hand; and its hits are candidates a reader must judge, so they
  could only print as `maybe`, never in the count. Build it only after two misses a reader found, with both lines in
  the decision file.
- **Every landed fact counted as recurring** (the key is too loose, or the entries carry the Gotcha's own text).
  The measure tells the two apart by kind: a copy of the line carries the landing run's stamp and is `quoted`, not
  counted; a `restated` hit carries the later run's own stamp; a `hit again` is a dead end, an incident by the
  schema. If facts still all recur with `restated` hits, read three at their lines: sessions copying a line and
  re-stamping it means the prompt's "already recorded, don't repeat it" does not reach `CLAUDE.md`'s lines (a prompt
  finding, not a key finding); unrelated facts sharing 40 characters means the key is too short for this project's
  phrasing (lengthen it here only, never in the pack).
- **Either new row costing a `gh` call or a write** (invariants 1 and 2 broke: the stub check's `gh.log` count and
  ledger hash are where it shows).
- **`unread` above zero for a run after the follow-up** (the copy does not hold what this spec says it holds, or a
  continue's earlier segment landed facts its latest `memory-result.json` no longer lists). Then, and only then, the
  smallest change is one field: `memoryRows` writing the applied facts' texts into the facts row as `facts`, merged
  across segments by `memoryMerge` as the review fields are. It is rejected now because nothing on record needs it.
- **The listing over 2 s, or slower with every run** (the entries of every later run are read on every listing: read
  only the runs after the oldest shown landing, then consider a bound on runs read).
- **A section line that disagrees with its tier line's sum for single-section PRs** (the grouping is wrong).

## Not in this spec

Any change to the curator's operations or its prompt; the reviewer's four questions; the graduation rule, its window
or its numbers (the `auto:` line is untouched, and no per-section rule is written: this spec prints the signal a
later one would read); the review surface and the memory card (F3d, F3g); the prune of the over-cap files (F3c);
`auto` anywhere. No new ledger field, no change to `ledger()` or to what a run record holds, no cache. No recurrence
of *evicted* facts (a line that left `## Gotchas` and whose incident came back: the same function over `evicted`
texts would read it, and it belongs with row 5's churn when someone asks for it). No fuzzy or model-judged match.
No report row: the measure spans runs, so it lives in `harness memory`, not in one run's `Memory` row.

## After the run (Michael)

- **Nothing to configure.** `harness memory` and `harness memory <project>` print one more tally line,
  `recurrence: facts landed <n> · with a later run <m> · restated later <k> · runs …`. Read `with a later run` first:
  it is how many facts have had the chance to recur.
- **A PR's line ending `· restated: <run> entries.jsonl:<line>`** is a fact that a later run found again. Open that
  line (`jq -c 'select(input_line_number == <line>)' .harness/runs/<run>/entries.jsonl`) before concluding anything:
  a `hit again` means the line did not stop the incident, and the line's wording or its place is the thing to fix.
- **Section lines** appear under `rules:` once rules PRs touch more than one section, and under `answers:` from your
  first `harness memory accept|decline`. They are the per-section signal for tier 2; no rule reads them yet.
- **The dispatch list** (`docs/plans/2026-11-03-test-suite-redesign-dispatch.md`): row F3e's status to this run's PRs
  and the Predictions table's results; then Decision 43.
