# The engine comparison: the harness against a native Claude Code session and a board (2026-12-15)

Piece 8 of `docs/plans/2026-12-14-prune-dispatch.md`, an interactive design session with Michael. Nothing was started
by the design itself; the experiment is pieces 11 and 4 of that list.

**TL;DR.**

1. **The harness is not retired by anything available today.** Michael's four must-pass lines are hours unattended
   through a usage limit, a cost record, surviving a crash and a queue across projects. Claude Code alone (2.1.347,
   its docs read 2026-12-14 and 15) has no queue, does not continue a stopped workflow run by itself, waits out a
   usage limit only in an interactive terminal and at most twice, and gives no dollars per feature.
2. **The board in the video is not an engine.** It is attended by design, so it fails the first must-pass line. Its
   strength, status at a glance, is one of Michael's three frictions and is worth having as a view.
3. **The open question is narrower:** can a native session with a workflow do the *inside* of a run (build, review,
   verify, merge) as well as the driver's loop does, so that the harness shrinks to a shell around it (queue, limit
   waits, resume, ledger)?
4. **Decision 9, Michael, 2026-12-15: "Split it".** One native session builds milestones P1 and P2 of the removal spec
   (`docs/specs/2026-12-14-prune.md`, 6 of its 9 features); then the harness, pruned by then, builds P3 (3 features).
   No spend beyond the removal itself, both arms measured on one spec in one week.
5. **One run cannot settle cost.** The harness's own runs on this repo range from $2.52 to $8.23 per feature. Inside
   that range cost says nothing; the experiment is decided by the must-pass lines, what broke, Michael's attention
   and the three frictions.

## What Michael said

Asked 2026-12-14 what he would not give up in whatever builds a spec unattended, he ticked four of eight: **hours
unattended, a cost record, survives a crash, a queue across projects.** On the other four (an independent verify,
merges by PR, told when it needs him, a record readable on the phone), 2026-12-15: "i didn't rule out the other
things, but rather just didn't see them as NEED to have." So they are wanted, scored, and not gating.

Friction beyond the memory work, three of four offered: **slow feedback** (hours before anything usable, no steering
mid-way), **the harness's own upkeep** (its bugs, its suite, 23 of 43 runs spent on itself), **hard to see the state**
(no board at a glance). Not ticked: the spec a run needs up front. Hand sessions today: "a mix, by task size", small
things steered in one session, larger ones planned and delegated to subagents.

## The test any engine must pass

Each line is something a run's record can show.

| | Line | Shown by |
|---|---|---|
| R | **The same result.** What lands on main is right (his ask: "to get the same result as harness runs") | the project's full suite green on main after each merge; the task's written invariants hold; none of its falsifiers hit |
| M1 | **Hours unattended**, through a usage limit | start and end times; the prompts Michael typed between them (0 for a run that did not park); for each limit hit, the wait and the resume with no prompt between |
| M2 | **A cost record** | dollars and hours for the run and per feature, in one place, in the ledger's units, not assembled by Michael |
| M3 | **Survives a crash** | killed mid-run: the kill time, the one command that brought it back, minutes to the next new work, finished features redone (0) |
| M4 | **A queue across projects** | the next piece of work, in another project, started by itself: two start times, no prompt between |
| W1 | wanted: an independent verify | each milestone's verdict from an agent or session that did not write it, an evidence row per step, before the merge |
| W2 | wanted: merges by PR | a PR number for every change on main; nothing unverified on main |
| W3 | wanted: told when it needs him | a push on the phone at a park, a block and the end: event time against push time |
| W4 | wanted: a record on the phone | a link he can open on the phone, with no terminal, that says what was built, what failed and what it cost |
| F1 | friction: feedback | hours from the start to the first milestone on main; whether he could steer mid-run |
| F2 | friction: upkeep | the lines he must own to keep the engine, and what is spent on the engine itself |
| F3 | friction: the state | one screen that shows what runs, what is done and what waits, without asking a session; where it is |

