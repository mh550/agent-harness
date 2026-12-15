export const meta = {
  name: 'prune-milestone',
  description: 'Build one milestone of the prune spec: builders in series, a review with fixes, a cold Sonnet verify (at most 2 fix rounds)',
  phases: [
    { title: 'Build', detail: 'one builder per feature, in series, one commit each' },
    { title: 'Review', detail: 'an agent that built nothing, then a fix agent' },
    { title: 'Verify', detail: 'full suite and every feature\'s checks, cold; fix rounds if it does not hold', model: 'sonnet' },
  ],
}

// args: { m: 'P1' | 'P2', base: '<sha of origin/main the milestone branched from>', wt: '<worktree>', scratch: '<dir>' }
const { m, base, wt, scratch } = args
const SPEC = 'docs/specs/2026-12-14-prune.md'

const COMMON = `You work in the git worktree ${wt} (stay there; the live checkout ~/projects/agent-harness is off limits: never edit or check out anything in it). The milestone is ${m} of ${SPEC}; its base commit is ${base} (origin/main when it began). There is no harness around you: you are one agent of a native workflow that builds this milestone the way a harness run would have.

Rules beside the repo's CLAUDE.md:
- The spec binds as written: its Rules, its five invariants, its two rules for the checks, its defaults. Read its head (lines 1-80) and the section named below in full before you act. Decisions 1 (b), 2 (a), 3 (a) and 4 are Michael's, answered 2026-12-14, so wherever the spec calls one of those a default it is decided; every other default stays *default*.
- The run date in file names and lines is 2026-12-15.
- Never run a harness command that starts, continues, queues, stops, answers or merges a run, outside tests/run.sh's throwaway environment. Never open ~/.local/state/harness, ~/.config/harness, ledger/ or journal/raw/. Never a real notification. Never edit ~/.claude or this repo's CLAUDE.md.
- A denied action is a gate: do not reach the same end another way. Stop that step, report what you needed, carry on with the rest.
- No git stash, no push, no PR, no branch switch, no history rewriting. Commit messages follow the style of git log and carry no attribution or co-author lines.
- Temporary files go in ${scratch}, never in the repo.
- Only one suite run at a time on this box. Give a suite command a 600000 ms timeout. For one that may take longer, start it with run_in_background writing to a log in ${scratch}, then wait in the foreground with "timeout 580 tail --pid=<pid> -f /dev/null", repeated until it has ended; do not end your turn while it runs.
- Run "date '+%F %T'" as your first and your last command and return both times.
Your final result goes to a script, not a person: short facts, no diffs.`

const str = { type: 'string' }
const strs = { type: 'array', items: str }
const int = { type: 'integer' }
const obj = (properties, required) => ({ type: 'object', properties, required: required || Object.keys(properties) })
const list = (o) => ({ type: 'array', items: o })

const BUILT = obj({
  feature: str, started: str, ended: str, commit: str,
  files: { ...strs, description: 'paths changed or deleted; a directory for a whole directory' },
  checks: { ...str, description: '"+a ~b −c" and the files the −c names came from, with a count for each' },
  added: int, replaced: int, removed: int,
  ran: list(obj({ command: str, result: { ...str, description: 'N/M checks passed, seconds' } })),
  defaults_taken: strs,
  deviations: { ...strs, description: 'anything done differently from the spec, or that the spec had wrong, and why' },
  not_done: strs,
  proposed_changes: { ...str, description: 'wording proposed for CLAUDE.md, or empty' },
  complete: { type: 'boolean', description: 'true only if the whole section is done, committed and its checks are green' },
})

const REVIEWED = obj({
  started: str, ended: str, commit: str, review_file: str,
  points: list(obj({ point: str, ran: str, saw: str, holds: { type: 'boolean' } })),
  findings: list(obj({ id: str, severity: { type: 'string', enum: ['blocker', 'should-fix', 'nit'] }, where: str, what: str, fix: str })),
})

const FIXED = obj({
  started: str, ended: str, commit: str,
  fixed: list(obj({ id: str, outcome: { type: 'string', enum: ['fixed', 'not-a-problem', 'could-not'] }, how: str })),
  files: strs,
  ran: list(obj({ command: str, result: str })),
  checks: str,
})

