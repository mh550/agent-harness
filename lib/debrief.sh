#!/usr/bin/env bash
# `harness debrief [--dry-run]`: after a queue, one short read-only session reviews what happened and tells Michael,
# so nobody has to open a session to triage. The queue runner starts it, detached, as it exits (if it started a run);
# Michael can run it by hand any time (that is the fallback).
#   Which runs: every run whose driver started since the last successful debrief (queue/last-debrief, written only
#   when a note was produced), so a debrief that failed, was refused or was killed is covered by the next one. The
#   first debrief ever covers the runs since the newest "runner up".
#   1. debrief.lock (a second debrief waits for the first, then covers only what is left), the preflight (node, jq,
#      git, flock, claude), the usage-limit window (LIMIT_UNTIL): waits up to 5 h, longer: exits, the next one covers it
#   2. bash gathers the context, no model: status, trends, the queue, runner.log, and for every run: why it ended, its card,
#      what waits on Michael (harness needs), summary.json, report.md, the flakers, retro.md, INBOX.md, the open question items, each capped
#      (lib/context.sh, shared with `harness context`), then a ## Glossary of the IDs the runs' sections name
#   3. one headless session (DEBRIEF_MODEL), prompt on stdin, in dontAsk mode with an allowlist of read-only tools and
#      the never-list as --disallowedTools; git status and refs of the ledger, worktrees and projects compared after
#   4. its "CONTINUE: <run> :: <brief>" lines are checked here and queued (`harness queue add --continue … --automatic --keep-attempts`);
#      a due backlog line (the context's ## Due backlog items) the note left out is put first under Needs Michael;
#      the note overwrites <ledger>/debrief.md (git history is the archive), and debrief.html beside it shows a card per
#      run (from summary.json) above the note; NOTIFY_CMD gets the headline and the note's path, DEBRIEF_PAGE_CMD the page
#   5. DESK=1 and a non-empty "Needs Michael": `harness desk --debrief` (a Remote Control session briefs him on the note)
# --dry-run: print the context only.
set -uo pipefail
: "${HARNESS_HOME:?}"
[[ -z ${HARNESS_XTRACE:-} ]] || source "$HARNESS_HOME/lib/xtrace.sh"   # the coverage trace, off unless set (lib/xtrace.sh)
STATE_ROOT=${HARNESS_STATE:-${XDG_STATE_HOME:-$HOME/.local/state}/harness} Q=${HARNESS_STATE:-${XDG_STATE_HOME:-$HOME/.local/state}/harness}/queue
H=$HARNESS_HOME/bin/harness CLAUDE=${HARNESS_CLAUDE:-claude} LEDGER=${HARNESS_LEDGER:-$HARNESS_HOME/ledger}
NOTE=$LEDGER/debrief.md PAGE=$LEDGER/debrief.html MAX_WAIT=$(( 5 * 3600 )) LOCK_WAIT=$(( 7 * 3600 ))

dry=0
for a in "$@"; do case $a in --dry-run) dry=1 ;; *) echo "usage: harness debrief [--dry-run]" >&2; exit 2 ;; esac; done
mkdir -p "$Q"
log() { echo "$(date '+%F %T') $*" | tee -a "$Q/runner.log"; }   # what a debrief did: next to the runner's own lines
say() { echo "harness debrief: $*"; }                            # why it did nothing: stdout only
# shellcheck source=lib/config.sh
source "$HARNESS_HOME/lib/config.sh"; harness_config /nonexistent   # defaults + the user's config (NOTIFY_CMD, models)
# shellcheck source=lib/notify.sh
source "$HARNESS_HOME/lib/notify.sh"   # no NOTIFY_TAG: the debrief's messages start "[debrief]" themselves
fail() { log "debrief: $1"; notify "[debrief] ${2:-failed}: $1" title="harness debrief" kind=other; exit 1; }   # one line to Michael, and the next debrief covers these runs