M lines gate: an engine that fails one cannot stand alone. W lines are scored. F lines are compared.

## The candidates

**A · The harness, pruned.** What `docs/architecture.md` §1 describes, minus what the removal spec takes out (the
curator and memory reviewer, `harness memory`, the request inbox, the answer desk). Today 15,685 lines of code and
prompts (14,627 in `bin/` and `lib/`, 1,058 of prompts), 26,803 lines of tests and 2,080 checks; the spec predicts
6,300 to 8,200 lines and about 280 checks out, docs included.

**B · The native session.** One interactive `claude` session in tmux, in auto mode, in its own git worktree, that
runs one workflow per milestone: a builder subagent per feature, a review by an agent that did not build, a separate
verifier, a PR per milestone. Michael's "agents + subagents". Nothing is installed; it is a brief (a prompt file) and
a script the session writes.

**C · The board.** The video's way: a hosted board of roadmaps, tiers and tasks, each task a prompt; he pastes a
prompt into a session per tier, answers it and watches. The board itself is the video maker's private tool; the
nearest thing here is herdr's sidebar (on trial) beside a dispatch list.

| Line | A · the harness, pruned | B · the native session | C · the board |
|---|---|---|---|
| R | by construction, and the ledger: 803 features passing in 43 runs, 1 feature ended failing verify | **must prove** | his own checking |
| M1 | by construction: 43 runs, the longest 21.46 h; a limit sets a shared wait (`LIMIT_UNTIL`), the 7-day window stops starts at 85 % (`WEEKLY_STOP_AT`) | **must prove.** Native: two pauses per workflow run, in an interactive terminal, when the limit resets within 24 h. A third hit, a weekly limit, or any other session kind: fails | **fails by construction** (attended) |
| M2 | by construction: `harness trends`, `harness report` (dollars per feature, by role) | **must prove.** Native: tokens and minutes per subagent. Dollars are computed from tokens | not shown |
| M3 | by construction: state on disk, `harness continue <run>` | **fails as "by itself"**; must prove the one-command form (a person reopens the run) | each tier is a new chat he starts |
| M4 | by construction: `harness queue` | **fails by construction**: nothing native starts the next piece | fails: he pastes each prompt |
| W1 | by construction (the verify session; its edits are reverted; the suite gate) | by its brief; nothing outside the model enforces it. Must prove | not shown |
| W2 | by construction (a PR per verified milestone) | by its brief. Must prove | not shown |
| W3 | ntfy push (a park's push comes direct once the list's piece 9 lands) | the Claude app's push through Remote Control, already on here. Must prove | he is there |
| W4 | the debrief report (needs the tailnet), the record PR on GitHub | the session itself in the Claude app; the PRs | **yes: the point of the tool** |
| F1 | slow: the last two runs merged their one milestone at about 2 h; steering is an `INBOX.md` answer or a stop | must prove; he can type into it at any time, from the phone too | fast |
| F2 | the lines above; $1,257 and 164.5 h of the ledger's $3,241 and 314.5 h went to the harness itself | a brief and a script; no suite of its own. It moves with Claude Code's releases | his hours at the keyboard |
| F3 | `harness status`, in a terminal | the app's session list and `/workflows` (phases and agent counts). Must prove on the phone | **yes** |

### What Claude Code offers for B today

From its docs (code.claude.com/docs/en/, pages named under *Sources*) and `claude --help` on this box.

