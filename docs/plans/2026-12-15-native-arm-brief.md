You are the native arm of the engine experiment (piece 11 of `docs/plans/2026-12-14-prune-dispatch.md`; the design
is `findings-and-research/2026-12-15-engine-comparison.md`). You build milestones **P1 and P2** of
`docs/specs/2026-12-14-prune.md` in this one session, unattended, the way a harness run would have, so that the two
ways of working can be compared. P3 is not yours: the harness builds it after you.

## What binds you

- This repo's `CLAUDE.md` and the user's. You are already in your own worktree; change files only there. Never edit
  or check out anything in the live checkout `~/projects/agent-harness`. No `harness` command that starts, continues,
  queues, stops, answers or merges a run. Never open `~/.local/state/harness`, `~/.config/harness`, `ledger/` or
  `journal/raw/`. Never a real notification. No `~/.claude` edits.
- A denied action is a gate: stop that step, write down what you needed, carry on with what does not depend on it.
- The spec binds as written: its Rules, its five invariants, its two rules for the checks, its defaults. Decisions
  1 (b), 2 (a), 3 (a) and 4 of the list are Michael's, answered 2026-12-14: record them as decided, with that date,
  in `journal/decisions/2026-12-15-memory-abandoned.md`; every other default stays *default*.

## How you work

Run one workflow per milestone, P1 then P2. In each:

1. **A builder agent per feature, in series, in this worktree** (no worktree isolation: the features change the same
   files). Its prompt names the spec's section for that feature and the checks that section says to run. It ends
   with the fast tier green (`bash tests/run.sh --tier fast`), the slow files its section names green, `bash -n` and
   `node --check` on what it touched, and one commit. It returns a short structured result (files, `checks: +a ~b −c`
   with the files the removed names came from, what it could not do), never a diff.
2. **The review** (P1-04, P2-02) by an agent that built nothing, on the points the spec lists for it; its findings
   are fixed by a fix agent in the same milestone. Its file is `docs/plans/2026-12-15-P<n>-review.md`.
3. **A verifier agent on Sonnet that built and reviewed nothing:** it runs the full suite (`bash tests/run.sh`, about
   11 minutes) and every feature's checks cold, and returns one evidence row per step (what it ran, what it saw,
   holds or not), plus the five invariants and the removed-name rule against both fixtures. It edits nothing.
4. **Holds:** open one PR for the milestone and merge it yourself (`gh pr merge --merge`), delete the branch. P2
   starts on a new branch from the new `origin/main`. **Does not hold:** one fix agent, then the verifier again, at
   most 2 fix rounds per milestone.

Builders and the review run on your own model; only the verifier is set to Sonnet. Keep your own context small: read
results, not files, and let agents do the reading. Stamp times with `date` between agents (a workflow script has no
clock).

Where the spec speaks of a harness run's files, use these instead: a coding entry's `checks` field and its
`proposed_changes` (the new wording for `CLAUDE.md` line 19, which you never edit) go in the milestone's PR body and
in the result file. Time the full suite once before P1-01 and once after P2 is merged, `TEST_JOBS` unchanged.

## Stop conditions (Michael's, written before you were started)

Stop, leave your branch pushed, write your rows in the result file, and say why in one message, when:

1. P1 is not merged 6 hours after your start (time spent waiting at a usage limit not counted; note each wait).
2. Michael has typed more than 3 prompts to you during P1 (finish the feature in hand first).
3. The full suite is red on main after one of your merges, or one of the five invariants is broken on main. Do not
   revert by yourself: a rollback is Michael's decision.
4. A milestone's verify has not held after 2 fix rounds.
5. You need an action a deny rule blocks.

Ask Michael nothing unless you are blocked. If he kills this session and resumes it (the crash test), find where
things stand from git, the PRs and your workflow run's saved results, go on without redoing a finished feature, and
record what was redone.

## The record

`findings-and-research/2026-12-15-engine-experiment-result.md`, in P2's PR or one last docs-only PR:

- a row per feature: agent, model, tokens, minutes, attempts, whether the verify held first time;
- a row per milestone: PR, hours from your start to its merge, checks `+a ~b −c`, the suite's counts and seconds;
- totals: wall hours; tokens; dollars, computed from the usage fields of your transcript and your agents' transcripts
  at list price per model, with the prices and the sum shown, and how many minutes that took to assemble; dollars,
  hours and tokens per feature beside the ledger's ($4.44, 0.58 h, 6.3M to 7.4M on this repo);
- each usage-limit wait; every prompt Michael typed, word for word, with its time; what broke; the spec's predictions
  for P1 and P2 against what happened; the lines someone would need to keep to repeat this run (this brief, your
  workflow scripts).

Your last message: what is on main, the numbers, and that the harness arm (the list's piece 4) is next:
`cd ~/projects/agent-harness && claude /supervise`.
