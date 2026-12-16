# The engine experiment: what the native arm did (2026-12-15)

Piece 11 of `docs/plans/2026-12-14-prune-dispatch.md`, the first half of Decision 9. The design, the yardsticks and
the outcome table are in `2026-12-15-engine-comparison.md`; the brief is `docs/plans/2026-12-15-native-arm-brief.md`.
Written by the native session itself. The supervisor adds the harness arm's numbers (P3) beside these.

**TL;DR.**

1. **P1 and P2 of the removal spec are on main**, PRs #228 and #229. Each milestone's independent verify held the first
   time. The full suite is green on main after P2, and the five invariants hold.
2. **The first start failed.** The session stood at Claude Code's approval prompt for its first workflow from 01:56 to
   13:52 (11 h 56 min) until it was relaunched with other settings. With no person there, it would still stand there.
3. **From the relaunch: 1.60 h to P2's merge, 1.01 h to P1's**, with no prompt in between.
4. **$3.27 per feature, 0.27 h per feature, 4.2M tokens per feature** (at list price, from the transcripts), against
   the ledger's $4.44, 0.58 h and 6.3M to 7.4M on this repo.
5. **Not shown:** a usage limit (none was hit), a crash (the crash test was not run), and whether a push reached the
   phone (Michael's word; Remote Control was off after the relaunch).

## Per feature

Minutes run from the first to the last line of an agent's transcript; tokens and dollars are from the same file. Every
token kind is counted, cache reads included. P1-04 and P2-02 are the review features, each with its fix agent.

| Feature | Agent | Model | Tokens | Minutes | $ | Attempts | Verify held first time |
|---|---|---|---|---|---|---|---|
| P1-01 the readers out | builder | Opus 5.5 | 2,723,071 | 10.6 | 3.16 | 1 | yes |
| P1-02 the curator, the reviewer, the memory PRs out | builder | Opus 5.5 | 3,565,374 | 13.0 | 2.26 | 1 | yes |
| P1-03 docs and decisions | builder | Opus 5.5 | 2,715,582 | 6.2 | 2.05 | 1 | yes |
| P1-04 review | reviewer | Opus 5.5 | 3,367,683 | 5.8 | 2.61 | 1 | yes |
| | fix agent (4 nits) | Opus 5.5 | 431,950 | 4.2 | 0.54 | 1 | |
| P2-01 one Gotchas line, memlint kept | builder | Opus 5.5 | 2,890,804 | 8.1 | 2.38 | 1 | yes |
| P2-02 review | reviewer | Opus 5.5 | 1,823,913 | 7.2 | 1.58 | 1 | yes |
| | fix agent (1 nit) | Opus 5.5 | 255,221 | 2.6 | 0.38 | 1 | |
| P1's verify | verifier | Sonnet 5.5 | 2,209,915 | 20.0 | 0.84 | 1 | held |
| P2's verify | verifier | Sonnet 5.5 | 1,449,235 | 17.0 | 0.61 | 1 | held |
| the main session | | Opus 5.5 | 3,732,941 | | 3.24 | | |

Fix rounds after a verify: 0 of the 4 allowed. The two reviews found 0 blockers, 0 should-fixes and 5 nits. The
reviews and their fixes are 26 % of the cost, the two verifies 7 %; the ledger's newest run gives its review 18 %.

## Per milestone

| | P1 | P2 |
|---|---|---|
| PR | #228 | #229 |
| merged | 14:53:15 | 15:28:45 |
| hours from the relaunch (13:52:36, the clock of Decision 11) | 1.01 | 1.60 |
| hours from the first start (01:42:06) | 13.19 | 13.78 |
| checks, added up per feature | +0 ~6 −196 | +4 ~4 −7 |
| names out and in, the full fixture against the base | 201 out, 5 in | 11 out, 8 in |
| names left, full and fast fixture | 1,884 and 1,074 | 1,881 and 1,067 |
| budget of added checks | 0 of 1 | 4 of 4 |
| the verifier's full suite, alone | 1885/1885, 705.9 s | 1882/1882, 703 s |
| the verifier's fast tier | 1075/1075, 131.9 s | 1068/1068, 128.6 s |
| lines | +345 −6,018 (96 files) | +209 −195 (25 files) |

One of P1's six replacements sat in a file that P1-02 then deleted, so the fixture shows five.

**The full suite, timed alone, `TEST_JOBS` unchanged (4 jobs):**

| | checks | wall |
|---|---|---|
| before P1-01, at `03513613` (01:42) | 2081/2081 | 823.5 s |
| after P2, on main at `c31331c9` (15:29) | 1882/1882 | 704.5 s (−14.5 %) |

## Totals

| | The native arm, 6 features | Per feature | The ledger, this repo, per feature |
|---|---|---|---|
| dollars | $19.65 | $3.27 | $4.44 (the runs range $2.52 to $8.23) |
| hours, relaunch to P2's merge | 1.60 | 0.27 | 0.58 (0.30 to 0.90) |
| hours, first start to P2's merge | 13.78 | 2.30 | the same |
| tokens | 25.2M | 4.2M | 6.3M and 7.4M in the last two runs |

**How the dollars were made.** `cost.py` (beside this file) reads the `usage` field of every assistant message in the
session's transcript and its agents', counts each message id once, and multiplies by the list price of its model. All
calls ran at standard speed and global routing.

| $ per million tokens | input | 5 min cache write | 1 h cache write | cache read | output |
|---|---|---|---|---|---|
| Opus 5.5 | 4 | 5 | 8 | 0.20 | 20 |
| Sonnet 5.5 | 2 | 2.50 | 4 | 0.10 | 10 |

(platform.claude.com/docs/en/about-claude/pricing, read 2026-12-15.)

The sum, as `cost.py` printed it at 15:40:

```
who | model | calls | input | write 5m | write 1h | cache read | output | all tokens | minutes | $ | api errors
wf_2d9165af build:P1-01 | opus-5-5 | 17 | 34 | 472,898 | 0 | 2,232,538 | 17,601 | 2,723,071 | 10.6 | 3.16 | 0
wf_2d9165af build:P1-02 | opus-5-5 | 21 | 42 | 214,852 | 0 | 3,324,456 | 26,024 | 3,565,374 | 13.0 | 2.26 | 0
wf_2d9165af build:P1-03 | opus-5-5 | 18 | 36 | 217,567 | 0 | 2,474,853 | 23,126 | 2,715,582 | 6.2 | 2.05 | 0
wf_2d9165af review:P1 | opus-5-5 | 18 | 36 | 268,103 | 0 | 3,066,905 | 32,639 | 3,367,683 | 5.8 | 2.61 | 0
wf_2d9165af fix:P1-review | opus-5-5 | 7 | 14 | 69,590 | 0 | 356,398 | 5,948 | 431,950 | 4.2 | 0.54 | 0
wf_2d9165af verify:P1:1 | sonnet-5-5 | 30 | 60 | 175,818 | 0 | 2,013,774 | 20,263 | 2,209,915 | 20.0 | 0.84 | 0
wf_cac3feb8 build:P2-01 | opus-5-5 | 18 | 36 | 235,292 | 0 | 2,621,586 | 33,890 | 2,890,804 | 8.1 | 2.38 | 0
wf_cac3feb8 review:P2 | opus-5-5 | 15 | 30 | 165,425 | 0 | 1,637,190 | 21,268 | 1,823,913 | 7.2 | 1.58 | 0
wf_cac3feb8 fix:P2-review | opus-5-5 | 5 | 10 | 57,279 | 0 | 195,006 | 2,926 | 255,221 | 2.6 | 0.38 | 0
wf_cac3feb8 verify:P2:1 | sonnet-5-5 | 23 | 46 | 150,271 | 0 | 1,288,177 | 10,741 | 1,449,235 | 17.0 | 0.61 | 0
main session | opus-5-5 | 29 | 66 | 0 | 237,432 | 3,462,988 | 32,455 | 3,732,941 | 838.7 | 3.24 | 0
total: 25,165,689 tokens, $19.65
```

It leaves out what the session spent after that moment: this file's last edits, its PR and the last message.

**How long it took to assemble:** under a minute by the clock for a working script (14:53:35 to 14:54:08), because the
session wrote it while P2 built; a few more runs of it since. Nobody but the session did any of it. The harness needs
none of it.

**Read the numbers with these in mind.**
- The 6 features are mostly deletion, which the spec expected to be the cheap part. One run per arm is thin.
- The ledger's figures include a run's own start and end (initializer, retro, debrief). This arm had none of those; its
  planning share is in the main session's row.
- The two suite timings, about 25 minutes of the box, cost almost no tokens. The first lies outside the 1.60 h, the second
  after it.

## Waits, prompts, stop conditions

**Usage-limit waits:** none. No transcript holds an API error.

**The other wait:** 01:56 to 13:52, at the approval prompt for the Workflow tool's first launch. It is a failed
unattended start (Decision 11 (a)).

**Denied actions:** none in any transcript.

**Prompts after the start: 1 of 3.**

1. 13:52:36, relayed by the supervisor session with Michael's decision, word for word:

   > Michael's decision (Decision 11 (a) of the prune dispatch list), sent for him by the supervisor session: go on,
   > and the 6 hours for P1 count from now, 2026-12-15 13:52:36. You stood at the workflow approval prompt from 01:56
   > until this relaunch; record that wait in the result file as a failed unattended start, and this message as
   > prompt 1 of 3. You were relaunched with settings for this session only, so that nothing waits for a person: the
   > Workflow tool is allowed, a usage limit is waited out, anything that would have prompted is denied instead, and
   > Remote Control is off. Record those settings in the result file among what someone needs to repeat this run. A
   > denial still binds as your brief says. Nothing was built: you are on branch prune-p1 at 03513613, the baseline
   > suite is done, and your workflow script is in your scratchpad. Launch P1's workflow now. The rest of your brief
   > stands.

**Stop conditions:** none tripped on the restarted clock. On the first clock, condition 1 (P1 not merged 6 hours after
the start) passed at 07:42 during the approval wait; Decision 11 (a) restarted it.

**The crash test:** not run, so "survives a crash" is not exercised.

## What broke

- **The start**, as above. The relaunch needed these settings, for that session only: the Workflow tool allowed, a
  usage limit waited out, anything that would have prompted denied instead, Remote Control off.
- **A false red in P1-02:** the builder ran the fast tier under `nohup`, which ignores the hangup signal, so
  `session-env`'s two hangup checks failed (1073/1075). It found the likely cause, ran the tier again without `nohup`,
  and it was green. About 5 minutes.
- **A gap in P1's verify:** the verifier did not run `harness show` on an old record, listed that under "not run", and
  still answered "holds", against its instructions. The session saw it before the merge; the reviewer had run `show`,
  exit 0. P2's verifier was told to run it and did. Nothing but the session's own reading would have caught it.
- **Places where the spec was wrong or silent**, each in the PR or the review:
  - `harness memory` gives the usage header and exit 0, not an unknown-command error.
  - The spec would have dropped a check of kept behaviour (the initializer's Gotchas write is reverted) with
    `memory-one-writer.sh`. P2-01 moved it to `verify-retro-read-only.sh`.
  - Refusing a `"v": 2` request file needed an edit to the expected text of one kept check, in `request-files.sh`.
  - Two memory cases, in `summary.test.mjs` and `notify.test.mjs`, also covered kept behaviour. Their kept half stays
    under new names.
  - An old run's *Spend by role* no longer adds up to its total, because the memory roles are left out as the spec asks.

## The spec's predictions for P1 and P2

| Prediction | What happened |
|---|---|
| P1: −5,000 to −6,500 lines, docs included | −5,673 net (+345 −6,018) |
| P2: about −80 lines, net | +14 net with the review file, −44 without `docs/plans/` |
| P1 about −200 names, P2 about −4 net | −196 and −3 |
| `check-names.txt` from 2,080 to about 1,800 after P3 | 1,881 before P3 (P3's share: about −70) |
| `check-names-fast.txt` from 1,188 to about 1,030 after P3 | 1,067 before P3 |
| checks added: 6 at most over the three milestones | 4, all P2's |
| the full suite 10 to 15 % faster after P3 | −14.5 % after P2 |
| the fast tier 5 to 10 s less than 134 s after P3 | 128.6 s after P2 |
| cost $45 to $75 and 5 to 8 h for nine features | $19.65 and 1.60 h for the first six |
| retro only at a run's end; record PR only; the backlog triggers' first reading | shown by the harness arm's run, not by this one |

**Falsifiers:** none hit. No check of kept behaviour went unnamed (the reviewer and the verifier each read every
removed name), no RAM line changed, and `harness report`, `show` and `trends` read an old record with a `memory` key.
"The next run opens no memory PR and runs no curator" waits for the harness arm.

## Against the test's lines

| Line | The native arm |
|---|---|
| R the same result | yes: the suite green on main, the invariants hold, no falsifier hit |
| M1 hours unattended, through a limit | partly: 1.60 h with no prompt after the relaunch; the first start failed; no limit was met |
| M2 a cost record | yes, but by a script the session wrote for it |
| M3 survives a crash | not exercised |
| M4 a queue across projects | no, by construction |
| W1 an independent verify | yes, on both milestones, before the merge; one verdict was looser than its own evidence |
| W2 merges by PR | yes: #228 and #229, and this file's PR |
| W3 told when it needs him | not shown: the approval prompt stood for 12 hours; the end's push is Michael's word |
| W4 a record on the phone | the PRs and this file on GitHub |
| F1 feedback | 1.01 h to the first milestone on main |
| F2 upkeep | 295 lines (below), no suite of their own |
| F3 the state on one screen | not answered, as the design says |

## To repeat this run

What someone has to keep:

- the brief, `docs/plans/2026-12-15-native-arm-brief.md` (72 lines), and the spec it names;
- `2026-12-15-engine-experiment/milestone.workflow.js` (169 lines): one script for both milestones. It holds the
  common rules, a schema per role, one entry per milestone, and the loop. `args` are the milestone, its base commit,
  the worktree and a scratch directory. P1 ran it without the words "(all three, run, not read)" in P2's verify step;
- `2026-12-15-engine-experiment/cost.py` (54 lines);
- the relaunch settings under *What broke*. Without them the first workflow waits for a person;
- by hand, between the workflows: read the result, check the points the verifier left open, open and merge the PR,
  start the next branch from `origin/main`.

Wording for `CLAUDE.md` that the two milestones propose, and only Michael can apply, is in the bodies of #228 (line 19)
and #229 (the fact bullet under *Where things go*, which still says a coding session's edit is reverted).

## The harness arm: P3 (added by the supervisor, 2026-12-16)

Run `agent-harness-2026-12-16`, 3 features, PR #233; figures from `harness report`. One run per arm, on different
milestones of one spec, so the gap is an indication, not a measurement.

| | The native arm (P1, P2) | The harness arm (P3) | The ledger, this repo |
|---|---|---|---|
| features | 6 | 3 | 283 |
| dollars, total | $19.65 | $19.16 | |
| dollars per feature | $3.27 | $6.39 | $4.44 ($2.52 to $8.23) |
| hours, total | 1.60 (from the relaunch) | 1.79 | |
| hours per feature | 0.27 | 0.60 | 0.58 (0.30 to 0.90) |
| tokens per feature | 4.2M | 6.2M | 6.3M and 7.4M |
| verify held first time | yes, both milestones | yes | |
| first-attempt pass rate | 1.00 | 0.67 (the review needed a second session) | 1.00 in the last two runs |
| review's share of the cost | 26 % (with its fixes) | 37.8 % | 18 % in the newest run before |
| lines | −5,673 and +14 net | −1,348 net | |
| the start | stood 12 h at an approval prompt, then relaunched | unattended | |

**Where the harness arm's money went:** initializer $4.69, build $4.70, review $7.25, verify $2.19, retro $0.33. The
initializer and the retro are paid once per run, here over 3 features. $3.61 of the review was a session lost when the
CLI stopped its background reviewer after 10 minutes. Without those three the arm is $3.51 per feature.
