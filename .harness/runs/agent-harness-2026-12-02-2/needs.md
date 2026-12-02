# Needs Michael: agent-harness-2026-12-02-2

## ⚠ T1-01 asked: Should `import` refuse a trigger on a row that is not propo…

`agent-harness-2026-12-02-2/1` · since 2026-12-02T21:30:59.950Z

**blocked** nothing waits on it; T1-01's session took the default its question names

**cost** the default stands until you answer

**question** [entries.jsonl:2](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02-2/.harness/runs/agent-harness-2026-12-02-2/entries.jsonl?plain=1#L2)

> Should `import` refuse a trigger on a row that is not proposed, as `harness backlog trigger` does? Default kept: import carries it (a row moved on keeps its trigger as history; refusing would break re-importing an exported backlog). Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/lib/backlog.mjs

**where** [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/lib/backlog.mjs](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02-2/T1/lib/backlog.mjs) · [/home/mh550/worktrees/agent-harness/agent-harness-2026-12-02-2/.harness/runs/agent-harness-2026-12-02-2/entries.jsonl:2](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02-2/.harness/runs/agent-harness-2026-12-02-2/entries.jsonl?plain=1#L2)

- (a) record the answer (in the decision file it names), then harness needs done **(recommended: the default stands until you do)**
- (b) the default is right: harness needs done --why "default stands"

```sh
harness needs done agent-harness-2026-12-02-2/1 --why "<answer>"
```

## ⚠ T1-03 asked: Default kept: a due item makes the debrief's one notificati…

`agent-harness-2026-12-02-2/2` · since 2026-12-02T22:09:12.095Z

**blocked** nothing waits on it; T1-03's session took the default its question names

**cost** the default stands until you answer

**question** [entries.jsonl:4](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02-2/.harness/runs/agent-harness-2026-12-02-2/entries.jsonl?plain=1#L4)

> Default kept: a due item makes the debrief's one notification high priority (existing Needs Michael rule) for as long as it is due and proposed. Keep it, or should a due item only go high on the debrief where it first became due? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/journal/decisions/2026-12-02-backlog-triggers.md, /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/lib/debrief.sh

**where** [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/journal/decisions/2026-12-02-backlog-triggers.md](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02-2/T1/journal/decisions/2026-12-02-backlog-triggers.md) · [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/lib/debrief.sh](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02-2/T1/lib/debrief.sh) · [/home/mh550/worktrees/agent-harness/agent-harness-2026-12-02-2/.harness/runs/agent-harness-2026-12-02-2/entries.jsonl:4](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02-2/.harness/runs/agent-harness-2026-12-02-2/entries.jsonl?plain=1#L4)

- (a) record the answer (in the decision file it names), then harness needs done **(recommended: the default stands until you do)**
- (b) the default is right: harness needs done --why "default stands"

```sh
harness needs done agent-harness-2026-12-02-2/2 --why "<answer>"
```

## ⚠ T1-04 asked: Default taken: a trigger's bound may have at most four deci…

`agent-harness-2026-12-02-2/3` · since 2026-12-02T22:21:29.239Z

**blocked** nothing waits on it; T1-04's session took the default its question names

**cost** the default stands until you answer

**question** [entries.jsonl:5](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02-2/.harness/runs/agent-harness-2026-12-02-2/entries.jsonl?plain=1#L5)

> Default taken: a trigger's bound may have at most four decimals (values compare at four), and the debrief context's JSONL gives a triggered row in words, not its stored runs. Keep both? Files: /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/docs/plans/2026-12-02-T1-review.md, /home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/journal/decisions/2026-12-02-backlog-triggers.md

**where** [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/docs/plans/2026-12-02-T1-review.md](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02-2/T1/docs/plans/2026-12-02-T1-review.md) · [/home/mh550/worktrees/agent-harness/lanes/agent-harness-2026-12-02-2/slot-0/journal/decisions/2026-12-02-backlog-triggers.md](https://github.com/mh550/agent-harness/blob/harness-lane/agent-harness-2026-12-02-2/T1/journal/decisions/2026-12-02-backlog-triggers.md) · [/home/mh550/worktrees/agent-harness/agent-harness-2026-12-02-2/.harness/runs/agent-harness-2026-12-02-2/entries.jsonl:5](https://github.com/mh550/agent-harness/blob/harness/agent-harness-2026-12-02-2/.harness/runs/agent-harness-2026-12-02-2/entries.jsonl?plain=1#L5)

- (a) record the answer (in the decision file it names), then harness needs done **(recommended: the default stands until you do)**
- (b) the default is right: harness needs done --why "default stands"

```sh
harness needs done agent-harness-2026-12-02-2/3 --why "<answer>"
```
