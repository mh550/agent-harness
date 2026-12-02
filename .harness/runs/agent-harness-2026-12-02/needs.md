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
