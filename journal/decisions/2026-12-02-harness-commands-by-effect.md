# Harness commands are ruled by what they do; a supervisor queues a piece on Michael's yes

*(2026-12-02, the test suite redesign's supervisor session 32 with Michael; the redesign's dispatch list
`docs/plans/2026-11-03-test-suite-redesign-dispatch.md`, Decision 48; revises the *Harness commands* line of
`decisions/2026-10-24-permissions-policy` and this repo's `CLAUDE.md` line on `ledger/`)*

## Finding

- Three lines of prose named the `harness` commands a session may run as a list of four verbs (`status`, `report`,
  `parked`, `sync`): the user file (`templates/user/CLAUDE.md`, 2026-10-25), the supervise skill and a supervisor's
  prompt. All three are older than `harness needs` (2026-10-28), `harness memory` (2026-11-07) and `harness backlog`'s
  listing, so the lists never weighed them. A list of verbs goes stale with every new command.
- The cost was a step by hand per listing: on 2026-12-02 Michael pasted `harness memory agent-harness` and its five
  timings for the supervisor, a command that writes nothing (a stub check pins the ledger's hashes).
- The prose is enforced, not advisory. `~/.claude/settings.json` allows `Bash(harness:*)`, but in auto mode Claude
  Code's permission classifier reads `CLAUDE.md` and refused the supervisor's own `harness memory agent-harness`
  (`Unauthorized Access`). So the wording is the gate, and it has to say what is meant.
- This repo's `CLAUDE.md` said never read `ledger/`. The reason holds for the files (a session that opens them reads
  every project's run records, and a write there is a ledger commit), not for a `harness` command that prints a view.
- Starting a queued run is a keystroke once Michael has decided: the queue already refuses a second run of a project
  and a spec that is not on `origin/main`, and a queued run is as visible from `harness status`, the phone and its
  `INBOX.md` whoever queued it.

## Choice

- **The rule is by effect, in four tiers** (the user file's *Harness commands*):
  1. *Reading is any session's:* a `harness` command that only lists or shows, `harness sync`, and `harness gc` on its
     own project. The ledger and a run's state are read through these, never by opening their files.
  2. *Recording what Michael decided is a supervisor's:* `harness backlog set` or `import`, `harness needs done --why`,
     carrying an answer he gave in the same conversation.
  3. *Queueing on his yes is a supervisor's:* `harness queue add` and `harness queue start`, after his yes in the same
     conversation to that exact command for that one piece. The command is the dispatch list's, verbatim from
     `origin/main`. A yes never carries to the next piece.
  4. Anything else that starts, continues, answers, stops or merges a run stays with Michael, the queue or a desk.
- **A supervisor starts no `claude` session.** He could not watch or steer a session it spawned, and it would be
  checking work it launched. It says when a piece is better started by him: a session, a piece that touches a live
  system or hardware, the first piece of a new kind.
- **The supervise skill lives in this repo** (`skills/supervise/`), linked into `~/.claude/skills/` the way
  `skills/harness-answer` is, so a change to it lands by PR.
- **This is one rung.** Queueing without asking when every check on the last piece held is a later rung, taken only
  after this one has been right several times (the same test as memory's `auto`).

## Rejected

- *Longer lists of verbs:* the supervisor's first proposal. Stale again at the next command.
- *A standing yes for an effort:* the decision to start would move with the keystroke.
- *The supervisor continuing, answering, stopping or merging:* each changes a run's course on a judgment.
- *The supervisor starting `claude` sessions:* above. The cleaner route, if wanted, is a prompt-only session as a
  kind of thing the queue runs.

## Not built yet

- A read-only mode in the CLI (`HARNESS_READONLY=1`: `bin/harness` refuses every verb that writes, starts or
  answers, with a check per verb), so tier 1 is enforced by the tool and not by the classifier's reading of prose.
  A code piece of its own.