const VERIFIED = obj({
  started: str, ended: str, head: str,
  suite: obj({ passed: int, total: int, seconds: { type: 'number' }, failing: strs }),
  fast: obj({ passed: int, total: int, seconds: { type: 'number' } }),
  rows: list(obj({ step: str, ran: str, saw: str, holds: { type: 'boolean' } })),
  invariants: list(obj({ n: int, ran: str, saw: str, holds: { type: 'boolean' } })),
  removed_names: obj({ count_all: int, count_fast: int, added: strs, of_kept_behaviour: { ...strs, description: 'removed names that tested kept behaviour; empty is right' }, how: str }),
  not_run: { ...strs, description: 'steps not run, and why' },
  holds: { type: 'boolean', description: 'true only if every row, every invariant and the removed-name rule hold and the full suite is all green' },
  why_not: str,
})

const M = {
  P1: {
    features: [
      ['P1-01', 'The readers out: harness memory, the recurrence, the memory PR verbs of the request inbox', 'Section "### P1-01" (its Choice, Checks and Files), with P1\'s Finding above it.'],
      ['P1-02', 'The curator, the reviewer, the memory PRs, MEMORY_POLICY and the memory event out', 'Section "### P1-02" (its Choice, Checks and Files), with P1\'s Finding above it. The line numbers in the spec are from 154e629a and P1-01 has moved some: go by names. Also look for what only this removed code called (helpers, variables, stub options), and say in your result what you left and why.'],
      ['P1-03', 'Docs and decisions', 'Section "### P1-03" (its Choice and Checks), with P1\'s Finding above it. In journal/decisions/2026-12-15-memory-abandoned.md record Decisions 1 (b), 2 (a), 3 (a) and 4 of docs/plans/2026-12-14-prune-dispatch.md as decided by Michael on 2026-12-14 (read their text there; 1 and 2 are built by P3 and 3 by P2, after this milestone) and each other default as *default*. Return the new wording for CLAUDE.md line 19 in proposed_changes; never edit that file. Where the spec says "this run", it is a native Claude Code session building P1 and P2 and a harness run building P3 (docs/plans/2026-12-14-prune-dispatch.md, pieces 11 and 4): write it so.'],
    ],
    review: `Section "### P1-04 · Review" lists your points; take them hardest first and give each one a row. For invariant 4 you need a record written by the code before the removal: extract the base with "git archive ${base}" into a new directory under ${scratch}, make a stub run there the way its own tests do (tests/lib.sh, tests/stub-claude.sh), and read the resulting test state dir with the new code's harness report, harness show and harness trends, never real state. For the removed names, diff both fixtures against ${base} and account for every removed name, grouped by the check file it came from, with the removed behaviour it tested; say outright which names, if any, tested kept behaviour. Then read the diff itself for what the points miss: dangling callers, dead variables, a stale comment, kept behaviour changed. The review's file is docs/plans/2026-12-15-P1-review.md.`,
    verify: `Features P1-01 to P1-04. The checks to run cold by name, after the full suite: project-names, resident-helper-run, stop-records, lanes-record-pr, record-after-gc, retro-backlog, status-view, night-words, suite-length, and the fast tier (bash tests/run.sh --tier fast). Steps to give a row each: every numbered item of the Choice lists of P1-01, P1-02 and P1-03 (deleted files are gone, removed names are gone from the code, kept ones named as kept are still there), the P1-04 greps, the twelve "Updated in place" decision lines, CLAUDE.md unchanged.`,
  },
  P2: {
    features: [
      ['P2-01', 'A coding session writes one Gotchas line again; memlint kept whole', 'Section "### P2-01" (its Choice, Checks and Files, option (a): Michael decided it 2026-12-14, so it is decided and not a default), with P2\'s Finding above it. The paragraph "If Michael picks (b) instead" does not apply. The behaviour to restore is described in journal/decisions/2026-10-26-gotchas-in-place.md, and the code before 2026-11-07 is in git history: read it there, but write it where the code is now. A new check is written first and watched failing. Bring docs/architecture.md, README.md and journal/decisions/2026-12-15-memory-abandoned.md up to date for this feature in the same commit.'],
    ],
    review: `Section "### P2-02 · Review" lists your points; give each one a row. Show each read-only role's CLAUDE.md revert with a note from a stub run, and check the gotchas note's counts against gotchasDiff on an add, an edit and a removal. Check the added checks against the milestone's check_budget (4) and every removed or replaced name in both fixtures against the removal rule. Then read the diff itself for what the points miss: dangling callers of memory_guard or the memory mode, prompts that contradict each other about who writes a Gotchas line, kept behaviour changed. The review's file is docs/plans/2026-12-15-P2-review.md.`,
    verify: `Features P2-01 and P2-02. The checks to run cold by name, after the full suite: gotchas-pack, memory-prompts, journal-entries, lanes-run, and the fast tier (bash tests/run.sh --tier fast). Steps to give a row each: every numbered item of P2-01's Choice list, its Checks list, the P2-02 points, CLAUDE.md unchanged. Invariant 4 is checked by reading a record that holds a memory key with the new code's harness report, harness show and harness trends (all three, run, not read) on a test state dir (the base before any removal is 03513613; "git archive 03513613" into a new directory under ${scratch} gives the old code to make one with a stub run, as docs/plans/2026-12-15-P1-review.md describes).`,
  },
}[m]
if (!M) throw new Error('args.m must be P1 or P2')

