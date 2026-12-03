# Harness read-only mode: with `HARNESS_READONLY=1`, `bin/harness` refuses every verb that writes before it does anything, and runs every listing as today (2026-12-02)

**Goal.** `decisions/2026-12-02-harness-commands-by-effect` rules `harness` commands by what they do: a command that
only lists or shows is any session's; the rest are a supervisor's on Michael's yes, or Michael's. Today the rule is
enforced by prose: `CLAUDE.md` lines the permission classifier reads, and on 2026-12-02 it refused a supervisor's
`harness memory agent-harness`, a command that writes nothing. This spec gives the tool the rule. With
`HARNESS_READONLY=1` in its environment, `bin/harness` consults **one table** (`lib/readonly.mjs`) **before dispatch**
and refuses, before any side effect, every verb and verb form that writes state, the ledger or a run's files, that
starts, continues, queues, answers, pauses, stops or merges a run, that sends a notification, or that asks `gh` to
change anything; a verb the table does not know is refused too. Every verb that only lists or shows runs byte for
byte as today. The refusal is one stderr line naming the command and the variable, exit 3. One milestone, **R1**,
three features, the review last. Nothing is set by this spec: the variable is off until Michael decides who sets it.

**Provenance.**

| what | came from |
|---|---|
| the rule, and the gap this closes ("A read-only mode in the CLI … so tier 1 is enforced by the tool and not by the classifier's reading of prose. A code piece of its own.") | `journal/decisions/2026-12-02-harness-commands-by-effect.md`, *Not built yet*; the test suite redesign's dispatch list, Decision 48 |
| the six things this spec must hold (the table of verbs, one table consulted before dispatch, the checks with the byte-for-byte one, the Predictions, what it is not, one milestone with the review last) | this session's command |
| the classification of every verb, the awkward ones included; where the table lives; the exit code; the message; the value rule; `report`'s cache; fail-closed on an unknown verb | this spec session (judgment calls, each marked *default*) |
| the before column | read by hand on `main` at `648480be`, 2026-12-02, with the commands under *Read by hand* |

