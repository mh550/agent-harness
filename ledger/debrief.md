# Debrief · 2026-12-02 02:57

_runs since 2026-11-17 18:49:49: agent-harness-2026-12-02 · claude-sonnet-5-5, $0.1250256 · context: /home/mh550/.local/state/harness/debrief/2026-12-02-025740/context.md_

## Headline
agent-harness: milestone C1 (the memory recurrence measure) is merged to main as PR #200. All 4 features passed, and the record PR #201 is also merged.
Nothing is blocked. Michael has no open questions or needs cards.
Spend was $17.51 against an open usage window: five_hour 35% (resets Wed 05:30), seven_day 9%.

## Runs
### agent-harness-2026-12-02 (agent-harness) · done
- Features 4/4 passing, all on the first attempt. C1 was verified, tagged `run/agent-harness-2026-12-02/C1` and merged (PR #200). Checks were +12 against a budget of 18.
- Tests went 2049 → 2061. There were 0 flakes, 0 fix rounds, 0 repairs and 0 limit waits.
- Cost was $17.51, or $4.38 per feature. By role: build $8.15, review $3.89 (22%), init $3.21, verify $1.87. Wall time was 2.06 h.
- Retro:
  - Review ran on C1-04 only ("514 changed lines, at or over 0"). The "at or over 0" threshold looks like a review-everything setting. The retro did not check whether the review found anything.
  - Two project facts were over the 160-character cap (175 and 193 characters).
  - The sessions recorded 5 questions for Michael on a clean run.
- The curator session was denied `git push` and `gh`, then recorded no operations. The record PR still merged.

## Needs Michael
Nothing.

## For the next interactive session
There are no merge conflicts and no held or refused merges.

Open `proposed` retro items, most `runs_seen` first. Each is a candidate harness PR:
1. `suite-time-budget`: cap or warn on repeated full-suite runs (12 runs).
2. `verify-question-noise`: class recorded questions as info or blocking (3 runs). This run re-raised it, but it has no spec or PR yet.
3. `fact-length-cap-in-prompt`: put the 160-character fact limit in `prompts/coding.md` (1 run). New this run.
4. `memlint-before-session-end` (1).
5. `session-entry-write-guard` (1).
6. `step-contradiction-lint` (1).
7. `record-push-retry-noise` (1).
8. Seen 0 times: `no-retry-on-denial`, `base-branch-runs-reverted`, `restrict-merge-tree-base`, `slot-copy-overwritten-on-merge`, `cli-verbiage-and-syntax`, `git-provider-migration` and `rebase-pending-card`. Michael accepted `rebase-pending-card` as a fix on 2026-11-07. 14 more items were not shown in the context.

Also worth a look: the review threshold "at or over 0" (set in the harness config, not checked), and the curator's denied `git push` and `gh`.
