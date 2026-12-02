#!/usr/bin/env bash
# The harness driver (what `harness start` runs, in tmux or in the foreground): the run's coordinator. Deterministic glue
# around agent sessions:
#   1. no feature list → one initializer session writes it (from the spec files and the run's brief)
#   2. every HARNESS_LANE_POLL seconds it reaps lanes that ended and opens lanes (lanes P1-04): a lane is one milestone
#      run by its own process, lib/lane.sh, in a slot worktree on harness-lane/<run>/<m>, on its own port; MAX_LANES of
#      them at once (default 1: one after another), a further one only with headroom (admit: memory, the five-hour
#      window). A lane opens when its milestone has a feature to try (or all pass, to be verified) and every milestone
#      it depends on is verified (F lanes). In its lane, one fresh coding session per
#      feature, in dependency order. Before each: take answers, sync with the remote, honour pause/stop and the box-wide
#      usage-limit window, run the project's init and the cached suite. After each: a session that ended on a usage
#      limit or API error is given back (not the feature's fault); otherwise commit leftovers, repair the feature list,
#      un-pass on a red suite, record metrics, push.
#      The record (.harness/runs/<run>/) lives only on harness/<run> in the record worktree (lib/record.sh), where
#      sessions see a copy of it that is taken back after them; every write to it goes through one lock.
#   3. a milestone's features all pass → its lane merges main into its branch → one verify session re-runs every step
#      and writes an evidence row per step (too few rows: one more verify on a stronger model; still too few: not
#      verified) → the suite is green on that tree → tag the lane tip → merge it into main through its own PR
#      (MERGE_POLICY=auto), or leave the PR for Michael (pr), or neither (off). The tag holds main, the lane's
#      dependencies and this milestone's commits only; its PR merges once every milestone it depends on has merged.
#      A session that can't go on without Michael ends with "PARKED: <why>": the feature is parked (no attempt spent)
#      until INBOX.md's answers change, and work that doesn't depend on it goes on. Past WEEKLY_STOP_AT of the plan's
#      7-day window (as sessions report it), the run ends before its next coding session.
#      DESK=1: whatever needs Michael (a park, verify, a refused merge or conflict) also starts his desk (lib/desk.sh).
#   4. the end, whatever the reason: every lane exited, the slots removed, summary.json and report.md, a notification
#      (blocked or waiting: the desk too), a retro session, (after a session cap, within the run's --until) a
#      continuation in the queue, the record PR, and the harness ledger.
# Verify and retro sessions may not change code: whatever they change outside the run record (retro: anything) is
# reverted. A session that ends on a usage limit or API error keeps its commits but not its "passes".
# Environment (set by bin/harness): WT RUN_ID STATE PROJECT_DIR HARNESS_HOME
# HARNESS_LANE_POLL: seconds between the lane coordinator's polls (default 10; the suite sets 1)
set -uo pipefail
: "${WT:?}" "${RUN_ID:?}" "${STATE:?}" "${PROJECT_DIR:?}" "${HARNESS_HOME:?}"
[[ -z ${HARNESS_XTRACE:-} ]] || source "$HARNESS_HOME/lib/xtrace.sh"   # the coverage trace, off unless set (lib/xtrace.sh)
cd "$WT" || exit 1
# shellcheck source=lib/config.sh
source "$HARNESS_HOME/lib/config.sh"
# shellcheck source=lib/prompt.sh
source "$HARNESS_HOME/lib/prompt.sh"
# shellcheck source=lib/scope.sh
source "$HARNESS_HOME/lib/scope.sh"   # scope_run/stop/peak/left/capped: each session in its capped user scope
# shellcheck source=lib/notify.sh
source "$HARNESS_HOME/lib/notify.sh"; NOTIFY_TAG=$RUN_ID   # notify "<message>" [title=… body=… click=… …]: "[<run>] <message>"
# shellcheck source=lib/deploy.sh
source "$HARNESS_HOME/lib/deploy.sh"   # deploy_status: hosts that would build every pushed run branch
source "$HARNESS_HOME/lib/version.sh"  # harness_version: the harness commit driving this segment, and whether it is dirty
# shellcheck source=lib/record.sh
source "$HARNESS_HOME/lib/record.sh"   # record (the lock), run_paths, note, session, journal, merge_milestones, slot_open …
# shellcheck source=lib/needs.sh
source "$HARNESS_HOME/lib/needs.sh"   # needs_open: a needs-you record (lib/needs.mjs)
run_paths   # PROJECT_NAME BRANCH RUN_DIR SCRATCH CHECK PORT, RWT REC LIST …, the configuration
mkdir -p "$HARNESS_CACHE"   # installs a project keeps across runs and boots (Playwright browsers …); scratch goes at finish
echo "$MAX_ATTEMPTS" > "$STATE/max-attempts"
hours_ok || { log "HOURS=$HOURS in the config is not a whole number of hours"; exit 1; }
T0=$(date +%s); DEADLINE=$(run_deadline "$T0")
rm -f "$STATE"/waited-* "$STATE"/lanes/*/waited-*   # a restart inside a usage-limit window waits for it again

[[ -z $BRANCH || $BRANCH == "$MAIN_BRANCH" ]] && { log "refusing to run on '${BRANCH:-detached HEAD}'"; exit 1; }
[[ -f $HARNESS_HOME/prompts/policy/$POLICY.md ]] || { log "unknown POLICY '$POLICY' (prompts/policy/*.md)"; exit 1; }

# `harness status` reads these: alive while driver.pid names a live process; why it ended in "ended".
echo $$ > "$STATE/driver.pid"; rm -f "$STATE/ended"
END_REASON="driver exited unexpectedly (see run.log)"
# A HUP (the tmux server or the terminal went away: decisions/2026-11-10-session-env-no-tmux) ends the driver as before,
# but ended and the driver_crash card say so and what to do, where the default reason only sends Michael to run.log.
HANGUP_REASON="the driver got a hangup (its tmux server or terminal went away); state is kept: harness continue $RUN_ID"
trap '[[ $BASHPID == "$$" ]] || exit 129; [[ $END_REASON == "driver exited unexpectedly (see run.log)" ]] && END_REASON=$HANGUP_REASON; exit 129' HUP   # finish's reason, once set, stands
# A TERM runs this at once while the session goes on: its scope stops first, so claude can't work on unread meanwhile.
# It may now take minutes (the teardown): a second TERM/HUP (tmux closing) must not cut it short. Its note is committed
# (that file only, not pushed): a dirty worktree would keep gc from removing it
# A forked child (lane_wait's sleep, killed before its exec) inherits it and must not run it (P2 review 1).
# Lanes first: each stops its own session and services; fd 9 closed so none waits on a lock this process holds.
# An end no finish named (a TERM, an error, a hangup) is a driver_crash record; it and the note are committed (not
# pushed). A hangup's card carries its reason (end_reason: the headline and the title), and the log says it.
exit_record() {
  local f=("$REC/harness-log.md")
  if [[ $END_REASON == "driver exited unexpectedly (see run.log)" ]]; then needs_open driver_crash run log="$STATE/run.log" > /dev/null
  elif [[ $END_REASON == "$HANGUP_REASON" ]]; then note "$END_REASON"; needs_open driver_crash run log="$STATE/run.log" end_reason="$END_REASON" > /dev/null; fi
  [[ -f $REC/needs.md ]] && git -C "$RWT" add -- "$REC/needs.md" 2> /dev/null && f+=("$REC/needs.md")
  git -C "$RWT" commit -q -m "HARNESS: driver exited" -- "${f[@]}" > /dev/null 2>&1
}
trap '[[ $BASHPID == "$$" ]] || exit 0; trap "" TERM INT HUP; exec 9>&-; REC_HELD=0; lanes_term; [[ -n ${S_UNIT:-} ]] && scope_stop "$S_UNIT"; services_down "driver exited"; lanes_services_down "driver exited"; exit_record; helper_stop; echo "$END_REASON · $(date "+%F %T")" > "$STATE/ended"; rm -f "$STATE/driver.pid"' EXIT

demote_requests() {   # a stop after Michael queued a continuation of this run is his later word: that one turns automatic
  # the stop's time is when it reached this box (STOP, else INBOX.md pulled), not when the driver got to it: a request
  # queued after it stays requested
  local f at=$STATE/STOP; [[ -f $at ]] || at=$REC/INBOX.md
  for f in "$STATE_ROOT"/queue/*-continue-"$RUN_ID".args "$STATE_ROOT"/queue/h*/*-continue-"$RUN_ID".args; do   # queued, or parked there
    [[ -f $f && ! $f -nt $at ]] && grep -qx -- --requested "$f" || continue
    sed -i '/^--requested$/d' "$f" && note "stop: the queued continuation ${f##*/} is automatic now (the stop came after the request)"
  done
}