**Source.** `bin/harness` whole (the usage header, lines 2–116, is `harness help`; the dispatch `case` at line 902;
each `cmd_*`); `lib/sync.sh`, `lib/context.sh`, `lib/debrief.sh`, `lib/backlog.sh`, `lib/memory.sh`, `lib/desk.sh`,
`lib/eval.sh`, `lib/requests.sh` (the verbs `bin/harness` execs into); `lib/queue.mjs`, `lib/needs.mjs`,
`lib/memory.mjs`, `lib/summary.mjs`, `lib/status.mjs`, `lib/show.mjs` (which of them write); `docs/architecture.md`
§3 (the `bin/harness` row), §7 and §10; `README.md` *Steering*; `tests/lib.sh` (`suite_setup`, `status_stubs`),
`tests/checks/sync.sh` and `tests/checks/backlog-cli.sh` (the shape of a fast CLI check), `tests/unit/cli.test.mjs`
and `tests/unit/cli-same.mjs` (a served script's CLI tested in the unit tier); `docs/specs/2026-12-02-backlog-triggers.md`
(this spec's shape).

**Rules.** `CLAUDE.md` binds: worktree only; never touch real runs or real state; never a real notification; fakes
mirror the live API; a pure function's behaviour is a unit test in `tests/unit/`, a stub run only for what no unit
test can see, in the check file named for its unit, its tier by `decisions/2026-11-03-suite-tiers`'s 30 s rule; a
check that duplicates an assertion replaces it; checks are named for the behaviour; `bash -n`, `node --check`; one
decision file, `journal/decisions/<run date>-harness-readonly.md`; `docs/architecture.md` and `README.md` in the same
milestone as the code; `bin/harness` changes, so the session also runs its own check file and the fast tier before it
ends (`bash tests/run.sh readonly`, `bash tests/run.sh --tier fast`). **Proceed on the defaults written here; record
them marked *default*; never park.**

**Three invariants no feature may break.** (1) **Unset, nothing changes.** With `HARNESS_READONLY` unset, empty or
`0`, `bin/harness` runs every verb as today: the guard is one bash test, no process, no file. (2) **A listing is
byte for byte today's.** Under the variable, every verb classed *read* prints the same stdout and exits the same code
as without it. (3) **A refusal has no side effect.** A refused command leaves the state directory, the queue, the
ledger, every run's record and worktree, every git ref, `gh` and the notification channel exactly as they were; the
guard runs before the verb's own argument parsing, before `project_dir`, `state_of`, `harness_config`, any `mkdir`,
lock, `git`, `tmux`, `gh`, `curl` or `claude`.

## Depends on

- `main` at or after `648480be` (`decisions/2026-12-02-harness-commands-by-effect` merged). Nothing else.
- One run per project (`decisions/2026-10-21-queue-one-run-per-project`): the build starts when no run of this repo
  is alive.

---

## R1 · The table, the guard before dispatch, the docs

**Finding.** Read on `main` at `648480be`, 2026-12-02.

1. **Three prose lists name the verbs a session may run, and they disagree with the code.** `templates/user/CLAUDE.md`
   (*Harness commands*), `skills/supervise/SKILL.md` and `prompts/supervisor.md` each name a handful of verbs
   (`status`, `report`, `parked`, `sync`; the skill adds `report --md`). `harness help` lists 27 verbs in 51 verb
   forms (the table below). `needs`, `memory`, `backlog list`, `show`, `trends`, `memlint`, `queue list|show`,
   `desk --list` and `eval compare` are listings none of the three lists names. The classifier read the lists, not
   the code (the decision's finding 3).
2. **Every write has one first line.** Each writing verb's first side effect is one statement in `bin/harness` or in
   the `lib/*.sh` it execs (the table's third column). None writes before its `cmd_*` function or its exec: lines
   117–134 of `bin/harness` set variables and source function libraries (`lib/config.sh`, `lib/deploy.sh`,
   `lib/scope.sh`, `lib/tmux.sh`, `lib/needs.sh`, `lib/spec.sh`), none of which acts at top level. So a guard just
   above the dispatch `case` (line 902) is before every side effect.
3. **Some verbs are read-only by their own comments and in fact.** `cmd_status` (line 511: "read-only (no
   harness_config writes, no mkdir)"), `cmd_show` (538), `cmd_parked` (647), `cmd_needs` but for `done` (668),
   `cmd_queue list|show` (584: the `mkdir -p "$Q/done"` is skipped for them), `lib/status.mjs` ("Never writes",
   `docs/architecture.md`), `memory`'s listing (`lib/memory.sh` line 3: "asked of gh now and never written back";
   its two `mktemp`s are in `TMPDIR` and removed). `status` writes no cache: its one file is a `mktemp` for the
   overlap rows (line 532), removed at line 535.
4. **Five verbs are awkward**, and each is settled below with its reason: `report` rebuilds `<state>/<run>/summary.json`
   from the run's record (line 571) and copies `metrics.jsonl` beside it (572, 574); `context` writes a bundle under
   `<state>/events/<uuid>/` (`lib/context.sh` 191–198) **and removes bundles older than 30 days** (203, `context.mjs
   prune`); `debrief --dry-run` writes `<state>/debrief/<stamp>/context.md` (`lib/debrief.sh` 91) and its `fail()`
   notifies when a tool is missing (37, 45); `gc --dry-run` runs `git fetch -q --prune origin` on the project
   checkout (737) and prints `would:` for everything else; `sync` rebases, pushes and fast-forwards the live
   checkout (`lib/sync.sh` 34, 36, 39).
5. **The decision's tier 1 names two writers.** It lets any session run `harness sync` and `harness gc` on its own
   project. Both write (finding 4). A mode named read-only that ran them would be misnamed, and the byte-for-byte
   check could not hold for them.
6. **Exit codes today.** `bin/harness` exits 1 from `die` (a wrong argument, a missing run, a refused spec) and 0;
   the exec'd scripts exit 2 for usage. No path exits 3.
7. **The cost of a node start on this box is 0.02–0.03 s** (`node -e 0`, five runs). The listings take 0.05 s
   (`backlog`) to 0.26 s (`status`) and 1.65 s (`memory agent-harness`, one `gh pr view` per PR), three runs each.

### R1-01 · The table and the classifier: `lib/readonly.mjs`

**Choice.**

1. **One table, data, in one file.** `lib/readonly.mjs` exports `VERBS`: for each verb of `harness help`, either a
   plain class or a map of forms to classes, each class `{ effect: "read" }` or `{ effect: "write", what: "<short
   phrase>" }`. A verb with forms has a `"*"` default for the form the table does not name. The form key is the
   verb's first argument when the map names it (`list`, `show`, `add`, `done`, `--list`, `--dry-run`, …), the empty
   string when there is none, else `*`. No option is parsed and no argument is interpreted beyond that one word:
   the table decides on `argv[0]` and `argv[1]` alone, so nothing a form does later can change the verdict.
2. **Every verb and form in `harness help`, classed** (*default* for each; the third column is the first write on
   `main` at `648480be`, for the record and for the review; `<state>` is `$STATE_ROOT`):

   | verb · form | class | the write (file:line), or why it is a read |
   |---|---|---|
   | *(none)*, `help`, `-h`, `--help` | read | prints the header (`bin/harness` 927) |
   | `init <project> [--draft]` | write | `bin/harness` 222 `mkdir .harness`, 224/230 `cp`, 228 a `claude` session under `--draft` |
   | `start <project> …` | write | 357/359/370/372 a queue entry, 383/385 `git worktree add`, 389–402 the state dir, 429 the driver in tmux |
   | `continue <run-id> …` | write | 455 a queue entry, 463–470 attempts and markers reset, 474 `harness-log.md`, 476 `cmd_start` |
   | `merge <run-id>` | write | 482 `rm moved-*`, 485 the driver in merge mode (PRs through `gh`) |
   | `queue`, `queue list` | read | 584 skips the `mkdir` for `list|show`; 593 `status.mjs`, which never writes |
   | `queue show <n> [--parked]` | read | the same path |
   | `queue add …`, `queue add --continue …` | write | 604 `queue.mjs write`, 606/610 `queue_add` (`lib/queue.mjs` 62) |
   | `queue rm <n>` | write | 613 `rm` |
   | `queue clear` | write | 623 `rm` |
   | `queue start [--until]` | write | 624 → 255 the runner's tmux session |
   | `queue stop` | write | 625 `touch "$Q/STOP"` |
   | `queue park <n> [<why>]` | write | 617 `mv`, 618 the `.why` |
   | `queue unpark <n>` | write | 622 `queue_add`, `rm` |
   | `sync` | **write** (finding 5) | `lib/sync.sh` 26 `fetch`, 34 `rebase`, 36 `push`, 39 `merge --ff-only` on the live checkout |
   | `backlog`, `backlog list` | read | `lib/backlog.sh` 36 `backlog.mjs list` |
   | `backlog set …` | write | `lib/backlog.sh` 19–32 `write()`: the store under the ledger lock, 27 a ledger commit |
   | `backlog import <file>` | write | the same |
   | `backlog trigger …`, `trigger <id> --clear` | write | the same |
   | `memory [--last <n>] [<project>]` | read | `lib/memory.sh` 85–90: the ledger copied to a `mktemp`, `gh pr view` (88) **reads**, nothing written back |
   | `memory proposals <run>` | read | 35 `memory.mjs proposals` |
   | `memory accept|decline <run>/<n> --why` | write | 59 a ledger commit of `memory-answers.jsonl` (`lib/memory.mjs` 143) |
   | `memory decline <run> --why` | write | the same row, run-level |
   | `status [-a] [--since] [-p] [-v] [--json]` | read | `bin/harness` 511; the only file is a `mktemp` in `TMPDIR` (532), removed (535); no cache |
   | `status <run-id> [-v] [--json]` | read | the same |
   | `show <run-id> [<feature>] [--files] [--json]` | read | 538; `show.mjs` makes and removes a `mkdtemp` in `TMPDIR`; `GIT_OPTIONAL_LOCKS=0` |
   | `report [<run-id>…] [--md]` | **read, rebuilding a cache** (§3 below) | 571 `summary.mjs build > <state>/<run>/summary.json`, 572/574 `cp metrics.jsonl`, `summary.json` from the ledger |
   | `trends [--all] [--md] [--by version]` | read | 913 `summary.mjs trends` over `runs.jsonl` |
   | `debrief` | write | `lib/debrief.sh` 30 `mkdir -p "$Q"`, 53 the lock, 58 `debrief.running`, a session, the note, `notify` |
   | `debrief --dry-run` | **write** (§3) | 30 `mkdir -p "$Q"`, 91 `<state>/debrief/<stamp>/context.md` and `context.json`; 37/45 `notify` on a missing tool |
   | `context <run-id> | --since <ts> [--out <dir>]` | **write** (§3) | `lib/context.sh` 191 `mkdir -p <state>/events/<uuid>`, 197–198 the bundle, 203 `context.mjs prune` removes bundles older than 30 days |
   | `attach <run-id>` | **write** (§3) | `bin/harness` 914 `tmux attach`: a terminal into the driver's session |
   | `pause <run-id>` | write | 634 `touch PAUSE` |
   | `resume <run-id>` | write | 635 `rm PAUSE` |
   | `stop <run-id> [--why]` | write | 642 `STOP` |
   | `answer <run-id> <text>` | write | 694 `>> <state>/<run>/inbox.md` |
   | `requests` | write | `lib/requests.sh` 31 `mkdir`, 49–52 `done/`, and the `answer`, `queue add`, `queue start` and `gh` it runs |
   | `parked [<run-id>] [--json]` | read | `bin/harness` 647 |
   | `needs [<run-id>] [--all] [--json]` | read | 689 `needs.mjs list`, which never writes |
   | `needs done <run>/<n> [--why]` | write | 677 `needs.mjs done` (`lib/needs.mjs` 648–663: the item moved, the record's `needs.md`) |
   | `desk <run> [--why]` | write | `lib/desk.sh` 119 `mkdir`, 134 `harness-log.md`, 150 `notify`, 228 a `claude --remote-control` window |
   | `desk --debrief [--why]` | write | the same |
   | `desk --list` | read | 59–71 `tmux list-windows`, the `url` files read |
   | `desk --close <run>` | write | 72–76 kills the window |
   | `desk --all` | write | 77–84 kills the session, `rm` the `url` files, `runner.log` |
   | `memlint <project>` | read | `bin/harness` 918 `memlint.mjs`, which never writes |
   | `gc <project> [--all-merged] [--deps]` | **write** (finding 5) | 730 `scope_stop`, 736 `tmux_reap`, 737 `fetch --prune`, 786–788 worktrees removed, 851 deps, 861/880/887 branches deleted here and on origin, 896 `needs sweep` |
   | `gc <project> --dry-run` | **write** (§3) | 737 `git fetch -q --prune origin` moves the project's remote-tracking refs; everything else prints `would:` |
   | `eval run …` | write | `lib/eval.sh` 191–200 a harness worktree, results, clones; sessions that cost money |
   | `eval compare <A> <B>` | read | 225 `cmd_compare` reads two results directories |
   | `eval probes <dir>` | write | 254 `probes.json`; one `claude` session |

   27 verbs, 51 forms: 16 read, 35 write. A form the header does not list but the code has (`desk --gc`,
   `continue --queued`, `start --until-epoch`) falls under its verb's `*`, which is `write` for every verb with
   forms except `memory` and `needs`, whose unnamed forms are the listing's options and run id (`memory --last 3
   proj`, `needs r1 --json`).

3. **The awkward ones, and the principle that settles them** (*default*): **a verb is a read when, after it runs,
   the state directory, the queue, the ledger, every record and every git ref are as before, save a file it rebuilds
   in place from the run's own record and that nothing acts on**. By it:
   - **`report` is a read.** Its `summary.json` under `<state>/<run>/` is derived from the record (or copied once
     from the ledger when the worktree is gone), rewritten to the same bytes for the same record, and read only by
     views (`status`'s FINISHED cards). The decision's tier 1 names `report` as a listing, and a supervisor reads
     reports. It stays as it is; a stricter follow-up could build to a `mktemp` under the variable, and is not this
     spec's (the review checks the rebuild is idempotent).
   - **`context` is a write.** Each call makes a new directory under `<state>/events/` that n8n reads as an event's
     bundle, and prunes old ones: new files and deletions, not a rebuild. `--out <dir>` outside the state root would
     be a read, but a conditional allowance keyed on a path is a second grammar in the table; refused whole, and
     named under *After the run* as the first allowance Michael may want.
   - **`debrief --dry-run` is a write.** It leaves a new `<state>/debrief/<stamp>/` behind every time (nothing
     prunes it), makes `<state>/queue`, and can notify. What a reader wants from it, the context, is `harness context`'s
     too; both wait on the same later allowance.
   - **`gc --dry-run` is a write**, because its fetch moves refs in the project's checkout. Making the fetch
     conditional would let `--dry-run` be a read; that is a code change to `cmd_gc` outside this spec, and listed
     for Michael.
   - **`sync` and `gc` are writes** (finding 5): the variable's name is its promise. A session the decision lets
     sync or gc runs without the variable. Tier 1 is not narrowed by this spec; the variable enforces its
     listing part, which is what the classifier got wrong.
   - **`attach` is a write.** It is not a listing: it hands the caller a terminal into the driver's tmux session,
     where a keystroke steers the run. A headless session cannot use it anyway.
   - **`queue list` and `queue show`, `status`, `memory`'s listing** are reads by finding 3: no cache, `gh` read
     only, temporary files in `TMPDIR` removed before exit.
4. **`classify(argv)`** (pure) → `{ verb, form, effect: "read" | "write" | "unknown", what }`. `verb` is `argv[0]`
   (`""` → the help row), `form` the key that matched (`"*"` when the default did, `""` when there was no second
   argument). A verb the table does not hold is `unknown`.
5. **`refusal(argv, value)`** (pure) → one line, no newline inside:
   `harness <verb>[ <form>]: refused under HARNESS_READONLY=<value> (it writes <what>)` for a write, and
   `harness <verb>: refused under HARNESS_READONLY=<value> (not in lib/readonly.mjs's table)` for an unknown verb.
   `<form>` is printed when it is a named key (`queue add`, `needs done`, `desk --close`), not `*` or `""`. The verb
   and the variable are both in the line, as the goal asks; `<value>` is the variable's value as given, so a
   `HARNESS_READONLY=yes` reads back as such.
6. **`verbsOfHelp(text)`** (pure) → from the usage header's lines (`#   harness <verb> …`, the text between line 2
   and the first `set -` line, as `harness help` prints it), the set of verbs and, per verb, the bare sub-words
   (`[a-z]+`, with or without `[]`) that stand directly after the verb or directly after a ` | ` on that verb's
   lines: `queue` → `list show add rm clear start stop park unpark`; `backlog` → `list set import trigger`;
   `memory` → `proposals accept decline`; `needs` → `done`; `eval` → `run compare probes`; `desk` → none (its
   forms are flags); and the `--` forms on the verb's lines (`desk` → `--list --close --all --debrief`; `debrief` →
   `--dry-run`; `gc` → `--all-merged --deps --dry-run`). **`verbsOfDispatch(text)`** → the labels of the
   `case ${1:-help} in … esac` block (`pause|resume|stop` as three; `*` as the help row).
7. **The CLI.** `node lib/readonly.mjs <argv…>` (through `cli.mjs`'s `runCli`, as the served scripts): exit 0 and
   nothing printed for a read; the refusal line on stderr and exit 3 for a write or an unknown verb; the value it
   prints is `HARNESS_READONLY` from its environment. It is spawned, never served by the helper (`bin/harness` has
   none).
8. **The value rule** (*default*): the mode is on when `HARNESS_READONLY` is set, not empty and not `0`. `1` is the
   documented form. Any other non-empty value is on too, and the refusal line shows it.

**Checks (written first).** Pure, `tests/unit/readonly.test.mjs`, one `test()` per line:
- `readonly: classify names every listing form a read` (every read row above, with its options: `status -a --json`,
  `status r1 -v`, `queue`, `queue list`, `queue show 2 --parked`, `needs`, `needs r1 --all --json`, `parked r1`,
  `backlog`, `backlog list`, `memory`, `memory --last 3 proj`, `memory proposals r1`, `show r1 f1 --files`,
  `report r1 --md`, `trends --by version`, `memlint proj`, `desk --list`, `eval compare a b`, `help`, `--help`, none);
- `readonly: classify names every writing form a write with what it writes` (every write row above, one argv each,
  `what` non-empty);
- `readonly: a verb outside the table is unknown`;
- `readonly: the refusal is one line naming the command and HARNESS_READONLY` (the line for `queue add`, for
  `desk --close r1`, for `sync`, for `nosuch`; no `\n` inside; the value echoed as given);
- `readonly: the table holds every verb and sub-word harness help lists, and no other` (`verbsOfHelp` over
  `bin/harness` read from the repo, compared with `VERBS` in both directions: verbs, bare sub-words, `--` forms);
- `readonly: the table holds every label of the dispatch case, and no other` (`verbsOfDispatch` over `bin/harness`,
  both directions);
- `readonly: the form is the verb's first argument alone` (`memory --last 3 proj` is the listing, `needs r1` is the
  listing and `needs done r1/1` is not, `stop r1 --why x` is `stop`, `queue stop` is the queue's, `backlog trigger
  x --clear` is `trigger`, `gc proj --dry-run` is `gc`'s default: write);
- `readonly: the CLI exits 0 silent for a read and 3 with the line for a write or an unknown verb` (`spawnSync`
  on `lib/readonly.mjs`, the tier's `cli-same` pattern; stderr holds exactly the one line).

**Files.** `lib/readonly.mjs` (`VERBS`, `classify`, `refusal`, `verbsOfHelp`, `verbsOfDispatch`, `main`),
`tests/unit/readonly.test.mjs`, `tests/fixtures/check-names.txt` and `check-names-fast.txt` (the unit tier's names
are the fast tier's).

### R1-02 · The guard in `bin/harness`, the stub checks, the docs and the decision

**Choice.**

1. **One line, just above the dispatch** (`bin/harness`, before `case ${1:-help} in`), with a two-line comment that
   names the decision file and the table:
   ```bash
   # HARNESS_READONLY (not empty, not 0): a verb that writes is refused here, before anything else runs
   # (lib/readonly.mjs: the one table; decisions/<run date>-harness-readonly). Unset, this line is one test
   [[ -z ${HARNESS_READONLY:-} || $HARNESS_READONLY == 0 ]] || node "$HARNESS_HOME/lib/readonly.mjs" "$@" || exit $?
   ```
   Unset: one `[[ ]]`, no process (invariant 1). Set: one node start (finding 7), then the verb runs or the exit
   code is the classifier's (3; a node that cannot start fails closed with its own code). Nothing between
   `set -euo pipefail` (117) and this line acts (finding 2), so the guard is before every side effect (invariant 3).
2. **Exit 3** (*default*): 1 is `die` (the argument was wrong, the run is missing), 2 is usage in the exec'd scripts;
   3 is free in `bin/harness` and lets a caller (a skill, n8n, a check) tell "refused by policy, nothing happened"
   from "failed". `needs.mjs open` and `inbox.mjs unstop` return 3 to their shell callers, never as `bin/harness`'s
   exit, so no caller of the CLI reads 3 today.
3. **The variable is never handed on.** `cmd_start` passes a fixed list of `HARNESS_*` names to a tmux-started
   driver (407–411); `HARNESS_READONLY` is not added to it, and no form of `start`, `continue`, `queue start` or
   `desk` passes the guard, so no run, runner or desk ever inherits it. A listing's own children (`status.mjs`,
   `needs.mjs`, `gh pr view`) inherit it and read it not at all.
4. **The header gains one line** at the end of the verbs, before *Where things live* (the completeness parser reads
   `#   harness <verb>` lines only, so this line is outside its grammar):
   `#   HARNESS_READONLY=1 harness <verb…>  refuses every verb that writes, starts, answers, stops, merges, notifies or changes gh (exit 3, one line; lib/readonly.mjs); the listings run as they are`.
5. **Docs, in this milestone.** `docs/architecture.md` §3, the `bin/harness` row: one sentence on the guard and the
   table; §7 *Guards*: one row (`Read-only mode` · what trips it · what it does · where); §10: the variable among
   the environment switches. `README.md` *Steering*: one short paragraph, "Looking without touching", with the line
   to prefix and what it refuses, and that nothing sets it by default. The decision file
   `journal/decisions/<run date>-harness-readonly.md`: title, provenance (the 2026-12-02 decision's *Not built yet*,
   this spec), finding (1, 3, 4, 5 above in short), choice (the table in one `.mjs`, the guard's place, exit 3, the
   principle of §R1-01.3 and the five awkward verdicts, the value rule, who sets it: nobody yet), rejected (below).
6. **Rejected**, for the decision file: a bash `case` in `bin/harness` as the table (no pure function to unit-test,
   and the header and the case would be two grammars nobody compares); a guard inside each `cmd_*` (the prose-list
   problem again: the next verb forgets it); letting `sync` and `gc` through because tier 1 names them (the name
   would lie, and invariant 3's check could not hold); a path-conditional allowance for `context --out` (a second
   grammar; listed for later instead); `HARNESS_READONLY` on when set to anything, `0` included (a `0` that turns a
   mode on surprises); a settings-file deny instead of a CLI guard (what it is not, below).

**Checks (written first).** `tests/checks/readonly.sh`, `# tier: fast` (a few dozen CLI calls on a throwaway state
with `status_stubs`'s runs and one queued entry; no run starts; well under the 30 s rule), one `check` per line:
- `readonly: a listing prints the same bytes and exit code as without the variable`: for `status`, `status --json`,
  `status <run>`, `queue`, `queue show 1`, `needs`, `needs <run> --json`, `parked`, `backlog`, `trends --md`,
  `memory` (the stub `gh`), `show <run>`, `report <run> --md`, `memlint proj`, `desk --list`, `help`: stdout under
  `HARNESS_READONLY=1` `cmp`s with stdout without it, and the exit codes match (`COLUMNS=200`, `HARNESS_TTY=0`,
  `HARNESS_NOW` pinned as `status_bulk` pins it, so a clock tick cannot differ);
- `readonly: a write is refused with exit 3 and one stderr line naming the command and HARNESS_READONLY`: every
  write form of the table with a plausible argv (`start proj --spec SPEC.md`, `continue r`, `merge r`,
  `queue add proj --spec SPEC.md`, `queue rm 1`, `queue clear`, `queue start`, `queue stop`, `queue park 1`,
  `queue unpark 1`, `sync`, `backlog set x specced`, `backlog import f`, `backlog trigger x --clear`,
  `memory accept r/1 --why x`, `memory decline r --why x`, `debrief`, `debrief --dry-run`, `context r`, `attach r`,
  `pause r`, `resume r`, `stop r`, `stop r --why x`, `answer r hi`, `requests`, `needs done r/1`, `desk r`,
  `desk --debrief`, `desk --close r`, `desk --all`, `init proj`, `gc proj`, `gc proj --dry-run`, `eval run`,
  `eval probes d`): each exits 3, stdout empty, stderr one line matching
  `^harness <verb>( <form>)?: refused under HARNESS_READONLY=1 \(it writes .+\)$`;
- `readonly: a refused verb leaves the state directory, the queue, the ledger, the project's refs, the gh log and the
  curl log byte for byte unchanged`: before the loop above, a snapshot (`find -type f | sort` with `sha256sum` of
  each file, plus the sorted path list, of `$HARNESS_STATE` and `$HARNESS_LEDGER`; `git for-each-ref` of `$T/proj`
  and `$T/origin.git`; `git worktree list --porcelain`; `$T/gh.log`, `$T/curl.log`, `$T/notify-cmd.log` as they
  are or absent); after every refused call the same snapshot `cmp`s equal (one `check`, the first difference named
  with its command);
- `readonly: a verb the table does not hold is refused, not shown the header`: `harness nosuch` exits 3 with the
  `not in lib/readonly.mjs's table` line and prints nothing; without the variable it prints the header as today;
- `readonly: the guard runs before the verb's own argument check`: `harness answer` and `harness stop` with no
  arguments exit 3 with the refusal, not 1 with usage; `harness start` with no project likewise;
- `readonly: unset, empty or 0, every verb runs as today`: `HARNESS_READONLY=0 harness answer r hi` prints
  `queued for the next session` and the line lands in `inbox.md`; `HARNESS_READONLY= harness queue stop` writes
  `STOP`; unset, `harness nosuch` prints the header.

No unit test can see these: the guard's place in `bin/harness`, the exit code reaching the caller, the absence of
side effects across the real `cmd_*` paths and the exec'd scripts.

**Files.** `bin/harness` (the guard, the header line), `docs/architecture.md`, `README.md`,
`journal/decisions/<run date>-harness-readonly.md`, `tests/checks/readonly.sh`, `tests/fixtures/check-names.txt`,
`tests/fixtures/check-names-fast.txt`. The check file's name holds no other check file's name and sits inside none
(`suite-runner.sh` namelint; `verify-retro-read-only.sh` differs by its hyphen).

### R1-03 · Review (Opus)

Sized to the milestone: an Opus reader of R1's diff, the review feature last. Hardest first:

- **Invariant 3 at the trace.** `HARNESS_XTRACE=<dir> HARNESS_READONLY=1 harness start proj --spec SPEC.md` on the
  suite's throwaway state (inside `tests/run.sh`'s environment, never the live one): the trace holds no `mkdir`,
  `>`, `>>`, `git`, `tmux`, `gh`, `curl`, `claude`, `flock` before the `node … readonly.mjs` line and nothing after
  it. The same for `gc proj --dry-run`, `context r`, `sync` and `nosuch`.
- **Invariant 1 at the diff.** `git diff main -- bin/harness` is the guard's three lines and the header's one;
  nothing else moved. With the variable unset, `bash -x` of `harness status` shows one `[[ ]]` more and no new
  process.
- **Invariant 2 at the bytes.** The listing check's `cmp` on every read row, read; then `harness report <run>`
  twice under the variable: `<state>/<run>/summary.json` identical after each (the cache's rebuild is idempotent).
- **The table against the code, by hand.** Each write row's `file:line` opened and the statement there read as the
  verb's first write; each read row's path read for a write the survey missed (`grep -n 'writeFile\|mkdir\|>>\|> "'`
  over the `.mjs` and `.sh` it runs). A miss is a row changed in the same feature, with the unit test's argv list.
- **Fail-closed, both ways.** Add a dummy `#   harness zap <x>` line to a copy of the header and a `zap)` label to
  a copy of the case: the two completeness tests go red (run against the copies). Remove `desk --list` from the
  table: the help test goes red.
- **The cost.** `harness status` five times with and five without `HARNESS_READONLY=1` on the throwaway state; the
  medians and the node start's 0.02–0.03 s go in the review file against the Predictions row.
- **The docs.** `docs/architecture.md` §3, §7, §10 and `README.md` say what the code does, name the exit code and
  the variable, and say nothing sets it by default; the decision file's *rejected* holds the six above.

Findings are fixed in the same feature; the review's file is `docs/plans/<run date>-R1-review.md`.

---

## Read by hand (2026-12-02, `main` at `648480be`): the before column

**The commands.** Read-only, from a worktree of this repo; the live state only through listings.

- `cat -n bin/harness`: the header (2–116), the sources (117–134), each `cmd_*`, the dispatch (902–928).
- `cat -n lib/sync.sh lib/context.sh lib/debrief.sh lib/backlog.sh lib/memory.sh lib/desk.sh lib/eval.sh lib/requests.sh`:
  each exec'd verb's first write.
- `grep -n 'writeFile\|appendFile\|mkdirSync\|renameSync\|rmSync\|unlinkSync' lib/status.mjs lib/show.mjs lib/needs.mjs lib/summary.mjs lib/memory.mjs lib/queue.mjs lib/overlap.mjs lib/parked.mjs lib/memlint.mjs`:
  which `.mjs` a listing runs can write (`status.mjs`, `show.mjs` but a `mkdtemp` it removes, `parked.mjs`,
  `overlap.mjs`, `memlint.mjs`: none; `needs.mjs`: `open`, `sweep`, `done` only; `summary.mjs`: `ledger-line` and
  `memory-line` only; `queue.mjs`: `add` and `write` only; `memory.mjs`: `answer` only).
- `grep -o 'exit [0-9]' bin/harness | sort | uniq -c`: `exit 0` once, `exit 1` six times, no 3.
- `for i in 1 2 3 4 5; do /usr/bin/time -f %e node -e 0; done`: 0.02 0.02 0.02 0.03 0.02 s.
- `harness status`, `queue`, `needs`, `backlog`, `trends`, `memory agent-harness`, three calls each on the live
  state, `$EPOCHREALTIME` around them: 0.26, 0.15, 0.16, 0.05, 0.06, 1.65 s per call.
- `harness help | wc -l`: 115 lines; the verbs and forms counted by hand into the table (27 verbs, 51 forms).

**What the lists say today.** `templates/user/CLAUDE.md` *Harness commands*, `skills/supervise/SKILL.md` and
`prompts/supervisor.md` name `status`, `report`, `parked`, `sync`, `show`, `trends`, `needs`, `memory`, `backlog`,
`queue` in their listing forms, in words; the classifier refused `harness memory agent-harness` on 2026-12-02
(the decision's finding 3). No prose names `memlint`, `desk --list` or `eval compare`.

## Milestones

| M | Contents | After | `check_budget` |
|---|---|---|---|
| R1 | R1-01 `lib/readonly.mjs` (`VERBS`, `classify`, `refusal`, `verbsOfHelp`, `verbsOfDispatch`, the CLI) and its unit tests; R1-02 the guard in `bin/harness`, the header line, `tests/checks/readonly.sh`, `docs/architecture.md` §3 §7 §10, `README.md`, `journal/decisions/<run date>-harness-readonly.md`; R1-03 review | `[]` | 16 |

Three features, the review last. The suite ends green; the fast tier stands under a coding session's `passes`,
the full suite at verify. `bin/harness` changes, so R1-02 runs `bash tests/run.sh readonly` and the fast tier before
the session ends; no slow file changes. One check file is added, `# tier: fast` on its line 2, its six names in
`tests/fixtures/check-names.txt` and `check-names-fast.txt` (`LC_ALL=C` sorted), the eight unit names likewise. The
budget covers the 8 unit tests and 6 stub checks named above and two to spare; a milestone over it says why in its
last coding entry's `checks` field.

## Predictions (for the retro and the supervisor)

| Measure | before (read by hand, 2026-12-02) | after R1 |
|---|---|---|
| a listing's wall time, variable unset | `status` 0.26 s, `queue` 0.15, `needs` 0.16, `backlog` 0.05, `trends` 0.06, `memory agent-harness` 1.65 (three calls each, live state) | **unchanged within noise**: the guard is one `[[ ]]`; the review's five timings differ from these by less than the run-to-run spread |
| a listing's wall time, variable set | – | **+ one node start, 0.02–0.03 s**; `status` under 0.30 s; nothing else differs (invariant 2) |
| verbs and forms classified by the tool | 0 (three prose lists of 4–10 verbs each, none complete) | **27 verbs, 51 forms** (16 read, 35 write), every one in `harness help`, in one table a unit test holds to the header and the dispatch |
| a verb that can be added without a classification | every one today | **none**: the two completeness tests go red |
| checks added against the budget | – | **14 of 16** (8 unit, 6 stub; one fast check file added, no slow file touched) |
| bytes changed in state, queue, ledger, refs, `gh` and notifications by a refused command | – | **0** (the snapshot check, 35 forms) |
| bytes changed in a listing's stdout by the variable | – | **0** (16 read rows `cmp`'d) |
| `bin/harness` lines changed | – | **4** (the guard's three, the header's one) |
| the classifier refusing a supervisor's listing | 1 on 2026-12-02 (`harness memory agent-harness`) | **measured, not predicted**: with `HARNESS_READONLY=1 harness …` on the command line, prompts and the classifier have one thing to name; whether they do is Michael's next step (below) |
| what sets the variable | nothing | **nothing**: this spec sets no default; the first setter is a decision of Michael's |

**Falsifiers.**

- **A listing whose bytes differ under the variable** (a child read the variable; the node start changed `TMPDIR`
  or the locale; a listing that writes a cache the guard's run moved). The `cmp` check names the verb; the fix is
  in the verb or the table, never a looser check.
- **A write that passes the guard**: a form the table misparses (`argv[1]` not where the form is), or a verb added
  without a row. The completeness tests catch the second at the next unit run; the first is a unit test's argv
  added and the table's rule tightened. One such miss is recorded in the decision file.
- **A refusal with a side effect**: the snapshot check differs. First suspects: something sourced above the guard
  began to act at top level, or the guard moved below a `cmd_*`.
- **A read a supervisor needs refused** (`context`, `debrief --dry-run`, `gc --dry-run` are the three named
  candidates): the first complaint goes in the decision file with the command; the allowance is a row changed and
  the code made to earn it (the fetch made conditional, the bundle written outside state), never the variable
  unset in the prompt.
- **A listing slower by more than the node start** when set, or slower at all when unset (invariant 1 broke).
- **The variable reaching a run** (a driver's own `harness` calls refused): impossible by §R1-02.3 while no
  starting form passes; a run that shows the refusal line in `run.log` means one did.

## What it is not

- **Not a change to permission settings.** `~/.claude/settings.json`, its allows and denies, and the classifier's
  reading of `CLAUDE.md` are untouched. The variable is a switch on the tool, not a rule on the box.
- **Not a security boundary.** A session that wants to write unsets the variable, or calls `lib/sync.sh` itself.
  The mode guards against **mistakes**: a supervisor's slip, a prompt's ambiguity, a classifier that reads prose.
  It gives prompts and the classifier one thing to name (`HARNESS_READONLY=1 harness …`) instead of a list of verbs.
- **Not a narrowing of the decision's tiers.** Tier 1 still lets any session `sync` and `gc` its own project; a
  session that does so runs without the variable. The variable enforces tier 1's listing part.
- **Who sets it.** *Default*: **nothing**. No config, no template, no skill, no prompt in this repo sets it. A later
  decision of Michael's may set it for supervisor sessions (the supervise skill's step, a prompt's first line, or
  `HARNESS_READONLY=1 harness` as the form the user file names), and may add the `--out`, `--dry-run` allowances
  above once the code earns them. Those are his and come after this one has refused something by mistake, or
  nothing, for a while.
- Not a change to any verb's own behaviour or output, to `lib/*.sh` run directly, to the queue runner, the driver,
  the desk or n8n's requests, which never see the variable.

## After the run (Michael)

- **Trying it**, on the live checkout once the build has merged and the checkout is level with it:
  `HARNESS_READONLY=1 harness status` (as today), `HARNESS_READONLY=1 harness queue stop` (one line, exit 3,
  nothing written; `harness queue` shows no `STOP`).
- **Where the table is.** `lib/readonly.mjs`, `VERBS`. A new verb or form goes there in the same commit as its
  header line and its `case` label, or the unit tier is red.
- **Yours to decide**, each marked *default* above: `sync` and `gc` refused under the variable (or let through, as
  tier 1 reads); `report` kept as a read with its cache rebuild; `context`, `debrief --dry-run` and `gc --dry-run`
  refused until the code earns an allowance; `attach` refused; exit 3; the value rule (`0` is off); and, above all,
  **who sets the variable**: the supervise skill, the supervisor prompt, the user file's *Harness commands* line
  (one sentence: "a session that must only look prefixes `HARNESS_READONLY=1`"), or nobody yet.
- **The three prose lists** (`templates/user/CLAUDE.md`, `skills/supervise/SKILL.md`, `prompts/supervisor.md`) are
  not changed by this spec. If the variable becomes the rule, each can say the one line instead of the verbs.