# A detached start may not have Michael's PATH (node comes from nvm, claude from ~/.local/bin).
missing() { local c m=(); for c in node jq git flock "$CLAUDE"; do command -v "$c" > /dev/null 2>&1 || m+=("$c"); done; echo "${m[*]}"; }
if [[ -n $(missing) ]]; then
  # shellcheck source=/dev/null
  [[ -s ${NVM_DIR:-$HOME/.nvm}/nvm.sh ]] && { set +u; . "${NVM_DIR:-$HOME/.nvm}/nvm.sh" > /dev/null 2>&1; set -u; }
  PATH=$HOME/.local/bin:$PATH
  [[ -z $(missing) ]] || fail "cannot run, missing: $(missing) (PATH=$PATH)"
fi
F() { node "$HARNESS_HOME/lib/features.mjs" "$@"; }
MET() { node "$HARNESS_HOME/lib/metrics.mjs" "$@"; }
# shellcheck source=lib/context.sh
source "$HARNESS_HOME/lib/context.sh"   # alive, rec_dir and the gatherer (context_since, context_runs, context_glossary)

if (( ! dry )); then
  exec 9> "$STATE_ROOT/debrief.lock"
  if ! flock -n 9; then
    say "waiting for the debrief already running (since $(cat "$STATE_ROOT/debrief.running" 2>/dev/null || echo '?'))"
    flock -w "$LOCK_WAIT" 9 || fail "another debrief held the lock for 7 h; giving up"
  fi
  date '+%F %T' > "$STATE_ROOT/debrief.running"; trap 'rm -f "$STATE_ROOT/debrief.running"' EXIT
fi

# ---- which runs: since the last successful debrief (decided under the lock) --------------------------------------
SINCE=$(cut -f2 "$Q/last-debrief" 2>/dev/null)
if [[ -z $SINCE ]]; then   # the first debrief: since the newest "runner up" (else the last day)
  SINCE=$(grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9:]{8} runner up' "$Q/runner.log" 2>/dev/null | tail -1 | cut -c1-19)
  [[ -n $SINCE ]] || SINCE=$(date -d '24 hours ago' '+%F %T')
