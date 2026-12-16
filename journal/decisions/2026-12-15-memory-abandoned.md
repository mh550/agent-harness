# The memory work is abandoned: no curator, no memory reviewer, no memory PR, no `harness memory`; removed whole, not reverted

*(2026-12-15, spec `docs/specs/2026-12-14-prune.md`; Decisions 1 to 5 of `docs/plans/2026-12-14-prune-dispatch.md`,
Michael, 2026-12-14. Built in two arms (that list's Decision 9): a native Claude Code session, with no harness around
it, builds P1 and P2 (the list's piece 11); a harness run then builds P3 (piece 4). This file was written by P1-03.)*

## Finding

- Michael, 2026-12-14: "the memory work was just adding friction". Built from 2026-11-07 to 2026-12-02, it cost every
  run two more Opus sessions at its end (the curator and the memory reviewer, up to $3 each) and up to two more PRs to
  read (the facts PR and the rules PR).
- The memory work's own files were 995 lines, its code inside shared files about 820 more, its tests over 2,100
  (read on `main` at `154e629a`).
- Two n8n paths beside it never fired once: the memory card, and the phone card with the request inbox. No record
  shows the answer desk (`DESK=1`) in use.

## Choice

**Decided by Michael, 2026-12-14** (the list's numbers):

- **Decision 4: the memory work goes, removed whole, not reverted commit by commit.** Built by P1:
  - `harness memory` (`lib/memory.sh`, `lib/memory.mjs`) and the listing in `lib/summary.mjs`;
  - the curator session (`curator()`, `lib/curator.mjs`, `prompts/curator.md`) and the memory reviewer session
    (`memory_review()`, `lib/memreview.mjs`, `prompts/memory-review.md`);
  - the facts PR and the rules PR, `MEMORY_POLICY`, `CURATOR_MODEL`, `MEMORY_REVIEW_MODEL`;
  - the memory event (version 2 of the n8n contract, `EVENT_V2`) and the request inbox's version 2 verbs (merge and
    close of a memory PR);
  - the report's `Memory` row and the `memory` key of `summary.json` and of the ledger row. An old record that has
    them is still read; the key is ignored.
- **Decision 3 (a): a coding session writes a project fact itself again**, one line under `## Gotchas` in `CLAUDE.md`,
  as before 2026-11-07, and the cap check (memlint: 120 lines, 15 Gotchas) stays at each run's start. Built by
  P2-01 (the behaviour: `2026-10-26-gotchas-in-place`, restored):
  - the guard goes (`memory_guard`, `restrict`'s `memory` mode); verify, the retro and the initializer still have their
    `CLAUDE.md` edit reverted;
  - `gotchas()` (`lib/lane.sh`) notes `<feature>: gotchas +<a> ~<e> -<d>` after a coding session's journal;
  - the coding prompt asks for the line, whatever the project's own `## Where things go` says: one written from
    2026-11-07 on still sends the fact to the entry, as this repo's does until Michael changes it;
  - a read-only session's fact goes in its entry's `discoveries` with `affects: ["project"]`; the pack's `Promote to
    Gotchas` lists it until a `## Gotchas` line of the worktree holds its first 40 characters or a later entry resolves it.
- **Decision 1 (b): of the n8n parts only the debrief path stays** (the debrief event, n8n-home's desk report, ntfy).
  The memory card, the phone card and the request inbox go. The harness's share, the request inbox
  (`harness requests`, `lib/requests.sh`), was removed by P3-01 on 2026-12-16, with its rules (`lib/requests.mjs`) and
  its systemd units (`systemd/harness-requests.path` and `.service`; a unit linked on the box is Michael's to
  disable); n8n-home's share is the list's piece 5.
- **Decision 2 (a): the answer desk goes.** The desk (`harness desk`, `lib/desk.sh`, `DESK=1`) was removed by P3-02 on
  2026-12-16, with its prompt (`prompts/desk.md`), `DESK_MODEL`, and `harness gc`'s step that closed idle desks and
  kept their runs' worktrees. The same conversation is reached by the park push's "Answer with Claude" link
  (`DESK_URL`), a Remote Control server and the harness-answer skill, all kept.

**Defaults**, taken from the spec and the list, each Michael's to overrule:

- *default* (the list's Decision 5): kept are the journal whole, every decision file (the memory ones marked abandoned
  in place), the retro, the retro backlog and its triggers, the debrief, `harness eval` and the general memory research.
- *default* (P1): `harness memory …` prints the usage header and exits 0, as any unknown verb does; no message of its own.
- *default* (P1): a request file with `"v": 2` is refused as any unknown version is (until P3-01 removed the request
  inbox whole).
- *default* (P1): `S_DENY`, the deny list only the curator and the memory reviewer set in `session()`, goes with them.
- *default* (P1): a config that still sets a removed setting sets an unused variable; nothing warns.
- *default* (P1): `MEMORY_POLICY=off` stays in the tests, where it now does nothing (the list below).
- *default* (P1): a doc the spec deletes is deleted if it is there, and noted "already gone" if not. Both were there:
  `docs/2026-11-10-review-surface-n8n-home.md` and `docs/plans/2026-10-24-handoff.md`.
- *default* (P2): memlint stays whole, with no code change.
- *default* (P2): nothing guards a coding session's edits to `.harness/project.md` and `.claude/` any
  more, as before 2026-11-07.
- *default* (P3): the run ids `desk` and `debrief` are no longer reserved (they were the desk's window names);
  where `harness desk --debrief` once ran, its `<state>/queue/desk` directory hides a run named `desk` until removed;
  `tests/checks/park-desk.sh` keeps its name, whose second word is stale.
- *default* (P3): `harness merge` still says a refused merge again each time. The desk's section held its one check, so
  the check stays without its desk half, beside run 10's refused merge in `park-desk.sh`.

**Left behind on purpose:**

- `MEMORY_POLICY=off`, inert, for a later sweep: the base config in `tests/lib.sh`, and the user configs written by
  `gc-tmux.sh`, `merge-legacy-record.sh`, `merge-policy-default.sh`, `merge-v2-tags.sh`, `park-desk.sh`,
  `queue-debrief.sh`, `stop-records.sh` and `weekly-budget.sh` in `tests/checks/`. Editing them would make those slow
  files run again for no behaviour.
- `ledger/memory.jsonl` and `ledger/memory-answers.jsonl`: history that nothing reads or writes.
- The `harness-memory/*` and `harness-rules/*` branches on origin: Michael's to delete or keep.
- This repo's `CLAUDE.md`, *Where things go*: its fact line still says "never this file (a coding session's edit is
  reverted)", which is no longer so. Michael's; the new wording is in P2's PR.
- `CLAUDE.md` line 19 and `~/.claude/CLAUDE.md`, which name `memory` among the listing forms: Michael's. The new
  wording for line 19 is in P1's PR. `templates/user/CLAUDE.md` line 31, the source of the user file, names it too; the
  word goes there when it goes from the installed copy.

**Not the memory work, and unchanged:** RAM (the session, suite and services scopes, the memory gate, the report's
memory peaks); memlint; the pack's `Promote to Gotchas` (P2-01 gave it its Gotchas rule back) and
`Current rules`; the four-bucket memory model of `docs/architecture.md` §4, which is older (2026-10-25).

The twelve decision files of the memory work each end with one dated `Updated in place` line that names this file
(`2026-11-07-memory-one-writer` with a second, from P2-01).
`2026-11-09-thin-verify-and-comment-lines` is only half the curator's: its thin verify and its comment-line rule stand.

## Rejected

- **A `git revert` per PR.** Tried on PR #200 (`git revert -m 1 89141f30`, the recurrence measure) in a scratch
  worktree: it conflicts in `README.md`, which PR #210 edited nearby, and it takes out only that measure. The memory
  work is about 57 commits from 2026-11-07 to 2026-12-02, mixed with lanes, test-suite and resilience work, so
  reverting each would conflict throughout.
- **Leaving the code in behind `MEMORY_POLICY=off`:** every later change to the run's end, the report and the
  notifications would still have to carry it, and its checks would still run.
- **No automatic writer for a project fact** (Decision 3 (b)): a fact found once would be found again, unless Michael
  added its line by hand.
- **Dropping the whole event path** (Decision 1 (c)): the debrief path is the one with real use.