# ---- the lanes (lanes P1-04): each open milestone is a lib/lane.sh process; $STATE/lanes/<m>/pid is written here, at
# its start, never by the lane (a lane still sourcing its libraries would look closed and be reaped or opened twice)
POLL=${HARNESS_LANE_POLL:-10} LANE_END="" LANE_ONCE=0
lanes_open() { local f n=0 m; for f in "$STATE"/lanes/*/pid; do [[ -f $f ]] || continue; m=${f%/pid}; lane_alive "${m##*/}" && n=$(( n + 1 )); done; echo "$n"; }
# Every lane with a pid file: open, or exited and not reaped yet (its close, its end and its slot not noted: no open then)
lanes_held() { local f n=0; for f in "$STATE"/lanes/*/pid; do [[ -f $f ]] && n=$(( n + 1 )); done; echo "$n"; }
# Sleep the poll (or <s>), less when a lane exits: its exit wakes the coordinator at once
lane_wait() {
  local f pids=() sp; for f in "$STATE"/lanes/*/pid; do [[ -f $f ]] && pids+=("$(cat "$f")"); done
  sleep "${1:-$POLL}" & sp=$!
  wait -n "$sp" "${pids[@]}" 2> /dev/null; kill "$sp" 2> /dev/null; wait "$sp" 2> /dev/null
  return 0
}
# Every lane whose process is gone: its exit line noted, its pid gone (its slot free), the merges it may have unblocked.
# A session cap, a usage limit, the weekly budget or feature-list edits end the run (LANE_END, and state/lanes-end, so
# every other lane exits 16 before its next session); a stop and the deadline are seen by the coordinator itself. A
# lane that died without a reason needs Michael (never reopened in a loop).
reap() {
  local f m why crash ends k v n=0
  for f in "$STATE"/lanes/*/pid; do
    [[ -f $f ]] || continue; m=${f%/pid}; m=${m##*/}
    lane_alive "$m" && continue
    why="lane exited unexpectedly" crash=1 ends=0   # no answer reads as the crash: its card opens
    while read -r k v; do case $k in why) why=$v ;; crash) crash=$v ;; ends) ends=$v ;; esac; done < <(ask lane.mjs closed "$STATE/lanes/$m/exit")
    mv -f "$STATE/lanes/$m/exit" "$STATE/lanes/$m/closed" 2> /dev/null; rm -f "$f"; n=$(( n + 1 ))
    note "lane $m closed ($why)"
    [[ -f $STATE/merged-$m ]] && lane_branch_gone "$m"   # it merged itself: its branch went from the origin, here it goes now
    [[ $crash == 1 ]] && { touch "$STATE/needs-$m"; needs_open driver_crash "$m" milestone="$m" log="$STATE/run.log" > /dev/null; }
    [[ $ends == 1 ]] && { LANE_END=$why; echo "$why" > "$STATE/lanes-end"; }
  done
  (( n )) && merge_milestones
  return 0
}
wait_lanes() { while (( $(lanes_open) )); do lane_wait; reap; done; reap; }   # until every lane has exited (between sessions)
# "<m>\trebase" for each verified milestone whose main moved (state/rebase-<m>, merge_milestones) and whose lane has
# closed, in list order: the coordinator opens it as a merge lane (LANE_MERGE=1) ahead of F lanes' milestones. Not one
# that needs Michael, except under `harness merge` (he asked)
rebase_due() {
  local m ms; Fv ms milestones "$LIST"
  for m in $ms; do
    [[ -f $STATE/rebase-$m ]] && ! lane_alive "$m" && [[ ${HARNESS_MERGE_ONLY:-} || ! -f $STATE/needs-$m ]] && printf '%s\trebase\n' "$m"
  done
  return 0
}
# <m> → its port, the first free from BASE_PORT (port_taken), written to lanes/<m>/port with lanes/<m>/opening, which
# holds it until lane_open has written the pid; under the record lock (record port_alloc_) and the box-wide port lock,
# which cmd_start takes too, so neither another lane nor another run takes it meanwhile
port_alloc_() {
  local p=$BASE_PORT
  { flock 7; while port_taken "$p"; do p=$(( p + 1 )); done
    echo "$p" > "$STATE/lanes/$1/port"; : > "$STATE/lanes/$1/opening"; } 7> "$STATE_ROOT/port.lock"
  echo "$p"
}
# <m>: (LANE_MERGE=1: a re-base, on the verified commit) the lowest slot no open lane holds; the services the slot's last lane left up stopped silently (its port is
# reused, as run_init replaces its own: D4); its port (slot 0: the run's, so one lane is the run as before; slot 1 up:
# port_alloc_); the slot opened (slot_open: its base, the note); the lane's process started
lane_open() {
  local m=$1 k=0 f d busy
  while :; do
    busy=0; for f in "$STATE"/lanes/*/pid; do [[ -f $f ]] || continue; d=${f%/pid}
      lane_alive "${d##*/}" && [[ $(cat "$d/slot" 2> /dev/null) == "$WT_ROOT_DIR/lanes/$RUN_ID/slot-$k" ]] && busy=1; done
    (( busy )) || break; k=$(( k + 1 ))
  done
  (( ${SVC_UP:-0} )) && { scope_stop "$SVC_UNIT"; SVC_UP=0; }   # the initializer's services: the lane starts its own
  for f in "$STATE"/lanes/*/svc-up; do
    [[ -f $f && $(cat "${f%/svc-up}/slot" 2> /dev/null) == "$WT_ROOT_DIR/lanes/$RUN_ID/slot-$k" ]] || continue
    scope_stop "$(cat "$f")"; rm -f "$f"
  done
  mkdir -p "$STATE/lanes/$m"
  if (( k == 0 )); then LANE_PORT=$PORT; echo "$PORT" > "$STATE/lanes/$m/port"; else LANE_PORT=$(record port_alloc_ "$m"); fi
  slot_open "$m" "$k"; local rc=$?
  LANE="" LBRANCH=""; rec_cd   # SLOT stays: finish counts the last lane's tests in it
  (( rc == 0 )) || { rm -f "$STATE/lanes/$m/opening"; return 1; }
  rm -f "$STATE/lanes/$m/exit" "$STATE/lanes/$m/need" "$STATE/lanes/$m/now"
  LANE=$m LANE_SLOT=$k LANE_PORT=$LANE_PORT LANE_ONCE=$LANE_ONCE LANE_MERGE=${LANE_MERGE:-0} bash "$HARNESS_HOME/lib/lane.sh" "$m" < /dev/null 8>&- 9>&- &
  echo $! > "$STATE/lanes/$m/pid"; rm -f "$STATE/lanes/$m/opening"
  LANE=""
}
# <m> "<kind>\t<reason>": admit refused its lane; noted once per kind (the GB figure changes every poll, the kind
# doesn't), and the open is tried again next poll
wait_note() {
  local kind=${2%%$'\t'*}
  [[ $(cat "$STATE/lanes/$1/waiting" 2> /dev/null) == "$kind" ]] && return 0
  echo "$kind" > "$STATE/lanes/$1/waiting"; note "lane $1 waiting: ${2#*$'\t'}"
}
# <why>: the services every closed lane left up, torn down in its slot with its port and scratch (finish, the EXIT trap)
lanes_services_down() {
  local f d
  for f in "$STATE"/lanes/*/svc-up; do
    [[ -f $f ]] || continue; d=${f%/svc-up}
    lane_alive "${d##*/}" && continue   # a live lane tears its own down
    ( LDIR=$d SVC_UP=1 SVC_INIT=0 SVC_TD="" SVC_UNIT=$(cat "$f") SVC_DIR=$(cat "$d/slot" 2> /dev/null) PORT=$(cat "$d/port" 2> /dev/null) \
        SCRATCH=$SCRATCH/lanes/${d##*/}; mkdir -p "$SCRATCH"; services_down "$1" )
    rm -f "$f"
  done
}
# The coordinator exiting (a TERM, a crash): every lane gets a TERM and up to 150 s to stop its session and services
# (its teardown runs under timeout -k 10s 2m)
lanes_term() {
  local f i termed=()
  for f in "$STATE"/lanes/*/pid; do [[ -f $f ]] && kill -TERM "$(cat "$f")" 2> /dev/null && { f=${f%/pid}; termed+=("${f##*/}"); }; done
  for f in "${termed[@]}"; do note "lane $f: stopped (the driver is exiting)"; done   # every TERM first: a note may wait for the record lock
  for (( i = 0; i < 1500; i++ )); do (( $(lanes_open) )) || break; sleep 0.1; done
  return 0
}
# A lane process an earlier coordinator left (it died without its trap: SIGKILL, OOM) still works in its slot: a TERM
# and its own trap stop it before this segment reopens that slot. Only a pid that is lib/lane.sh of this state dir (its
# environment's STATE): a recycled pid of another run's lane is never signalled.
lanes_orphans() {
  local f p
  for f in "$STATE"/lanes/*/pid; do
    [[ -f $f ]] && p=$(cat "$f") && kill -0 "$p" 2> /dev/null && tr '\0' ' ' < "/proc/$p/cmdline" 2> /dev/null | grep "lib/lane.sh" > /dev/null \
      && tr '\0' '\n' < "/proc/$p/environ" 2> /dev/null | grep -xF "STATE=$STATE" > /dev/null || continue
    p=${f%/pid}; note "lane ${p##*/}: its process $(cat "$f") outlived the last segment's driver; stopped"; kill -TERM "$(cat "$f")" 2> /dev/null
  done
  for (( p = 0; p < 1500; p++ )); do (( $(lanes_open) )) || break; sleep 0.1; done
}