fi
# The next debrief's "since", taken before the scan: a run that starts from here on (during the limit wait, the
# session) is not in this note, and the next debrief covers it.
STARTED=$(date '+%F %T')
mapfile -t RUNS < <(context_since "$SINCE")
(( ${#RUNS[@]} )) || { say "no runs started since the last debrief ($SINCE); nothing to do"; exit 0; }

if (( ! dry )); then
  upto=$(cat "$STATE_ROOT/LIMIT_UNTIL" 2>/dev/null || echo 0); now=$(date +%s)
  if (( upto > now )); then
    if (( upto - now > MAX_WAIT )); then
      log "debrief: the usage-limit window is closed until $(date -d "@$upto" '+%F %H:%M'), past the 5 h cap; no debrief now (the next one covers these runs; or run harness debrief later)"
      exit 0
    fi
    log "debrief: usage-limit window closed until $(date -d "@$upto" '+%H:%M'); waiting $(( (upto - now) / 60 )) min"
    sleep "${HARNESS_LIMIT_SLEEP:-$(( upto - now ))}"
  fi
fi

# ---- the context, deterministically (every part capped: it all goes into one prompt) ------------------------------
for d in "${RUNS[@]}"; do   # a still-running run: the next debrief starts from its start, so it sees how it ended
  alive "$d" || continue
  t=$(awk -v s="$SINCE" '/^[0-9-]+ [0-9:]+ run [^ ]+ on / && ($1 " " $2) >= s { t = $1 " " $2 } END { print t }' "$d/run.log")
  [[ -n $t && $t < $STARTED ]] && STARTED=$t
done
WS=$STATE_ROOT/debrief/$(date +%F-%H%M%S); mkdir -p "$WS"; CTX=$WS/context.md
# its context.json beside it, from the same node call: the debrief event's bundle is this one copied (bundle=), so n8n
# reads the runs the note covers, gathered once
CTX_ID=$(cat /proc/sys/kernel/random/uuid 2> /dev/null) CTX_SCOPE_SINCE=$SINCE; [[ -n $CTX_ID ]] && CTX_JSON=$WS/context.json
context_runs "${RUNS[@]}"; context_glossary "${RUNS[@]}"   # the context (lib/context.sh), then the glossary of its IDs

if (( dry )); then echo "$CTX"; echo; cat "$CTX"; exit 0; fi

# ---- the session ------------------------------------------------------------------------------------------------
# THE SCOPE, in one place. The session runs with --permission-mode dontAsk: only what ALLOW lists can run, and DENY
# wins over ALLOW. v1 is strictly read-only. To widen the scope (e.g. let it write a draft file), add to ALLOW here,
# take the matching entry out of DENY, and say so in prompts/debrief.md. Not on ALLOW, on purpose: rg and git grep
# (they can run programs: --pre, -O; the Grep tool covers them), plain `git branch` (it can create, move, delete),
# `harness report` (it rewrites summary.json; the context has report.md).
HB=(harness "$H")   # harness as Michael types it, and by its full path
ALLOW=(
  Read Grep Glob                                                     # files: read only
  "Bash(cd:*)" "Bash(ls:*)" "Bash(cat:*)" "Bash(head:*)" "Bash(tail:*)" "Bash(wc:*)" "Bash(grep:*)" "Bash(jq:*)" "Bash(date:*)"
  "Bash(git log:*)" "Bash(git show:*)" "Bash(git diff:*)" "Bash(git status:*)"   # --output=<file> is on DENY
  "Bash(git branch --list:*)" "Bash(git branch -a)" "Bash(git branch -v)" "Bash(git branch -vv)" "Bash(git branch -av)"
  "Bash(git branch --show-current)" "Bash(git rev-parse:*)" "Bash(git rev-list:*)" "Bash(git merge-base:*)"
  "Bash(git for-each-ref:*)" "Bash(git ls-files:*)"
  "Bash(gh pr view:*)" "Bash(gh pr list:*)" "Bash(gh pr checks:*)"     # PRs: look only
  "Bash(${HB[0]} status:*)" "Bash(${HB[0]} trends:*)" "Bash(${HB[0]} queue list:*)"
  "Bash(${HB[1]} status:*)" "Bash(${HB[1]} trends:*)" "Bash(${HB[1]} queue list:*)"
)
DENY=(Edit Write NotebookEdit                                       # the never-list, as far as prefix rules go
  "Bash(git diff --output:*)" "Bash(git log --output:*)" "Bash(git show --output:*)"
  "Bash(git diff * --output*)" "Bash(git log * --output*)" "Bash(git show * --output*)"
  "Bash(git push:*)" "Bash(git commit:*)" "Bash(git merge:*)" "Bash(git rebase:*)" "Bash(git reset:*)"
  "Bash(git checkout:*)" "Bash(git switch:*)" "Bash(git restore:*)" "Bash(git stash:*)" "Bash(git tag:*)"
  "Bash(git branch -d:*)" "Bash(git branch -D:*)" "Bash(git branch -f:*)" "Bash(git branch -m:*)" "Bash(git worktree:*)"
  "Bash(gh pr merge:*)" "Bash(gh pr create:*)" "Bash(gh pr close:*)" "Bash(gh pr edit:*)" "Bash(gh pr review:*)"
  "Bash(gh pr comment:*)" "Bash(gh pr ready:*)" "Bash(gh api:*)" "Bash(gh repo:*)" "Bash(gh release:*)" "Bash(gh workflow:*)"
  "Bash(sudo:*)" "Bash(ssh:*)" "Bash(scp:*)" "Bash(rsync:*)" "Bash(docker:*)" "Bash(systemctl:*)" "Bash(kubectl:*)"
  "Bash(tmux:*)" "Bash(kill:*)" "Bash(pkill:*)" "Bash(rm:*)" "Bash(mv:*)" "Bash(cp:*)" "Bash(curl:*)" "Bash(wget:*)"
  "Bash(npm:*)" "Bash(npx:*)")
for h in "${HB[@]}"; do
  for c in start continue merge gc init answer pause resume stop debrief report "queue add" "queue start" "queue stop" "queue rm" "queue clear"; do
    DENY+=("Bash($h $c:*)"); done
done
# Readable: the ledger, the queue, and each run's state dir, worktree and project. Watched for changes: the ledger
# directory's files, and the worktrees (of runs that have ended) and projects: files, HEAD, local branches and tags.
# Not watched: remote refs (a fetch is not a write), the harness repo's own commits, a still-running run's worktree.
ADD=(--add-dir "$LEDGER" --add-dir "$Q") WATCH=()
LTOP=$(git -C "$LEDGER" rev-parse --show-toplevel 2>/dev/null)
for d in "${RUNS[@]}"; do
  ADD+=(--add-dir "$d")
  while read -r x; do [[ -d $x ]] || continue; ADD+=(--add-dir "$x")
    [[ $x == "$(source "$d/meta.env"; echo "$WT")" ]] && alive "$d" && continue; WATCH+=("$x")
  done < <(source "$d/meta.env"; echo "$WT"; echo "$PROJECT_DIR")
done
snapshot() {   # what a read-only session must not change
  local d
  [[ -n $LTOP ]] && git -C "$LEDGER" status --porcelain -- . 2>/dev/null | sed "s|^|ledger: |"
  while IFS= read -r d; do
    [[ -n $d ]] || continue
    git -C "$d" status --porcelain 2>/dev/null | sed "s|^|$d: |"
    git -C "$d" for-each-ref --format="$d: %(refname) %(objectname)" refs/heads refs/tags 2>/dev/null
    echo "$d: HEAD $(git -C "$d" rev-parse HEAD 2>/dev/null)"
  done < <(printf '%s\n' "${WATCH[@]}" | sort -u)
}
MODEL=$(F model "$DEBRIEF_MODEL")
HARNESS_NOW=$(date '+%F %H:%M') HARNESS_LEDGER=$LEDGER HARNESS_SINCE=$SINCE \
  node "$HARNESS_HOME/lib/render.mjs" "$HARNESS_HOME/prompts/debrief.md" --raw "Context=$CTX" > "$WS/prompt.md"
log "debrief · $MODEL · ${#RUNS[@]} run(s) since $SINCE · $WS"
snapshot > "$WS/before.txt"
t0=$(date +%s)
( cd "$WS" && timeout "$SESSION_TIMEOUT" env -u TMUX -u TMUX_PANE "$CLAUDE" -p --model "$MODEL" --permission-mode dontAsk \
    --max-turns 40 --max-budget-usd 3 "${ADD[@]}" --allowedTools "${ALLOW[@]}" --disallowedTools "${DENY[@]}" \
    --output-format stream-json --verbose < "$WS/prompt.md" > "$WS/session.jsonl" 2>&1 9>&- )
rc=$? wall=$(( $(date +%s) - t0 ))
snapshot > "$WS/after.txt"
if why=$(MET limit "$WS/session.jsonl" "$wall" "$rc"); then
  reason=${why%%$'\t'*} reset=${why##*$'\t'}
  # Only a real usage limit closes the box-wide window (it pauses every driver and the queue). A session that died
  # at startup (auth, a changed CLI flag, a crash: "no result", "$0, one turn") is a failed debrief, nothing more.
  if (( reset > 0 )) || grep -qiE 'usage limit|session limit|weekly limit|rate.?limit|limit reached|overloaded|quota|credit balance' <<< "$reason"; then
    upto=$(( reset > 0 ? reset + 120 : $(date +%s) + 900 ))
    (( upto > $(cat "$STATE_ROOT/LIMIT_UNTIL" 2>/dev/null || echo 0) )) && echo "$upto" > "$STATE_ROOT/LIMIT_UNTIL"
    fail "session refused ($reason); no note, the next debrief covers these runs" refused
  fi
  fail "the session failed ($reason; exit $rc); no note ($WS/session.jsonl)"
fi
result=$(grep '^{' "$WS/session.jsonl" | jq -rs '[.[] | select(.type == "result")] | last // {} | "\(.subtype // "no result") \(.is_error // false)"' 2>/dev/null)
[[ $result == "success false" ]] || fail "the session failed ($result, exit $rc); no note ($WS/session.jsonl)"
MET final "$WS/session.jsonl" > "$WS/final.md"
[[ -n $(tr -d '[:space:]' < "$WS/final.md") ]] || fail "the session wrote no note (exit $rc; $WS/session.jsonl)"
COST=$(grep '^{' "$WS/session.jsonl" | jq -s '[.[] | select(.type == "result") | .total_cost_usd // 0] | max // 0' 2>/dev/null || echo "?")

# ---- continuations, the note, the notification -------------------------------------------------------------------
continue_check() {   # run → nothing if it may be continued, else why not (exit 1)
  local run=$1 d="" x ended
  for x in "${RUNS[@]}"; do [[ $(basename "$x") == "$run" ]] && d=$x; done
  [[ -n $d ]] || { echo "not a run of this debrief"; return 1; }
  alive "$d" && { echo "still running"; return 1; }
  ended=$(cat "$d/ended" 2>/dev/null)
  [[ $ended == deadline* || $ended == "usage limit"* ]] || { echo "it ended '${ended%% · *}', not on its time or a usage limit"; return 1; }
  compgen -G "$Q/*-continue-$run.args" > /dev/null && { echo "a continuation is already queued"; return 1; }
  jq -e '.features.passing >= .features.total' "$(rec_dir "$d")/summary.json" > /dev/null 2>&1 && { echo "no work left"; return 1; }
  return 0
}
re='^[-*>`[:space:]]*CONTINUE:[[:space:]]*([A-Za-z0-9][A-Za-z0-9._-]*)[[:space:]]*(::[[:space:]]*(.*))?$'
while IFS= read -r line || [[ -n $line ]]; do
  if [[ $line =~ $re ]]; then
    run=${BASH_REMATCH[1]} brief=$(sed 's/[`[:space:]]*$//' <<< "${BASH_REMATCH[3]}")
    # attempts are kept (a given-up feature stays given up, Michael's holds stay); the brief says whose it is
    args=(--keep-attempts --brief "Suggested by the debrief of $(date '+%F %H:%M') (not Michael's words): ${brief:-continue where it stopped}")
    if why=$(continue_check "$run") && "$H" queue add --continue "$run" --automatic "${args[@]}" > /dev/null 2>&1 9>&-; then
      echo "- Queued: \`harness continue $run --keep-attempts\`${brief:+ with the brief \"$brief\"} (it starts when the queue runs)"
      log "debrief: queued a continuation of $run" >&2   # stdout is the note
    else echo "- Not queued: $run (${why:-harness queue add failed})"; fi
  else printf '%s\n' "$line"; fi
done < "$WS/final.md" > "$WS/body.md"
# the due backlog lines are the harness's, not the session's: one the note left out goes back first under Needs Michael
if node "$HARNESS_HOME/lib/backlog.mjs" note-due "$LEDGER/retro-backlog.jsonl" "$HARNESS_HOME" "$WS/body.md" > "$WS/body-due.md" 2> "$WS/due.err"; then
  n=$(diff "$WS/body.md" "$WS/body-due.md" | grep -c '^> - Due: ')
  (( n > 0 )) && { mv "$WS/body-due.md" "$WS/body.md"; log "debrief: $n due line(s) put into the note (the session left them out)"; }
else log "debrief: the due lines were not checked ($(head -c 300 "$WS/due.err" | head -1))"; fi
CHANGED=$(diff "$WS/before.txt" "$WS/after.txt" | grep '^[<>]')
if [[ -n $CHANGED ]]; then
  { echo; echo "## Warning: changed during the debrief session"; echo
    echo "The debrief is read-only, yet these changed while it ran (the session, or something else on the box):"
    echo '~~~'; head -n 40 <<< "$CHANGED"; echo '~~~'; } >> "$WS/body.md"
  log "debrief: files or refs changed during the session: $(wc -l <<< "$CHANGED") line(s); see the note"
fi
mkdir -p "$LEDGER"
{ echo "# Debrief · $(date '+%F %H:%M')"; echo
  echo "_runs since $SINCE: $(names) · $MODEL, \$$COST · context: ${CTX}_"
  echo; cat "$WS/body.md"; } > "$NOTE"
printf '%s\t%s\n' "$(date +%s)" "$STARTED" > "$Q/last-debrief"   # only now: a failed or killed debrief changes nothing
PARGS=()   # the page: each run's summary.json and how it stands now
for d in "${RUNS[@]}"; do
  if alive "$d"; then st=running; else st=$(sed 's/ · [0-9-]* [0-9:]*$//' "$d/ended" 2> /dev/null); fi
  PARGS+=("$(rec_dir "$d")/summary.json|$st")
done
node "$HARNESS_HOME/lib/page.mjs" "$NOTE" "$PAGE" "${PARGS[@]}" 2>> "$WS/page.err" || { log "debrief: no page ($WS/page.err)"; rm -f "$PAGE"; }
# The ledger is the harness's own checkout, where people work too: commit only on MAIN_BRANCH with no rebase, merge
# or cherry-pick going, only this file, and never leave it staged.
ledger_busy() {
  local b g; b=$(git -C "$LTOP" symbolic-ref -q --short HEAD) || { echo "a detached HEAD"; return 0; }
  [[ $b == "$MAIN_BRANCH" ]] || { echo "branch $b, not $MAIN_BRANCH"; return 0; }
  for g in rebase-merge rebase-apply MERGE_HEAD CHERRY_PICK_HEAD REVERT_HEAD; do
    [[ -e $(git -C "$LTOP" rev-parse --git-path "$g") ]] && { echo "a ${g%%_*} in progress"; return 0; }
  done
  return 1
}
if [[ $LEDGER_COMMIT == 1 && -n $LTOP ]]; then
  if why=$(ledger_busy); then log "debrief: the note is written but not committed: $LTOP is on $why"
  elif CF=("$NOTE"); [[ -f $PAGE ]] && CF+=("$PAGE")
       ! ( flock 9; git -C "$LEDGER" add -- "${CF[@]}" && git -C "$LEDGER" commit -q -m "ledger: debrief $(date '+%F %H:%M')" -- "${CF[@]}" ) \
       9> "$STATE_ROOT/ledger.lock" > "$WS/commit.out" 2>&1; then
    git -C "$LEDGER" reset -q -- "${CF[@]}" 2> /dev/null
    log "debrief: the note is written but not committed (git: $(tail -1 "$WS/commit.out"))"
  fi
fi
log "debrief written: $NOTE ($MODEL, \$$COST)"
[[ -f $PAGE && -n $DEBRIEF_PAGE_CMD ]] && { bash -c "$DEBRIEF_PAGE_CMD" _ "$PAGE" > /dev/null 2>&1 9>&- || log "debrief: DEBRIEF_PAGE_CMD failed"; }

mapfile -t HL < <(awk '/^## / { if (on) exit; if (tolower($0) ~ /^## headline/) { on = 1; next } } on && NF' "$WS/body.md" | head -3)
(( ${#HL[@]} )) || mapfile -t HL < <(grep -v '^#' "$WS/body.md" | grep . | head -3)
HL[0]="[debrief] ${HL[0]:-}"
# high when the note's "Needs Michael" section holds anything but "Nothing." or the harness's own Queued/Not queued
# lines (CONTINUE: answers, wherever the model put them). No click: the note is a local path.
NM=$(awk '/^## / { on = tolower($0) ~ /^## needs michael/; next } on && NF' "$WS/body.md" | grep -Evix '[-*_ ]*(nothing|none)\.?[*_[:space:]]*' \
  | grep -Ev '^- (Queued|Not queued): ')
notify "$(printf '%s\n' "${HL[@]}"; echo "$NOTE")" title="harness debrief" priority="${NM:+high}" kind=debrief bundle="$WS"
# DESK=1 and something needs Michael: a Remote Control session briefs him on the note (9>&-: debrief.lock stays ours)
[[ -n $NM && $DESK == 1 ]] && { "$H" desk --debrief > /dev/null 2>&1 9>&- || log "debrief: desk could not start (exit $?)"; }
exit 0