const out = { m, base, built: [], review: null, fixes: [], verifies: [], state: 'running' }

phase('Build')
for (const [id, title, where] of M.features) {
  const prompt = `${COMMON}

You are the builder of feature ${id}: ${title}.
Read in ${SPEC}: ${where}

Build exactly that feature, whole, and nothing of a later one. Remove a check name from the fixtures in the same commit as its check. Before you commit: bash -n on every shell file you touched, node --check on every .mjs, the slow files the section names (bash tests/run.sh <file>) green, and last the fast tier green (bash tests/run.sh --tier fast). If a check of kept behaviour goes red, the code is wrong, not the check, unless the section names that edit. End with one commit whose subject starts "${id}:" and a clean git status. Count the checks from the fixture diffs, not from memory.`
  let r = null
  let attempts = 0
  while (attempts < 2 && !(r && r.complete)) {
    attempts++
    r = await agent(attempts === 1 ? prompt : `${prompt}

A builder before you did not finish this feature${r ? `; it reported: ${JSON.stringify({ not_done: r.not_done, deviations: r.deviations, ran: r.ran })}` : ' (it died without a result)'}. Look at git log, git status and the diff first, keep what is right, and finish it.`,
      { label: attempts === 1 ? `build:${id}` : `build:${id}:again`, phase: 'Build', schema: BUILT })
  }
  out.built.push({ id, attempts, ...(r || {}) })
  if (!r || !r.complete) { out.state = `stopped: ${id} not complete after ${attempts} attempts`; return out }
  log(`${id}: ${r.commit.slice(0, 8)} ${r.checks}`)
}

phase('Review')
out.review = await agent(`${COMMON}

You are the reviewer of milestone ${m}. You built none of it. Features and what their builders reported (claims to check, not facts): ${JSON.stringify(out.built.map(b => ({ id: b.id, commit: b.commit, checks: b.checks, deviations: b.deviations, not_done: b.not_done, defaults_taken: b.defaults_taken })))}

Read in ${SPEC}: the head (invariants, rules for the checks) and this: ${M.review}

The diff is "git diff ${base}...HEAD". Fix nothing: write the review file (each point: what you ran, what you saw, holds or not; then the findings, each with where, what and the fix), commit only that file, and return the same. A finding is something wrong, with evidence; do not pad.`,
  { label: `review:${m}`, phase: 'Review', schema: REVIEWED })
if (!out.review) { out.state = 'stopped: the review returned nothing'; return out }
log(`review: ${out.review.findings.length} findings, ${out.review.points.filter(p => !p.holds).length} points not holding`)