# The deadline's verify (decisions/2026-10-26-verify-before-deadline): one session per complete, unverified milestone
# whose lane can open, each in its lane (LANE_ONCE), unless a stop came first or a usage-limit window holds, when its
# session would only be refused (the next segment verifies first thing)
deadline_verify() {
  local m ms="" upto all; Fv all milestones "$LIST"
  for m in $all; do
    [[ -f $STATE/verified-$m || -f $STATE/needs-$m ]] || ! F milestone-done "$LIST" "$m" || ms+="${ms:+, }$m"
  done
  [[ -n $ms ]] || return 0
  upto=$(cat "$LIMIT_FILE" 2>/dev/null || echo 0)
  if [[ $(control) == stop ]]; then note "deadline reached: $ms complete but unverified; stopped by Michael, so no verify before the end"
  elif (( upto > $(date +%s) )); then note "deadline reached: $ms complete but unverified; the usage limit holds until $(date -d "@$upto" +%H:%M), so no verify before the end"
  else
    for m in $(F lanes "$LIST" "$ATT" "$MAX_ATTEMPTS" "$PARKED" "$STATE" | cut -f1); do
      [[ $m != default ]] && F milestone-done "$LIST" "$m" || continue
      (( $(cat "$LIMIT_FILE" 2>/dev/null || echo 0) > $(date +%s) )) && break   # a verify just refused: the next would be too
      note "deadline reached: $m complete but unverified; one verify before the end"
      LANE_ONCE=1; lane_open "$m" && { LAST_LANE=$m; wait_lanes; }; LANE_ONCE=0
    done
  fi
}

# <start> <file> <role> [<max bytes>]: a read-only session's one output file, $RUN_DIR/<file>, rescued to $SCRATCH/<file> (restrict
# deletes it) only when this session wrote it (not a continued run's earlier copy) as a plain file of at most <max bytes> (64 KB by default; a
# symlink would carry another file into the record); then every edit since <start> reverted, the paths in RO_REVERTED
# (the rescued file left out)
ro_rescue() {
  local p=$RUN_DIR/$2
  rm -f "$SCRATCH/$2"
  [[ -f $p && ! -L $p ]] && (( $(stat -c %s "$p") <= ${4:-65536} )) && ! git show "$1:$p" 2> /dev/null | cmp -s - "$p" && cp "$p" "$SCRATCH/$2"
  RO_REVERTED=$(restrict "$1" nothing "$3" | { [[ -f $SCRATCH/$2 ]] && grep -vxF "$p" || cat; } | paste -sd' ')
}

retro() {   # a short read-only session that turns this run's evidence into proposed harness changes
  local rlog=$LOGS/zz-retro-$(date +%H%M%S).jsonl rstart reverted x backlog sruns nolist=""
  rstart=$(git rev-parse HEAD)
  # the backlog as the list prints it ({{BACKLOG}}): ids to reuse and statuses to cite, not re-argue
  backlog=$(node "$HARNESS_HOME/lib/backlog.mjs" list "$LEDGER/retro-backlog.jsonl" --max-bytes 6000 2> "$SCRATCH/backlog.err") \
    || nolist="backlog: the retro prompt has no backlog: $(head -1 "$SCRATCH/backlog.err" | cut -c1-200 | sed 's/^backlog: //')"
  sruns=$(SUM suite-runs "$REC/summary.json" 2> /dev/null)   # {{SUITE_RUNS}}: the report's Suite runs value
  chk=$(SUM checks "$REC/summary.json" 2> /dev/null)   # {{CHECKS}}: the report's Checks value (decisions/2026-11-03-check-budget)
  HARNESS_BACKLOG=$backlog HARNESS_SUMMARY=$REC/summary.json HARNESS_SUITE_RUNS=${sruns:-not counted} HARNESS_CHECKS=${chk:-not counted} HARNESS_STATE=$STATE HARNESS_LEDGER=$LEDGER HARNESS_END_REASON=$END_REASON prompt retro
  log "retro · $(F model "$RETRO_MODEL")"
  MAX_TURNS=40 SESSION_BUDGET_USD=3 session retro "$(F model "$RETRO_MODEL")" "$rlog" retro
  # its one output file besides retro.md; ledger() merges it into the backlog (decisions/2026-10-26-retro-backlog)
  ro_rescue "$rstart" retro-proposals.json retro; reverted=$RO_REVERTED
  for x in "${S_NOTES[@]}"; do note "$x"; done   # after restrict: the driver's notes, not the retro's edits
  [[ -n $reverted ]] && note "retro: reverted edits (it is read-only): $reverted"
  [[ -n $nolist ]] && note "$nolist"   # noted here: restrict reverts a note written before the session
  if [[ -f $SCRATCH/retro-proposals.json ]]; then cp "$SCRATCH/retro-proposals.json" "$REC/"   # in the run record, as retro.md
  else note "backlog: the retro wrote no retro-proposals.json"; fi
  MET final "$rlog" > "$SCRATCH/retro.md"
  [[ -s $SCRATCH/retro.md ]] && ! MET limit "$rlog" "$S_WALL" "$S_EXIT" > /dev/null && cp "$SCRATCH/retro.md" "$REC/retro.md"
  record MET append "$rlog" "$REC/metrics.jsonl" "$RUN_ID" retro "" "$(F model "$RETRO_MODEL")" true "$S_WALL" "$S_EXIT" false retro "$S_PEAK"
}

