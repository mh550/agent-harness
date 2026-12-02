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