if (out.review.findings.length || out.review.points.some(p => !p.holds)) {
  const fix = await agent(`${COMMON}

You are the fix agent of milestone ${m}'s review. The review's file is ${out.review.review_file}. Findings: ${JSON.stringify(out.review.findings)}
Points that did not hold: ${JSON.stringify(out.review.points.filter(p => !p.holds))}

Check each finding against the code before you change anything; fix the ones that are right, nits included when the fix is small, and say why for any that is not a problem. Then run the checks of every file you touched (bash tests/run.sh <file>; a change to lib/driver.sh, lib/lane.sh, lib/record.sh or bin/harness runs that area's slow files as the spec's sections name them) and last the fast tier. Add an Outcome line under each finding in the review file. One commit, subject starting "${m} review:", clean git status.`,
    { label: `fix:${m}-review`, phase: 'Review', schema: FIXED })
  out.fixes.push({ after: 'review', ...(fix || { died: true }) })
}

phase('Verify')
for (let round = 0; round <= 2; round++) {
  const v = await agent(`${COMMON}

You are the verifier of milestone ${m}. You built and reviewed nothing, and you edit nothing: no file in the worktree, no commit. Check git status is clean before and after. Trust no report: run things and read what they print.

1. The full suite, alone: "bash tests/run.sh" to a log in ${scratch}, timed (it takes 10 to 15 minutes; run it in the background and wait as described above). Every check must pass.
2. ${M.verify}
3. The five invariants at the head of ${SPEC}, one row each, checked against "git diff ${base}...HEAD" and by running what can be run. Invariant 2 by its grep: git diff ${base}...HEAD | grep -nE 'Memory(Max|High|Peak|Current|SwapMax)|MEM_|mem_gate|memory peak|memory cap|SESSION_MEMORY|CHECK_MEMORY|SVC_MEMORY|OOM|137', every hit read (context lines and deleted files of the removed memory work are not RAM changes; say which each is).
4. The removed-name rule on both fixtures (tests/fixtures/check-names.txt and check-names-fast.txt against ${base}): every name removed belongs to removed behaviour, none to kept behaviour; every name added is a replacement or within the milestone's budget in the spec's Milestones table.

One evidence row per step: what you ran, what you saw, holds or not. A step you could not run goes in not_run, never in a row that holds. holds is true only if everything does.${round ? `

This is verify round ${round + 1}, after a fix. Run everything again, cold.` : ''}`,
    { label: `verify:${m}:${round + 1}`, phase: 'Verify', schema: VERIFIED, model: 'sonnet' })
  out.verifies.push(v || { died: true, holds: false, why_not: 'the verifier died without a result' })
  if (v && v.holds) { out.state = 'holds'; log(`verify ${round + 1}: holds, ${v.suite.passed}/${v.suite.total} in ${v.suite.seconds} s`); return out }
  log(`verify ${round + 1}: does not hold: ${v ? v.why_not : 'died'}`)
  if (round === 2) break
  const bad = v ? { why: v.why_not, failing: v.suite.failing, rows: v.rows.filter(r => !r.holds), invariants: v.invariants.filter(r => !r.holds), kept_names_removed: v.removed_names.of_kept_behaviour, not_run: v.not_run } : { why: 'no result' }
  const fix = await agent(`${COMMON}

You are the fix agent of milestone ${m}, fix round ${round + 1} of 2. The independent verifier says the milestone does not hold: ${JSON.stringify(bad)}

Find the cause of each before changing anything (a check that failed once may be load or a flake: reproduce it with bash tests/run.sh <file>, and compare with ${base}). Fix the code, not a check of kept behaviour. Run the checks of what you touched and last the fast tier. One commit if anything changed, subject starting "${m} fix ${round + 1}:", clean git status. If nothing needed changing, return the HEAD commit and say why in "how".`,
    { label: `fix:${m}:${round + 1}`, phase: 'Verify', schema: FIXED })
  out.fixes.push({ after: `verify ${round + 1}`, ...(fix || { died: true }) })
}
out.state = 'stopped: the verify did not hold after 2 fix rounds'
return out