# One read-only session after the retro that turns the run's project facts into operations on CLAUDE.md and
# .harness/project.md (memory-ops.json); the driver validates and applies them, never the session (MEMORY_POLICY=pr
# leaves the memory PR for Michael, auto merges it, off runs none with no note; another value is noted and runs as pr,
# the safe one). decisions/2026-11-07-memory-tiers, decisions/2026-11-07-memory-policy
# a floor, not a knob: no push and no gh from the curator or the memory reviewer, whatever the mode or a project's allow
# says (deny wins); memory_foreign stays the second layer for a push in another form (decisions/2026-11-08-memory-session-and-answers)
CURATOR_DENY=("Bash(git push:*)" "Bash(gh:*)")
curator() {
  local clog=$LOGS/zz-curator-$(date +%H%M%S).jsonl cstart reverted x
  case $MEMORY_POLICY in off) return 0 ;; pr|auto) ;;
    *) note "memory PR: MEMORY_POLICY=$MEMORY_POLICY is none of pr, auto, off; treated as pr"; MEMORY_POLICY=pr ;; esac
  # the retro's notes, retro.md, its proposals and metrics row are uncommitted here: restrict commits the tree and then
  # reverts everything since cstart, so they are committed first or the curator's revert takes them
  rec_commit "HARNESS: retro"; sync_record
  cstart=$(git rev-parse HEAD)
  memory_base || return 0   # the texts the apply will see, in $SCRATCH/memory-base/
  # Michael's verdicts (harness memory accept|decline) in its prompt; memory_pr's apply drops what they closed
  HARNESS_MEMORY_ANSWERS=$(memory_answers) HARNESS_MEMORY_BASE=$SCRATCH/memory-base HARNESS_STATE=$STATE prompt curator
  log "curator · $(F model "$CURATOR_MODEL") · deny ${CURATOR_DENY[*]}"
  local S_DENY=("${CURATOR_DENY[@]}")
  MAX_TURNS=40 SESSION_BUDGET_USD=3 session curator "$(F model "$CURATOR_MODEL")" "$clog" curator
  ro_rescue "$cstart" memory-ops.json curator; reverted=$RO_REVERTED   # its one output file, as the retro's proposals
  rm -f "$STATE/memory.json"   # the driver's alone: memory_pr writes it, or no file says no curation
  for x in "${S_NOTES[@]}"; do note "$x"; done   # after restrict, as the retro's: session() leaves them to us
  x=$(printf '%s, ' "${CURATOR_DENY[@]}"); note "curator: session denied ${x%, }"
  [[ -n $reverted ]] && note "curator: reverted edits (it is read-only): $reverted"
  [[ -n $RULES_NOTE ]] && note "$RULES_NOTE"   # memory_base's: the rules half stopped, the facts half goes on
  record MET append "$clog" "$REC/metrics.jsonl" "$RUN_ID" curator "" "$(F model "$CURATOR_MODEL")" true "$S_WALL" "$S_EXIT" false curator "$S_PEAK"
  CURATOR_COST=$(MET cost "$clog" 2> /dev/null)   # the bound the reviewer's cost is read against (memory_cost_note)
  [[ -f $SCRATCH/memory-ops.json ]] || { note "curator: wrote no memory-ops.json"; return 0; }
  cp "$SCRATCH/memory-ops.json" "$REC/"   # in the run record, as retro-proposals.json
  memory_pr
  # beside memory-ops.json: the numbered rules and proposals (harness memory accept|decline names them) and the counts
  # (none this segment: an earlier one's goes, so it never sits beside other ops)
  # the record keeps the ops and the numbered items, not ruleTexts (whole files, the rules commit has them)
  if [[ -f $SCRATCH/memory-result.json ]]; then jq -c 'del(.ruleTexts)' "$SCRATCH/memory-result.json" > "$REC/memory-result.json" 2> /dev/null || cp "$SCRATCH/memory-result.json" "$REC/"
  else rm -f "$REC/memory-result.json"; fi
}

# One read-only session between memory_pr's dry apply and its landing (decisions/2026-11-09-memory-reviewer): it reads
# memory-review-input.json (committed before rstart: restrict deletes an uncommitted new file) and writes
# memory-review.json alone, rescued around the revert and kept in the run record, under the curator's deny list and
# bound. REVIEW_NONE ← why there is no review ("" when there is a file to validate: memory_verdict's); REVIEW_COST,
# REVIEW_S, REVIEW_MODEL ← its cost from the transcript, its wall and its model, as the metrics row reads them
memory_review() {
  local mlog=$LOGS/zz-memory-review-$(date +%H%M%S).jsonl rstart reverted x model
  model=$(F model "$MEMORY_REVIEW_MODEL") rstart=$(git rev-parse HEAD) REVIEW_NONE=""
  HARNESS_STATE=$STATE prompt memory-review
  log "memory review · $model · deny ${CURATOR_DENY[*]}"
  local S_DENY=("${CURATOR_DENY[@]}")
  MAX_TURNS=40 SESSION_BUDGET_USD=3 session memory-review "$model" "$mlog" memory-review
  ro_rescue "$rstart" memory-review.json memory-review 262144; reverted=$RO_REVERTED   # 50 ops × 4 rows of 200-character cells: ~92 KB
  for x in "${S_NOTES[@]}"; do note "$x"; done   # after restrict, as the curator's
  x=$(printf '%s, ' "${CURATOR_DENY[@]}"); note "memory review: session denied ${x%, }"
  [[ -n $reverted ]] && note "memory review: reverted edits (it is read-only): $reverted"
  record MET append "$mlog" "$REC/metrics.jsonl" "$RUN_ID" memory-review "" "$model" true "$S_WALL" "$S_EXIT" false memory-review "$S_PEAK"
  REVIEW_COST=$(MET cost "$mlog" 2> /dev/null) REVIEW_S=$S_WALL REVIEW_MODEL=$model
  # the file is kept whenever rescued; a limit, a failed exit (a timeout's too) or no file is no review (invariant 3)
  [[ -f $SCRATCH/memory-review.json ]] && cp "$SCRATCH/memory-review.json" "$REC/"   # in the run record, as memory-ops.json
  if MET limit "$mlog" "$S_WALL" "$S_EXIT" > /dev/null; then REVIEW_NONE="the reviewer hit a limit"
  elif [[ $S_EXIT != 0 ]]; then REVIEW_NONE="the reviewer failed (exit $S_EXIT)"
  elif [[ ! -f $SCRATCH/memory-review.json ]]; then REVIEW_NONE="the reviewer wrote no memory-review.json"; fi
}

ledger() {   # the whole run record into the harness's own record, for `harness trends`, retros and calibration
  local d=$LEDGER/$PROJECT_NAME/$RUN_ID
  mkdir -p "$d" && cp -r "$REC/." "$d/"
  (
    flock 9
    SUM ledger-line "$REC/summary.json" "$LEDGER/runs.jsonl"
    local out x paths=("$d" "$LEDGER/runs.jsonl")   # the retro's proposals into the backlog; a bad file is noted and skipped whole
    if [[ -f $SCRATCH/retro-proposals.json ]]; then
      out=$(node "$HARNESS_HOME/lib/backlog.mjs" merge "$LEDGER/retro-backlog.jsonl" "$SCRATCH/retro-proposals.json" "$RUN_ID" "$(date +%F)" 2>> "$STATE/run.log")
      note "${out:-backlog: merge failed (run.log)}"
    fi
    # every proposed row's trigger read against the ledger, this run's line in, on every run: a due line is computed,
    # never a model's. Its notes reach the record branch only; the row's read is the durable trace. The date is UTC, as a
    # trigger's since and set are (decisions/2026-12-02-backlog-triggers)
    out=$(node "$HARNESS_HOME/lib/backlog.mjs" evaluate "$LEDGER/retro-backlog.jsonl" "$LEDGER/runs.jsonl" "$LEDGER" "$RUN_ID" "$(date -u +%F)" 2>> "$STATE/run.log")
    x=$?; [[ -n $out ]] || out="backlog triggers: not read (exit $x, run.log)"
    while IFS= read -r x; do [[ -n $x ]] && note "$x"; done <<< "$out"
    [[ -f $LEDGER/retro-backlog.jsonl ]] && paths+=("$LEDGER/retro-backlog.jsonl")
    # the curator's memory PR, one row per run (a continue's replaces it): harness memory reads its state from gh
    # one row per PR (the facts', the rules'), one note each
    out=$(SUM memory-line "$REC/summary.json" "$LEDGER/memory.jsonl" 2>> "$STATE/run.log") && while IFS= read -r x; do [[ -n $x ]] && note "$x"; done <<< "$out"
    [[ -f $LEDGER/memory.jsonl ]] && paths+=("$LEDGER/memory.jsonl")
    if [[ $LEDGER_COMMIT == 1 ]] && git -C "$LEDGER" rev-parse --show-toplevel > /dev/null 2>&1; then
      git -C "$LEDGER" add -- "${paths[@]}" \
        && git -C "$LEDGER" commit -q -m "ledger: $RUN_ID ($PROJECT_NAME): $(F summary "$LIST")" -- "${paths[@]}" \
        || log "ledger commit skipped"
    fi
  ) 9> "$STATE_ROOT/ledger.lock"
}

