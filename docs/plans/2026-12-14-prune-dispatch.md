# Prune the harness: dispatch list (2026-12-14)

**Goal.** Michael has dropped the harness's self-improving memory work (2026-12-14: "the memory work was just adding
friction"). Today its code still runs at every run's end, and the repo carries it alongside two n8n paths that never
fired and about 68,800 lines of finished plans, specs and raw measurement dumps. When this effort is done, the harness
does what it did before the memory work, minus what was never used: no curator, no memory reviewer, no memory PRs, no
`harness memory`, no request inbox, no answer desk; the docs describe the system as it is; n8n-home keeps only the
debrief path that has real use. Shown by: the full suite green on main with the removed checks each named for removed
behaviour, `docs/architecture.md` and `README.md` with no section about removed parts, and the next real run ending
with no curator session and no memory PR.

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
| 3b | the remote workflow and the three decisions: Michael's way of working on this box from his laptop and phone chosen first (ssh drops, no dictation, awkward images; herdr and other options researched), then Decisions 1 to 3 answered in its light and the spec amended to match | interactive `claude` session (handoff `docs/plans/2026-12-14-prune-handoff.md`) | – | given 2026-12-14 | – |
| 4 | the removal run: builds the spec; at its end, also the backlog triggers' first real reading (moved from that list's row 3) | harness run | the spec (3) merged; the docs prune (2) merged; piece 1 done; the remote workflow session (3b) ended with Decisions 1 to 3 answered; no run of this repo alive | not started | – |
| 5 | n8n-home's half: remove what Decision 1 drops (by default the memory card, workflow 42, and the phone card's request path), under n8n-home's live-change protocol | `claude` session in `~/projects/n8n-home` | the removal run (4) merged, so the harness no longer sends what n8n stops taking | not started | – |
| 6 | Michael's undo steps for what the run removed: disable the request inbox's installed unit; drop `DESK=` and other removed settings from his config | Michael | the removal run (4) merged | not started | – |
| 7 | the read-only mode of the CLI (moved from the backlog triggers list, row 4): its spec's verb table cut to the verbs that remain, then built | harness run | the removal run (4) merged | not started | – |

<!-- status: not started · given <date> · running · ended short: <why> · missed: <what> · done · dropped -->

## Decisions (Michael's)

*(2026-12-14: Michael held Decisions 1 to 3 for more context: his choice of remote workflow (piece 3b) changes them. The answer desk is itself a Remote Control session, so it may become the main way he answers a run rather than something to remove.)*

1. **Open** · Which n8n parts stay? Of everything n8n-home built for the harness, only one path ever ran: a debrief
   event to the intake (workflow 10), a desk report (workflow 20) and an ntfy push, three times, the newest on
   2026-12-02. The memory card (workflow 42), the phone card (workflows 40 and 41) and the request inbox never fired
   once (no file under `/srv/n8n/files/cards/`). · waits on it: the run's third milestone (P3) and piece 5 · options:
   (a) drop only the memory card and its v2 event; (b) also drop the never-used phone card and request inbox, keep the
   debrief → desk report → ntfy path; (c) drop the whole event path: the harness posts to ntfy directly again, and
   n8n-home runs no workflow for the harness · recommended: **(b)**. It keeps the one path with real use (and an
   n8n piece for the portfolio), and removes everything that never ran.
2. **Open** · Does the answer desk stay? With `DESK=1` in your config, a Remote Control Claude session opens to brief
   you whenever a run needs you (`lib/desk.sh`, built 2026-10-19). The default is off, and no record shows it in use.
   · waits on it: P3 · options: (a) remove it; (b) keep it · recommended: **(a)**, unless your config has `DESK=1` and
   you use it.
3. **Open** · Who writes a project fact into `CLAUDE.md` once the curator is gone? Today a coding session may not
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
| the read-only mode | `HARNESS_READONLY=1`: `bin/harness` refuses every verb that writes, starts or answers (spec `docs/specs/2026-12-02-harness-readonly.md`) |

## Rules for this effort

- **Binds beyond `CLAUDE.md`:** n8n-home changes only from a session in its own directory, under its live-change
  protocol (suite and backup gates, snapshots, `scripts/deploy.sh --dry-run` first, the Check after).
- **Order:** pieces 2 and 3 run beside each other (docs only). The removal run (4) runs alone. Then 5, 6, 7.
- **The supervisor may queue** the removal run and the read-only mode's run on Michael's yes to that exact command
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