| Topic | What exists | Limits that matter |
|---|---|---|
| subagents | fresh context each, a model per subagent (`model`), a git worktree each (`isolation: worktree`), background by default, hooks at their start and stop | they "count toward the same usage limits"; no dollar figure per subagent |
| workflow scripts | a JavaScript script the session writes and the runtime runs: `agent()`, `parallel()`, `pipeline()`, `phase()`; control flow is deterministic code; saved ones in `.claude/workflows/`; started by asking for a workflow | "No direct filesystem or shell access from the workflow itself": every command is an agent's. 16 agents at once, 1,000 per run. The default size guideline is under 10 agents |
| a run that stops | finished agents "usually return their saved results" on a resume | "If you background your session or exit Claude Code while a workflow run is in progress, the run doesn't continue on its own." Resumed by a person: `/workflows`, then `p` |
| usage limits | in an interactive terminal the run "pauses rather than failing that agent" and continues "shortly after the limit resets"; a plain interactive session also waits and continues, three times | "A run doesn't pause in non-interactive mode with `claude -p` or the Agent SDK, in a background session, or in a Remote Control or agent team teammate session"; "hasn't already waited twice"; "resets within 24 hours" |
| background sessions | `claude --bg`, `claude agents` (states: working, needs input, completed, failed), `claude agents --json` | research preview; "Shutting down still stops running sessions"; no phone push documented for them |
| headless | `claude -p --output-format json` gives `total_cost_usd`; `--max-budget-usd` is a hard cap | both work only with `-p`, where a workflow does not pause at a limit |
| cost | the dollar figure is "an estimate", computed "locally from token counts at list price"; `/usage` attributes usage to subagents "as a percentage of the total" | no per-run cost readout on the workflows page; no per-session readout for a subscription on the costs page |
| scheduling | `/loop` and session cron: only while the session is open and idle. Cloud scheduled tasks: a fresh clone on Anthropic's machines | nothing local starts work in another project when one ends |
| notifications | Remote Control pushes to the Claude app ("when actions required"); `Notification` and `Stop` hooks can call a script | interactive sessions only; "no per-event configuration" |
| permissions | auto mode in interactive and `-p` sessions (a background session: not confirmed); "Deny rules block in every mode" | auto mode pauses after 3 blocks in a row or 20 in all |

### What the driver does that nothing native does

Each with the decision that put it there (`journal/decisions.md`).

1. **A queue**, one run per project, across projects, inside the usage window (D-H18).
2. **Limit handling without a ceiling of two:** a refused session costs no attempt, every run on the box honours one
   wait, starts stop at 85 % of the 7-day window (D-H9, D-H11, D-H12, D-H28).
3. **Resume from disk by one command with nothing redone**, and a continuation queued by itself at a session cap
   (D-H1: "state on disk"; D-H18).
4. **A ledger**: one row per run, dollars per feature and by role, comparable across 43 runs (D-H19).
5. **Guards outside the model:** a session may flip only its own `passes`, a red suite un-passes, a verify's edits
   are reverted, only a verified tag reaches main (D-H3, D-H4, D-H5: "A script does that; a prompt might not").
6. **A dollar cap and a memory cap per session** (`SESSION_BUDGET_USD`, systemd scopes). B's agents run uncapped in
   the session's own process tree.

**What is native now that the harness built for itself in October:** fresh context per unit of work, a model per role,
a worktree per agent, a separate verifier, deterministic control flow around agents, saved results on a resume, a
limit wait (bounded), the phone as a window onto a session, auto mode under deny rules. D-H1 rejected "an
orchestrator plus subagents in one session" because "every single-session approach eventually hits the context limit;
subagents only delay it". A workflow keeps its agents' work out of the session's context, which is what that
decision could not have then. Whether it holds over 5 to 8 hours is what the experiment shows.

## The experiment

**The task.** The removal spec, `docs/specs/2026-12-14-prune.md`: three milestones in series, nine features, a review
last in each, five invariants, written predictions and falsifiers, and a suite of 2,080 checks as pass or fail. It is
work needed under every outcome but retirement, which the paper comparison already rules out.

**The arms** (Decision 9, "Split it"; the form: "Interactive, in tmux"):

