# Debrief · 2026-12-16 03:46

_runs since 2026-12-02 17:55:55: agent-harness-2026-12-16 · claude-sonnet-5-5, $0.3298476 · context: /home/mh550/.local/state/harness/debrief/2026-12-16-034610/context.md_

## Headline
agent-harness P3 merged into main (PR #233): request inbox and desk removed, 3/3 passing. Nothing blocked.
Spend $19.16; usage window open (5h 37%, 7-day 25%).

## Runs
### agent-harness-2026-12-16 (agent-harness) · done
- 3/3 features passing. P3 verified and merged; record in PR #234.
- Tests 1882 → 1814 (checks +1 ~7 −69). $19.16, 1.79 h.
- Review found 1 Important and 2 Minor, all fixed. The deleted inbox check file held the only checks of three kept behaviours; they are covered again.
- Retro: the first review session ($3.47) was lost when its background reviewer was stopped at the 10-minute wait. P3-02 also spent 692 s of 20 min on the full suite.

## Needs Michael
From the prune spec's "After the run" (`docs/specs/2026-12-14-prune.md`):
- **Disable the request inbox's units:**
  ```
  systemctl --user disable --now harness-requests.path harness-requests.service
  rm -f ~/.config/systemd/user/harness-requests.{path,service}
  systemctl --user daemon-reload
  ```
- **Update your user `CLAUDE.md`:** install `templates/user/CLAUDE.md` into `~/.claude/CLAUDE.md`. The installed copy still says "Michael, the queue or a desk". (P3-03, `progress.md` discovery)
- **Desk session, if one is open:** `tmux kill-session -t h-desk`
- **Config, when you like:** delete `MEMORY_POLICY`, `CURATOR_MODEL`, `MEMORY_REVIEW_MODEL`, `EVENT_V2`, `DESK` and `DESK_MODEL` from `~/.config/harness/config.sh`. Keep `EVENT_URL` and `DESK_URL`.
- **Optional:** delete the `harness-memory/*` and `harness-rules/*` branches on origin, or leave them as history.

## For the next interactive session
- **Conflicts and held merges:** none.
- **Follow-ups from the spec:**
  - Piece 5, in n8n-home: retire the memory card and phone request-path workflows, then run one debrief by hand to check it reaches your phone.
  - Piece 7: cut the read-only mode spec's verb table to the verbs that remain.

**Open `proposed` backlog items, most seen first:**
- `suite-time-budget`, 13 runs, raised again today: cap or warn on session suite runs. Its trigger is not due (1 of 3 runs above 0.2).
- `verify-question-noise`, 4: separate informational questions from blocking ones.
- Seen once:
  - `review-subagent-bg-ceiling` (new today): set `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0` and run reviews in the foreground.
  - `fact-length-cap-in-prompt`: tell sessions the 160-character limit.
  - `memlint-before-session-end`: run memlint before a session ends.
  - `session-entry-write-guard`: tell sessions which files are driver-only.
  - `step-contradiction-lint`: flag self-contradicting steps at init.
  - `record-push-retry-noise`: collapse repeated push-failure log lines.
- Not yet seen in a run:
  - `no-retry-on-denial`
  - `base-branch-runs-reverted`
  - `restrict-merge-tree-base`
  - `slot-copy-overwritten-on-merge`
  - `cli-verbiage-and-syntax`
  - `rename-to-orchestrator`
  - `git-provider-migration`
  - `rebase-pending-card`
  - `review-model-knob`
  - `gc-says-kept`
  - `needs-close-after-record`
  - `fix-triage`