# The last step of finish: the record branch onto main through its own PR, `<run>: run record` (RECORD_PR=end), the
# open one reused. It is record-only (rec_commit_), so its diff is .harness/runs/<run>/ and the merge can't conflict.
# Merged under auto, left for Michael under pr; never --delete-branch: a later harness continue still finds
# harness/<run>, and the end-of-queue gc deletes it (record_only) with its worktree, the ledger keeping the record.
# Checked, not assumed: a --base run's branch, or an edit pushed to it from the phone, may carry code main lacks
record_pr() {
  case $RECORD_PR in off) note "record PR: none (RECORD_PR=off)"; return 0 ;; end) ;;
    *) note "record PR: none (RECORD_PR=$RECORD_PR is neither end nor off)"; return 0 ;; esac
  [[ $MERGE_POLICY == off ]] && { note "record PR: none (MERGE_POLICY=off)"; return 0; }
  local url head mb more t="$RUN_ID: run record"; sync_record; head=$(git -C "$RWT" rev-parse HEAD)
  origin_t git -C "$RWT" fetch -q origin "$MAIN_BRANCH" 2> /dev/null
  mb=$(git -C "$RWT" merge-base "origin/$MAIN_BRANCH" HEAD) || { note "record PR: none ($RBRANCH shares no history with $MAIN_BRANCH)"; return 0; }
  more=$(git -C "$RWT" diff --name-only "$mb" HEAD -- . ":!$RUN_DIR" | head -3 | paste -sd' ')
  [[ -z $more ]] || { note "record PR: none ($RBRANCH has changes outside $RUN_DIR/ that $MAIN_BRANCH lacks: $more)"; return 0; }
  # only the record PR is reused (an old v2 whole-run PR on this head is harness merge's to close), its body refreshed
  url=$(origin_t $GH pr view "$RBRANCH" --json url,state,title -q "select(.state == \"OPEN\" and .title == \"$t\") | .url" 2> /dev/null) || url=""
  if [[ $url == http* ]]; then origin_t $GH pr edit "$url" --body-file "$REC/report.md" > /dev/null 2>> "$STATE/run.log"
  else url=$(origin_t $GH pr create --base "$MAIN_BRANCH" --head "$RBRANCH" --title "$t" --body-file "$REC/report.md" 2>> "$STATE/run.log" | tail -1); fi
  [[ $url == http* ]] && echo "$url" > "$STATE/record-pr"   # gc keeps harness/<run> while this PR is open
  if [[ $url != http* ]]; then note "record PR: could not open it (see run.log)"
  elif [[ $MERGE_POLICY != auto ]]; then note "record PR opened; left for Michael (MERGE_POLICY=$MERGE_POLICY) · $url"
  elif origin_t $GH pr merge "$url" --merge --match-head-commit "$head" > /dev/null 2>> "$STATE/run.log"; then note "record PR merged into $MAIN_BRANCH · $url"
  else note "record PR: the merge was refused; left open · $url"; fi
}

# The helpers' health into the record (decisions/2026-11-03-resident-helper): one note at a segment's named end when a
# helper of this segment, the coordinator's or a lane's, restarted or went off (run.log's count, its first reason);
# nothing for none, so a normal run's harness-log.md is as it was. Here, in the coordinator's own shell: helper_failed
# can run in a $( ) or under `record` and only writes run.log. Asked again after the retro: a second note only for a
# count that grew. An end no finish named (the EXIT trap's) has none: its TERM took the helper, and the line says that.
HELPER_NOTED=""
helper_note() {
  local hn; hn=$(SUM helper-note "$STATE/run.log" 2> /dev/null)
  [[ -n $hn && $hn != "$HELPER_NOTED" ]] || return 0
  HELPER_NOTED=$hn; note "$hn"
}

