<!-- harness: rendered from entries.jsonl after every session; edits here are overwritten -->
# Progress — run `agent-harness-2026-12-16` (agent-harness)

What this file is: the run's journal for your phone, newest entry first; the harness renders it from `entries.jsonl` after every session. This run builds milestone P3 of `docs/specs/2026-12-14-prune.md` only (your brief of 2026-12-16 01:58): the request inbox (`harness requests`, lib/requests.sh) and the desk (`harness desk`, lib/desk.sh, `DESK=1`) out, then the review. P1 and P2 are already on main.

The feature list (`feature_list.json`, same directory): P3-01 the request inbox out → P3-02 the desk out → P3-03 the review, each after the one before. `passes` flips as a session finishes; the harness verifies the milestone independently when all three pass and merges it into `main`. Decisions 1 (b) and 2 (a) are yours of 2026-12-14; every other default the spec marks stays *default*, recorded in `journal/decisions/2026-12-15-memory-abandoned.md`.

To steer: edit `INBOX.md` on branch `harness/agent-harness-2026-12-16` from the GitHub app. Its first line `status: run` → `status: pause` or `status: stop`; answers to questions go under `## Answers`. The harness pulls before every session.

### 2026-12-16 03:44 · verify P3 · passes

All 32 steps of P3-01, P3-02 and P3-03 hold. Suite 1814/1814 (init's full run on this tree), fast tier 1027/1027 and nine check files run fresh. harness gc prints the same as main's but for the DESKS header; no RAM line and no v1 event file changed; checks +1 ~7 −69, within the budget of 1. A few steps' greps also print harmless lines, named in their rows.

| Feature | Step | What you ran or read | What you saw | Holds |
|---|---|---|---|---|
| P3-01 | 1 | git ls-files <the listed paths>; ls systemd | prints nothing; no systemd/ directory | yes |
| P3-01 | 2 | grep requests bin/harness; bash -n; my probe on a throwaway state from tests/lib.sh: harness requests, harness nosuchverb | no hit, syntax ok; both rc 0 with the same first line (the usage header); no requests/ under HARNESS_STATE (main's code makes one) | yes |
| P3-01 | 3 | the step's grep -c on both fixtures; git diff main \| grep -c '^+[^+]' and the same on 998139f3 alone | 0 and 0. P3-01's own commit: +0 −40 in each fixture. Against main today the + count is 14, all P3-02's and P3-03's names. 'same-project starts: continue <ended run> …' is still listed | yes |
| P3-01 | 4 | the step's grep on README.md and docs/architecture.md; the docs diff read | prints nothing; the README row and bullet, the two component rows, the state row, both guard rows and the word in bin/harness's row are gone | yes |
| P3-01 | 5 | tail of the two decision files; memory-abandoned read; git diff --name-status main -- journal | both end with the 2026-12-16 line (verbs after its 2026-12-15 one); Decision 1 (b) says removed by P3-01 on 2026-12-16 under 'Decided by Michael, 2026-12-14'; no new file | yes |
| P3-01 | 6 | the step's grep -rnE; git diff 998139f3^ 998139f3 -- lib/driver.sh lib/queue.sh | only inbox-q-in-comment.md:17 and needs/parked.json:16-17; that commit leaves both files alone. Against main, driver.sh now has P3-02's desk lines; demote_requests (83, 574) and queue.sh are unchanged | yes |
| P3-01 | 7 | P3-01's entry in entries.jsonl against git diff --numstat of its commit | '+0 ~0 −40 (tests/checks/request-files.sh 18, tests/unit/requests.test.mjs 22 …)'; the fixtures lost 40 names; added 0 | yes |
| P3-01 | 8 | node --test --test-isolation=none tests/unit/*.test.mjs; tests/run.sh --tier fast; tests/run.sh backlog-cli | 514/514 pass; 1027/1027; 13/13 | yes |
| P3-01 | 9 | lib/check.sh; its full run's check.out read (init's, 03:35, cache cleared before it) | 1814/1814 checks passed, 0 FAIL lines, 651 s, conformance check PASS. My own check.sh call answered from that run's cache (same tree), so the full suite ran once, not twice; the fast tier and 9 check files I ran fresh are green too | yes |
| P3-02 | 1 | git ls-files <the four files>; grep remote-control-pane\|permission-menu | both print nothing | yes |
| P3-02 | 2 | grep DESK_URL in the three files; grep -rnwE 'DESK\|DESK_MODEL' lib bin templates prompts tests; the diffs | DESK_URL at lib/config.sh:68 and templates/user/config.sh:13; not in lib/notify.sh, which P3 doesn't touch (no diff to main). The second grep prints nothing; DESK=0 left eval.sh | yes |
| P3-02 | 3 | grep -rn desk on the six lib files; grep 'desk()' tests; the diffs read | prints nothing (DESK_URL is upper case); desk() and its calls in record.sh, lane.sh, driver.sh (edesk) and debrief.sh are gone, as are the three stubs | yes |
| P3-02 | 4 | node lib/lane.mjs end-kind 'blocked on F1' and done; the lane.test.mjs diff | 'needs ' + 'high 1'; 'needs ' + 'high 0', two lines each; endKind returns needs and high; three names replaced by their kept half | yes |
| P3-02 | 5 | grep -n desk bin/harness; its diff read | prints nothing; usage lines, dispatch arm, pass-through names, run-id guard, DESKS step, desk_open and the three keeps are gone; the freed ids are in the decision file | yes |
| P3-02 | 6 | lib/view.mjs read; tests/run.sh tty-views; my own gc --dry-run probe with HARNESS_TTY=1 | GC_SECTIONS is UNITS TMUX WORKTREES DEPS BRANCHES; 11/11, its check compares the headers in order; my probe prints the same five and no DESKS; gcView's case drops DESKS and the desk keeps | yes |
| P3-02 | 7 | git diff main -- tests/checks tests/lib.sh tests/stub-claude.sh, read whole | above the old marker only three added lines, none changed; the desk section is gone; win, wins, in_has, desk_of have no caller left and went; gc-tmux and queue-debrief use h-own-window; both prompt checks gone | yes |
| P3-02 | 8 | grep -ci desk on both fixtures; LC_ALL=C sort -c; numstat of 4890b700; P3-02's entry | 1 (Answer with Claude only when DESK_URL is set) and 0; both sorted; +7 −36 in the same commit, which is ~7 −29; the entry says +0 ~7 −29 and names the files | yes |
| P3-02 | 9 | grep templates/user/CLAUDE.md; grep -niE desk README.md docs/architecture.md; the docs diff | line 37 ends 'is for Michael or the queue.'; the grep prints DESK_URL lines and README.md:197, the word 'desktop' (systemd-oomd), not the desk; the rows are gone; §17 is 'Answering a run' with the park push, the skill and question items | yes |
| P3-02 | 10 | journal/decisions/2026-12-15-memory-abandoned.md read; git diff --name-status; git ls-files | Decision 2 (a) says removed by P3-02 on 2026-12-16; '*default* (P3)' has the freed ids and park-desk.sh's stale name; no new decision file; the P3-desk plan stays | yes |
| P3-02 | 11 | the step's git diff \| grep -E | prints nothing | yes |
| P3-02 | 12 | bash -n on 21 files, node --check on each .mjs; tests/run.sh --tier fast, park-desk, queue-debrief, gc-tmux, stop-records, lanes-run | all ok; 1027/1027, 40/40, 74/74, 5/5, 12/12, 13/13 | yes |
| P3-02 | 13 | lib/check.sh; its full run's check.out read (init's, 03:35, cache cleared before it) | 1814/1814 checks passed, 0 FAIL lines, 651 s, conformance check PASS. My own check.sh call answered from that run's cache (same tree), so the full suite ran once, not twice; the fast tier and 9 check files I ran fresh are green too | yes |
| P3-03 | 1 | cmp P3.diff with git diff a76fd1af...4890b700; the review file read beside P2's; the session's subagent transcripts | same bytes; same shape (diff range, 48 files, points table, 0 blockers, 1 should-fix, 2 nits); one round; a claude-opus subagent transcript exists | yes |
| P3-03 | 2 | node lib/summary.mjs checks-diff on both fixtures, main's against HEAD's; main's request-files.sh and desk section read against the review's tables | added 1, replaced 7, removed 69; fast: 1, 5, 42; within the budget of 1; every removed name is the inbox's or the desk's, each replaced one has its kept half | yes |
| P3-03 | 3 | my probe on git archive copies of main and HEAD: a merged run, a live driver, a queued continuation, a verified unmerged milestone, another branch's worktree | five headers in order, no DESKS; off a TTY the two outputs are identical, on one the only difference is main's 'DESKS 0'; 'keeps …/unm: M1 verified, not merged'; the live and queued runs are kept without a line on both | yes |
| P3-03 | 4 | git diff main on the three files; tests/run.sh park-desk | needs-cards.sh and needs-driver.sh unchanged; park-desk.sh only gains a check that counts the refused merge's Title, no assertion changed; 40/40 with 'Answer with Claude only when DESK_URL is set' PASS | yes |
| P3-03 | 5 | the step's grep -rnE | the listed history fixtures and tests/split.sh, plus three comments naming the kept file park-desk (suite-length.sh:23, lanes-slots.sh:5, resident-helper-run.sh:16): the step's list omits them, the review records them; no leftover desk code | yes |
| P3-03 | 6 | the step's git diff on the eight files; tests/run.sh event-hook | prints nothing, all eight exist; 12/12 | yes |
| P3-03 | 7 | the step's git diff \| grep -E, exit 137 included | prints nothing; the review says 'no line, moved or otherwise' | yes |
| P3-03 | 8 | the fix commit read; its three kept behaviours broken in a scratch copy, then gc-tmux, continue-busy, queue-debrief; grep '^## [0-9]+'; grep for leftover names | each break fails exactly its check (queue-debrief's trends check fails there too: the copy has no ledger/); unbroken all pass; sections 1 to 17 without a gap; no row or HARNESS_DESK_* left; driver.sh's comma is back | yes |
| P3-03 | 9 | the review file and P3-03's entry read; bash -n; tests/run.sh --tier fast, gc-tmux, queue-debrief, continue-busy | both give +1 ~7 −69 with its files (22, 18, 27, 1, 1); syntax ok; 1027/1027, 5/5, 74/74, 9/9 | yes |
| P3-03 | 10 | lib/check.sh; its full run's check.out read (init's, 03:35, cache cleared before it) | 1814/1814 checks passed, 0 FAIL lines, 651 s, conformance check PASS. My own check.sh call answered from that run's cache (same tree), so the full suite ran once, not twice; the fast tier and 9 check files I ran fresh are green too | yes |

- *033517-verify-P3 · claude-opus-5-5*

### 2026-12-16 03:24 · P3-03 · passes

The P3 review: 0 Critical, 1 Important, 2 Minor, all fixed. The Important one: the request inbox's deleted check file held the only checks of three kept behaviours (harness queue start starts the runner, a replaced queue entry keeps a multi-line brief one argument, harness answer writes its text byte for byte). Two kept checks now cover the first two; one new check covers the third.

- **Files:** docs/plans/2026-12-16-P3-review.md, tests/checks/gc-tmux.sh, tests/checks/queue-debrief.sh, tests/checks/continue-busy.sh, tests/fixtures/check-names.txt, tests/fixtures/check-names-fast.txt, lib/driver.sh, journal/decisions/2026-12-15-memory-abandoned.md
- **Verified:** Fast tier green once, last: 1027 tests, 128 s. Each of the three checks fails in a scratch copy with its behaviour broken, and passes in the worktree: gc-tmux 5/5, continue-busy 9/9, queue-debrief 74/74. Also park-desk 40/40, event-hook 12/12, lanes-run 13/13. The reviewer ran harness gc --dry-run on one stub state with main's code and HEAD's: the only difference is main's DESKS 0 line; its notifications match main's. No stub run ended `blocked on ...`: that end was checked through endKind's code and unit test only. The event-path diff and the RAM grep are empty. The full suite was not run; it runs at verify.
- **Tests:** 1813 → 1814
- **Discovery** (affects run): After the run, Michael refreshes his installed user CLAUDE.md from templates/user/CLAUDE.md (its last harness-commands line now ends `is for Michael or the queue`); this belongs in the P3 pull request's body, with the request inbox's units to disable
- **Discovery** (affects run): queue-debrief.sh's `trends --by version groups the runs` fails in a scratch copy of the tree that leaves out ledger/; it passes in a worktree
- **Discovery** (affects run): The reviewer subagent's one `git grep` over the tracked tree also printed lines of ledger/agent-harness/agent-harness-2026-10-26/ (the project rules say not to open ledger/); nothing was written there and none of it was used
- **Proposed change:** P3-03 step 5's list of allowed leftover hits should also name the check-file name park-desk in comments of suite-length.sh, lanes-slots.sh and resident-helper-run.sh, since park-desk.sh keeps its name
- *04-P3-03 · claude-opus-5-5*

### 2026-12-16 02:56 · P3-03 · not yet

The review is not done: the session ended while the Opus reviewer subagent was still running. It returned no findings and wrote no review file, so there is no findings count. The diff-level steps were checked by hand and held; one comment slip was found in lib/driver.sh's header and is not fixed. No file changed, nothing committed, no suite run.

- **Verified:** Read-only commands on a76fd1af...4890b700, no test run. checks-diff: check-names.txt added 0, replaced 7, removed 69; check-names-fast.txt 0, 5, 42. Event-path diff (step 6's files): empty. RAM grep with exit 137: nothing. Leftover grep: no code hit, only history fixtures, tests/split.sh, and the check-file name park-desk in three comments (suite-length.sh, lanes-slots.sh, resident-helper-run.sh). architecture.md sections 1 to 17 are consecutive. Not done: each removed name read in main's check file, gc --dry-run against main's, park-desk and event-hook runs, the review file, the fast tier.
- **Dead end:** one reviewer subagent in the background for all six review points, its review file written at the end — the session ended before it returned: docs/plans/2026-12-16-P3-review.md does not exist. Its scratch copies of both trees and its scripts are in /tmp/harness/agent-harness/agent-harness-2026-12-16/lanes/P3/review/ (head, main, mut, out, *.sh), unread. Next time have it write the review file as it goes, and wait for it before ending
- **Discovery** (affects P3-03): lib/driver.sh:24-25, header step 4: removing the desk clause lost the comma between 'a notification' and 'a retro session', and left a short line; a Minor to fix in P3-03
- **Discovery** (affects P3-03): P3.diff (git diff main...HEAD) is written at /tmp/harness/agent-harness/agent-harness-2026-12-16/P3.diff; main's two name fixtures are in lanes/P3/check-names.base and check-names-fast.base beside it
- **Discovery** (affects P3-03, run): skills/harness-answer/SKILL.md's Facts cite stale lines (lib/driver.sh:527-533, bin/harness:367 and 372-381, lib/queue.sh:29); they were already wrong on main, so P3 did not cause it; its check only tests that a file:line is cited
- **Proposed change:** P3-03 step 5's list of allowed leftover hits should also name the check-file name park-desk in comments of suite-length.sh, lanes-slots.sh and resident-helper-run.sh, since park-desk.sh keeps its name
- *03-P3-03 · claude-opus-5-5*

### 2026-12-16 02:44 · P3-02 · passes

The desk (harness desk, lib/desk.sh, prompts/desk.md, DESK=1) is deleted whole: settings, its callers in the driver, lane, record and debrief, gc's DESKS step, the freed run ids, 29 checks, two fixtures, the stub's interactive branch, its docs. DESK_URL and Answer with Claude stay. One desk check also held kept behaviour (harness merge repeats a refused merge): that half stays as its own check.

- **Files:** bin/harness, lib/desk.sh, prompts/desk.md, lib/record.sh, lib/lane.sh, lib/lane.mjs, lib/driver.sh, lib/debrief.sh, lib/config.sh, lib/eval.sh, lib/view.mjs, lib/xtrace.sh, +18 more
- **Verified:** check.sh in full on the final tree: green, 1813 tests, 692 s; check.sh --fast after it: green (answered by that run). Alone before it: park-desk 40/40, queue-debrief 74/74, gc-tmux 5/5, stop-records 12/12, lanes-run 13/13, needs-git 13/13, resolve-session 17/17, no FAIL line. The lane, view and tty-views checks were red against the old code first. end-kind prints needs and high only; harness desk prints the usage as an unknown verb does; the RAM grep over the diff against main prints nothing; checks-diff per fixture: full +0 ~7 -29, fast +0 ~5 -2.
- **Tests:** 1842 → 1813
- **Discovery** (affects P3-03): park-desk.sh's old desk section held the only check that `harness merge` says a refused merge again; its kept half now sits beside run 10's refused merge (three added lines above the old marker, no line changed there). The other half of that pair, a refused merge notified once, is also asserted in needs-git.sh (merge_one's refusal, == 1 post).
- **Discovery** (affects P3-03): Two greps find the word without the desk: README.md's `desktop` (systemd-oomd) under `grep -i desk`, and over tests/ the history files plus the file name park-desk in comments of suite-length.sh, lanes-slots.sh and resident-helper-run.sh. evals/tasks/ah-p3-05-desk-housekeeping replays an old commit and stays.
- **Discovery** (affects P3-03): gc's numbered steps in docs/architecture.md's bin/harness row are (1) to (5) now; §17 is titled Answering a run; journal/decisions.md's D-H31 (the desk) ends with an Updated in place line, as D-H entries before it have.
- **Proposed change:** P3-02 step 6 says a tty-views name changes only where it said desk: `has the six headers in order` became `has the five headers in order`, since six would be false without DESKS; the check now greps any header, so a leftover DESKS fails it.
- **Proposed change:** P3-02 step 7 says every check in the desk section goes: `harness merge says it was refused again, and starts no desk` was replaced by its kept half, as the spec's rule and invariant 1 ask.
- **Proposed change:** P3-02 step 9's grep over README.md also prints the systemd-oomd line (the word desktop), which is not the desk's and stays.
- **Proposed change:** P3-03 step 5 should also allow the file name park-desk in comments of suite-length.sh, lanes-slots.sh and resident-helper-run.sh, since the file keeps its name.
- *02-P3-02 · claude-opus-5-5*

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
