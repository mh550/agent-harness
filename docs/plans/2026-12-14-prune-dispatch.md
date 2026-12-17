# Prune the harness: dispatch list (2026-12-14)

**Goal.** Michael has dropped the harness's self-improving memory work (2026-12-14: "the memory work was just adding
friction"). Today its code still runs at every run's end, and the repo carries it alongside two n8n paths that never
fired and about 68,800 lines of finished plans, specs and raw measurement dumps. When this effort is done, the harness
does what it did before the memory work, minus what was never used: no curator, no memory reviewer, no memory PRs, no
`harness memory`, no request inbox, no answer desk; the docs describe the system as it is; n8n-home keeps only the
debrief path that has real use. Shown by: the full suite green on main with the removed checks each named for removed
behaviour, `docs/architecture.md` and `README.md` with no section about removed parts, and the next real run ending
with no curator session and no memory PR.

**Released, 2026-12-15.** The engine comparison (piece 8) ended with Decision 9: the removal spec is built in two
arms, measured side by side. The native arm (piece 11: one Claude Code session with a workflow per milestone) builds
P1 and P2; then the harness arm (piece 4) builds P3. What becomes of the harness afterwards is Decision 10.

**Was held, 2026-12-14.** The removal run (piece 4) and everything behind it waited on the engine comparison (piece 8):
Michael wants the harness weighed against lighter ways of getting the same result before more is spent on it. The
curator is off (piece 1), so waiting spends nothing.

**Sources.**
- Three read-only inventories (2026-12-14, this effort's planning session): the code's removal map, the docs'
  classification and n8n-home's harness parts. Their findings are in the spec and in the pieces below.
- `docs/specs/2026-12-14-prune.md`: the removal run's spec (piece 3 writes it).
- `docs/plans/2026-12-02-backlog-triggers-dispatch.md`: the effort before this one. Its two open rows moved here
  (pieces 4 and 7); it is closed.

**Start the supervisor** (after a piece ends, or any time to see where things stand):

```bash
cd ~/projects/agent-harness && claude /supervise
```

With no list named, the supervise skill picks the one dispatch list in `docs/plans/` with unfinished rows: this one.
A one-word alias, if wanted, goes in `~/.bashrc`: `alias sup='claude /supervise'`.

## Status

| # | piece | kind | needs | status | result |
|---|---|---|---|---|---|
| 1 | switch the curator off: `MEMORY_POLICY=off` and no `EVENT_V2` in Michael's config, so no run spends on memory from now | Michael | – | done 2026-12-14 | Michael's paste: `MEMORY_POLICY=off` on lines 30 and 31 of his config (the append ran twice; harmless, the last wins), no `EVENT_V2` line: held |
| 2 | the docs prune: delete the finished and abandoned plans and specs and the raw findings dumps (about 490 files, 68,800 lines), docs only | the supervisor, in its planning session | – | done 2026-12-14 | this list's PR: 490 files and 68,791 lines removed (92 plans, 29 specs, 369 raw findings files), two citations in `docs/architecture.md` fixed; no code, prompt or test reads a deleted file (`git grep` of each name); the fast tier 1,189 of 1,189 in 2 min 14 s |
| 3 | the removal spec: one harness run, three milestones in series (the memory work out · project facts without a curator · the request inbox and the desk out), defaults from Decisions 1 to 3 | `claude` session, delegated by the supervisor, docs only | – | done 2026-12-14 | PR #217 (`docs/specs/2026-12-14-prune.md`, 561 lines): three milestones, 9 features, a review last in each; every default names its Decision; five invariants (no kept behaviour loses its check, RAM untouched, no ledger file or origin branch touched, old records readable, removed whole); Predictions with a before column (2,080 names in `check-names.txt`, about 1,800 after; fast tier 1,189 checks in 134 s); falsifiers. Its estimate for the run: $45 to $75, 5 to 8 h |
| 3b | the remote workflow and the three decisions: Michael's way of working on this box from his laptop and phone chosen first (ssh drops, no dictation, awkward images; herdr and other options researched), then Decisions 1 to 3 answered in its light and the spec amended to match | interactive `claude` session (handoff `docs/plans/2026-12-14-prune-handoff.md`) | – | done 2026-12-14 | `findings-and-research/2026-12-14-remote-workflow.md` on main (herdr, Remote Control and the other terminal and Claude Code options compared; the two videos Michael brought; the ledger's split of spend). Chosen: Remote Control for the phone, dictation and images; herdr on trial for a week for hand sessions; tmux unchanged under the harness. Decisions 1 to 3 answered as the spec's defaults, so the spec is unchanged; the run's brief now says decided, not default. The removal run held (Decision 7); pieces 3c, 8, 9 and 10 added |
| 3c | Michael's remote setup: the ssh config and Windows Terminal profile, the tmux lines, one standing Remote Control server with `DESK_URL` pointed at it, and herdr installed on the box and the laptop for a one-week trial | Michael | – | given 2026-12-14 | – |
| 4 | the harness arm of the removal (Decision 9): the harness builds P3 of the spec, and whatever the native arm (11) left unbuilt; at its end, also the backlog triggers' first real reading (moved from that list's row 3) | harness run | the spec (3) merged; the docs prune (2) merged; piece 1 done; the remote workflow session (3b) ended with Decisions 1 to 3 answered; **the native arm (11) ended, with P1 and P2 on main or stopped by a stop condition**; the live checkout level with origin (`harness sync`); no run of this repo alive | done 2026-12-16 | run `agent-harness-2026-12-16` (3/3, 01:58 to 03:45): P3 merged by PR #233, the record by PR #234. The supervisor's checks on `46fc7677`: the full suite 1,814 of 1,814 in 683.8 s (704.5 s before P3); all 69 removed check names read, each of the request inbox or the desk, 7 replaced by their kept half, 1 added (budget 1); −1,348 lines net against −1,200 to −1,600: held; 1,813 names left against about 1,800, 1,026 fast against about 1,030: held; no RAM setting, ledger file, `CLAUDE.md` line or event file changed; no curator session and no Memory row; record PR only: held. The backlog triggers' first real reading: `suite-time-budget` 1 of 3 met and `fix-triage` thin, neither due: held. $19.16 and 1.79 h, $6.39 and 0.60 h per feature: inside this repo's range ($2.52 to $8.23, 0.30 to 0.90 h), over its average ($4.44, 0.58 h). The debrief after it reached Michael's phone at 03:47 (his word, 2026-12-17): the kept n8n path held |
| 5 | n8n-home's half: remove what Decision 1 (b) drops (the memory card, workflow 42; the phone card, workflows 40 and 41, with its request path), under n8n-home's live-change protocol | `claude` session in `~/projects/n8n-home` | the removal run (4) merged, so the harness no longer sends what n8n stops taking; the park push (9) merged, so a park still reaches the phone once the card is gone | not started | – |
| 6 | Michael's undo steps for what the run removed: disable the request inbox's installed units; drop `DESK=` and other removed settings from his config; two lines of his user file; level the live checkout | Michael | the removal run (4) merged | done 2026-12-17 | Michael's paste: both units disabled and their links removed (the one error, `Unit … not loaded`, came from `--now` after `disable` had unloaded the linked unit: harmless, both `inactive`); the config `grep` printed 0; lines 31 and 37 of `~/.claude/CLAUDE.md` read right (the supervisor); `harness sync`: pulled 33, pushed 2 ledger commits, main at `378be705`, the live checkout level with origin: held |
| 7 | the read-only mode of the CLI (moved from the backlog triggers list, row 4): its spec's verb table cut to the verbs that remain, then built | harness run | the removal run (4) merged | moved into piece 12 (2026-12-17) | it is the engine test's task: both engines build it from one commit |
| 8 | the engine comparison: what a run must deliver written as a test, the candidates (the harness pruned · one Claude Code session with a scripted workflow of subagents · a board with attended sessions in panes) described, and one experiment designed on a real task with the ledger's yardsticks and its stop conditions | interactive `claude` session (handoff `docs/plans/2026-12-14-engine-comparison-handoff.md`) | – | done 2026-12-15 | `findings-and-research/2026-12-15-engine-comparison.md` on main: the test (4 must-pass lines from Michael's answers: hours unattended, a cost record, survives a crash, a queue across projects; 4 wanted; 3 frictions), the three candidates against it from Claude Code's own docs, the experiment. Found: a native session alone fails the queue and the unattended resume by construction, and the board is attended, so the harness is not retired; open is whether a native workflow can do the inside of a run. Decision 9 answered (split); piece 11 and Decision 10 added |
| 9 | the park push: a park, a needs-Michael and a blocked notification go straight from the harness to ntfy with the "Answer with Claude" link; only the debrief is still sent to n8n first | built by the harness, unless Decision 10 is answered first and names another engine (a small spec first) | both arms of the removal (11 and 4) ended: they change the same files | not started | ready once piece 6 is done: a hand session with Decision 14's fix as its second PR (Decisions 13 (a), 14 (a)) |
| 10 | a session's environment carries no `HERDR_*` variable, as it carries no `TMUX` | built by the harness, unless Decision 10 is answered first and names another engine | the herdr trial (3c) ended with herdr kept (Decision 8); both arms of the removal (11 and 4) ended | not started | – |
| 11 | the native arm of the engine experiment: one interactive Claude Code session in tmux, in auto mode, with a workflow per milestone (a builder per feature, a review, a separate verifier, a PR per milestone), builds P1 and P2 of the removal spec and writes its own record | `claude` session in tmux, started by Michael (brief `docs/plans/2026-12-15-native-arm-brief.md`) | the engine comparison (8) on main; no run of this repo alive; the 5-hour usage window fresh | done 2026-12-15 | P1 merged by PR #228 at 14:53 and P2 by PR #229 at 15:28, the record by PR #230 (`findings-and-research/2026-12-15-engine-experiment-result.md`). $19.65 for 6 features, $3.27 each, against $4.44 and a range of $2.52 to $8.23: held; 1.60 h, 0.27 h per feature, against 0.58 h: held; 1 prompt of 3; no stop condition tripped after the relaunch. The supervisor's checks on `c31331c9` and after: the full suite 1882 of 1882 in 702.6 s; all 212 removed lines of `check-names.txt` read, each of removed behaviour or replaced by its kept half; no RAM setting, ledger file or `CLAUDE.md` line changed; the memory work's names left only in inert test settings and one quoted fact; the prices are Anthropic's list prices. Not shown: the crash test (not run), a usage limit (none hit), a push to the phone (Michael, 2026-12-16: "I don't believe I got the" notification, "but I'm not sure"). Before: relaunched 13:52:36 on 2026-12-15 by the supervisor at Michael's word (Decision 11 (a)), with settings for that session only so nothing waits for a person; the P1 workflow started with no prompt; P1's 6 hours end at 19:52:36, usage-limit waits not counted; prompts used: 1 of 3. The first start, 01:42, stood at the workflow approval prompt from 01:56 and built nothing. Before: its start is set for 01:42 on 2026-12-15, just after Michael's 5-hour window resets at 01:40 (first set for 05:50, moved at his word), by the engine comparison session at his ask, in tmux session `native` (`tmux kill-session -t native` before then cancels it) |
| 12 | the engine test: the bash harness and a native orchestrator session each build the read-only mode from the same commit, one after the other; a blind review compares their work; each is killed once mid-run (block 12, four steps 12a to 12d) | hand session (12a), harness run (12b), orchestrator session (12c), review session (12d) | the park push (9) merged; Michael's undo steps (6) done; no run of this repo alive | not started | – |