finish() {   # reason → every lane exited, summary, notification, retro, ledger, slots removed, continuation
  END_REASON=$1
  wait_lanes   # each stops between sessions: a stop, the deadline, a cap
  unmaterialize; rec_cd   # a copy a killed lane left in its slot
  echo "$1 · $(date '+%F %T')" > "$STATE/ended"   # now, not at exit: the summary reads it
  rm -f "$STATE/memory.json"   # an earlier segment's: the summary, report and ledger read this segment's curator's or none
  # after ended, so the item an end opens below is never swept by its own finish; committed with the run's end
  needs_sweep
  local nr="" ehigh=1 edesk=0 k v   # no answer: loud (high priority), and no card kind
  while read -r k v; do case $k in needs) nr=$v ;; high) ehigh=$v ;; desk) edesk=$v ;; esac; done < <(ask lane.mjs end-kind "$1")
  [[ -n $nr ]] && needs_open "$nr" run end_reason="$1" > /dev/null
  flakes_note   # every lane's, before the line
  note "run ended ($1): $(F summary "$LIST" 2>/dev/null) · $(MET summary "$REC/metrics.jsonl")"
  merge_milestones; needs_sweep   # what that merge landed: its card goes with it
  local rb; for rb in $(F milestones "$LIST" 2> /dev/null); do   # kept for the next segment's coordinator, or harness merge
    [[ -f $STATE/rebase-$rb ]] && note "$rb verified, but $MAIN_BRANCH moved since; harness merge $RUN_ID re-bases and merges it"
  done
  # the tree's count (the slot's, the last lane's code, if one opened): tests_end's, a red tree none. The last lane's
  # outputs are the run's (scratch_done keeps them in the state dir): copied first, so tests_end reads that lane's
  # check-<key>.out under an older, empty marker
  local key f dir=$RWT L=$SCRATCH/lanes/${LAST_LANE:-}; [[ -n $SLOT && -d $SLOT ]] && dir=$SLOT
  if [[ -n ${LAST_LANE:-} && -d $L ]]; then
    for f in "$L"/init.out "$L"/check.out "$L"/check-*.out; do [[ -f $f ]] && cp -f "$f" "$SCRATCH/"; done
  fi
  key=$(cd "$dir" && { green; tests_end final; ask treekey.mjs; })   # scratch_done keeps this tree's output
  flakes_note   # that suite's own rerun, before the summary counts it
  services_down "$1"; lanes_services_down "$1"   # after the last suite run, which may need them
  [[ -n ${LAST_LANE:-} && -f $L/teardown.out ]] && cat "$L/teardown.out" >> "$SCRATCH/teardown.out"
  slot_close   # every slot goes; lane branches are pushed; a merged lane's branch goes
  helper_note   # every lane's and the coordinator's so far, beside the summary that counts them
  SUM build "$RWT" "$RUN_ID" "$STATE" > "$REC/summary.json"
  SUM report --md "$REC/summary.json" > "$REC/report.md"   # the end notification's click; rewritten after the retro
  rec_commit "HARNESS: run ended ($1)"; sync_record
  # the run's one end notification goes out now, not after the retro (minutes, and a crash there would lose it).
  # The reasons below are Michael's to act on: the report, the INBOX one tap away
  local pri="" acts="" sum ekind=ended   # Michael's to act on: a blocked event (n8n first, with EVENT_URL set)
  [[ $ehigh == 1 ]] && ekind=blocked pri=high acts=$(ask notify.mjs actions "Edit INBOX" "$(gh_url "$RUN_DIR/INBOX.md" edit)" Progress "$(gh_url "$RUN_DIR/progress.md")")
  sum="$(F summary "$LIST" 2>/dev/null) · $(jq -r '"$\(.cost.total) · $\(.cost.per_passing_feature) per passing feature"' "$REC/summary.json" 2>/dev/null)"
  notify "ended ($1): $sum" title="[$RUN_ID] ended: $1" priority=$pri click="$(gh_url "$RUN_DIR/report.md")" actions="$acts" kind=$ekind
  # a failed post notes it in harness-log.md: commit it now, before a retro that may never finish
  [[ -n $(git status --porcelain -- "$RUN_DIR") ]] && { rec_commit "HARNESS: run-end notification failed"; sync_record; }
  [[ $edesk == 1 ]] && desk "ended: $1"   # after that commit: its note is no failed post
  # the curator needs no retro and runs after it, before the summary (M3's summary.memory reads its memory.json)
  local rc=0
  if [[ $RETRO == 1 && -f $LIST ]]; then retro; helper_note; rc=1; fi
  if [[ -f $LIST && $MEMORY_POLICY != off ]]; then curator; helper_note; rc=1; fi
  (( rc )) && SUM build "$RWT" "$RUN_ID" "$STATE" > "$REC/summary.json"
  SUM report --md "$REC/summary.json" > "$REC/report.md"
  # the state dir outlives the worktree gc removes: harness report reads these there (decisions/2026-10-27-record-after-gc)
  # (metrics.jsonl beside them for report's memory peaks, when the run has one)
  if cp -f "$REC/summary.json" "$REC/report.md" "$STATE/" 2> /dev/null; then
    [[ -f $REC/metrics.jsonl ]] && cp -f "$REC/metrics.jsonl" "$STATE/" 2> /dev/null
    note "summary.json and report.md kept in the state dir (harness report reads them after gc)"
  else note "could not keep summary.json and report.md in the state dir: harness report needs the worktree or the ledger"; fi
  rec_commit "HARNESS: summary and retro"; sync_record
  # Only a session cap continues by itself (time and Michael's stops don't), within the run's --until, at most
  # AUTO_CONTINUE_MAX times, without giving given-up features new attempts.
  local left conts; left=$(F next "$LIST" "$ATT" "$MAX_ATTEMPTS" "$PARKED" 2>/dev/null); conts=$(cat "$STATE/auto-continues" 2>/dev/null || echo 0)
  for f in "$STATE"/lanes/*/review-escalate; do [[ -s $f ]] && left+=" ${f%/review-escalate}"; done   # a pending round is work left: it takes no attempt
  if [[ -n $left && $AUTO_CONTINUE == 1 && $1 == session\ cap* ]] && (( conts < ${AUTO_CONTINUE_MAX:-3} )) \
     && (( DEADLINE_AT == 0 || $(date +%s) < DEADLINE_AT - 600 )); then
    echo $(( conts + 1 )) > "$STATE/auto-continues"
    "$HARNESS_HOME/bin/harness" queue add --continue "$RUN_ID" --automatic --keep-attempts $( (( DEADLINE_AT )) && echo "--until-epoch $DEADLINE_AT") > /dev/null 2>&1 \
      && note "continuation queued ($(( conts + 1 )) of ${AUTO_CONTINUE_MAX:-3}, automatic; it starts when the queue runs)"
  fi
  # a note after the last commit (the continuation): commit it too, or the worktree stays dirty and gc skips it
  [[ -n $(git status --porcelain -- "$RUN_DIR") ]] && { rec_commit "HARNESS: run end notes"; sync_record; }
  record_pr   # its note is one record commit past the merge, which gc's record_only allows
  [[ -n $(git status --porcelain -- "$RUN_DIR") ]] && { rec_commit "HARNESS: record PR"; sync_record; }
  # after the record PR, so the ledger's copy holds its note; the backlog's, its triggers' evaluation's and scratch_done's
  # notes come after that copy, on the record branch only (past the merge). ledger reads the retro's proposals from
  # scratch: scratch_done after it
  ledger
  scratch_done "$key"   # the record keeps the last suite and init output; the run's scratch goes (decisions/2026-10-25-scratch-cleanup)
  [[ -n $(git status --porcelain -- "$RUN_DIR") ]] && { rec_commit "HARNESS: ledger notes"; sync_record; }
  log "run kept in $RWT on $RBRANCH · report: harness report $RUN_ID · continue: harness continue $RUN_ID"
  exit 0
}

# ---------------------------------------------------------------------------------------------------------------
resumed=0; grep -q " run $RUN_ID on " "$STATE/run.log" 2> /dev/null && resumed=1   # an earlier segment logged its start
# which harness drove this segment (the latest segment's wins in the summary; run.log keeps each), for trends --by version
harness_version "$HARNESS_HOME"
[[ ${HARNESS_MERGE_ONLY:-} ]] || { echo "$HARNESS_VERSION" > "$STATE/harness-version"; echo "$HARNESS_DIRTY" > "$STATE/harness-dirty"; }   # `harness merge` drives no sessions
log "run $RUN_ID on $BRANCH in $WT · port $PORT · policy $POLICY · merge $MERGE_POLICY · harness $HARNESS_VERSION$( (( HARNESS_DIRTY )) && echo +dirty) · $( (( DEADLINE )) && date -d "@$DEADLINE" '+ends %H:%M' || echo 'no end time')"
log "  suite: ${CHECK_CMD:-(none detected; nothing gates passes)} · smoke: $SMOKE_CMD · init: $INIT_CMD"
log "  permissions: user settings$( [[ -f $AGENT_SETTINGS ]] && echo " + $AGENT_SETTINGS (--settings)" || echo " only ($AGENT_SETTINGS not found)")"
log "  MCP servers: $( [[ -f $WT/.mcp.json ]] && echo ".mcp.json (--strict-mcp-config --mcp-config)" || echo "none (--strict-mcp-config; no .mcp.json)")"
[[ -f $REC/INBOX.md ]] || cat > "$REC/INBOX.md" <<EOF
status: run
<!-- Steer this run from the GitHub app: edit this file on branch $BRANCH.
     Change the first line to "status: pause" or "status: stop"; write answers to questions under the Answers heading at the end
     of this file. The harness pulls before every session; every session reads this file at startup. -->

## Answers
EOF
if [[ -s $STATE/brief.md ]]; then   # a brief given at start or continue: committed, so sessions and the record see it
  { [[ -s $REC/brief.md ]] && echo; echo "## $(date '+%F %H:%M')"; cat "$STATE/brief.md"; } >> "$REC/brief.md"
  : > "$STATE/brief.md"
fi
if [[ -s $STATE/inbox-unstopped ]]; then   # harness continue reset a phone stop that ended the last segment
  note "INBOX.md: \`$(cat "$STATE/inbox-unstopped")\` set back to \`status: run\` (that stop ended the last segment; harness continue started this one)"
  rm -f "$STATE/inbox-unstopped"
fi
echo 0 > "$STATE/sessions"; echo 0 > "$STATE/limits"   # per segment, as the counters were: a continuation after a cap starts afresh
rec_commit "HARNESS: start run $RUN_ID"
sync_record
merge_drivers "$RWT"   # every segment: a continue may run another HARNESS_HOME, and a resumed start's sync_main merges with it
# A resumed run (with or without its list) catches up with main and its configuration before any session, the
# initializer included, so a re-run initializer plans from the current spec; a fresh run already starts from main.
if [[ -f $LIST ]] || (( resumed )); then
  before_cfg=$(git rev-parse -q HEAD:.harness/config.sh 2>/dev/null)
  sync_main
  if [[ $(git rev-parse -q HEAD:.harness/config.sh 2>/dev/null) != "$before_cfg" ]]; then
    load_config
    [[ -f $HARNESS_HOME/prompts/policy/$POLICY.md ]] || { log "unknown POLICY '$POLICY' after merging main"; END_REASON="unknown POLICY"; exit 1; }
    note "configuration reloaded after merging $MAIN_BRANCH: policy $POLICY · suite ${CHECK_CMD:-none} · spec ${SPEC_FILES:-(none)}"
  fi
  [[ -f $LIST ]] && merge_milestones   # merge what is verified
fi
if [[ ${HARNESS_MERGE_ONLY:-} ]]; then   # `harness merge`: also retire a v2 whole-run PR (milestones merge through their own PRs)
  # the record PR (`<run>: run record`, record_pr) has the same head and stays open
  if [[ $(origin_t $GH pr view "$BRANCH" --json state,title -q "select(.title != \"$RUN_ID: run record\") | .state" 2>/dev/null) == OPEN ]]; then
    origin_t $GH pr close "$BRANCH" --comment "Superseded: harness v3 merges each verified milestone into $MAIN_BRANCH through its own PR (tags run/$RUN_ID/<milestone>). Unverified work stays on $BRANCH until its milestone is verified." > /dev/null 2>> "$STATE/run.log" \
      && note "closed the whole-run PR for $BRANCH (milestones merge through their own PRs now)"
  fi
  # a milestone whose main moved re-bases in a slot as a merge lane (its suite or verify round there), then merges; a
  # dependent's rebase-<m> appears only once its dependency merged (reap's merge_milestones): until none is new
  if [[ -n $(rebase_due) ]]; then
    export HARNESS_T0=$T0 HARNESS_DEADLINE=$DEADLINE LANE_MAX_SESSIONS=$(( 3 * $(jq '.features | length' "$LIST") + 5 ))
    mkdir -p "$STATE/lanes"; rm -f "$STATE"/lanes/*/pid "$STATE"/lanes/*/exit "$STATE/lanes-end"; done_rb=" " LAST_LANE=""   # the last segment's end isn't this one's
    while m=$(rebase_due | cut -f1 | grep -vxF -f <(tr ' ' '\n' <<< "$done_rb" | grep .) | head -1) && [[ -n $m ]]; do
      done_rb+="$m "; LANE_MERGE=1 lane_open "$m" && wait_lanes
    done
    unmaterialize; lanes_services_down "merge only"; slot_close
  fi
  rmdir "$SCRATCH" 2> /dev/null   # created above for nothing when no re-base ran an init (a kept scratch isn't empty)
  # what the merges resolved (merge_failed, merge_refused …); after ended, as finish's: a merge is no continue, and the
  # run-level items stay open
  echo "merge only · $(date '+%F %T')" > "$STATE/ended"; needs_sweep
  helper_note   # a merge's segment builds no summary: its note is its record
  rec_commit "HARNESS: merge"; sync_record; END_REASON="merge only"; exit 0
fi

# A run from before the journal (a feature list, no entries.jsonl): its progress.md is kept, byte for byte, as
# progress-archive.md and the journal starts here (decisions/2026-10-22-rendered-progress). Nothing is rendered until
# the first entry, so progress.md stays as it was until a session ends; `harness merge` exited above, untouched.
if [[ -f $LIST && ! -f $REC/entries.jsonl ]]; then
  : > "$REC/entries.jsonl"
  if [[ -f $REC/progress.md ]]; then cp "$REC/progress.md" "$REC/progress-archive.md"
    note "journal started; progress.md kept as progress-archive.md"
  else note "journal started (no progress.md to keep)"; fi   # then the default header, and no legacy part
  rec_commit "HARNESS: journal started"; sync_record
fi

# Once per run (a continue doesn't repeat it): a host that builds every branch makes a preview per pushed session
# unless origin/main carries the guard, since the run branch branches off main (E0b, D-H33). The run goes on.
deploy_check() {
  [[ -f $STATE/deploy-checked ]] && return 0
  touch "$STATE/deploy-checked"
  fetch_main_ 2> /dev/null
  local h hosts=() j
  while read -r h; do
    case $h in
      vercel) note "deploy guard: vercel.json on origin/$MAIN_BRANCH has no git.deploymentEnabled \"harness/**\": false; this run will create a preview deploy per session (harness init adds it)" ;;
      netlify) note "deploy guard: netlify.toml on origin/$MAIN_BRANCH has no [build] ignore for harness/* refs; this run will create a preview deploy per session (harness init adds it)" ;;
      *) continue ;;
    esac
    hosts+=("$h")
  done < <(deploy_status "$WT" "origin/$MAIN_BRANCH")
  (( ${#hosts[@]} )) || return 0
  printf -v j '%s, ' "${hosts[@]}"; notify "no deploy guard (${j%, }): this run will create a preview deploy per session" kind=other
  return 0
}
deploy_check

# Every segment: the project's memory files linted (lib/memlint.mjs; decisions/2026-10-26-memlint), one note per
# finding. Notes only: a finding or a failing lint never stops the run. HARNESS_MEMLINT stands in for the lint (tests).
# Findings are stdout only (a node warning on stderr is no finding); a store on a hung mount can't hold the segment.
memlint_check() {
  local out rc f err=$SCRATCH/memlint.err
  if [[ ${HARNESS_MEMLINT:-} ]]; then out=$(timeout 60 "$HARNESS_MEMLINT" "$WT" 2> "$err")
  else out=$(timeout 60 node "$HARNESS_HOME/lib/memlint.mjs" "$WT" 2> "$err"); fi
  rc=$?
  if (( rc )); then f=$(grep -m1 -v '^\s*$' "$err" 2> /dev/null); note "memlint: failed (exit $rc)${f:+: ${f:0:200}}"; return 0; fi
  while IFS= read -r f; do [[ -n $f ]] && note "memlint: $f"; done <<< "$out"
  return 0
}
# a traced segment says so once, first (lib/xtrace.sh; decisions/2026-11-03-suite-coverage)
[[ -z ${HARNESS_XTRACE:-} ]] || note "trace: this segment's harness processes write every command they run to $HARNESS_XTRACE (HARNESS_XTRACE)"
memlint_check

# One probe per segment (this driver process): without a user bus every session runs bare, said once
unset SCOPE_OK; scope_available || note "no user systemd: sessions and suites run uncapped"

if [[ ! -f $LIST ]]; then
  mem_gate
  run_init
  HARNESS_CALIBRATION=$(SUM calibration "$LEDGER" "$PROJECT_NAME" 2>/dev/null) prompt initializer
  log "initializer · $(F model "$INIT_MODEL")"
  istart=$(git rev-parse HEAD); cp "$REC/INBOX.md" "$STATE/inbox-before.md"
  session init "$(F model "$INIT_MODEL")" "$LOGS/00-init.jsonl" initializer
  inbox_repair initializer "$STATE/inbox-before.md" "$REC/INBOX.md"   # it writes the record's INBOX.md itself
  commit_all "WIP: initializer — uncommitted at session end (harness)"
  # the record branch holds the record only: whatever the initializer changed elsewhere goes (D3, decisions/2026-10-26-lanes)
  reverted=$(restrict "$istart" record initializer | paste -sd' ')
  [[ -n $reverted ]] && note "initializer: reverted edits outside the run record (the record branch holds the record only): $reverted"
  journal init init "$LOGS/00-init.jsonl" "$(F model "$INIT_MODEL")" "$istart"   # a failed or refused initializer too
  if ! F summary "$LIST" > /dev/null 2>&1; then
    if why=$(MET limit "$LOGS/00-init.jsonl" "$S_WALL" "$S_EXIT"); then note "initializer refused: ${why%%$'\t'*}"; finish "usage limit before the feature list"; fi
    note "initializer did not produce a valid $LIST; stopping"; finish "initializer failed"
  fi
  record MET append "$LOGS/00-init.jsonl" "$REC/metrics.jsonl" "$RUN_ID" init "" "$(F model "$INIT_MODEL")" true "$S_WALL" "$S_EXIT" false init "$S_PEAK"
  note "feature list written: $(F summary "$LIST")"
  note "$(F lint "$LIST" --note)"   # what the initializer's own lint run left; the list stays as written (decisions/2026-10-26-step-lint)
  rec_commit "HARNESS: initializer done"; sync_record
  notify "started: $(F summary "$LIST")" click="$(gh_url "$RUN_DIR/progress.md")" kind=started
fi

if [[ ! -f $STATE/deps-noted ]]; then   # once per run: milestones that wait on everything before them
  u=$(F undeclared "$LIST")
  [[ -n $u ]] && note "dependencies: $u $( [[ $u == *,* ]] && echo have || echo has) no after list, so $( [[ $u == *,* ]] && echo each waits || echo it waits) on every earlier feature (one given up or parked there stops it)"
  touch "$STATE/deps-noted"
fi
[[ $MAX_SESSIONS == auto ]] && MAX_SESSIONS=$(( 3 * $(jq '.features | length' "$LIST") + 5 ))
export HARNESS_T0=$T0 HARNESS_DEADLINE=$DEADLINE LANE_MAX_SESSIONS=$MAX_SESSIONS SCOPE_OK
mkdir -p "$STATE/lanes"; lanes_orphans   # an earlier segment's lanes are gone, and its run end with them
rm -f "$STATE"/lanes/*/pid "$STATE"/lanes/*/exit "$STATE"/lanes/*/opening "$STATE"/lanes/*/waiting "$STATE/lanes-end"
paused=0 LAST_LANE="" endmiss=0
# The coordinator: every POLL seconds (at once when a lane exits) reap, check the run's ends, open what can open.
while :; do
  rec_cd
  reap
  [[ -n $LANE_END ]] && finish "$LANE_END"
  (( $(lanes_open) == 0 && $(cat "$STATE/sessions") >= MAX_SESSIONS )) && finish "session cap ($MAX_SESSIONS)"
  if past_deadline; then   # the lanes stop between sessions; complete milestones get one verify
    if (( paused )); then note "deadline reached while paused"; else note "deadline reached"; fi
    wait_lanes; deadline_verify
    if (( paused )); then finish "deadline (paused)"; else finish "deadline"; fi
  fi
  alive=$(lanes_open)
  if (( alive < MAX_LANES || paused )); then   # with every lane slot taken there is nothing to decide: no fetch each poll
    take_answers; sync_record
    unpark_warm   # this shell's memo: unchanged answers and nothing to un-park start no node on the line below
    for id in $(record F unpark "$PARKED" "$(answers_hash)"); do note "$id unparked: INBOX.md has new answers"; done
    needs_sweep   # before the opens: an unparked feature's record resolves
  fi
  c=$(control)
  [[ $c == stop ]] && { wait_lanes; demote_requests; why=$(stop_why); note "$why"; finish "$why"; }
  if [[ $c == pause ]]; then   # the lanes pause themselves after their session; nothing opens
    if (( ! paused )); then
      paused=1; log "paused (INBOX.md status or harness pause)"; notify "paused" kind=paused
      services_down paused; lanes_services_down paused; rec_commit "HARNESS: paused"; sync_record   # the note reaches the phone now
    fi
    lane_wait "${HARNESS_PAUSE_POLL:-60}"; continue
  fi
  (( paused )) && { paused=0; log "resumed"; }
  if (( alive == 0 )); then   # box-wide gates: with a lane open, it waits and stops by itself
    limit_wait || continue   # cut short by a stop: the next poll sees it
    past_deadline && continue
    if why=$(weekly_over "$USAGE"); then note "stopping before the next session: $why"; finish "weekly budget ($why)"; fi
  fi
  reap; [[ -n $LANE_END ]] && continue   # a lane gone since the top: its slot, its end and its needs count before an open
  alive=$(lanes_open)   # and its slot is free: a stale count skipped the open and ended the run "no feature left to try"
  # HARNESS_COUNT_HOLD=1 (tests only, unset everywhere else): wait here until the counted lanes are gone, so a check
  # can make a lane's exit land between this count and the end check below (R1-04)
  # (state/count-hold while it holds, so a check knows the coordinator is there)
  if [[ -n ${HARNESS_COUNT_HOLD:-} ]] && (( alive )); then
    : > "$STATE/count-hold"; while (( $(lanes_open) )); do sleep 0.2; done; rm -f "$STATE/count-hold"
    log "count hold: $alive lane(s) counted, held until gone"; fi
  opened=0
  if (( alive < MAX_LANES )) && (( $(cat "$LIMIT_FILE" 2> /dev/null || echo 0) <= $(date +%s) || alive == 0 )); then
    lanes_v ln "$LIST" "$ATT" "$MAX_ATTEMPTS" "$PARKED" "$STATE"   # memoized on all it reads (and rebase_due's milestones with it)
    while IFS=$'\t' read -r m kind; do   # kind: "rebase" from rebase_due; F lanes' second field is its base tags
      [[ -n $m ]] || continue
      [[ -f $STATE/lanes/$m/pid ]] && continue   # exited since the count, not reaped yet: reap notes it first (R1-07)
      a=$(lanes_open); (( a < MAX_LANES )) || break   # the slot count is the configuration, not headroom: no note
      (( a == $(lanes_held) )) || break   # a lane exited since the reap: the next poll notes its close (and its end) first (F1-03)
      if why=$(admit "$a"); then
        LANE_MERGE=$([[ $kind == rebase ]] && echo 1 || echo 0) lane_open "$m" && { opened=1 LAST_LANE=$m; rm -f "$STATE/lanes/$m/waiting"; }
      else mkdir -p "$STATE/lanes/$m"; wait_note "$m" "$why"; fi
    done < <(rebase_due; [[ -z $ln ]] || printf '%s\n' "$ln")
  fi
  # nothing open and nothing to open: the run's end, as before lanes. Only when the count the opens used saw no lane
  # either: a lane that exited since then had its slot counted taken, so nothing was offered; the next poll reaps it and
  # opens what it unblocked (R1-04: the run ended "no feature left to try" with M2 ready). Held, not alive: one that
  # exited before the opens stopped them unreaped (F1-03)
  if (( ! opened && alive == 0 && $(lanes_held) == 0 )); then
    # one node start for the four answers below (F poll), which fills the memo in this shell: every F after it, in a
    # $( ) or a pipe too, is a hit (a throw fills nothing, so each starts node, as before)
    F poll "$LIST" "$ATT" "$MAX_ATTEMPTS" "$PARKED" > /dev/null
    # D5: needs is the features that could run but wait on a milestone that needs Michael (its lane can't open past it).
    # blocked's sort stays here: by the driver's locale, and the end reason's bytes depend on that order
    enm=(); for f in "$STATE"/needs-*; do [[ -f $f ]] && enm+=("${f##*/needs-}"); done
    edone="" parked="" blocked="" needs=""
    while read -r ek ev; do case $ek in done) edone=$ev ;; parked) parked=$ev ;; blocked) blocked=$ev ;; needs) needs=$ev ;; esac; done < <(ask lane.mjs run-end "$(F summary "$LIST")" \
      "$(F parked "$PARKED" "$LIST" | cut -f1)" "$(F blocked "$LIST" "$ATT" "$MAX_ATTEMPTS" "$PARKED" | awk -F'\t' '{print $2}' | sort -u)" "$(F next "$LIST" "$ATT" "$MAX_ATTEMPTS" "$PARKED")" "${enm[@]}")
    # no answer: asked again at the next poll, three times; then the end the lists read (none), as F's gave on a dead node
    [[ -z $edone ]] && (( endmiss++ < 3 )) && { lane_wait; continue; }
    [[ $edone == 1 ]] && { note "every feature passes"; finish "done"; }
    ends=()
    if [[ -n $blocked ]]; then note "blocked: the remaining features wait on $blocked (given up; needs Michael)"; ends+=("blocked on $blocked"); fi
    if [[ -n $parked ]]; then note "waiting on Michael: $parked (parked; answer in INBOX.md, then harness continue $RUN_ID)"; ends+=("waiting on Michael: $parked"); fi
    if [[ -n $needs ]]; then note "waiting on Michael: the remaining features wait on $needs (needs Michael; see harness-log.md)"; ends+=("waiting on Michael: $needs"); fi
    if (( ${#ends[@]} )); then finish "$(printf '%s; ' "${ends[@]}" | sed 's/; $//')"; fi
    note "no feature left to try: $(F summary "$LIST")"; finish "no feature left to try"
  fi
  lane_wait
done
