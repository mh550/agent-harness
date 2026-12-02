## Outcome
The run delivered. All 4 features (C1-01 to C1-04) passed on the first attempt, and C1 was verified and merged as PR #200. Total cost was $17.12 over 2.05 h wall, and 1.6 h of that was in sessions. Build cost $8.15, review $3.89, init $3.21 and verify $1.87. There were no repairs, no red un-passes, no verify failures and no limit waits. Cache hit rate was 96.5% and context peak was 157,841. Each coding session ran the fast tier once, as the prompt asks, and verify ran the full suite on the verified tree.
checks: +12 ~0 −0 (C1 +12 ~0 −0, budget 18)

## Non-passing features by cause
There are none: 4 of 4 pass, `causes` is null, and no feature was "not done".

## Harness behaviour
- **Guards:** none that gate fired. `merges: 1` was the C1 merge. The driver merged main into the lane branch before verify and cleared the suite cache so verify ran the full suite. That matches the design.
- **Review:** it ran on C1-04 only ("514 changed lines, at or over 0; opus"), costing $3.89. The "at or over 0" threshold looks like a review-everything setting, so review ran and cost money. I didn't check whether it found anything.
- **Notes:** two coding entries (C1-02, C1-04) were flagged for a project fact over 160 characters (175 and 193), so sessions don't seem to know the limit. Every coding session also recorded 1–2 "questions for Michael" (5 in total) on a clean run.
- **Time:** C1-03 took 28 min, the longest session. Verify took about 35 min (02:21 to 02:56), of which about 13 min was context building. The log doesn't show a wasted step.
- **Verify evidence:** I did not audit the evidence rows against steps. `verify-evidence-rows` is merged (PR #157), so I'm leaving that item alone.

## Proposed harness changes
1. **`verify-question-noise`** (proposed, seen 2, now 3). Give recorded questions a class of info or blocking, so needs cards only pile up for blocking ones. Evidence: 5 questions recorded across 4 passing features, with nothing blocked.
2. **`fact-length-cap-in-prompt`** (new). Put the 160-character project-fact limit in `prompts/coding.md`. The driver then wouldn't need to flag over-length facts after the session. Evidence: C1-02 (175 chars) and C1-04 (193 chars).

I wrote both proposals to `retro-proposals.json`.
