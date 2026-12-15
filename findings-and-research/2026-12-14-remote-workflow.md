# Working on the box from the laptop and the phone: the options, the choice, and what it means for the harness (2026-12-14)

**TL;DR.** Michael reaches this box (`pop-os`) from a Windows 11 laptop by ssh into tmux, and from an iPhone by ntfy
pushes. The ssh connection dies after sleep, while idle and on other networks; there is no dictation; no image has
reached a conversation in 30 days; nothing shows which session waits on him. **Chosen, 2026-12-14: three layers, each
with one job.**

1. **The phone, dictation and images: Remote Control.** claude.ai/code on the laptop and the Claude app on the phone
   are a second window onto a `claude` session that stays on the box. It is already switched on for every
   interactive session here; one standing Remote Control server is added so a session can be started with no ssh.
2. **The laptop's terminal: herdr, on trial for a week,** for the sessions Michael drives by hand. Its Windows client
   reconnects by itself, shows each session's state in a sidebar and pastes images to the box. The trial has to
   clear four open bugs on exactly this path. The fallback is ssh and tmux made robust (8 lines of ssh config, a
   Windows Terminal profile, 11 lines of tmux config), set up regardless.
3. **Under the harness: tmux, unchanged.** The driver cannot move into herdr, and nothing here asks it to.

For the prune effort (`docs/plans/2026-12-14-prune-dispatch.md`), Michael answered the three open decisions as the
removal spec's defaults: keep only n8n-home's debrief path (Decision 1, option b), remove the answer desk
(Decision 2, option a), a coding session writes its own project fact again (Decision 3, option a). **The removal run
is held:** two videos Michael brought and the ledger's own numbers (every run since 2026-10-25 was the harness
building itself) opened a wider question, whether a thinner engine would do the same job, and that comparison comes
first. It is a new piece in the list.

## What hurts (Michael, 2026-12-14)

His words in the handoff, then his answers to four questions asked at the start of this session.

| # | Pain | Detail |
|---|---|---|
| 1 | the ssh connection drops, terminals expire | after the laptop sleeps, while idle at the desk, and on other networks. Not: the tmux session or the `claude` session itself gone |
| 2 | finding my place again | after a drop: ssh in, list the tmux sessions, reattach the right one by hand |
| 3 | no overview of who waits | several `claude` sessions and harness runs, no one place that shows which one waits on him |
| 4 | no voice dictation for prompts | |
| 5 | adding an image from the laptop is awkward | |
| 6 | "not a clean developer workflow" | later: "I really like herdr's UI: multiple terminals per tab, different spaces" |
| 7 | the phone can only tell him, not take an answer | wanted: "the phone should allow simple answers from me in text form for an LLM to parse that convey my thoughts, intent, and maybe allow a quick back-and-forth"; and "light steering or starting from the phone as well, by voice or typing"; also to be told, and to read results |

**Devices.** Laptop: Windows 11, Windows Terminal with the built-in ssh client, WSL, VS Code, the Claude desktop app.
Phone: an iPhone with the Claude app. Box: Pop!_OS 24.04, tmux 3.4, Claude Code 2.1.347, reached over Tailscale.

## What the box itself says (read 2026-12-14)

