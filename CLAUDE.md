# agent-harness

A harness for long-running coding agents: a deterministic bash driver around headless Claude Code sessions (one
fresh session per feature, independent verify, verified milestones merged through PRs, usage-limit handling, a
queue, per-run retros and a debrief). `docs/architecture.md` is the system as it is; `journal/decisions.md` (D-H1 to D-H34) and `journal/decisions/` are why.

## This repo runs Michael's harness runs: what that means for a session working on it

- **The live harness is `~/projects/agent-harness` on `main`.** It drives real runs on this box right now. Never
  edit or check out anything in that checkout; work only in your worktree. **Finish what you start:** when the suite
  is green, push your branch, open a PR and merge it yourself (`gh pr merge --merge`; never force-push or rewrite
  `main`). A finding or spec is finished the same way, not left on a branch. The queue runner levels the live checkout
  with origin whenever no run is alive (`lib/sync.sh`); `harness sync` does it by hand, and only when no run is alive.
- **Never touch real runs or real state.** No `harness start/continue/queue/stop/pause/answer/merge/gc/debrief`
  except inside `tests/run.sh`'s throwaway environment; the one exception is a supervisor's, as the user file's
  *Harness commands* gives it (queueing a piece on Michael's yes, recording a decision he gave). Never open or write
  `~/.local/state/harness`, `~/worktrees/*` (other than your own), `~/.config/harness`, or `ledger/` and
  `journal/raw/` in this repo: what a session needs from them it reads through a `harness` command that only lists
  or shows (`harness status`, `report`, `trends`, and `backlog` and `needs` in their listing forms).
- **Never send a real notification.** Nothing may post to ntfy.sh or any other URL. Notifications are tested with a
  stub (the way `tests/stub-claude.sh` and `tests/stub-gh.sh` stand in for `claude` and `gh`).
- **No `~/.claude` edits.** Skills, settings and hooks there are Michael's; ship files in this repo and tell him
  the one command to install them.

## Code rules

- bash (`set -uo pipefail`), node ≥ 22.8 standard library only, `jq`, `git`, `gh`, `tmux`, `flock`. No npm packages.
- Match the surrounding style: short comments that say why, one-line usage headers on every lib file, pure
  functions in the `.mjs` files where they can be (exported, unit-tested in `tests/unit/<module>.test.mjs` under `node --test`).
- Every behaviour the driver or CLI gains is visible in `harness-log.md` (`note`) and gets a check in a
  `tests/checks/` file, written first and watched failing; a pure function's behaviour gets a test in `tests/unit/`,
  not a stub run.
- **Fakes mirror the live API.** Stub output copies real CLI/HTTP shapes (`tests/fixtures/`); never invent a format.
  The 2026-10-17 usage-limit miss came from a guessed stub line.
- A new behaviour in a pure function gets a unit test in `tests/unit/`, never a stub run.
- A stub run is added only for a driver behaviour no unit test can see, and goes in the check file named for its unit.
- A check that duplicates an existing assertion replaces it: the old name leaves the fixture in the same commit.
- A feature's checks are named for the behaviour, not for the feature id.

## How to verify

- The suite: `bash tests/run.sh` (see the run's prompt for its length; 10–11 min on this box on 2026-10-29; end-to-end
  with stub `claude`/`gh` on a throwaway repo; prints `PASS`/`FAIL` per check, a `<file>: <n> checks, <s> s, tier <fast|slow>` line per
  file, the slowest three with the wall time, and `N/M checks passed`). It must end with every check passing. It runs
  the files in `tests/checks/` (one per topic, each from a fresh throwaway state built by `tests/lib.sh`), `TEST_JOBS`
  at a time (default half the cores, 1 to 4; `TEST_JOBS=1` runs one after another); while iterating, run a subset by
  file name: `bash tests/run.sh gc` runs every file whose name contains `gc`. A new
  check goes in a `tests/checks/` file by topic, and its name gets one line in `tests/fixtures/check-names.txt` (the
  full run's conformance check fails on a name it doesn't list). The unit tier (`tests/unit/*.test.mjs`, flat
  `test("<check name>")` calls, one node process) runs alone under
  `node --test --test-isolation=none tests/unit/*.test.mjs` (spec reporter; a bare `tests/unit/` is no glob on node 24),
  as the suite's lines under `bash tests/run.sh unit-tier`; `--test-name-pattern "<regex>"` picks tests.
  `bash tests/run.sh --tier fast` runs the fast tier, and a new check file declares its tier on line 2 by
  journal/decisions/2026-11-03-suite-tiers.md's 30 s rule.
- Two commands, two moments: a coding session runs the fast tier (`bash tests/run.sh --tier fast`, the harness's
  `check.sh --fast`) while iterating and once last, and its `passes` stands on that green; the full suite
  (`bash tests/run.sh`) runs at verify. A change to `lib/driver.sh`, `lib/lane.sh`, `lib/record.sh`, `bin/harness` or a
  slow-tier check file also runs that file (`bash tests/run.sh <file>`) before the session ends.
- `bash -n` on every shell file you touch; `node --check` on every `.mjs`.
- Every retro reports the checks added, replaced and removed (`checks: +a ~b −c`, the record's `Checks` row).
- A spec may give each milestone a check-count budget (`check_budget`); a milestone over it says why in its last coding
  entry's `checks` field, and the verify note carries the reason.

## Where decisions and docs live

- A behaviour change gets a decision file `journal/decisions/<YYYY-MM-DD>-<slug>.md` (title, provenance, then
  finding · choice · rejected), cited as `decisions/<date>-<slug>`. Never number it and never append to
  `journal/decisions.md` (D-H1 to D-H34, closed): see `decisions/2026-10-21-one-file-per-decision`. Where a spec asks
  for "a `D-H<n>` entry", this file is what it means.
- Update `docs/architecture.md` (components, state, guards, end reasons as they apply) and `README.md` in the same
  milestone as the code.

## Where things go

- What happened, what you tried, what failed → your `entry.json` (the harness keeps the journal), never here.
- A decision → one file in `journal/decisions/` (`decisions/2026-10-21-one-file-per-decision`), never numbered.
  Overturned → edit it in place in its own file, plus one `Updated in place <date>: …` line; never a new file
  beside a dead one.
- A fact a fresh session would otherwise rediscover → one line under `## Gotchas`, edited in place (a
  coding session writes it: at most 160 characters, ending `(<run> <date>)`, 15 lines at most); a read-only session's
  → its `entry.json`'s `discoveries` with `affects: ["project"]`.
- The run's scope (what to build, drop or do first) → the run's brief, never this file.
- How to work here (rules, conventions, workflow) → Michael's: say it in your entry's `proposed_changes`.
- A finished change → `main`, merged by the session that made it once the suite is green (push, `gh pr merge --merge` or merge locally, delete the branch, remove the worktree), never left on a branch. In a harness run the harness merges.
- Anything the code, git or the suite can tell (test counts, file lists, constants) → nowhere.

## Gotchas
- tests/lib.sh runs under `pipefail`: never pipe a multi-write producer (sed/awk/git show, a log over 4 KiB) into `grep -q`, `grep -m` or `head` in a check; the early exit SIGPIPEs the producer now and then (141). Use `grep X > /dev/null`.
- check() evals its command in the check file's shell: an `exit` in it ends the whole file; fail with `false` or a flag (agent-harness-2026-10-28 2026-10-28)
- A {{X}} above {{SECTIONS}} in a prompt template turns run-scopes-services-gc/park-desk/stop-records/queue-debrief's same-prefix checks red: put it under This session (agent-harness-2026-10-29-2 2026-10-29)
- A check file name may not hold or sit inside another (suite-runner.sh namelint): requests-inbox.sh fails on inbox.sh (agent-harness-2026-11-07-3 2026-11-07)
- a check's regex on a glyph run is locale-bound: `grep -E "(─)+"` (BRE: parens literal), never `─+`; awk length: bytes (agent-harness-2026-10-29-2 2026-10-29)
- a card or view cuts every line at the width (100 off a TTY): a check comparing whole run.log lines sets COLUMNS=200 (agent-harness-2026-10-28 2026-10-28)
- tests/fixtures/check-names.txt is LC_ALL=C sorted: add run.sh <f>'s PASS names; a fast file's in check-names-fast.txt too (agent-harness-2026-11-04 2026-11-04)
- a stub exit 1 with no result line under 120 s reads as MET limit; only exit 124 reaches a role's failed-exit branch (agent-harness-2026-11-09 2026-11-10)
- F's memo (lib/record.sh) lives in its shell: one stored in $(F …), < <(…) or a pipe dies there; Fv <var> … keeps it (agent-harness-2026-11-03 2026-11-03)
- `[[ $(jq …) -ge 1 ]]`: a jq `null` is an unbound name under set -u and ends the file; test in jq (`>= 1` == true) (agent-harness-2026-10-28 2026-10-28)
- stub runs in one check file share origin main: update-ref it between runs; `git log --all` sees all runs' commits (agent-harness-2026-10-29-2 2026-10-29)
- stub-claude.sh is set -e, which holds in a `[[ … ]] && { … }` block: a stub step that may fail runs in `( set +e; … )` (agent-harness-2026-11-03 2026-11-03)
- a check that sources lib/*.sh needs `HARNESS_HOME=$HH`: a run's session inherits its driver's, so a missing one fails only in a plain shell (2026-10-29)
- A check may not read docs/plans or docs/specs: a doc a check keeps true lives under docs/ or tests/ (agent-harness-2026-11-10 2026-11-10)
- key-map-lint reads a node import string "'"$HH"'/lib/x.mjs" as a repo-root read: use "'$HERE'/../lib/x.mjs" (agent-harness-2026-11-03 2026-11-03)
