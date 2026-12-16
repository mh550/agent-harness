## Outcome

All of milestone P3 was delivered. The request inbox (P3-01) and the desk (P3-02) were removed, the review (P3-03) was done, and the milestone was verified and merged (PR #233). 3/3 features pass, tests went from 1882 to 1814, and the run cost $18.83 over 1.77 h. The one setback was a lost first review session.

checks: +1 ~7 −69 (P3 +1 ~7 −69, budget 1)

## Non-passing features by cause

None: 0 features ended "not done". P3-03 needed a second session (cause: harness bug). `03-P3-03.jsonl` line 253 reads: "Background tasks still running 10m after the last turn (subagent "Review milestone P3 diff"); stopping them."

## Harness behaviour

- **Lost review:** the session ended its turn with a background reviewer, although the coding prompt forbids that. That session cost $3.47, plus $0.14 for the entry resume, of $7.25 review spend. `04-P3-03` ran its reviewer in the foreground and passed, finding 1 Important and 2 Minor issues.
- **Entry resume:** it fired correctly and recorded an honest "not yet".
- **Step lint:** the one `review-small` line was expected, since the brief named the review as its own feature.
- **Other guards:** there were no repairs, red un-passes or limit waits. Session 03 had one Bash permission denial; I didn't trace its effect.
- **Verify:** it really checked the steps, with 32 evidence rows for 32 steps. It broke the three kept behaviours in a scratch copy, and each check failed. The full suite (1814/1814) ran once on the verified tree; the session's own `check.sh` call used that cached result.
- **Suite time:** P3-02 ran the full suite (692 s of a 20 min session), although the coding prompt asks for the fast tier. Its step list asks that "The suite is green", which probably caused this.
- **Feature-list wording:** sessions proposed four step corrections, such as greps that also match `desktop` or the kept file name `park-desk`. None cost a session.

## Proposed harness changes

1. **`review-subagent-bg-ceiling` (new):** have the driver set `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0` for sessions, leaving the session timeout as the bound. Also have `prompts/coding.md` say to run review subagents with `run_in_background: false`. Evidence: the lost `03-P3-03` session.
2. **`suite-time-budget` (proposed, seen 12):** have the initializer prompt and step lint keep a bare "the suite is green" out of feature steps, or word it as the fast tier. Evidence: P3-02's 692 s run. This run reads 0.3 full runs per coding session, above the 0.2 trigger; the backlog note says the three runs before its 2026-12-02 entry read 0.

I wrote both to `retro-proposals.json`.