| Read | Found | Means |
|---|---|---|
| Claude Code's user settings (`~/.claude/settings.json`) | `remoteControlAtStartup: true`, both push settings on, voice off, no hook, no status line, the fullscreen interface | every interactive session here is already a Remote Control session; the phone can already be pushed when one needs input |
| Claude Code's own state | Remote Control has been used, from the mobile and the desktop surface | the path works on this account; it is a habit that is missing, not a feature |
| the prompt history, last 30 days | 291 typed prompts, mean 649 characters, 50 over 600 and 24 over 1,500; **0 with a pasted image**, though 22 mention a screenshot or an image; 97 with pasted text; 36 of the 291 in this repo | long prompts typed by hand (pain 4); the image path does not work at all today (pain 5); most of the work is in other projects, in hand sessions |
| session transcripts, last 14 days | 83, the five largest 6 to 15 MB | sessions run long; this session itself is a handoff from one whose context ran out |
| `~/.tmux.conf` | one line (`focus-events on`) | stock tmux: 2,000 lines of scrollback, no bell shown, no clipboard passthrough |
| shell aliases | none for tmux, `claude` or `harness` | every reattach is typed out (pain 2) |
| the ssh server | no keepalive set (`ClientAliveInterval` unset); OpenSSH's client default is off too | an idle connection through a home router or a sleeping Wi-Fi card is dropped unnoticed (pain 1) |
| suspend on the box | masked; up 51 days | the box does not sleep: sessions on it survive |
| Tailscale | 1.104.5; its own ssh server is on; the box's key never expires, the laptop's and the phone's expire in April 2027; the phone was off the tailnet when read | anything that needs the tailnet (ssh, n8n's report page) fails on the phone when Tailscale is off; ntfy and Remote Control do not need it |
| `harness status`, `harness needs --all`, `harness trends` | nothing running or queued; no item needing Michael, open or resolved; of the 43 runs `trends` lists, 38 ended done, 4 at a usage or session limit and 1 with a feature that failed verify | runs almost never stop to ask him anything |
| n8n-home (read only) | the phone card (workflows 40 and 41) is active and would take the next park; no card file exists; 3 debrief events stored and 3 reports built (one on 2026-11-17, two on 2026-12-02) | the phone card has never been seen working; the debrief path is the only one with use |

## The candidates

"Fixes" names the pains by number. "(nc)" marks what no primary source confirmed; the list is under *Not confirmed*.

### Claude Code's own remote options

