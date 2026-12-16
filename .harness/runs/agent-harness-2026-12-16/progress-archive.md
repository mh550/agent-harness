<!-- harness: rendered from entries.jsonl after every session; edits here are overwritten -->
# Progress — run `agent-harness-2026-12-16` (agent-harness)

What this file is: the run's journal for your phone, newest entry first; the harness renders it from `entries.jsonl` after every session. This run builds milestone P3 of `docs/specs/2026-12-14-prune.md` only (your brief of 2026-12-16 01:58): the request inbox (`harness requests`, lib/requests.sh) and the desk (`harness desk`, lib/desk.sh, `DESK=1`) out, then the review. P1 and P2 are already on main.

The feature list (`feature_list.json`, same directory): P3-01 the request inbox out → P3-02 the desk out → P3-03 the review, each after the one before. `passes` flips as a session finishes; the harness verifies the milestone independently when all three pass and merges it into `main`. Decisions 1 (b) and 2 (a) are yours of 2026-12-14; every other default the spec marks stays *default*, recorded in `journal/decisions/2026-12-15-memory-abandoned.md`.

To steer: edit `INBOX.md` on branch `harness/agent-harness-2026-12-16` from the GitHub app. Its first line `status: run` → `status: pause` or `status: stop`; answers to questions go under `## Answers`. The harness pulls before every session.

### 2026-12-16 02:17 · init · passes

3 features, one milestone P3 (check budget 1): P3-01 the request inbox out (harness requests, lib/requests.sh, lib/requests.mjs, the systemd units, 2 check files, docs, 2 decision lines); P3-02 the desk out (harness desk, lib/desk.sh, DESK, its callers, gc arm, park-desk.sh section, docs); P3-03 the Opus review. P1 and P2 are on main: no feature for them.

- **Files:** .harness/runs/agent-harness-2026-12-16/feature_list.json
- **Discovery** (affects run): P3 keeps the spec's and the brief's three features, so the step lint reports one review-small line on P3-03 (two build features): Michael's brief names the review P3-03 as its own feature; the lint note is expected, not a slip
- **Discovery** (affects run): tests/checks/park-desk.sh: the desk section is `# ---- the desk:` at line 339 to the end (466), 28 checks (25 named desk, 3 on the stub's interactive mode and URL timing); `Answer with Claude only when DESK_URL is set` at 289 is a park case and stays
- **Discovery** (affects run): The spec's line numbers moved: lib/lane.sh:569 is 579; bin/harness desk lines are 71–72, 83, 330, 394 (HARNESS_DESK_SESSION/HARNESS_DESK_WAIT in the tmux pass-through list, which the spec does not name), 720, 757–763, 786, 807, 828, 910; requests at 63 and 907; lib/record.sh desk() 436–444 with calls at 433, 882, 896
- **Discovery** (affects run): journal/decisions/2026-12-15-memory-abandoned.md already records Decisions 1 (b) and 2 (a) as decided by Michael 2026-12-14 (P1-03 wrote them, with `built by P3`): P3-01 and P3-02 turn their bullet to past tense and the `*default* (P3, not built yet)` line to `*default* (P3)`; nothing is added as new
- **Discovery** (affects run): gc-tmux.sh and queue-debrief.sh use HARNESS_DESK_SESSION only as a stand-in for a tmux session that is no run's name (the reaper spares it): kept behaviour, so those two names are replaced for the kept half, not removed; lane.test.mjs's three endKind names likewise
- **Discovery** (affects run): Fixture counts to expect: request-files.sh has 18 checks and requests.test.mjs 22 tests; check-names.txt holds 1881 names and check-names-fast.txt 1067 before P3; desk names are 33 in the full fixture and 6 in the fast one, request names 39 of which `same-project starts: continue <ended run> …` is kept
- **Discovery** (affects run): The `desk() { :; }` stubs in needs-review.sh, resolve-session.sh and needs-git.sh (check files that source lib/record.sh) are the desk's and go with desk(); tests/fixtures/check-agent-harness.txt, overlap-spec.md and tests/split.sh name the desk as copies of real output and stay
- *00-init · claude-fable-5-1*