The command (from PR #217's body; the supervisor runs it on Michael's yes, or he pastes it):

```bash
cd ~/projects/agent-harness && harness queue add ~/projects/agent-harness --spec docs/specs/2026-12-14-prune.md --brief "Build docs/specs/2026-12-14-prune.md in full: milestones P1 (the memory work out), P2 (a coding session writes one Gotchas line again, memlint kept) and P3 (the request inbox and the desk out) in series, each with its review last. Proceed on the spec's defaults (Decision 3 (a), Decisions 1 (b) and 2 (a), Decision 4) and mark each one *default* in journal/decisions/<run date>-memory-abandoned.md; never park. MEMORY_POLICY is off for this run. Keep the spec's five invariants: no kept behaviour loses or changes its check; RAM is untouched (MemoryMax, MemoryPeak, the memory gate, memory peaks); no ledger file and no origin branch is touched; old records stay readable; removed whole, not reverted. Every removed check name belongs to removed behaviour, both fixtures updated in the same commit; checks added stay within each milestone's check_budget. CLAUDE.md line 19 goes in proposed_changes, never edited. Plain writing: call everything by what it is with its code after it (the curator session, curator(); the request inbox, lib/requests.sh)." && harness queue start
```

### 5 · n8n-home's half

**What and why.** n8n-home holds the memory card (workflow 42, `lib/memcard.js`, its tests and fixtures, and the v2
branches in the intake and card code), and under Decision 1 (b) the phone card's request path (workflows 40 and 41
and the requests mount in `deploy/compose.yml`). Only a session in n8n-home may change it, and its live-change
protocol applies: a removed workflow is unpublished, not deleted, on the instance.
**The supervisor checks.** n8n-home's PR merged and deployed (`/srv/n8n/DEPLOYED` names it); healthz ok; workflows
10, 20, 21, 30 and 90 active; then one debrief by hand reaches the phone (Michael's word).
**Takes.** 1 to 2 hours, attended for the deploy. The command is written when the run lands.

### 6 · Michael's undo steps

**What and why.** What the run removes from the code but cannot undo on the box. The commands are written when the
run lands: by default, `systemctl --user disable --now harness-requests.path`, removing `DESK`, `DESK_MODEL` and
`MEMORY_POLICY` from `~/.config/harness/config.sh`, and reinstalling the user file from `templates/user/CLAUDE.md`
(P3 edits its lines about the removed verbs; `~/.claude` is Michael's).

### 7 · The read-only mode

**What and why.** Moved from the backlog triggers list (row 4): its spec is on main (PR #215) and unbuilt. Its verb
table lists `memory`, `memlint`, `requests`, `desk` and `context` forms, some of which the run removes; the table is
cut to the verbs left, then the run is queued.
**Takes.** A spec edit (minutes), then a run of one milestone (a guess: 2 to 3 hours, $20 to $35).

## Log

- **2026-12-14, planning session, end.** Michael held Decisions 1 to 3 for more context and asked to hand the work to a fresh interactive session, together with a better remote workflow (herdr or similar): piece 3b and its handoff file. Piece 1 (the curator off) confirmed by Michael's paste the same evening.
- **2026-12-14, planning session** (in the redesign supervisor's terminal, at Michael's ask). Michael asked for a
  short supervisor command, whether to keep the recent memory commits, whether `harness memory` still needs checking,
  and the harness pruned to a working state. Three read-only agents mapped the code, the docs and n8n-home. Found:
  the memory work spans about 3,000 lines of code and about 200 check names; reverting PR #200 alone conflicts and
  leaves the rest; of n8n-home's harness paths only the debrief path ever ran (three events); about 68,800 lines of
  docs are finished or abandoned. Given: piece 1 to Michael. Done by the supervisor: piece 2 (a delegated agent was blocked by the session's worktree confinement and changed nothing). Delegated: piece 3. The backlog triggers list
  closed; its rows 3 and 4 moved here (pieces 4 and 7). Decisions 1 to 3 asked. **Later the same session:** the docs agent was blocked by the session's worktree confinement and changed nothing, so the supervisor did piece 2 itself (PR #216, with this list). The spec agent landed piece 3 (PR #217) once the confinement lifted; its checks held (row 3). The removal run's command is in piece 4.