<!-- status: not started · given <date> · running · ended short: <why> · missed: <what> · done · dropped -->

## Decisions (Michael's)

1. **Decided 2026-12-14: (b)** (Michael picked "(b) Keep only the debrief path": the memory card, the phone card and
   the request inbox go; the debrief → desk report → ntfy path stays. In the light of his workflow: the phone answers
   a run by talking to a Remote Control session, which is what he asked for, "simple answers from me in text form for
   an LLM to parse … and maybe allow a quick back-and-forth", not by a form. It adds piece 9.) · As asked: Which n8n parts stay? Of everything n8n-home built for the harness, only one path ever ran: a debrief
   event to the intake (workflow 10), a desk report (workflow 20) and an ntfy push, three times, the newest on
   2026-12-02. The memory card (workflow 42), the phone card (workflows 40 and 41) and the request inbox never fired
   once (no file under `/srv/n8n/files/cards/`). · waits on it: the run's third milestone (P3) and piece 5 · options:
   (a) drop only the memory card and its v2 event; (b) also drop the never-used phone card and request inbox, keep the
   debrief → desk report → ntfy path; (c) drop the whole event path: the harness posts to ntfy directly again, and
   n8n-home runs no workflow for the harness · recommended: **(b)**. It keeps the one path with real use (and an
   n8n piece for the portfolio), and removes everything that never ran.
2. **Decided 2026-12-14: (a)** (Michael picked "(a) Remove it": the same conversation is reached without it, by the
   park push's "Answer with Claude" link (`DESK_URL`), a standing Remote Control server and the harness-answer skill,
   all kept by the spec.) · As asked: Does the answer desk stay? With `DESK=1` in your config, a Remote Control Claude session opens to brief
   you whenever a run needs you (`lib/desk.sh`, built 2026-10-19). The default is off, and no record shows it in use.
   · waits on it: P3 · options: (a) remove it; (b) keep it · recommended: **(a)**, unless your config has `DESK=1` and
   you use it.
3. **Decided 2026-12-14: (a)** (Michael picked "(a) The coding session"; his remote workflow does not change this
   one.) · As asked: Who writes a project fact into `CLAUDE.md` once the curator is gone? Today a coding session may not
   edit `## Gotchas` (the one-writer rule of 2026-11-07); the curator was the only writer. · waits on it: P2 · options:
   (a) back to the rule before 2026-11-07: a session adds its one Gotchas line itself, and the cap check (memlint: 120
   lines, 15 Gotchas) stays at each run's start; (b) no automatic writer: facts stay in the run's journal, and you add
   a Gotchas line by hand when you want one; memlint's lint goes · recommended: **(a)**: it costs nothing per run and
   keeps a fact found once from being found again.
4. **Decided 2026-12-14** · The memory work is dropped, removed whole and not reverted commit by commit (Michael: "the
   memory work was just adding friction"). Reverting only the recurrence measure (PR #200) conflicts in `README.md`
   and leaves about 57 commits of curator and reviewer code in place.
5. **Decided 2026-12-14 (default, Michael may overrule)** · Kept: the journal whole (iterations, sessions, evidence,
   learning), the findings write-ups, the general memory research (`Agent Memory Field Guide.md`, `Agent Memory,
   Mapped`), every decision file (memory ones marked abandoned in place), `harness eval` and `evals/`, the
   every-project testing design, the retro, the retro backlog and its triggers, and the debrief.
6. **Decided 2026-12-14** · The remote workflow (Michael picked "Trial herdr for a week"; before it: "I really like
   herdr's UI: multiple terminals per tab, different spaces"). Three layers: Remote Control (claude.ai/code on the
   laptop, the Claude app on the phone) for answering, dictation and images; herdr on a one-week trial as the
   laptop's terminal for the sessions he drives by hand, with ssh and tmux made robust as the fallback; tmux
   unchanged under the harness, which cannot move into herdr (the findings file, *herdr*). His steps: piece 3c.
7. **Decided 2026-12-14** · The removal run is held for the engine comparison (Michael picked "Hold it for the
   comparison"). His words: "I want runs to stay unattended, with our current solution, but also to explore
   alternative ways of working. I've already been considering just using agents + subagents to get the same result
   as harness runs, so I want to compare an approach like that, or like the youtube video, against the existing
   solution. I want to be critical about the overall goals of what we've built and be ruthlessly efficient in
   exploring and evaluating new & potentially better solutions." What he was shown: of the ledger's 43 runs, 23
   (283 features, $1,257, 164.5 h) were the harness building itself, every run since 2026-10-25 among them; the
   other 20 built 520 features on seven projects for $1,985.
8. **Open** · Is herdr kept after its week? · waits on it: piece 10 · how it is judged (the findings file, step 4):
   text pasted into a Claude pane arrives; Ctrl+C does not close the client; the client is back by itself after a
   sleep; the sidebar shows a blocked session in the fullscreen interface; an image pasted on the laptop reaches the
   session; the server did not crash. Four or more of six and no lost work: keep it · else the fallback, already set
   up, is the terminal. Michael, 2026-12-17: "Unsure about herdr yet, but I'm leaning towards yes"; herdr is not
   installed on the box yet.
9. **Decided 2026-12-15: split** (Michael picked "Split it": a native Claude Code session builds P1 and P2, then
   the harness, pruned by then, builds P3; both arms measured on the one spec; if the native session trips a stop
   condition the harness builds what is left. The native form: "Interactive, in tmux". Its bounds: "6 hours, 3
   prompts". On the four things he had not ticked as must-haves, the verify, the PRs, the push and the phone record:
   "i didn't rule out the other things, but rather just didn't see them as NEED to have.") · As asked: Which engine
   builds the removal spec, and so the pieces behind it? · waits on it: pieces 4, 5, 6, 7, 9
   and 10 · options: (a) the harness, as piece 4's command has it; (b) the removal spec becomes the test task of
   the engine comparison, built the agents-and-subagents way and measured against the spec's predictions; (c) the
   comparison uses another task and the removal waits for its result · recommended: none yet; the engine
   comparison (8) ends with one. It brought a fourth option, the split, and recommended it.
10. **Open, waits on the engine test (piece 12)** · Michael, 2026-12-17: "I'm not quite sure on this yet. First of all,
    we haven't tested the harness vs the native claude code session side by side on the same tasks, reviewing their
    quality, speed, cost, etc. Second, we could also try a version of the orchestrator that is more aligned with the
    native session principles: maybe a long-running orchestrator session has instructions for types of subagents it can
    dispatch, hooks to enforce tests, etc-- without the bash harness needed at all, but using the principles from it."
    He would also consider rebuilding the orchestrator whole, after "a simple & efficient, yet good indicating test or
    two". Piece 12 is that test, with the orchestrator session he describes as its native side; its outcome rules
    (block 12) say which answer each result points to. · As first asked: What becomes of the harness after the experiment: kept as is (pruned), thinned to a shell over native
    workflows (the queue, the limit waits, resume from disk and the ledger stay; the inside of a milestone becomes
    one native session), or the call on a mixed result? · waits on it: pieces 7, 9 and 10 only if answered before
    they start; a spec for the thin harness if that is the answer · how it is judged: the outcome table of
    `findings-and-research/2026-12-15-engine-comparison.md`, written before the start (a stop condition tripped, the
    result wrong, or over $8.23 or 0.90 h per feature: kept; P1 and P2 landed right, inside the bounds and inside the
    harness's own range of $2.52 to $8.23 per feature, with the verify, the PRs and the push shown: thinned;
    retired is not reachable, a native session has no queue and no unattended resume) · read from:
    `findings-and-research/2026-12-15-engine-experiment-result.md` and the harness arm's `harness report`.
    Both arms have ended (2026-12-16; the rows side by side are in the result file): the native arm $3.27 and 0.27 h per
    feature, the harness arm $6.39 and 0.60 h. The outcome is **mixed**: the native arm was right, in its bounds and
    cheaper, but the push that tells Michael it needs him (W3) was not shown, its first start stood for 12 hours, and the
    crash test was not run. About $5.02 of the harness arm's $19.16 is the initializer and the retro, spread over only 3
    features, and $3.61 a review session that was lost · options: (a) kept as is, pruned, for unattended work, and native
    workflows for work Michael is around for; (b) thinned: a spec for a thin harness over native workflows; (c) decide
    after a second native trial that shows the push and a crash · recommended: **(a)**: a rebuild is more of the
    harness building itself, and nothing has shown the native form safe unattended.
11. **Decided 2026-12-15: (a)** (Michael: "(a) go on, but I want to ensure no other gaps & gates stop it this time, so
    let's ensure that's the case and then start it." The gaps found and closed: block 11, *The relaunch*.) · As asked:
    Does the native arm go on, with its 6 hours counted again? It stood from about 01:56 on 2026-12-15 at
    Claude Code's approval prompt for its first workflow, so stop condition 1 (P1 not merged 6 hours after the start)
    passed at 07:42 with no feature begun. The brief leaves out only time at a usage limit, so as written the
    condition is tripped. · waits on it: piece 11, then piece 4 (which of its commands) · options: (a) approve the
    prompt and count the 6 hours from the approval, with the wait recorded as a failed unattended start and the
    message that says so counted as prompt 1 of 3; (b) hold the condition as written: the session ends, and the
    harness builds the whole spec (piece 4's fallback command) · recommended: **(a)**. The wait says something about
    the setup (a first launch needs one approval) and nothing yet about the experiment's question, whether a native
    workflow can do the inside of a run. Claude Code's docs
    (`code.claude.com/docs/en/workflows`, *Approve the plan before it runs*): in auto mode "First launch only. Any
    **Yes** records consent in your user settings, and later launches start without prompting", so P2 should not stop
    there again. How to carry (a): block 11, *Going on after the approval prompt*.
12. **Decided 2026-12-16: (a)** (Michael: "yes, let's update those two. Just make the changes directly".) · As asked:
    Are two lines of this repo's `CLAUDE.md` brought up to date now? They are Michael's. Line 19 still lists
    `harness memory`, which is gone; the fact bullet under *Where things go* still says "a coding session's edit is
    reverted", which P2 ended. · waits on it: nothing strictly, but the harness arm's sessions (piece 4) read that file
    · options: (a) the supervisor lands the wording PRs #228 and #229 propose, as one PR; (b) Michael edits it himself;
    (c) after piece 4 · recommended: **(a)**, before piece 4 starts, so its sessions are not told two things.

13. **Decided 2026-12-17: (a)** (Michael: "Ok, got it. Let's do (a).") · As asked: Who builds the park push (piece 9): a hand session or a harness run? · waits on it: piece 9, then 5 · The
    list gave it to the harness, with a small spec first. It is one small change, and a run's fixed part (initializer,
    verify, retro) was $7.21 of the last run's $19.16 · options: (a) one `claude` session that writes the decision file
    and builds it in one PR (the command in block 9); (b) a spec session, then a harness run · recommended: **(a)**.
14. **Decided 2026-12-17: (a)** (Michael: "14a, yes.") · Asked again 2026-12-17 (Michael: "I'm unsure about this as well. Given the uncertainty I expressed about
    #10, consider this again. Explain more clearly which orchestrator to use.") Considered again: the fault is in the
    bash harness only. It runs each session headless (`claude -p`), and in that mode Claude Code stops a subagent still
    running in the background 10 minutes after the session's last turn; the orchestrator session is interactive, where
    that limit does not apply. The setting is real: Claude Code 2.1.351's own text says
    "CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0 to wait indefinitely". Whatever becomes of the harness, the engine test (12)
    runs it once more, and a review lost to a known bug would count against it as cost the fix removes. So (a) now
    means: the same hand session that builds the park push (9) makes the fix as a second PR, before the test; no
    harness run and no orchestrator session is used for it. Under (b) the harness runs the test with the fault, and the
    comparison names any review lost to it. Recommended: (a). · As first asked: Is the lost-review fault fixed now? In the harness arm's run a review session ended its turn with its
    reviewer still running in the background; the CLI stopped the reviewer after 10 minutes and the review was paid for
    twice ($3.61). The retro's fix (`review-subagent-bg-ceiling` in the retro backlog): the driver sets
    `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0` for its sessions, and the coding prompt says reviews run in the foreground.
    The setting's effect is the retro's claim, not checked here · waits on it: nothing; the next run (piece 7) could lose
    a review the same way · options: (a) a small hand session before piece 7; (b) leave it in the backlog ·
    recommended: **(a)**, if Decision 10 keeps the harness.
15. **Open** · Can the engine test run on real work (Michael, 2026-12-17: "can we do those while working on real work,
    like the next phase of hit_list, & other projects in the backlog?")? · The same task built twice is the only
    one-for-one comparison, and on real work it pays for the task twice: hit_list's last phase cost the harness $332
    for 76 features. Real work suits the second question better: whether the orchestrator session holds a task many
    times longer than one milestone. hit_list has no spec for its next phase on main (its newest are of 2026-10-22).
    · options: (a) the read-only mode stays the one head-to-head (cheap, about 3 features); then, unless the harness
    comes out ahead, the next real phase (hit_list's, once specced) is built by the orchestrator session alone and
    measured against the harness's ledger for that project; (b) the head-to-head itself on a real phase, both engines,
    one result kept; (c) no head-to-head: real tasks go to the two engines in turn · recommended: **(a)**: one cheap
    fair comparison, then the long-task question on work that has to be done anyway. · Michael's to say too: what
    hit_list's next phase is, and which other projects' work is waiting. Michael, 2026-12-17: not sure yet; he has
    not reviewed what hit_list's last runs built. The head-to-head does not wait on it.

## Names

| name | what it is |
|---|---|
| the memory work | the curator, the memory reviewer, memory PRs and rules PRs, `harness memory`, the recurrence measure, `MEMORY_POLICY`, the n8n memory card and its v2 event; built 2026-11-07 to 2026-12-02 |
| the curator | the Opus session at a run's end that proposed edits to a project's `CLAUDE.md`, applied by the driver into a memory PR |
| P1, P2, P3 | the removal run's three milestones: the memory work out; project facts without a curator; the request inbox and the desk out |
| the request inbox | a folder the harness watched (`harness-requests.path`) for answers sent from the phone card; never used |
| the answer desk | `DESK=1`: a Remote Control session that briefs Michael when a run needs him |
| the debrief path | the one n8n path with real use: a debrief event, the intake (workflow 10), the desk report (workflow 20), an ntfy push |
| memlint | the cap check on a project's `CLAUDE.md` (120 lines, 15 Gotchas), run at each run segment's start; older than the memory work |
| Remote Control | Claude Code's own feature: a `claude` session stays on the box, and claude.ai/code or the Claude app is a second window onto it; on for every interactive session here (`remoteControlAtStartup`) |
| the standing server | `claude remote-control` kept running in the harness directory (tmux session `rc`), so a session can be started from the phone; `DESK_URL` points at it |
| herdr | a terminal multiplexer made for coding agents (herdr.dev): workspaces, tabs, panes, a sidebar of each session's state; on trial as Michael's terminal for hand sessions, beside tmux |
| a hand session | an interactive `claude` session Michael starts and steers himself, as against a harness run's headless sessions |
| the engine | whatever turns a spec into verified, merged features unattended: today the harness's driver |
| the engine comparison | piece 8: the harness weighed against one Claude Code session with a scripted workflow of subagents, and against a board with attended sessions |
| the native session | candidate B of the engine comparison: one interactive `claude` session that runs a workflow of subagents per milestone, with no harness around it |
| the native arm, the harness arm | the two halves of the engine experiment (Decision 9): the native session builds P1 and P2 (piece 11), the harness builds P3 (piece 4) |
| a workflow | Claude Code's own feature: a script the session writes that starts subagents in a fixed order; its run is listed under `/workflows` |
| the engine test | piece 12: the bash harness and the orchestrator session build the same spec from the same commit, a blind review compares them, and each is killed once mid-run |
| the orchestrator session | Michael's idea of 2026-12-17, the native side of the engine test: one long-running interactive `claude` session with written instructions, subagent types it dispatches (builder, reviewer, verifier) and hooks that enforce the tests, built on the harness's principles with no bash driver |
| the kit | the orchestrator session's files, in `native/` of this repo: the instructions, the subagent definitions, the settings with the hooks, the start script and the cost script; loaded only by the session started from it |
| the blind review | one fresh Opus session that gets the spec and the two engines' diffs as X and Y, with nothing that says which engine wrote which |
| the live checkout | `~/projects/agent-harness` on `main`, where the driver runs from; `harness sync` levels it with origin when no run is alive |
| the retro backlog | the one list of proposed harness fixes across runs (`harness backlog`); an item may carry a trigger, a condition the driver reads at every run's end |
| the park push | the ntfy notification the harness sends when a run parks, with the "Answer with Claude" link (`park_actions`, `DESK_URL`) |
| the read-only mode | `HARNESS_READONLY=1`: `bin/harness` refuses every verb that writes, starts or answers (spec `docs/specs/2026-12-02-harness-readonly.md`) |

## Rules for this effort

- **Binds beyond `CLAUDE.md`:** n8n-home changes only from a session in its own directory, under its live-change
  protocol (suite and backup gates, snapshots, `scripts/deploy.sh --dry-run` first, the Check after).
- **Order:** pieces 2 and 3 ran beside each other (docs only). Michael's setup (3c) runs beside everything. The engine
  comparison (8) came first; then the native arm (11), alone; then the harness arm (4), alone; the park push (9);
  then 5, 6, 7. Piece 10 follows the herdr trial. **Changed 2026-12-17:** 6 first (given), then 9 with Decision
  14's fix, then the engine test (12a to 12d, one after another, nothing else of this repo running); piece 5 may run
  beside the test, being n8n-home's. Decision 10 is answered from the test.
- **Every command says where it is pasted, what it starts and how Michael knows it ended** (Michael, 2026-12-17: "be
  more clear about where each starts and ends"), in a block's lines *Paste in*, *Starts*, *Ends when* and *Then*. Each command is one line in its own code block,
  headed "Command <n> of <m>, one line", so a wrapped line never reads as two (Michael, 2026-12-17).
- **The supervisor may queue** the removal run and the engine test's harness run (12b) on Michael's yes to that exact command
  (the user file's *Harness commands*).
- **Check hardest:** that no check of kept behaviour left with the removed ones (every removed name maps to removed
  code); that a run's finish still commits the retro and the summary without the curator's commit; that the debrief
  path still reaches n8n (a debrief after the run, Michael's ntfy).
- **When a check misses:** a fix session before the next piece; Michael decides whether to roll back.
- **Done when:** every row done or dropped, the next real run's report has no Memory row and no curator session, and
  this list carries an outcome line at its top.

## Pieces

### 1 · Switch the curator off (Michael)

**What and why.** Stops the curator and the memory event now, so no run pays for them while the code is removed.
**The supervisor checks.** Michael pastes the `grep` line; expected: one line, `MEMORY_POLICY=off`.

```bash
echo 'MEMORY_POLICY=off' >> ~/.config/harness/config.sh && sed -i '/^EVENT_V2=/d' ~/.config/harness/config.sh && grep -n 'MEMORY_POLICY\|EVENT_V2' ~/.config/harness/config.sh
```

### 2 · The docs prune (done by the supervisor, 2026-12-14)

**What and why.** Removes what the docs inventory classed as finished or abandoned: 92 plans, 29 specs and the 7 raw
measurement folders under `findings-and-research/`. Kept: everything under `journal/`, the findings write-ups, the
open lists and specs, and the few plans a check or `README.md` still reads.
**Produces.** One merged PR, `docs: prune finished and abandoned plans, specs and raw findings`.
**The supervisor checks.** About 490 files and 68,800 lines removed; no file a check, prompt or `README.md` reads is
gone (`git grep` of each deleted name in `lib/ bin/ prompts/ tests/`); the fast tier green on the branch.

### 3 · The removal spec (delegated by the supervisor, 2026-12-14)

**What and why.** Turns the code inventory into a spec the harness can build: what goes per file, the coupling to
keep working (the finish order, the report's rows, the imports `lib/summary.mjs` and the pack still need), the checks
removed and why, the defaults from Decisions 1 to 3.
**Produces.** `docs/specs/2026-12-14-prune.md`, merged; its PR body holds the run's queue command.
**The supervisor checks.** Three milestones in series, the review last in each; each default names its Decision; the
invariants (no kept behaviour loses its check; the finish still commits retro and summary); Predictions with a before
column (lines per area, check names, the suite's 1,721 checks and 637.1 s solo wall); falsifiers.

### 3b · The remote workflow and the three decisions (interactive)

**What and why.** Michael works over ssh and tmux from a Windows laptop; terminals expire, the connection drops, and
there is no dictation or easy image paste. How he will work changes what the harness should keep (the answer desk, the
phone card, the debrief path), so the workflow is chosen first and Decisions 1 to 3 after. The planning session's
context ran long, so this is a fresh session with a handoff file.
**Produces.** `findings-and-research/2026-12-<dd>-remote-workflow.md` (the options compared, a recommendation, what it
implies for each decision); Decisions 1 to 3 closed here; the spec amended if an answer differs from its default.
**The supervisor checks.** The findings file on main with herdr and Claude Code's Remote Control among the compared
options; each decision closed with Michael's words and date; the spec's milestones and the run's brief agree with the
answers.
**Takes.** One sitting, attended.

```bash
cd ~/projects/agent-harness && claude "$(cat docs/plans/2026-12-14-prune-handoff.md)"
```

### 4 · The removal run

**What and why.** Builds the spec: about 3,000 lines of memory code, its prompts and fixtures and about 200 check
names out (P1); the project-facts rule of Decision 3 (P2); the request inbox and the answer desk out, the debrief path
kept (P3). Its end also gives the backlog triggers' first reading on a real run.
**The supervisor checks.** Every feature passing, each milestone merged, the record PR; the full suite green at
verify; removed check names all of removed behaviour (both fixtures); the run's own report has no Memory row and its
log no curator session; the new decision file and the "Updated in place" lines on the memory decisions;
`docs/architecture.md` and `README.md` changed in the same milestones; `harness backlog` shows `last read
<run>: …` on `suite-time-budget` and `fix-triage`; `CLAUDE.md`'s line about `harness memory` proposed in the run's
`proposed_changes` (Michael's edit).
**Takes.** The spec's estimate: 5 to 8 hours unattended, $45 to $75 (the last two runs of this repo, four features each, cost $17.51 and $22.12 in about 2 hours).

**Changed 2026-12-15 (Decision 9): this piece is the harness arm.** It builds P3 once the native arm (11) has merged
P1 and P2, on a live checkout levelled with main, so it is also the first real run on the pruned code. The supervisor
checks, beyond the list above: the run's log has no curator session and its report no Memory row because the code is
gone, not because of a setting; its `harness report` rows are copied beside the native arm's in
`findings-and-research/2026-12-15-engine-experiment-result.md`. The command (the supervisor runs it on Michael's yes,
or he pastes it):

```bash
cd ~/projects/agent-harness && harness sync && harness queue add ~/projects/agent-harness --spec docs/specs/2026-12-14-prune.md --brief "Build milestone P3 only of docs/specs/2026-12-14-prune.md (the request inbox and the desk out: P3-01, P3-02 and the review P3-03). P1 and P2 are already on main, built by a native Claude Code session (docs/plans/2026-12-14-prune-dispatch.md, piece 11): write no feature for them, and read main as the spec's state after P2. Decisions 1 (b) and 2 (a) are Michael's, answered 2026-12-14: add them as decided, with that date, to the decision file P1 wrote (journal/decisions/2026-12-15-memory-abandoned.md); every other default the spec marks stays *default*; never park. Keep the spec's five invariants: no kept behaviour loses or changes its check; RAM is untouched (MemoryMax, MemoryPeak, the memory gate, memory peaks); no ledger file and no origin branch is touched; old records stay readable; removed whole, not reverted. Every removed check name belongs to removed behaviour, both fixtures updated in the same commit; checks added stay within P3's check_budget. Plain writing: call everything by what it is with its code after it (the request inbox, lib/requests.sh; the desk, lib/desk.sh)." && harness queue start
```

If the native arm stopped with only P1 merged, the brief's first sentence names P2 and P3 instead, and its second
says only P1 is on main; the supervisor writes that variant then.

**The fallback, the whole spec.** If the native arm (11) merged nothing, the command below is the one: the harness
builds this spec. The brief's sentence on the decisions was changed on 2026-12-14: they are Michael's now, not
defaults.

The command (from PR #217's body, the sentence on the decisions amended; the supervisor runs it on Michael's yes, or he pastes it):

```bash
cd ~/projects/agent-harness && harness queue add ~/projects/agent-harness --spec docs/specs/2026-12-14-prune.md --brief "Build docs/specs/2026-12-14-prune.md in full: milestones P1 (the memory work out), P2 (a coding session writes one Gotchas line again, memlint kept) and P3 (the request inbox and the desk out) in series, each with its review last. Decisions 1 (b), 2 (a) and 3 (a) are Michael's, answered 2026-12-14, and Decision 4 before them: record them as decided, with that date, in journal/decisions/<run date>-memory-abandoned.md; every other default the spec marks stays *default*; never park. MEMORY_POLICY is off for this run. Keep the spec's five invariants: no kept behaviour loses or changes its check; RAM is untouched (MemoryMax, MemoryPeak, the memory gate, memory peaks); no ledger file and no origin branch is touched; old records stay readable; removed whole, not reverted. Every removed check name belongs to removed behaviour, both fixtures updated in the same commit; checks added stay within each milestone's check_budget. CLAUDE.md line 19 goes in proposed_changes, never edited. Plain writing: call everything by what it is with its code after it (the curator session, curator(); the request inbox, lib/requests.sh)." && harness queue start
```

### 5 · n8n-home's half

**What and why.** n8n-home holds the memory card (workflow 42, `lib/memcard.js`, its tests and fixtures, and the v2
branches in the intake and card code), and under Decision 1 (b) the phone card's request path (workflows 40 and 41
and the requests mount in `deploy/compose.yml`). Only a session in n8n-home may change it, and its live-change
protocol applies: a removed workflow is unpublished, not deleted, on the instance.
**After the park push (9).** With the phone card gone, n8n's intake has nothing to do with a park, a needs-Michael or a
blocked event; piece 9 stops the harness sending them, so the intake's routing for those three kinds goes with the
card. Until piece 9 is merged the card stays.
**The supervisor checks.** n8n-home's PR merged and deployed (`/srv/n8n/DEPLOYED` names it); healthz ok; workflows
10, 20, 21, 30 and 90 active; then one debrief by hand reaches the phone (Michael's word).
**Takes.** 1 to 2 hours, attended for the deploy. The command is written when the run lands.

### 6 · Michael's undo steps

**What and why.** What the run removed from the code but cannot undo on the box. Found 2026-12-16: the request inbox's
two units (`harness-requests.path`, active, and `harness-requests.service`) are links into the live checkout, whose
files go when it is levelled, so they are disabled first. The user file is edited, not reinstalled from
`templates/user/CLAUDE.md`: the installed one has a `## Gotchas` section the template lacks. The edit takes `memory` out
of the listing forms (line 31) and "or a desk" out of line 37. `DESK_URL` stays.
**The supervisor checks.** `systemctl --user list-unit-files | grep harness-requests` prints nothing; the config `grep`
prints 0 (Michael's paste); lines 31 and 37 of `~/.claude/CLAUDE.md`; `git status -sb` in the live checkout level with
origin. Left for the next session that changes code: line 31 of `templates/user/CLAUDE.md` still lists `memory`.
**Takes.** A minute.
**Done 2026-12-17:** the units' line. **Left:** three commands, each one line. **Paste in:** any shell on the box (the
directory does not matter). **Starts:** nothing that keeps running. **Ends when:** the third prints one line starting
`sync:`. **Then:** paste the output of all three to the supervisor.

Command 1 of 3, one line (drops the removed settings from your config, then prints how many are left: expect `0`):

```bash
sed -i -E '/^(DESK|DESK_MODEL|MEMORY_POLICY)=/d' ~/.config/harness/config.sh && grep -cE '^(DESK|DESK_MODEL|MEMORY_POLICY)=' ~/.config/harness/config.sh
```

Command 2 of 3, one line (the two outdated lines of `~/.claude/CLAUDE.md`; prints nothing):

```bash
sed -i 's/^\(    `trends`, and `needs`, \)`memory`, /\1/; s/is for Michael, the queue or a desk\.$/is for Michael or the queue./' ~/.claude/CLAUDE.md
```

Command 3 of 3, one line (the live checkout level with main):

```bash
harness sync
```

### 7 · The read-only mode

**What and why.** Moved from the backlog triggers list (row 4): its spec is on main (PR #215) and unbuilt. Its verb
table lists `memory`, `memlint`, `requests`, `desk` and `context` forms, some of which the run removes; the table is
cut to the verbs left, then the run is queued.
**Takes.** A spec edit (minutes), then a run of one milestone (a guess: 2 to 3 hours, $20 to $35).
**Moved into piece 12 (2026-12-17).** The spec edit is step 12a's first PR; the build is the engine test's task.

### 3c · Michael's remote setup and the herdr trial

**What and why.** The workflow of Decision 6, set up by hand: the laptop's terminal comes back by itself, tmux shows
where things are, a session can be started and a run answered from the phone, and herdr gets a week to prove itself
on the Windows-to-box path, where it has open bugs. Every command and config line is in
`findings-and-research/2026-12-14-remote-workflow.md`, *The chosen workflow and its setup*, steps 1 to 4 (about 45
minutes).
**The supervisor checks** (Michael's word for each, nothing here is read from his machines): `ssh pop` lands in tmux
session `main` and Enter brings a dropped tab back; a `claude` window that waits turns red in tmux's status line; a
session started from the phone in the standing server answers "what does the harness need?"; a park push carries
"Answer with Claude" (`DESK_URL` set); herdr's six trial questions answered after a week (Decision 8). Before any run
starts with herdr's Claude integration installed: `~/.claude/hooks/herdr-agent-state.sh` does nothing when
`HERDR_PANE_ID` is unset (he pastes its first lines).
**Takes.** 45 minutes, then a week of use.

### 8 · The engine comparison (interactive)

**What and why.** For seven weeks the harness has run only on itself, while Michael's product work moved to hand
sessions; he has been "considering just using agents + subagents to get the same result as harness runs" and brought
a video of a board with attended sessions. Before more is spent on the harness, one sitting settles what a run must
deliver, describes each candidate concretely, and designs one experiment on a real task. It decides which engine
builds the removal spec (Decision 9).
**Produces.** `findings-and-research/2026-12-<dd>-engine-comparison.md`: the test any engine must pass; the
candidates, each with what Claude Code itself offers today from its own docs; the experiment (the task, the
yardsticks with the ledger's numbers beside them, the stop conditions, who starts it); Decision 9 answered. The
experiment itself as a new row and block here, with its start command.
**The supervisor checks.** The findings file on main; the yardsticks each carry the ledger's number ($4.04 per
feature over 803 features; $3.82 on other projects, $4.44 on this repo); stop conditions written before the
experiment's command; Decision 9 closed with Michael's words; nothing started.
**Takes.** One sitting, attended.

```bash
cd ~/projects/agent-harness && claude "$(cat docs/plans/2026-12-14-engine-comparison-handoff.md)"
```

### 11 · The native arm of the engine experiment

**What and why.** Decision 9's first half. One interactive Claude Code session, with no harness around it, builds P1
(the memory work out, 4 features) and P2 (a coding session writes one Gotchas line again, 2 features) of
`docs/specs/2026-12-14-prune.md`: a workflow per milestone, a builder subagent per feature, a review, a separate
verifier on Sonnet, one PR per milestone that it merges itself. It runs on Opus, the model the harness builds with,
which also spares the usage windows. The design and the yardsticks are in
`findings-and-research/2026-12-15-engine-comparison.md`; what the session is told is
`docs/plans/2026-12-15-native-arm-brief.md`.

**Stop conditions** (Michael, 2026-12-15: "6 hours, 3 prompts"; they are in the brief, and the session enforces
them on itself):

1. P1 is not merged 6 hours after the start, time waiting at a usage limit not counted.
2. Michael has typed more than 3 prompts into it during P1.
3. The full suite is red on main after one of its merges, or one of the spec's five invariants is broken on main.
4. A milestone's verify has not held after 2 fix rounds.
5. It needs an action a deny rule blocks.

On any of them it stops, leaves its branch pushed and says why; piece 4 then builds what is left. A rollback is
Michael's decision.

**The start** (Michael's; it reads the brief from origin, so the live checkout need not be level):

```bash
cd ~/projects/agent-harness && git fetch -q origin && tmux new -d -s native 'claude --worktree prune-native --name "native arm: prune P1 P2" --permission-mode auto --model opus "$(git show origin/main:docs/plans/2026-12-15-native-arm-brief.md)"' && tmux attach -t native
```

It shows in the Claude app as "native arm: prune P1 P2" (not since the relaunch, which has Remote Control off). If its first screen is a trust dialog, answer it; that is
not one of the 3 prompts.

**The relaunch** (Decision 11 (a); done 2026-12-15, 13:52). The same conversation resumed with `--settings`, for that
session only; `~/.claude/settings.json` is unchanged. What could have stopped it, and what closes it (Claude Code's docs:
`workflows`, `interactive-mode`, `settings-reference`):

- the approval prompt at a first workflow launch: `permissions.allow: ["Workflow"]`;
- a usage limit: Michael's settings have `autoContinueAtUsageLimit: false`, under which the workflow's agents fail at a
  limit; `true` here makes them wait for the reset;
- Remote Control: the docs say a run does not wait out a limit "in a Remote Control session", and it is on at every
  session's start here; `remoteControlAtStartup: false`, so this session is not in the Claude app;
- auto mode asking again after 3 blocks in a row or 20 in all: `permissions.denyInsteadOfPrompting: true` turns each
  such prompt into a denial the agent works around or reports.

Left, by Claude Code's own limits: one workflow run waits out at most 2 usage limits, and a weekly limit more than 24
hours from its reset is not waited out. The stop conditions stand.

**The crash test, once, during P2** (the test's line "survives a crash"; skipping it leaves that line not exercised). It
carries the relaunch's settings, or the gaps above come back:

```bash
tmux kill-session -t native; tmux new -d -s native -c ~/projects/agent-harness/.claude/worktrees/prune-native "claude --continue --settings '{\"autoContinueAtUsageLimit\":true,\"remoteControlAtStartup\":false,\"permissions\":{\"allow\":[\"Workflow\"],\"denyInsteadOfPrompting\":true}}' --permission-mode auto --model opus 'Crash test: this session was killed on purpose. Go on as your brief says for a resume.'" && tmux attach -t native
```

**Produces.** PRs for P1 and P2 merged; `findings-and-research/2026-12-15-engine-experiment-result.md` (a row per
feature and per milestone, dollars computed from tokens, hours, every prompt Michael typed, each usage-limit wait,
what broke).
**The supervisor checks.** The result file records the failed first start (01:56 to 13:52) and the relaunch's settings.
The full suite green on main after each merge (the PR's own run, then
`bash tests/run.sh` in a fresh worktree); every removed check name is of removed behaviour (both fixtures); the
spec's review greps for P1 and P2 hold; the result file has every row the brief asks for and its dollars show their
sum; the stop conditions were kept or tripped as written, never moved; whether a push reached the phone at its end
(Michael's word). Then piece 4.
**Takes.** By the ledger, 6 features at 0.58 h and $4.44 each on this repo: about 3.5 hours and $27, in a range of
1.8 to 5.4 hours and $15 to $49.

### 9 · The park push comes straight from the harness

**What and why.** Today a park, a needs-Michael and a blocked event go to n8n first (`ROUTED` in `lib/notify.mjs`),
which hands them to the phone card; the harness's own push, the one with "Answer with Claude" on it, goes out only
when n8n refuses. Decision 1 (b) retires the card, so those three kinds must stop going to n8n: only the debrief is
routed. Found in piece 3b; outside the removal spec, which keeps the routing as it is.
**Produces.** A short spec, then the change: `ROUTED` is the debrief alone, the three kinds post to ntfy directly with
their actions, the event checks renamed for the kept half, `docs/architecture.md` and `README.md` in step.
**The supervisor checks.** A stub run's park posts to ntfy with the "Answer with Claude" action and sends nothing to
`EVENT_URL`; a debrief still sends its event; no check of kept behaviour gone.
**Takes.** A guess: under an hour for the park push, and about 20 minutes more for Decision 14's fix.
**Paste in:** a new terminal window or tmux window on the box. **Starts:** an interactive `claude` session in its own
worktree (`park-push`), which you watch and answer like any hand session. **Ends when:** the session says its PRs are
merged (one, or two with Decision 14 (a)); then type `/exit`. **Then:** start the supervisor.

With Decision 14 (a), the fix in the same session:

```bash
cd ~/projects/agent-harness && claude --worktree park-push "Build piece 9 of docs/plans/2026-12-14-prune-dispatch.md, the park push, in one PR that you merge once the full suite is green. Today lib/notify.sh sends the kinds park, needs_michael, blocked and debrief to EVENT_URL (n8n) first, and to ntfy only when n8n refuses. Change it so only debrief goes to n8n: the routing arm in notify(), ROUTED in lib/notify.mjs and the comments that list the kinds. A park, a needs-Michael and a blocked end then post to ntfy directly with the title, priority, click and actions they have today, 'Answer with Claude' included when DESK_URL is set, and send nothing to EVENT_URL. A debrief keeps its event, its context bundle and its ntfy fallback unchanged. Write the checks first and watch them fail: event-hook.sh, event-run.sh and notify.test.mjs test the routing mostly through a park, so move what they prove about a routed event to a debrief, and lose no check of kept behaviour. Update docs/architecture.md, README.md and templates/user/config.sh, and write a decision file. Also take the removed memory verb out of line 31 of templates/user/CLAUDE.md. Never post to a real URL: use the stubs. List every check name added, replaced and removed in the PR body. Then, as a second PR merged the same way, fix the lost-review fault (Decision 14 of that list, the retro backlog's review-subagent-bg-ceiling): the driver gives every claude session it starts CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0, so a session's background subagent is not stopped 10 minutes after its last turn (the session's own timeout stays the bound), with a check that a session's environment carries it, and prompts/coding.md says a review subagent runs in the foreground. When both are merged, set the backlog item to merged with harness backlog set review-subagent-bg-ceiling merged --pr <the second PR's URL>."
```

With Decision 14 (b), the park push alone:

```bash
cd ~/projects/agent-harness && claude --worktree park-push "Build piece 9 of docs/plans/2026-12-14-prune-dispatch.md, the park push, in one PR that you merge once the full suite is green. Today lib/notify.sh sends the kinds park, needs_michael, blocked and debrief to EVENT_URL (n8n) first, and to ntfy only when n8n refuses. Change it so only debrief goes to n8n: the routing arm in notify(), ROUTED in lib/notify.mjs and the comments that list the kinds. A park, a needs-Michael and a blocked end then post to ntfy directly with the title, priority, click and actions they have today, 'Answer with Claude' included when DESK_URL is set, and send nothing to EVENT_URL. A debrief keeps its event, its context bundle and its ntfy fallback unchanged. Write the checks first and watch them fail: event-hook.sh, event-run.sh and notify.test.mjs test the routing mostly through a park, so move what they prove about a routed event to a debrief, and lose no check of kept behaviour. Update docs/architecture.md, README.md and templates/user/config.sh, and write a decision file. Also take the removed memory verb out of line 31 of templates/user/CLAUDE.md. Never post to a real URL: use the stubs. List every check name added, replaced and removed in the PR body."
```

### 10 · A session's environment carries no `HERDR_*`

**What and why.** herdr gives each pane `HERDR_PANE_ID` and `HERDR_SOCKET_PATH`. A tmux server first started from
inside a herdr pane keeps them, and every harness session it starts would then report its state into that pane: the
leak of `decisions/2026-11-10-session-env-no-tmux`, with another program's variables. Wanted only if herdr is kept
(Decision 8); until then the rule is to start the queue runner from a plain ssh shell.
**Produces.** `session()` in `lib/record.sh` drops the two variables beside `TMUX`; one check; a line in the decision
file, updated in place.
**Takes.** A guess: one feature, under an hour. The command is written when Decisions 8 and 9 are answered.

### 12 · The engine test

**What and why.** Decision 10 asks what becomes of the harness, and Michael wants the answer from a test that is
"simple & efficient, yet good indicating": the bash harness and a native orchestrator session side by side on the
same task, judged on quality, speed and cost. Last time the two arms built different milestones, so their numbers
could not be compared one for one. Here both build the read-only mode spec (`docs/specs/2026-12-02-harness-readonly.md`,
one milestone, three features: a wanted piece of work, at the size where the harness's fixed start and end cost show)
from one commit, one after the other on a quiet box. The native side is the orchestrator session Michael described
(Decision 10), so the test also tells whether that form is worth building on. The harness's result is merged as any
run's; the orchestrator session's stays a PR that is closed after the review, so the feature lands once. The second
test rides on the same two runs: each engine is killed once, at the start of its second build feature, and brought
back by its own resume command, to show what a crash costs each.

**A long task and the orchestrator's context** (Michael, 2026-12-17: the orchestrator "eventually fills up its
context"; his ideas: stop and start a fresh session, or sub-orchestrators per section). What the primary sources say:

- Anthropic's own long-running harness works in discrete sessions, because "compaction isn't sufficient": each new
  session rebuilds its bearings from a progress file, a JSON feature list and git (*Effective harnesses for
  long-running agents*). This is the bash harness's design.
- Their later harness ran one continuous session with automatic compaction on Opus 4.5, where Sonnet 4.5 had needed
  resets (*Harness design for long-running apps*): the newer the model, the less a reset is needed.
- A Claude Code workflow keeps its agents' output in script variables; "Claude's context holds only the final
  answer". A run does not go on by itself after the session exits; relaunching replays its saved results (docs,
  *workflows*).
- A subagent may start subagents of its own, up to three layers below the main conversation, and only its final
  result returns (docs, *sub-agents*; read from a summary of the page, so checked again in 12a). Agent teams are
  experimental, stop on resume and cannot nest (docs, *agent-teams*): not for unattended work.
- After an automatic or manual compaction the root `CLAUDE.md` is reloaded, and a `SessionStart` hook with the matcher
  `compact`, `clear` or `resume` can add a state file's text to the fresh context (docs, *context-window*, *hooks*).
- Practitioners agree on a thin orchestrator that reads paths and short summaries, never worker output inline, with
  handoffs as files on disk. Nested orchestrators ("teams of teams") are mentioned but no one reports measured
  results.

So the kit is built to hold a long task without a bash loop: a workflow per milestone, a record on disk written after
each step, and a `SessionStart` hook that reloads it after a compaction, a `/clear` or a resume. A sub-orchestrator
per section is left out of this test: the test's task is one milestone, and nothing measured shows it pays.

**What "read-only mode" means here** (Michael asked, 2026-12-17). It is only the *task*: a feature of the `harness`
command that both engines build (with `HARNESS_READONLY=1` set, `bin/harness` refuses every verb that changes
anything). Neither engine runs read-only, and the harness is not changed for the test.

**When the comparison happens: afterwards.** Both builds run unattended, one after another on a quiet box, so the
speed numbers are not shared: the harness run (12b) one evening or night, the orchestrator session (12c) the next.
The kill in each is done by a script that starts with it, so nobody needs to be awake. The comparison (12d) is
retroactive: one read-only review session the morning after the second build, about 30 minutes, then the
supervisor's table and Michael's reading of it.

**What the orchestrator session must meet, so the comparison is sound** (the constraints the harness meets, each by
Claude Code's own means; what is deliberately left out is named, so its cost is not counted against either side):

| constraint | the harness | the orchestrator session |
|---|---|---|
| a fresh context per feature | one `claude -p` session per feature | one builder subagent per feature, from a workflow |
| the same models per role | `lib/config.sh`: builder Opus; review Sonnet under 400 changed lines, else Opus; verify Sonnet, Opus when it escalates | the same, set in the agent definitions |
| tests while building | fast tier, `check.sh --fast` | a SubagentStop hook refuses a builder's finish while the fast tier is red |
| only a builder changes code or tests | read-only roles' edits reverted | the reviewer and the verifier get no Edit or Write tool |
| an independent verify, full suite on the merged commit | verify session, the full suite on the verified tree | a verifier subagent that writes a green marker naming the commit; a PreToolUse hook refuses `gh pr merge` without it |
| fix rounds bounded | `MAX_FIX_ROUNDS=2` | 2, in the workflow |
| merges only through a PR, never force | driver; the user's deny rules | a PreToolUse hook refuses a push to main; the user's deny rules apply to every session already |
| never waits for a person | headless; parks only when told | `denyInsteadOfPrompting`; the Workflow tool allowed; never parks, takes the spec's default and records it |
| a usage limit waited out | `LIMIT_WAITS` | `autoContinueAtUsageLimit`; a workflow waits out at most two |
| memory and time bounds | each session in a systemd scope (`SESSION_MEMORY_MAX=6G`), the suite under `CHECK_TIMEOUT=15m` | the whole session started under one `systemd-run --user --scope -p MemoryMax=…`; the suite under `timeout 15m` |
| survives a crash | state on disk, `harness continue <run>` | its record on disk, one resume command, a SessionStart hook that reloads the record |
| a long task's context | a fresh session per feature | thin orchestrator, workflow per milestone, the record reloaded after compaction |
| a cost record | `summary.json`, `harness report` | `native/cost.py` over the transcripts, by role |
| told when it needs him, and at the end | ntfy park and debrief pushes | a hook or step that posts to ntfy at the end and when stuck |
| left out on purpose | initializer, context pack, step lint, retro, ledger, debrief | none of these. The harness's report gives cost by role, so the table shows the harness with and without its start and end |

**The crash, scripted** (12a writes it, `native/crash-once.sh`): it waits until the engine starts its second build
feature, kills it, waits a minute, runs that engine's one resume command, and logs the times. It runs beside 12b and
12c, started in the same paste, so the kill needs nobody awake.

**What is measured, and the rules for the outcome** (written before either starts; one task per engine is thin, so
a close result is "mixed" and Michael's call):

| measure | how |
|---|---|
| quality | the blind review (12d): each of the spec's requirements met or not; defects by severity; for each new check, the reviewer breaks the code it covers in a scratch copy and the check must fail. Both full suites green |
| speed | hours from the start to the PR ready to merge, the crash's wait not counted |
| cost | dollars: `harness report` for the harness, `native/cost.py` for the orchestrator session |
| attention | the prompts and commands Michael typed after the start, the planned kill and resume left out |
| the crash | commands needed to resume, minutes and dollars redone, finished work lost |
| told when it needs him | a push on the phone at its end (Michael's word) |

- **The orchestrator session ahead:** no more Important or Critical defects and no fewer requirements met than the
  harness, cost no higher, back from the crash with one command and no finished feature lost, and the push arrived.
  Then the next piece is a spec for rebuilding the engine on it; its open question is the queue across projects,
  which a single session lacks.
- **The harness ahead:** the orchestrator session's work is worse in the review, or its crash lost finished work or
  needed more than one command. Then the harness stays the engine for unattended work, pruned, and native sessions are
  for work Michael is around for.
- **Anything else: mixed,** Michael's call with the table side by side.

**Takes.** About $45 to $80 and 6 to 9 hours over a day or two, most of it unattended: 12a about an hour, attended
($10 to $20); 12b and 12c 2 to 3 hours each ($20 to $35 and $10 to $25 by the last runs); 12d about 30 minutes ($5).

#### 12a · Prepare: the spec trimmed and the kit built (a hand session)

**Produces.** Two merged PRs: the read-only mode spec level with today's `bin/harness`, and the kit in `native/`.
**The supervisor checks.** The spec's verb table against `bin/harness`'s usage header on main; the kit's files and
line count; the four gates each shown refusing in a check (a builder stopping on a red fast tier, a reviewer's edit,
a merge without the verifier's green marker for that commit, a merge with a marker for another commit); its hook checks in the suite and green; PR 2's body carries 12c's command and its resume command, which the
supervisor copies into 12c.
**Paste in:** a new terminal window or tmux window on the box. **Starts:** an interactive `claude` session in its own
worktree (`engine-test-prep`); you watch it and answer it. **Ends when:** it says both PRs are merged; type `/exit`.
**Then:** start the supervisor.

```bash
cd ~/projects/agent-harness && claude --worktree engine-test-prep "Prepare the engine test: piece 12, step 12a, of docs/plans/2026-12-14-prune-dispatch.md. Read the list's block 12 first, then Decision 10. Two PRs, each merged by you once the full suite is green. PR 1, docs only: trim docs/specs/2026-12-02-harness-readonly.md to the bin/harness of main today: its verb table lists only verbs that exist (memory, requests and desk are gone; check each), its before column and predictions are read again on main, its milestone R1 stays one milestone. Both engines will build this spec from one commit. PR 2: the kit for the orchestrator session, in native/ of this repo, carrying the harness's principles without its bash driver: a fresh context per feature (a builder subagent per feature), a review, an independent verifier that did not build, the fast tier while building and the full suite before a merge, state on disk so a killed session resumes, a cost record. The gates must match the harness's, enforced by the kit and not left to the orchestrator's judgment: (1) a builder runs the tests its change touches and the fast tier, and a SubagentStop hook refuses to let it finish while the fast tier is red; (2) the reviewer and the verifier get no Edit or Write tool in their agent definitions, so only the builder of a feature can change code or tests, as the harness reverts a read-only role's edits; a builder writes its feature's checks first and a removed or renamed check stays visible through tests/fixtures/check-names.txt; (3) the verifier, which did not build, runs every step and the full suite on the tree it verifies and records a green marker naming that tree's commit; (4) a PreToolUse hook refuses gh pr merge unless that marker names the commit being merged. Beyond the gates, meet every constraint of the table in the list's block 12 (*What the orchestrator session must meet*) by Claude Code's own means, without copying the harness's machinery: the same models per role as lib/config.sh, two fix rounds at most, no push to main, never waiting for a person, a usage limit waited out, the session under one systemd scope with a memory cap and the suite under a timeout, an ntfy push at its end and when stuck. Also write native/crash-once.sh <harness|native> <name>, which waits until that engine starts its second build feature, kills it, waits a minute, runs its one resume command and logs the times. Use Claude Code's own features, from its docs: native/agents.json (builder, reviewer, verifier, passed with --agents), native/settings.json (passed with --settings, for that session only: hooks that enforce the tests, so a builder cannot stop while the fast tier is red and nothing merges while the full suite is red; Workflow allowed; autoContinueAtUsageLimit true; denyInsteadOfPrompting true; a notification to Michael's ntfy when it needs him and when it ends, the way lib/notify.sh posts), native/orchestrator.md (its instructions: read the spec and a brief, run each milestone, open one PR per milestone, merge only when told to, write its record and resume from it after a crash), native/start.sh <spec> <brief-file> <worktree-name> (starts it in tmux, prints the tmux session's name and the resume command), and native/cost.py (from findings-and-research/2026-12-15-engine-experiment/). Built for a long task (the list's block 12, *A long task and the orchestrator's context*): the orchestrator stays thin and reads only paths and short summaries, runs each milestone as a workflow, writes its record after every step, and a SessionStart hook with the matchers compact, clear and resume puts the record back into its context; check in the docs whether a subagent can start subagents and say so in PR 2's body. Reuse what the native arm of 2026-12-15 wrote (its brief, its workflow script, its result file's What broke) and what prompts/ tells the harness's roles. Nothing goes in .claude/ of this repo, so no harness session loads it. Keep the kit under 500 lines. Its hooks get checks under the repo's rules, with stub claude where needed; never post to a real URL in a test. Do not start the orchestrator session on a real task. In PR 2's body: the exact command block 12c should carry, its resume command, and what a person must answer at its first start, if anything."
```

#### 12b · The harness builds it (a harness run)

**Produces.** A run of one milestone, merged by the harness as any run; the supervisor writes its start commit into
this row: 12c starts from the same commit.
**Paste in:** the supervisor runs it on Michael's yes, or he pastes it in any shell on the box. **Starts:** the queue
runner in tmux session `h-queue`, which starts the run in a tmux session of its own (`h-agent-harness-<date>`); nothing
is typed into it. **Ends when:** `harness status` lists the run as finished (`✓ … done`) and the debrief's push comes
to the phone. **Then:** start the supervisor.

```bash
cd ~/projects/agent-harness && harness sync && harness queue add ~/projects/agent-harness --spec docs/specs/2026-12-02-harness-readonly.md --brief "Build docs/specs/2026-12-02-harness-readonly.md (milestone R1). This run is the harness's side of the engine test (docs/plans/2026-12-14-prune-dispatch.md, piece 12): build it exactly as any run, with every default the spec marks kept as default; never park. Michael will kill this run once, at the start of R1-02, and continue it; carry on from where the record says." && harness queue start
```

**The kill, once** (Michael's). **Paste in:** any shell, when `harness status` shows R1-02 started. **Starts:** nothing
new: it kills the run's tmux session, waits 5 seconds, and continues the run with the harness's own resume command.
**Ends when:** the prompt comes back; the run goes on by itself.

```bash
s=$(tmux ls -F '#S' | grep '^h-agent-harness-' | head -1); echo "killing $s"; tmux kill-session -t "$s"; sleep 5; harness continue "${s#h-}"
```

#### 12c · The orchestrator session builds it

**Produces.** A PR of the same milestone from 12b's start commit, verified and left open (never merged), and the
session's cost record. The command, its resume command and what to answer at its first start come from 12a's PR 2;
the supervisor writes them here when 12a is merged.

#### 12d · The blind review

**Produces.** `findings-and-research/<date>-engine-test.md`: the review's verdicts per requirement and engine, and the
measures' table, with the outcome the rules above give. The supervisor writes the two diffs to files named X and Y
(the coin's order known only to it and Michael, the records and the result files left out); a fresh Opus session gets
those and the spec, and nothing else. Its command is written when 12b and 12c have ended.

## Log

- **2026-12-17, supervisor, fourth.** Piece 6 done (its row). Michael asked whether the harness runs read-only for the
  test (no: the read-only mode is only the task) and whether the comparison is overnight or in the morning (both
  builds unattended on separate nights, the comparison the morning after); and that every constraint behind the
  harness be met by the orchestrator session in its own way. Block 12 now holds that table and a scripted kill; 12a's
  prompt builds to it.
- **2026-12-17, supervisor, third.** Michael asked whether 12a builds the comparison orchestrator before the test
  (yes), and whether affected tests, the full suite before a merge, who may change tests, and the verify are settled
  first (yes): 12a's prompt now names the four gates the kit enforces by itself, and the supervisor checks each refuses.
  hit_list's next phase is unknown until Michael reviews its last runs; the test does not wait on it.
- **2026-12-17, supervisor, later.** Decision 14 answered (a). Piece 6's first line done; its error harmless (row 6);
  its other three lines are now one-line commands, and that is the rule for every command. Michael asked whether the
  engine test can run on real work (Decision 15) and how a native orchestrator holds a task longer than its context:
  the primary sources read and summed up in block 12, and the kit's prompt (12a) builds for it.
- **2026-12-17, supervisor.** Michael's answers: Decision 13 (a); Decision 10 not yet, wanting the two engines side by
  side on one task, with a native orchestrator session as he describes it as the other side, and open to rebuilding
  the orchestrator; Decision 14 to be explained again (done in its entry: the fault is the harness's alone, the fix is
  one setting, confirmed in Claude Code 2.1.351, and it matters to the test); the debrief at 03:47 reached his phone;
  herdr leaning yes. Added: piece 12, the engine test, which takes in piece 7's task. Every command now says where it
  is pasted, what it starts and how it ends (a rule of this effort). Piece 6 still given; nothing running or queued.
- **2026-12-16, supervisor, after the harness arm.** Piece 4 done and checked (its row); the arms' numbers are side by
  side in the result file. What its green result hides: the spec's deletion list would have dropped the only checks of
  three kept behaviours (`harness queue start` starts the runner; a replaced queue entry keeps a multi-line brief;
  `harness answer` is byte for byte), which the run's own review found and fixed; one review session was lost to a
  10-minute background limit ($3.61, Decision 14); one build session ran the full suite (692 s) against the fast-tier
  rule. The run ran before the live checkout was levelled with P3, so the first run without the inbox and the desk is
  the next one. Piece 6 given, ahead of piece 9, because the inbox's units link to files that go. Opened: Decisions 13
  and 14; Decision 10 is ready to answer. Michael's remote setup (3c): herdr not on the box, no tmux session `rc`.
- **2026-12-16, supervisor.** Decision 12 answered (a) and landed with this entry. Michael does not think a push reached
  him at the native session's end, but is not sure: W3 stays "not shown". herdr is not installed yet, so its hook check
  (block 3c) does not hold up piece 4. Nothing running or queued.
- **2026-12-15, supervisor, after the native arm.** Piece 11 done and checked (its row). What its green result hides: the
  first start's 11 h 56 min at a prompt; P1's verifier answered "holds" with one step not run (`harness show` on an old
  record), which the main session caught before merging; the 6 features are mostly deletion and it is one run. Against
  the outcome table written before the start, "thinned" also asks for the wanted line "told when it needs him"
  (W3), which was not shown, so as it stands the outcome is "mixed" and Decision 10 is Michael's call after piece 4.
  Opened: Decision 12 (two outdated lines of `CLAUDE.md`). Piece 4, the harness arm, is ready.
- **2026-12-15, supervisor, 13:52.** Michael answered Decision 11: (a), with every other gate closed first. Found by
  reading the session's workflow script, his settings and Claude Code's docs: three more ways it could have stood still
  (a usage limit, Remote Control, auto mode's fallback to prompts). The supervisor relaunched the native session at his
  word with settings for that session only, and P1's workflow started without a prompt. The workflow script itself
  already handled the 10-minute command limit and runs one suite at a time; the baseline suite was 2,081 of 2,081 in
  823.5 s.
- **2026-12-15, supervisor, 09:40.** The native arm (piece 11) started at 01:42 and has waited since about 01:56 at the
  approval prompt for its first workflow; nothing is built, and its 6-hour stop condition passed meanwhile. Neither the
  brief nor the engine comparison named that prompt. Opened: Decision 11 (go on with the clock restarted, or the
  harness builds it all). Michael's remote setup (3c): nothing read; the box has no tmux session `rc`, so the standing
  Remote Control server is not running under that name. No harness run is alive or queued. Nothing started, answered or
  stopped by this session.
- **2026-12-15, the engine comparison session (piece 8), end.** Michael named four must-pass lines (hours unattended,
  a cost record, survives a crash, a queue across projects), four wanted ones and three frictions (slow feedback, the
  harness's upkeep, the state hard to see). From Claude Code's docs and `--help` on this box: a native session has no
  queue and no unattended resume, waits out a usage limit at most twice and only in an interactive terminal, and
  gives tokens but no dollars per subagent; the board of the video is attended. So the harness is not retired, and
  the experiment asks the narrower question, whether a native workflow can do the inside of a run. Decision 9
  answered: split. Added: piece 11 (the native arm, with its brief), Decision 10 (what becomes of the harness).
  Changed: piece 4 is the harness arm (P3); pieces 9 and 10 are the harness's unless Decision 10 says otherwise.
  Michael then asked this session to start the experiment at his next usage reset: the native arm's start was set
  for 01:42 that morning, just after his reset at 01:40, in tmux session `native`; the harness arm stays the supervisor's on his yes.
- **2026-12-14, the remote workflow session (piece 3b), end.** Researched from primary sources: herdr (two products
  that do not share sessions; the terminal program's Windows client reconnects by itself and pastes images, with
  top-priority bugs open on that path), the other terminal and Claude Code options, practices from people who run
  agents remotely, and the box's own settings and usage (Remote Control already on for every interactive session;
  0 pasted images in 291 prompts). Michael brought two video transcripts (a herdr walkthrough; a hosted roadmap
  board). Chosen: Decision 6. Answered: Decisions 1 (b), 2 (a), 3 (a), the spec's defaults, so the spec is
  unchanged and only the run's brief was amended. Then Michael asked to weigh the harness itself against lighter
  ways of working (Decision 7): the removal run is held, not queued. Added: pieces 3c (his setup and the herdr
  trial), 8 (the engine comparison, with its handoff file), 9 (the park push, a gap the removal leaves once
  n8n-home's phone card goes) and 10 (no `HERDR_*` in a session, if herdr is kept); Decisions 8 and 9 opened. Also
  checked: the "Tailworm" report against Tailscale's ssh server is real and was fixed in 1.104.4; the box runs
  1.104.5.
- **2026-12-14, planning session, end.** Michael held Decisions 1 to 3 for more context and asked to hand the work to a fresh interactive session, together with a better remote workflow (herdr or similar): piece 3b and its handoff file. Piece 1 (the curator off) confirmed by Michael's paste the same evening.
- **2026-12-14, planning session** (in the redesign supervisor's terminal, at Michael's ask). Michael asked for a
  short supervisor command, whether to keep the recent memory commits, whether `harness memory` still needs checking,
  and the harness pruned to a working state. Three read-only agents mapped the code, the docs and n8n-home. Found:
  the memory work spans about 3,000 lines of code and about 200 check names; reverting PR #200 alone conflicts and
  leaves the rest; of n8n-home's harness paths only the debrief path ever ran (three events); about 68,800 lines of
  docs are finished or abandoned. Given: piece 1 to Michael. Done by the supervisor: piece 2 (a delegated agent was blocked by the session's worktree confinement and changed nothing). Delegated: piece 3. The backlog triggers list
  closed; its rows 3 and 4 moved here (pieces 4 and 7). Decisions 1 to 3 asked. **Later the same session:** the docs agent was blocked by the session's worktree confinement and changed nothing, so the supervisor did piece 2 itself (PR #216, with this list). The spec agent landed piece 3 (PR #217) once the confinement lifted; its checks held (row 3). The removal run's command is in piece 4.
