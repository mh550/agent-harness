# Needs Michael: agent-harness-2026-12-02

## ⚠ C1-01 asked: Default taken: `quoted <q>` counts quoted hits (each copy o…

`agent-harness-2026-12-02/1` · since 2026-12-02T06:17:46.249Z

**blocked** nothing waits on it; C1-01's session took the default its question names

**cost** the default stands until you answer

**question** [entries.jsonl:2](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl?plain=1#L2)

> Default taken: `quoted <q>` counts quoted hits (each copy of a line seen), not facts with a quoted hit. Keep that, or count facts? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/lib/memory.mjs

**where** [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/lib/memory.mjs](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02/C1/lib/memory.mjs) · [/home/mh550/worktrees/agent-harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl:2](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl?plain=1#L2)

- (a) record the answer (in the decision file it names), then harness needs done **(recommended: the default stands until you do)**
- (b) the default is right: harness needs done --why "default stands"

```sh
harness needs done agent-harness-2026-12-02/1 --why "<answer>"
```

## ⚠ C1-02 asked: Default taken: harness memory prints the recurrence: line a…

`agent-harness-2026-12-02/2` · since 2026-12-02T06:37:42.540Z

**blocked** nothing waits on it; C1-02's session took the default its question names

**cost** the default stands until you answer

**question** [entries.jsonl:3](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl?plain=1#L3)

> Default taken: harness memory prints the recurrence: line and the · restated: mark only with a project (harness memory <project>), never in the all-projects listing, so that listing keeps review: last. Keep it so, or print the line in the all-projects listing too (it would then be the last line)? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/lib/summary.mjs, /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/tests/checks/memory-review.sh

**where** [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/lib/summary.mjs](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02/C1/lib/summary.mjs) · [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/tests/checks/memory-review.sh](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02/C1/tests/checks/memory-review.sh) · [/home/mh550/worktrees/agent-harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl:3](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl?plain=1#L3)

- (a) record the answer (in the decision file it names), then harness needs done **(recommended: the default stands until you do)**
- (b) the default is right: harness needs done --why "default stands"

```sh
harness needs done agent-harness-2026-12-02/2 --why "<answer>"
```

## ⚠ C1-03 asked: Default: the section lines under rules: and answers: print …

`agent-harness-2026-12-02/3` · since 2026-12-02T07:06:04.835Z

**blocked** nothing waits on it; C1-03's session took the default its question names

**cost** the default stands until you answer

**question** [entries.jsonl:4](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl?plain=1#L4)

> Default: the section lines under rules: and answers: print only in `harness memory <project>` and only when there are two groups or more, so one declined answer prints no section line (the spec's After the run says from your first accept|decline). This keeps every existing listing assertion byte for byte. Keep it, or print an answers line from the first answer (one existing check's expected output gains a line)? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/journal/decisions/2026-12-02-memory-recurrence.md, /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/lib/summary.mjs

**where** [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/journal/decisions/2026-12-02-memory-recurrence.md](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02/C1/journal/decisions/2026-12-02-memory-recurrence.md) · [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/lib/summary.mjs](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02/C1/lib/summary.mjs) · [/home/mh550/worktrees/agent-harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl:4](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl?plain=1#L4)

- (a) record the answer (in the decision file it names), then harness needs done **(recommended: the default stands until you do)**
- (b) the default is right: harness needs done --why "default stands"

```sh
harness needs done agent-harness-2026-12-02/3 --why "<answer>"
```

## ⚠ C1-04 asked: F2: the spec's after-the-run note says `harness memory` (no…

`agent-harness-2026-12-02/4` · since 2026-12-02T07:21:43.964Z

**blocked** nothing waits on it; C1-04's session took the default its question names

**cost** the default stands until you answer

**question** [entries.jsonl:5](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl?plain=1#L5)

> F2: the spec's after-the-run note says `harness memory` (no project) prints the recurrence: line too, and the answers: section line from the first answer; C1-02/C1-03 chose instead (default) no new line without a project and none for one group, keeping memory-review.sh's tail -1 review: check and memory-branch.sh's whole-output checks. Keep the default (recommended), or print both and update those checks? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/docs/plans/2026-12-02-C1-review.md, /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/journal/decisions/2026-12-02-memory-recurrence.md

**where** [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/docs/plans/2026-12-02-C1-review.md](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02/C1/docs/plans/2026-12-02-C1-review.md) · [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/journal/decisions/2026-12-02-memory-recurrence.md](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02/C1/journal/decisions/2026-12-02-memory-recurrence.md) · [/home/mh550/worktrees/agent-harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl:5](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl?plain=1#L5)

- (a) record the answer (in the decision file it names), then harness needs done **(recommended: the default stands until you do)**
- (b) the default is right: harness needs done --why "default stands"

```sh
harness needs done agent-harness-2026-12-02/4 --why "<answer>"
```

## ⚠ C1-04 asked: After the merge, run `harness memory agent-harness` and com…

`agent-harness-2026-12-02/5` · since 2026-12-02T07:21:43.978Z

**blocked** nothing waits on it; C1-04's session took the default its question names

**cost** the default stands until you answer

**question** [entries.jsonl:5](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl?plain=1#L5)

> After the merge, run `harness memory agent-harness` and compare its recurrence: line with `facts landed 3 · with a later run 2 · restated later 0 · runs —` (with a later run 3 if agent-harness-2026-12-02 is in runs.jsonl): this session could not read the live ledger. Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/docs/plans/2026-12-02-C1-review.md

**where** [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02/slot-0/docs/plans/2026-12-02-C1-review.md](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02/C1/docs/plans/2026-12-02-C1-review.md) · [/home/mh550/worktrees/agent-harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl:5](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02/.harness/runs/agent-harness-2026-12-02/entries.jsonl?plain=1#L5)

- (a) record the answer (in the decision file it names), then harness needs done **(recommended: the default stands until you do)**
- (b) the default is right: harness needs done --why "default stands"

```sh
harness needs done agent-harness-2026-12-02/5 --why "<answer>"
```