| Candidate | What it is | Fixes | Costs | Images, dictation, a sleeping laptop | For the harness |
|---|---|---|---|---|---|
| **Remote Control**, per session (`claude --rc`, `/remote-control`, or the all-sessions setting, which is on here) | the session runs on the box; claude.ai/code and the Claude app are a second window onto it. Outbound HTTPS only, no tailnet needed | 1, 4, 5, 7; 3 for interactive sessions (the app lists them with a status dot; push "when actions required") | nothing: already on. Needs the `claude` process alive in a terminal on the box | a photo or file attached in the app or at claude.ai/code is saved on the box under `~/.claude/uploads/`; dictation is the device's (the iPhone keyboard's microphone, Windows voice typing with Win+H in a text box) (nc for the app's own microphone in the Code view); the laptop sleeping changes nothing, the session is not on it | the answer desk is this, started by the driver. Headless runs (`claude -p`) are not Remote Control sessions: the docs name interactive sessions only |
| **Remote Control, server mode** (`claude remote-control` in a directory) | one standing process that serves sessions on demand in that directory (32 at once by default; `--spawn worktree` gives each its own git worktree) | 7 (start from the phone), and 1 for starting work at all | one terminal that stays open; after a network outage of about 10 minutes the process exits and is restarted (a loop does it) | as above | its environment URL is what `DESK_URL` (the park notification's "Answer with Claude" link) was made to hold |
| the desktop app's SSH environment | the Claude desktop app on the laptop opens a session on the box over ssh and installs its own helper there | 4, 5 on the laptop | a second way to run sessions, with its own caveat: signed in with a Claude account "don't count on a task to run overnight", the sign-in renews only while the app runs | drag and drop; the task goes on through a sleep until that sign-in expires | none; nothing reaches the phone |
| cloud sessions (claude.ai/code, `claude --cloud`) | the session runs on Anthropic's machines from a GitHub clone | 1, 4, 5, 7 | cannot see this box: no `/srv`, no harness state, no local services | all in the app | none: the harness and everything it runs are on the box |
| VS Code with Remote-SSH and the Claude extension | the editor on the laptop, its server and the extension on the box | 5 (paste into the prompt box), 6 for reading code and diffs | the session lives with the VS Code window (closing it takes it offline); dictation is documented as not available in remote sessions | reconnects after a sleep (nc) | none. Useful beside the choice, for reading diffs; not as the place sessions live |
| the terminal's own voice mode (`/voice`) | hold-to-talk in the CLI | – | documented: "does not work in cloud sessions or SSH sessions" (the microphone is on the laptop, the CLI on the box) | – | – |
| Channels (Telegram, Discord) | message a running session from a chat app | 7 in part | research preview; needs Bun and a bot; text only (nc) | – | a third notification channel beside ntfy and the app |

### Keeping a terminal alive over a bad link

| Candidate | Fixes | Costs | Verdict |
|---|---|---|---|
| **ssh keepalives, auto-attach and a terminal that reconnects** (`ServerAliveInterval`, `RemoteCommand tmux new -A -s main`; Windows Terminal `closeOnExit: never`, Enter restarts the tab) | 1 while idle; 1 after sleep and on other networks becomes one key press back into the same tmux session; 2 | nothing installed anywhere; 10 minutes | **take it**, as the fallback and for the harness's own sessions |
| **tmux, configured** (Anthropic's terminal setup lines, a larger scrollback, the bell shown per window, the session chooser on `prefix s`) | 2, 3 (a window whose `claude` waits turns red in the status line), part of 6 (Shift+Enter, copy to the Windows clipboard) | 11 lines in `~/.tmux.conf` | **take it** |
| tssh on Windows with tsshd on the box | 1 fully: the connection survives sleep and a change of network; native Windows client, tmux untouched | a user-level install on both ends, UDP ports 61001 to 61999; younger than mosh | hold: the fallback's own fallback |
| mosh | 1 fully | no native Windows client (mosh.org); through WSL it meets Tailscale's advice to run Tailscale on the Windows host only (nc that UDP reaches the tailnet from WSL); needs `apt install` on the box or a user build | hold; it helps a phone ssh client more than the laptop |
| Eternal Terminal | 1 fully | a root service on the box; the Windows client is WSL only | no |
| Tailscale's own ssh server | – | changes who may log in, not what happens on a drop | no change (see *Tailworm* below) |
| WezTerm's multiplexer, zellij | 1, 2 | each is its own multiplexer with none of herdr's agent states | no |
| a browser terminal (ttyd over the tailnet) | 1 (reconnects), a terminal on the phone | a user-level binary and a port; dictation into a browser terminal is unreliable (nc); needs the tailnet on the phone | no: the app covers the phone better |

### herdr

herdr (github.com/herdrdev/herdr, herdr.dev) is the tool Michael named. As of 2026-12-14 it is **two products that do
not share sessions**:

- **The herdr terminal program** (`herdr`; first release 2026-03-27, latest stable 0.9.5 on 2026-10-14, 99 releases,
  about 55,500 stars, 594 open issues of which 56 are marked top priority, Apache 2.0): a Rust multiplexer with its
  own background server on the box. This is the program in the video Michael brought.
- **The herdr app and herdr-core** (repositories created 2026-10-16, no numbered release yet): a desktop app on a
  headless runtime. The iPhone app connects only to this one ("Herdr TUI isn't supported"). Not considered further:
  Remote Control covers the phone whichever terminal a session runs in.

**What the terminal program gives, by its own docs:**

| | |
|---|---|
| the model | a workspace per project, tabs in it, panes (real terminals) split right or down in a tab; mouse and a prefix key (`ctrl+b`); `prefix g` is a go-to tree of everything; a sidebar rolls each workspace's agents up as working, blocked or idle |
| from Windows | a native client draws the interface on the laptop while the server on the box owns the panes, over the system's ssh. A saved machine (`herdr machine add`) retries by itself "after a network interruption, sleep, or SSH failure" (pains 1 and 2). Versions need not match |
| images | image paste is bridged to a remote machine, a Windows client included (pain 5). Nothing else in this file does that for a terminal |
| telling him | sounds play on the laptop; toasts are a setting (`ui.toast.delivery`, off by default; `system` sends them to Windows' Notification Center) (pain 3) |
| scripts | a CLI and a socket: create a workspace, tab or pane, type into one, read one, wait for an agent's state, list panes as JSON. A script can report a state for its pane (`herdr pane report-agent <pane> --source custom:<x> --agent <label> --state idle|working|blocked`) |
| after a reboot | layout and directories come back; a Claude pane is re-run as `claude --resume <id>` when the Claude integration is installed. Screen history is off by default |
| install | user-level, `~/.local/bin` on the box and `%USERPROFILE%\.herdr` on Windows; no telemetry found in the terminal program |

**What a trial has to prove** (open issues on 2026-12-14, numbers are herdr's):

| Risk | Detail |
|---|---|
| the Windows-to-remote path has top-priority bugs open | Ctrl+C in a remote pane exits the client (5356); text paste does nothing in Claude Code panes (6371), and 97 of Michael's last 291 prompts carried pasted text; `machine add` hangs with built-in OpenSSH 9.5 (5487) |
| Claude Code's fullscreen interface, which Michael uses | a blocked prompt shows as idle when the pane is scrolled up (5593) or while a hook runs (5466); scrolling is slow (5475) |
| one server holds every pane | a server crash ends them all; an open crash on Linux in 0.9.5 (5765). An upgrade that needs a server restart ends its panes |
| this half has slowed | 28 commits since 2026-10-15 and one preview build since 0.9.5, against several releases a month before; the maker's effort is on the app and herdr-core, and whether the two merge "is still open" |
| its Claude integration writes into `~/.claude` | `herdr integration install claude` adds a hook file and a hook entry to `~/.claude/settings.json`: Michael's to run, and the hook then fires in every harness session too (see *What the choice means for the harness*) |
| Remote Control after a server restart | a restored `claude remote-control` pane comes back as `claude --resume` and is no longer a Remote Control session (5130); with the all-sessions setting on, an interactive session should reconnect (nc) |

**Can the harness's driver live in herdr instead of tmux? No.** A pane is always a shell that a command is typed
into; there is no start-detached-with-a-command-and-get-its-exit-status, which is how every run, the queue runner and
the reaper work (`tmux new-session -d -s h-<run> …`, tmux is named in 12 files of `lib/` and `bin/` and in 10 check
files); and every pane dies with the one server. **Can a run show in herdr's sidebar? Probably, with no harness
change:** a loop in one pane that reads `harness needs --json` and reports `blocked`, `working` or `idle` for its own
pane (untested).

**The same niche:** agent-deck (each agent in its own tmux session, a web view with a phone layout; self-described
research preview; Windows through WSL only), claude-squad (tmux sessions plus git worktrees per agent; nothing
remote), happy (a wrapper with an encrypted relay and phone apps; sees only sessions started through it). None has
herdr's interface, and Remote Control already gives the phone what happy adds.

### Tailworm

The herdr video says a report called "Tailworm" showed Tailscale's own ssh server can be abused from inside a tailnet,
with no patch. Checked: the report is real (published 2026-10-24: a session's socket forwarding ran as root), it needs
an attacker who already controls a device of the same tailnet, and Tailscale fixed it in 1.104.4 on 2026-10-28
(bulletins TS-2026-014 and TS-2026-015). This box runs 1.104.5 with that server on: patched, nothing to do beyond
routine updates (1.106.5 is current).

## The two videos Michael brought

Transcripts pasted into this session, from one practitioner with a similar setup (long jobs on a desktop machine,
steered from a laptop). What a transcript claims is marked as the video's unless checked above.

**A herdr walkthrough across three machines.** Shows: the sidebar with each agent's state (working; finished and
unread; read; blocked), a sound and a toast when one finishes or blocks, `prefix o` to jump to the toast's source and
`prefix b` to the blocked one, spaces, tabs and splits by mouse, `prefix G` for a new git worktree per agent, detach
and even closing the terminal with everything still running, and a second and third machine added over plain ssh on
Tailscale with new sessions startable on them. That is pains 2, 3 and 6. Not shown: a phone; an agent started by a
program and not by hand in a pane; more than three weeks of use. On Windows he runs Claude Code inside WSL2, saying
herdr's integrations are in preview on native Windows; he hit one mouse bug.

**A hosted roadmap board** (his own, private; agents reach it through an MCP server). A roadmap holds tiers, a tier
holds tasks, each task a prompt. An agent claims a task, sets its status and writes a log; a button copies the prompt
for "the next task", "the next tier", "through tier N" or "the whole roadmap"; a profile says which model plans,
which cheaper model builds as subagents and which reviews; each tier runs in a fresh chat. His reason for building
it: "it's very hard for me to just work with MD files that reside inside of the repository … I always had to ask an
agent, what is the current status?"

| | His board | This harness |
|---|---|---|
| unit of work | roadmap → tiers → tasks, each with a prompt | effort (a dispatch list) → pieces → features, each with a spec |
| who runs it | he pastes a prompt into a session, answers its questions, watches | the driver, unattended for hours |
| fresh context per step | a new chat per tier | a new session per feature |
| a cheap model builds, a strong one reviews | execution profiles | a model per role; the review sized by the diff |
| independent verify, merges by PR, usage-limit waits, a cost ledger | not shown | yes |
| status at a glance, on any device, without asking a session | **yes: it is the point of the tool** | **no**: `harness status` for runs and an HTML page after each debrief; nothing for efforts or hand sessions |

## The chosen workflow and its setup

Michael, 2026-12-14: **"Trial herdr for a week"**, with the ssh and tmux steps as the fallback and Remote Control for
the phone. Each step is his to run; the files are his. About 45 minutes in all.

### Step 1 · The laptop's plain terminal comes back by itself (10 min)

In `C:\Users\<you>\.ssh\config` on the laptop (the host name is whatever `ssh` reaches the box by today):

```
Host pop
    HostName pop-os
    User mh550
    ServerAliveInterval 15
    ServerAliveCountMax 3
    RequestTTY yes
    RemoteCommand tmux new -A -s main

Host pop-raw
    HostName pop-os
    User mh550
    ServerAliveInterval 15
    ServerAliveCountMax 3
```

`ssh pop` lands in the tmux session `main`, creating it the first time. `pop-raw` is the same box without the tmux
command, for `scp`, VS Code's Remote-SSH and herdr's own ssh, which do not work through a host that has a
`RemoteCommand`. The keepalive (a probe every 15 s, given up after 3 unanswered) keeps an idle connection open through
the router and ends a dead one within 45 s where today it hangs.

In Windows Terminal's settings, a profile and one key:

```json
{ "name": "pop-os", "commandline": "ssh pop", "closeOnExit": "never", "bellStyle": "taskbar" }
```
```json
{ "command": "restartConnection", "keys": "ctrl+shift+r" }
```

After a sleep the tab shows that ssh ended; Enter (or the key) reconnects into the same tmux session.

### Step 2 · tmux shows where things are (5 min)

Appended to `~/.tmux.conf` on the box, then `tmux source-file ~/.tmux.conf`:

```
set -g  allow-passthrough on                  # Claude Code's notifications reach Windows Terminal
set -s  extended-keys on                      # Shift+Enter for a new line
set -as terminal-features 'xterm*:extkeys'    # the same
set -as terminal-features ',xterm*:RGB'       # true colour
set -s  set-clipboard on                      # a copy inside tmux lands in the Windows clipboard (OSC 52)
set -g  history-limit 50000                   # scrollback; the default is 2,000 lines
set -sg escape-time 10                        # Esc is not held back
set -g  monitor-bell on                       # a window that rang is marked in the status line
set -g  bell-action any                       # from any window
set -g  window-status-bell-style 'bg=red,bold'
set -g  detach-on-destroy off                 # closing one session drops into another, not out of tmux
```

The first three lines and `focus-events on` (already there) are Anthropic's own terminal setup for tmux (Shift+Enter
also needs Windows Terminal 1.25 or later; Ctrl+J works before that). Then in `claude`, `/config` → notifications →
terminal bell (`preferredNotifChannel: terminal_bell`): a session that needs input rings, its tmux window turns red
and the Windows taskbar flashes. `prefix s` is tmux's built-in chooser: every session in one list, the queue runner
(`h-queue`) and each run (`h-<run>`) among them.

### Step 3 · Remote Control is the front door for the phone, dictation and images (10 min)

1. **Look at what is already there.** On the laptop open claude.ai/code in the browser; on the phone the Claude app's
   Code tab. Any interactive `claude` session running on the box is listed (a computer icon, a green dot when online).
   Open one, attach a screenshot, dictate a prompt (laptop: Win+H with the cursor in the prompt box; iPhone: the
   keyboard's microphone).
2. **Name sessions** so the list reads: `/rename harness · supervise` in a session.
3. **Start one standing server**, in tmux so it does not depend on herdr's server:

   ```bash
   tmux new -d -s rc -c ~/projects/agent-harness 'while :; do claude remote-control --name harness; sleep 30; done'
   ```

   The loop restarts it after an outage (it exits by design after about 10 minutes without a network). From the phone,
   start a session in that environment and say "what does the harness need?": the harness-answer skill
   (`skills/harness-answer`) reads `harness needs`, proposes an answer and runs `harness answer` only on his yes.
4. **Point the park notification at it.** Copy that environment's URL from the app into `DESK_URL=` in
   `~/.config/harness/config.sh`. A park's ntfy push then carries "Answer with Claude", which opens it.

### Step 4 · The herdr trial (20 min to set up, one week)

1. **Install,** user-level on both ends: on the box `curl -fsSL https://herdr.dev/install.sh | sh` (to
   `~/.local/bin`); on the laptop `powershell -ExecutionPolicy Bypass -c "irm https://herdr.dev/install.ps1 | iex"`.
   Read each script first.
2. **Save the box as a machine** on the laptop: `herdr machine add pop-raw` (the host without the tmux command). It
   uses the system's ssh with no connection reuse, so the key goes in ssh-agent. If it hangs, `ssh -V`: herdr's issue
   5487 names built-in OpenSSH 9.5.
3. **The Claude integration** (`herdr integration install claude`) edits `~/.claude/settings.json` and adds
   `~/.claude/hooks/herdr-agent-state.sh`. Before the next harness run, read that script: it must do nothing when
   `HERDR_PANE_ID` is unset, because the driver's sessions load the same user settings.
4. **Toasts on:** `ui.toast.delivery = "system"` in `%APPDATA%\herdr\config.toml`.
5. **One rule while both run:** start the queue runner (`harness queue start`) from a plain ssh shell, never from a
   herdr pane, for as long as no tmux server is running. A tmux server first started inside a herdr pane keeps
   herdr's pane variables for every session it ever starts (the leak of decisions/2026-11-10-session-env-no-tmux, with
   another program's variables). Today's server predates herdr, so this matters only after a reboot.
6. **The harness in the sidebar,** optional and untested: a pane running a loop that reads `harness needs --json` and
   calls `herdr pane report-agent "$HERDR_PANE_ID" --source custom:harness --agent harness --state …`.

**Judged after a week, yes or no each:** text pasted into a Claude pane arrives; Ctrl+C does not close the client; the
client is back by itself after a sleep; the sidebar shows a blocked session while the fullscreen interface is on; an
image pasted on the laptop reaches the session; the server did not crash. Four or more of six, and no lost work:
keep it. Otherwise steps 1 and 2 are the terminal, already in place. To remove herdr: the two binaries,
`~/.config/herdr`, and the hook file and its entry in `~/.claude/settings.json` (its docs name no uninstaller).

### Worth adding later, most useful first

| Practice | What it gives | Cost | Source kind |
|---|---|---|---|
| a status line with the context used (`.context_window.used_percentage`) | sees a long session coming to its end before the handoff is forced | 10 min, `~/.claude/settings.json` | Anthropic's docs |
| Handy (offline dictation that types into the focused window, MIT) | dictation into a terminal pane, where Win+H is unconfirmed | a Windows install | the tool's repository; untested here |
| the agent view (`claude agents`, `claude --bg`) | Needs input · Working · Completed for interactive background sessions | research preview; cannot show the driver's `-p` sessions | Anthropic's docs |
| `loginctl enable-linger mh550` | user services run without a login after a reboot; today `Linger=no` | one command, may ask for a password | systemd's docs |
| disable key expiry for the laptop and the phone in Tailscale's admin console | no surprise lockout in April 2027 | 2 min | Tailscale's docs |

Already in place and worth keeping: the dispatch list as the memory between sessions (Anthropic's own long-running
harness write-ups hand off through files the same way), deny rules in the user settings (they hold in every
permission mode; Remote Control's app cannot select bypass mode), suspend masked on the box.

## What the choice means for the harness

1. **tmux stays, unchanged.** The driver (`h-<run>`), the queue runner (`h-queue`), `harness attach`, gc's reaper
   (`lib/tmux.sh`) and the `TMUX` strip need nothing. herdr sits beside it, for hand sessions only.
2. **Two channels reach the phone, each for its own kind of session.** ntfy for runs (a headless session has no app
   window); the Claude app's push for interactive sessions. Neither needs the tailnet. n8n's report page does.
3. **A run is answered from the phone by talking to a session**, which is what Michael asked for (pain 7): the park
   notification's "Answer with Claude" (`DESK_URL`, `park_actions` in `lib/record.sh`) → the standing server → the
   harness-answer skill → `harness answer` on his yes. Every part of that path is kept by the removal spec.
4. **The answer desk** (`lib/desk.sh`, `DESK=1`) does the same and saves two steps: the driver starts the session
   and it has read the question before he arrives. It costs about 500 lines and 32 check names, and it works by
   reading the `claude` screen in a tmux pane (the session URL by pattern, an open dialog by the CLI's own words, last
   copied from CLI 2.1.303; the box runs 2.1.347). No record shows it used, and runs almost never ask.
5. **The phone card and the request inbox** answer a park with a tapped option and a note, through an n8n form, a
   file drop and a systemd unit. A session does it in his own words with a back-and-forth. Redundant.
6. **The debrief path stays his reading view on the phone** (a debrief event → n8n's desk report → an ntfy push with
   the report's link), with the tailnet on.
7. **A gap the removal leaves.** The harness sends park, needs-Michael and blocked events to n8n first
   (`ROUTED` in `lib/notify.mjs`), and its own ntfy only when n8n refuses. Today n8n's intake hands them to the phone
   card. Once n8n-home retires the card (the list's piece 5), either the intake must refuse those three kinds (the
   harness's own push then goes out, with a "event hook failed" note in the run's log each time) or the harness must
   stop sending them. The second is cleaner: only the debrief is routed, and a park's push comes straight from the
   harness with "Answer with Claude" on it. It is a harness change beyond the removal spec: a new row in the list,
   to land before n8n-home's half.
8. **If herdr is kept after the trial:** a session's environment should carry no `HERDR_*` variable, as it carries
   no `TMUX` (a small change to `session()` in `lib/record.sh` and one check): another row, waiting on the trial.
9. **Whether the driver's sessions show in the app's list** is not documented. The all-sessions setting names
   interactive sessions only. To check at the next run: the app's list should show no session of the run. If it
   does, the template's `remoteControlAtStartup: true` (`templates/user/settings.permissions.json`) needs a per-run
   override.

## The wider question the videos opened: is this the right engine?

Michael, 2026-12-14: "I want runs to stay unattended, with our current solution, but also to explore alternative ways
of working. I've already been considering just using agents + subagents to get the same result as harness runs, so I
want to compare an approach like that, or like the youtube video, against the existing solution. I want to be
critical about the overall goals of what we've built and be ruthlessly efficient in exploring and evaluating new &
potentially better solutions."

**What the ledger says** (`harness trends`, 43 runs since 2026-10-17):

| | Runs | Features | Spend | Hours | Per feature |
|---|---|---|---|---|---|
| the harness building itself | 23 | 283 | $1,257 | 164.5 | $4.44 |
| seven other projects | 20 | 520 | $1,985 | 150.0 | $3.82 |
| all | 43 | 803 | $3,241 | 314.5 | $4.04 |

- **Every ledgered run since 2026-10-25 was the harness working on itself;** the newest run on another project is
  from 2026-10-24.
- **Michael's product work has moved to hand sessions:** 255 of his last 291 typed prompts were outside this repo, in
  interactive sessions.
- **The tool is large for one user:** 15,685 lines of code and prompts, 26,803 lines of tests, 2,080 checks, 1,993
  commits in two months.
- **Where it was pointed at other projects it delivered:** 520 features at $3.82 each; of those 20 runs 16 ended
  done, 2 hit a session cap with every feature passing and 2 met a usage limit before they began.

**The comparison, as a piece of the list** (designed in one sitting, measured on one real task):

1. *The test any engine must pass:* it runs for hours unattended; each feature is verified by something other than
   its author; it lands on main by PR; its cost is bounded and recorded; it stops and tells Michael when it needs
   him; it leaves a record he can read on the phone.
2. *The candidates:* the harness, pruned; one Claude Code session running a scripted workflow (a subagent per
   feature, a separate verifier, a review, a PR per milestone), the "agents + subagents" way; the board-and-panes way
   of the video, attended.
3. *The measure:* one piece of work he needs anyway, on the ledger's own yardsticks (dollars per feature against
   $4.04, hours, how often verify passed first time, minutes of his attention, what broke), the stop conditions
   written before it starts. The removal spec (`docs/specs/2026-12-14-prune.md`) is a candidate task: its
   predictions and falsifiers are written down and the suite's 2,080 checks are an objective pass or fail.

**So the removal run is held** (Michael, 2026-12-14: "Hold it for the comparison"). The curator is already off, so
waiting spends nothing, and a prune of an engine that may be replaced would be wasted.

## The three open decisions, answered (Michael, 2026-12-14)

| Decision (the dispatch list) | Answer | Why, in the light of the workflow |
|---|---|---|
| 1 · which n8n parts stay | **(b)** keep only the debrief path; the memory card, the phone card and the request inbox go | the phone answers through a session, not a form; the debrief path is the phone's reading view and the one path with use (3 events). Adds the row of point 7 |
| 2 · does the answer desk stay | **(a)** remove it | the same conversation is reached by the notification's link, the standing server and the skill, all kept |
| 3 · who writes a project fact | **(a)** a coding session writes its one Gotchas line again; the cap check stays | the workflow does not touch it |

All three are the removal spec's defaults, so the spec is unchanged.

## Not confirmed from a primary source

- That a new session can be started in a standing server from the phone: the docs speak of "on-demand" sessions and
  do not say who starts them. Step 3.3 is the test.
- That the Claude desktop app for Windows lists Remote Control sessions from another machine. claude.ai/code in a
  browser is documented.
- A microphone button in the app's Code view. The device's own dictation types into any text box.
- That Win+H types into Windows Terminal or a herdr pane (it needs "a text box").
- Image paste (Alt+V) crossing a plain ssh connection. The 30-day count of zero says it does not here.
- Whether a `claude -p` session appears in the app's session list (point 9).
- That herdr's Claude hook does nothing outside a herdr pane (step 4.3 reads it).
- What herdr does with a pane whose process ends, and its exit status.
- VS Code Remote-SSH reconnecting after a sleep.
- tmux `mouse on` beside Claude Code's fullscreen interface, which captures the mouse itself: left out of step 2.

## Sources

Read 2026-12-14. Anthropic's docs: code.claude.com/docs/en/ `remote-control`, `mobile`, `desktop`,
`claude-code-on-the-web`, `voice-dictation`, `terminal-config`, `fullscreen`, `hooks`, `hooks-guide`, `agent-view`,
`statusline`, `best-practices`, `channels`, `vs-code-guide`; `claude remote-control --help` on this box (2.1.347);
anthropic.com/engineering `harness-design-long-running-apps` and `effective-harnesses-for-long-running-agents`.
herdr: github.com/herdrdev/herdr (README, CHANGELOG, issues 235, 3004, 4287, 4521, 4972, 5130, 5356, 5466, 5475,
5487, 5561, 5593, 5640, 5765, 5886, 5968, 6046, 6166, 6282, 6330, 6371), herdr.dev (`/tui/docs/`: concepts, keyboard,
session-state, persistence-remote, connecting-machines, windows-beta, integrations, socket-api, cli-reference,
config-reference; `/core/`, `/mobile/`), herdr-core issues 25, 115 and 369, herdr-app issue 63. Others in its niche:
github.com/asheshgoplani/agent-deck, smtg-ai/claude-squad, slopus/happy. Terminals: man.openbsd.org `ssh_config`,
`sshd_config`, `tmux`; the tmux wiki (FAQ, Clipboard, Control-Mode); learn.microsoft.com Windows Terminal (actions,
profile-advanced, startup); mosh.org; github.com/trzsz/trzsz-ssh and trzsz/tsshd; github.com/MisterTea/EternalTerminal;
wezterm.org/multiplexing; zellij.dev; github.com/tsl0922/ttyd. Tailscale: tailscale.com/security-bulletins,
tailscale.com/blog/tailscale-ssh-findings-fixes, tailscale.com/kb 1193 and 1028; tailworm.com. Practices:
blog.kaskavalci.com (per-pane notifications in tmux), github.com/cjpais/Handy; freedesktop.org `loginctl`. The two
video transcripts: pasted by Michael into this session. The box: read-only commands in this session (`tmux -V`,
`tailscale status`, `loginctl show-user`, `harness status`, `needs --all`, `trends`, counts over
`~/.claude/history.jsonl`, n8n-home's `docs/workflows.md`).