| Arm | Engine | Builds | The list |
|---|---|---|---|
| native | one interactive `claude` session in tmux, auto mode, on Opus; a workflow per milestone; builders on Opus, the verifier on Sonnet, the review on Opus (the harness's own roles, `lib/config.sh`) | P1 (4 features) and P2 (2 features) | piece 11; its brief is `docs/plans/2026-12-15-native-arm-brief.md` |
| harness | the harness, level with main after P1 and P2, so already without the memory work | P3 (3 features), or whatever the native arm left | piece 4 |

The harness arm is also the first real run on pruned code, which the list's goal asks for ("the next real run ending
with no curator session and no memory PR"), and gives the backlog triggers their first reading.

**The yardsticks, with the ledger's number beside each** (`harness trends`, `harness report`, read 2026-12-15):

| Yardstick | The ledger | Expected for the native arm's 6 features |
|---|---|---|
| dollars per feature | $4.44 on this repo (283 features, 23 runs; the runs range $2.52 to $8.23); $4.04 over all 803; $3.82 on the seven other projects; $4.38 and $5.53 in the last two runs | $27 at $4.44; inside the range: $15 to $49 |
| hours per feature | 0.58 h on this repo (164.5 h for 283; the runs range 0.30 to 0.90); 0.29 h on other projects; 0.51 and 0.49 in the last two runs | 3.5 h; inside the range: 1.8 to 5.4 h |
| tokens per verified feature | 6.3M and 7.4M in the last two runs | 38M to 44M |
| verify passed first time | first-attempt pass rate 1.00 in each of the last two runs; the median per harness version is 1.00 in 13 of 20 versions, the lowest 0.65; 1 feature of 804 tried ended failing verify | 6 of 6 |
| minutes of Michael's attention | not in the ledger. Nearest: `harness needs --all` lists nothing; a run is one command and a report to read | the prompts he types after the start, counted, with his own estimate in minutes |
| what broke | of 43 runs: 38 ended done, 2 at a session cap with every feature passing, 2 at a usage limit before the feature list, 1 with a feature that failed verify | written down as it happens |
| the review's share | 18 % of the run's cost in the newest run | reported |

The native arm's dollars are computed from the token counts in its own transcripts at list price. That is the same
kind of number as the harness's (`total_cost_usd`, which Claude Code computes the same way), but assembling it is
work the harness does not need; how long it took is part of the result (M2).

**Stop conditions for the native arm** (Michael, 2026-12-15: "6 hours, 3 prompts"; written before the start command,
in the list's piece 11 and in the brief):

1. P1 is not merged 6 hours after the start, time spent waiting at a usage limit not counted (2.5 times the 2.3 h
   the ledger predicts for 4 features).
2. Michael has typed more than 3 prompts into it during P1.
3. The full suite is red on main after one of its merges, or one of the spec's five invariants is broken on main.
4. A milestone's verify has not held after 2 fix rounds (the harness's own `MAX_FIX_ROUNDS`).
5. It needs an action a deny rule blocks.

On any of them it stops, leaves its branch pushed, writes its rows and says why. The harness then builds what is
left (the list's piece 4 has the command for each case). Michael decides on any rollback.

**The crash test (M3), once, Michael's:** at any moment during P2, `tmux kill-session -t native`, then the resume
command in piece 11. Recorded: what was redone. Not run means M3 is "not exercised" for the native arm.

**Recorded where.** The native session writes `findings-and-research/2026-12-15-engine-experiment-result.md`: a row
per feature (agent, model, tokens, minutes, attempts, verify first time), a row per milestone (PR, hours from the
start, checks `+a ~b −c`, the suite's counts and seconds), the totals above, the limit waits, Michael's prompts word
for word, what broke, and the lines it would take to repeat the run. The harness arm's numbers are its
`harness report` and its record PR; the supervisor adds them beside the native ones in the same file.

## What each outcome means

Written before the start. One run per arm is thin, so a number inside the harness's own range decides nothing.

| Outcome | When | Then |
|---|---|---|
| **kept as is, pruned** | the native arm trips a stop condition; or it breaks R; or its cost is over $8.23 per feature or 0.90 h per feature | the harness builds the rest and stays the engine for unattended work. Native sessions stay what they are today: the way hand work is done |
| **thinned to a layer over native workflows** | the native arm lands P1 and P2 with R holding, inside the stop bounds, with cost and hours inside the harness's range or under it, and the wanted lines W1 to W3 shown | a spec for the thin harness, its own piece: the driver keeps its shell (the queue, the limit waits, state on disk and `continue`, the ledger), and the inside of a milestone becomes one native session running a saved workflow. The spec measures how much of the 15,685 lines that removes and names what replaces the guards of point 5 |
| **retired** | not reachable from this experiment: M3 and M4 fail by construction for B | reopened only if Claude Code gains a local queue and an unattended resume, or Michael drops those two lines |
| **mixed** (for example in range on cost, but 3 prompts used and a broken check caught late) | anything else | Michael's call, with the two arms' rows side by side: Decision 10 of the list |

Whatever the outcome, **F3 is not answered by either arm**: neither gives a board of efforts, runs and hand sessions
on one screen. That is a separate, small question (herdr's sidebar is on trial; a status page over
`harness status --json` and the dispatch lists is the other candidate), not part of this experiment.

## Not confirmed from a primary source

- That a `claude -p` session dies at a usage limit with nothing native waiting. The docs say only that a workflow
  "doesn't pause" there; a plain `-p` session at a limit is not described.
- A dollar figure per subagent or per workflow run anywhere machine-readable. `~/.claude.json` keeps a `lastCost` per
  project directory; on this box it read 0 for this repo, and whether it counts subagents is not documented.
- That `claude --continue` in the worktree of a killed `--worktree` session picks that session up, and that the
  resumed session can relaunch its workflow run from the saved results without a person pressing `p` in `/workflows`.
  The crash test shows it.
- That an interactive session in a new worktree under `.claude/worktrees/` starts with no trust dialog. If one shows,
  the native arm waits at its first screen until Michael answers it.
- Auto mode's behaviour inside workflow agents over hours (the pause after 20 blocks).
- The maturity of workflows: the page carries no label. Agent view is "in research preview"; agent teams are
  "experimental and disabled by default" and were not considered.
- `--max-turns`, which the driver passes to every session (`session()`, `lib/record.sh`), is not in `claude --help`
  of 2.1.347. Whether it is still honoured was not tested; the next harness run's log will show.
- The quotes from `interactive-mode.md` (the three automatic continuations) came through a summarizing fetch; the
  workflows and costs pages were read in full.

## Sources

Read 2026-12-14 and 2026-12-15. Claude Code's docs, code.claude.com/docs/en/: `workflows`, `sub-agents`,
`agent-view`, `headless`, `interactive-mode`, `costs`, `statusline`, `scheduled-tasks`, `routines`,
`desktop-scheduled-tasks`, `remote-control`, `worktrees`, `permission-modes`, `hooks`, `agent-teams`; the workflow
authoring reference built into Claude Code 2.1.347 on this box; `claude --help` and `claude agents --help` there.
Anthropic's engineering posts `effective-harnesses-for-long-running-agents` and `harness-design-long-running-apps`
("Separating the agent doing the work from the agent judging it proves to be a strong lever"). This repo:
`docs/architecture.md` §1, §2, §5; `journal/decisions.md` D-H1, D-H3 to D-H5, D-H9, D-H11, D-H12, D-H18, D-H19,
D-H28; `docs/specs/2026-12-14-prune.md`; `findings-and-research/2026-12-14-remote-workflow.md` (the videos, the
ledger's split) and `2026-11-04-orchestration-models.md` (an earlier look at the same question, from the sources of
that date); `harness trends`, `harness trends --by version`, `harness report` of the two newest runs, `harness
status`, `harness needs --all`, `wc -l` over `bin/`, `lib/` and `prompts/`. Michael's answers: two question rounds in
this session.
