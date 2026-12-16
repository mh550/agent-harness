<!-- harness: rendered from entries.jsonl after every session; edits here are overwritten -->
# Progress — run `agent-harness-2026-12-16` (agent-harness)

What this file is: the run's journal for your phone, newest entry first; the harness renders it from `entries.jsonl` after every session. This run builds milestone P3 of `docs/specs/2026-12-14-prune.md` only (your brief of 2026-12-16 01:58): the request inbox (`harness requests`, lib/requests.sh) and the desk (`harness desk`, lib/desk.sh, `DESK=1`) out, then the review. P1 and P2 are already on main.

The feature list (`feature_list.json`, same directory): P3-01 the request inbox out → P3-02 the desk out → P3-03 the review, each after the one before. `passes` flips as a session finishes; the harness verifies the milestone independently when all three pass and merges it into `main`. Decisions 1 (b) and 2 (a) are yours of 2026-12-14; every other default the spec marks stays *default*, recorded in `journal/decisions/2026-12-15-memory-abandoned.md`.

To steer: edit `INBOX.md` on branch `harness/agent-harness-2026-12-16` from the GitHub app. Its first line `status: run` → `status: pause` or `status: stop`; answers to questions go under `## Answers`. The harness pulls before every session.

### 2026-12-16 02:24 · P3-01 · passes

The request inbox (harness requests, lib/requests.sh, lib/requests.mjs, the two systemd units) is deleted whole with its 40 checks, fixtures, README and architecture sections; `harness requests` is now an unknown verb. The two decision files that built it and decisions/2026-12-15-memory-abandoned (Decision 1 (b)) say so in place.

- **Files:** bin/harness, lib/requests.sh, lib/requests.mjs, systemd/harness-requests.path, systemd/harness-requests.service, tests/checks/request-files.sh, tests/unit/requests.test.mjs, tests/fixtures/requests/, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt, README.md, docs/architecture.md, +3 more
- **Verified:** Fast tier green once, last (1028 tests, 129 s); unit 514/514; backlog-cli 13/13; slow files queue-debrief 74/74 and gc-tmux 5/5 (bin/harness changed). In the suite's throwaway state `harness requests` and `harness nosuchverb` both exit 0 with the same first line and no requests/ directory (before the removal the same probe ran the inbox). checks-diff on check-names.txt: added 0, replaced 0, removed 40. The full suite was not run; it runs at verify.
- **Tests:** 1882 → 1842
- **Discovery** (affects P3-02): docs/architecture.md moved up by 2 lines after line 63, 3 after the state table's Request inbox row and 5 after the guard table's; README.md by 1 after line 65 and 21 after line 267; bin/harness by 5 after line 62 and 6 after the dispatch arm: P3-02's line numbers shift by that much
- **Discovery** (affects P3-03): The *default* (P1) line on a request file with "v": 2 in decisions/2026-12-15-memory-abandoned now ends (until P3-01 removed the request inbox whole)
- **Discovery** (affects run): After the run, Michael's step: the request inbox's units linked on this box lose their files once the live checkout is levelled; systemctl --user disable --now harness-requests.path harness-requests.service, then remove both from ~/.config/systemd/user/ and systemctl --user daemon-reload (the spec's After the run)
- *01-P3-01 · claude-opus-5-5*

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
