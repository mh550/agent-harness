# Context pack for `P3-03`

Chosen by the harness from entries.jsonl in a fixed order; each item names its line. The full record is entries.jsonl / progress-archive.md.

## Discoveries for this feature

- Discovery (P3-02, affects P3-03): park-desk.sh's old desk section held the only check that `harness merge` says a refused merge again; its kept half now sits beside run 10's refused merge (three added lines above the old marker, no line changed there). The other half of that pair, a refused merge notified once, is also asserted in needs-git.sh (merge_one's refusal, == 1 post). → entries.jsonl:3
- Discovery (P3-02, affects P3-03): Two greps find the word without the desk: README.md's `desktop` (systemd-oomd) under `grep -i desk`, and over tests/ the history files plus the file name park-desk in comments of suite-length.sh, lanes-slots.sh and resident-helper-run.sh. evals/tasks/ah-p3-05-desk-housekeeping replays an old commit and stays. → entries.jsonl:3
- Discovery (P3-02, affects P3-03): gc's numbered steps in docs/architecture.md's bin/harness row are (1) to (5) now; §17 is titled Answering a run; journal/decisions.md's D-H31 (the desk) ends with an Updated in place line, as D-H entries before it have. → entries.jsonl:3
- Discovery (P3-01, affects P3-03): The *default* (P1) line on a request file with "v": 2 in decisions/2026-12-15-memory-abandoned now ends (until P3-01 removed the request inbox whole) → entries.jsonl:2
- Discovery (P3-01, affects run): After the run, Michael's step: the request inbox's units linked on this box lose their files once the live checkout is levelled; systemctl --user disable --now harness-requests.path harness-requests.service, then remove both from ~/.config/systemd/user/ and systemctl --user daemon-reload (the spec's After the run) → entries.jsonl:2
- Discovery (init, affects run): P3 keeps the spec's and the brief's three features, so the step lint reports one review-small line on P3-03 (two build features): Michael's brief names the review P3-03 as its own feature; the lint note is expected, not a slip → entries.jsonl:1
- Discovery (init, affects run): tests/checks/park-desk.sh: the desk section is `# ---- the desk:` at line 339 to the end (466), 28 checks (25 named desk, 3 on the stub's interactive mode and URL timing); `Answer with Claude only when DESK_URL is set` at 289 is a park case and stays → entries.jsonl:1
- Discovery (init, affects run): The spec's line numbers moved: lib/lane.sh:569 is 579; bin/harness desk lines are 71–72, 83, 330, 394 (HARNESS_DESK_SESSION/HARNESS_DESK_WAIT in the tmux pass-through list, which the spec does not name), 720, 757–763, 786, 807, 828, 910; requests at 63 and 907; lib/record.sh desk() 436–444 with calls at 433, 882, 896 → entries.jsonl:1
- Discovery (init, affects run): journal/decisions/2026-12-15-memory-abandoned.md already records Decisions 1 (b) and 2 (a) as decided by Michael 2026-12-14 (P1-03 wrote them, with `built by P3`): P3-01 and P3-02 turn their bullet to past tense and the `*default* (P3, not built yet)` line to `*default* (P3)`; nothing is added as new → entries.jsonl:1
- Discovery (init, affects run): gc-tmux.sh and queue-debrief.sh use HARNESS_DESK_SESSION only as a stand-in for a tmux session that is no run's name (the reaper spares it): kept behaviour, so those two names are replaced for the kept half, not removed; lane.test.mjs's three endKind names likewise → entries.jsonl:1
- Discovery (init, affects run): Fixture counts to expect: request-files.sh has 18 checks and requests.test.mjs 22 tests; check-names.txt holds 1881 names and check-names-fast.txt 1067 before P3; desk names are 33 in the full fixture and 6 in the fast one, request names 39 of which `same-project starts: continue <ended run> …` is kept → entries.jsonl:1
- Discovery (init, affects run): The `desk() { :; }` stubs in needs-review.sh, resolve-session.sh and needs-git.sh (check files that source lib/record.sh) are the desk's and go with desk(); tests/fixtures/check-agent-harness.txt, overlap-spec.md and tests/split.sh name the desk as copies of real output and stay → entries.jsonl:1

## What it builds on

- 2026-12-16 02:44 · P3-02 · passes: The desk (harness desk, lib/desk.sh, prompts/desk.md, DESK=1) is deleted whole: settings, its callers in the driver, lane, record and debrief, gc's DESKS step, the freed run ids, 29 checks, two fixtures, the stub's interactive branch, its docs. DESK_URL and Answer with Claude stay. One desk check also held kept behaviour (harness merge repeats a refused merge): that half stays as its own check.; tests 1842 → 1813; files bin/harness, lib/desk.sh, prompts/desk.md, lib/record.sh, lib/lane.sh, … → entries.jsonl:3

## Lately in the run

- 2026-12-16 02:24 · P3-01 · passes: The request inbox (harness requests, lib/requests.sh, lib/requests.mjs, the two systemd units) is deleted whole with its 40 checks, fixtures, README and architecture sections; `harness requests` is now an unknown verb. The two decision files that built it and decisions/2026-12-15-memory-abandoned (Decision 1 (b)) say so in place.; tests 1882 → 1842; files bin/harness, lib/requests.sh, lib/requests.mjs, systemd/harness-requests.path, systemd/harness-requests.service, … → entries.jsonl:2
- 2026-12-16 02:17 · init · passes: 3 features, one milestone P3 (check budget 1): P3-01 the request inbox out (harness requests, lib/requests.sh, lib/requests.mjs, the systemd units, 2 check files, docs, 2 decision lines); P3-02 the desk out (harness desk, lib/desk.sh, DESK, its callers, gc arm, park-desk.sh section, docs); P3-03 the Opus review. P1 and P2 are on main: no feature for them.; files .harness/runs/agent-harness-2026-12-16/feature_list.json → entries.jsonl:1

## Current rules

- The memory work is abandoned: no curator, no memory reviewer, no memory PR, no `harness memory`; removed whole, not reverted → journal/decisions/2026-12-15-memory-abandoned.md
- The recurrence measure and acceptance per section: `harness memory <project>` reads the ledger's run copies by the fact key, and splits its tallies by section → journal/decisions/2026-12-02-memory-recurrence.md
- Harness commands are ruled by what they do; a supervisor queues a piece on Michael's yes → journal/decisions/2026-12-02-harness-commands-by-effect.md
- Backlog triggers: a deferred item carries its condition as data on its row, in a closed set of six measures → journal/decisions/2026-12-02-backlog-triggers.md
- The user file keeps what is Michael's everywhere; how a change lands is the project's, run-time rules are the prompts' → journal/decisions/2026-11-11-user-file-homes.md
- A session's environment carries no TMUX; a driver's hangup names itself → journal/decisions/2026-11-10-session-env-no-tmux.md
- The card's verbs: request v2 `merge` and `close` on a memory PR the ledger knows, a close with a reason as a decline → journal/decisions/2026-11-10-review-surface-verbs.md
- The memory event: v2 of the n8n contract on the `memory` kind alone, its object from the record, its title → journal/decisions/2026-11-10-review-surface-event.md
- The thin verify names its missing steps; a comment line is not a Gotcha → journal/decisions/2026-11-09-thin-verify-and-comment-lines.md
- The memory reviewer: one read-only session on what would land, four questions per operation, under the curator's deny list → journal/decisions/2026-11-09-memory-reviewer.md
- The memory reviewer counted: its cost and time beside its verdict, the ledger's rows by tier, and the rule that earns `auto` → journal/decisions/2026-11-09-memory-graduation.md

_107 older rules: journal/decisions._
