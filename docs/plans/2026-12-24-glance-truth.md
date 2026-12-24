# Feature: the list tells the truth, and the pane gets its last row back

> Status: approved by the owner on 2026-12-24 and implemented. The owner's report of 2026-12-24, from the device:
> every Claude pane on the list turns the working mark, though they
> sleep or wait; the pane page's last row spells out gestures he knows;
> `+ session` on a host's line is more than this client should offer.

## 1. Goal

Three things keep the owner from wearing the glasses more.

1. **A pane that waits reads as working.** All his Claude panes turn
   `◐ ◑`, on the list and in the pane's title, and show `○` only for a
   moment. The web shows the same panes as `z`. A mark that is wrong
   most of the time is worse than none.
2. **The pane page spends its last row on a legend**, `▽ page · ●
   answer · ≡ menu · ×× back`. That row is one line of the pane in
   nine.
3. **`+ session` on the host's line.** The list is too small a place
   to start sessions from. New panes stay (the pane menu's *+ pane*).

Asked in the same report, and already there: **brief answers**. Since
0.9.10 a text the glasses send to a pane that runs an AI CLI carries
`"brief": true` where the host lists the flag; the setting is on the
phone pane, on by default. Nothing to build; see §2.4 for what to check
when answers still come long.

Out of scope: the columns page and every list page keep their hint; a
per-pane activity time in the protocol (the core's to decide, not
needed here).

## 2. Design

### 2.1 Working is what the harness said, or what this client saw change

**The cause.** The client calls a harness pane working when the
listing's `activity` is at most ten seconds old (`Pane.moving`). The
hub fills `activity` from tmux's `window_activity`: the time of the
last output of **any pane of the window**. Five Claude panes in one
window, one of them busy: all five have an activity of now, at every
listing. Measured on a host with that layout on 2026-12-24, four
samples twelve seconds apart: all five panes `0 s ago` each time. An
`idle` notice does not help, since "idle while the screen still moves"
is drawn as working by design. The `○` appears in the one listing that
happens to fall into a ten second pause, and is gone at the next.

The guideline (§1.2) never said the listing: working is "last event
`working`, or the **open** pane's screen changed in the last 10 s; a
change the client caused (first read, its own resize or input) does not
count". The web keeps the time at which a pane's content, as it read
it, last changed. The glasses took a shortcut through the listing and
the shortcut is false for every window with more than one pane.

**The change.**

- `Pane.moving` goes. `parsePane` no longer derives anything from
  `activity` but the age the row's word shows.
- `Reader` gains `changedAt` (ms, 0 at first). A read that answers
  `200` with rows that differ from the reader's last rows sets it to
  now, except: the reader's first read; the echo of the client's own
  input (`POST …/input?read=1`); and a read within two seconds after
  an input the client sent to that pane.
- `Pane.changed` (boolean) is set by the app for the panes it reads
  (the pane page, the columns): `now - changedAt < 10 s`.
- `isWorking(p)`: not parked, a harness, and either no attention and
  (`p.working` or `p.changed`), or an `idle` attention and `p.changed`.
  The turning mark's one-second tick already redraws the page, so the
  mark ages out by itself.
- The word: a harness pane never reads `active`; with nothing reported
  it reads `quiet <age>` once the window has been quiet ten seconds and
  nothing before that. A pane without a harness keeps `active` and
  `quiet <age>`, which is the window's age and is documented as such.

So on the list a pane works only when its harness said so (the events,
and the hub's recent events at start); on the pane page and the columns
also while the lines in front of the wearer change.

```mermaid
stateDiagram-v2
    [*] --> quiet
    quiet --> working: event working
    quiet --> working: an open pane's rows changed (not the client's doing)
    working --> waiting: event question, permission, done
    working --> idle: event idle, rows still for 10 s
    working --> quiet: no event, rows still for 10 s
    idle --> working: event working, or an open pane's rows changed
    waiting --> working: event working
```

What is lost: a harness without muxway's hooks is working on the list
only after it is opened. The web has the same.

### 2.2 The pane page's last row

The page keeps its containers: title, state, rule, body, the catcher,
and the bottom container (the hint's). What the bottom container holds
on the pane page, first that applies:

| When | The bottom container | Body |
|---|---|---|
| a toast, a list error, not configured | the banner, as today: boxed | 8 lines |
| Claude's input box holds a proposed reply (`offerOf`) | boxed: `» "run the tests again"`, one line, cut with `…` when longer | 8 lines |
| else | **bare**: no border, no padding, the pane's newest line | 8 lines, so 9 with it |

The gesture legend is gone from this page. A box at the bottom of a
pane now means one thing: there is a reply to push. The tap is
unchanged: it opens the answers, where the proposed reply stands where
it stands today (first, after a question's choices), and its
confirmation still shows every word.

- `Page` gains `hintBare`. `Glasses.payload` builds the hint container
  without border and padding when it is set; it is part of the page's
  geometry, so going between bare and boxed is a rebuild (once when a
  proposal or a toast comes, once when it goes), and everything else
  stays an upgrade.
- `pageSize`: nine lines bare, eight boxed, one less under a notice.
  Paging counts in the size in force.
- Read-only panes: never a proposal; nine lines.
- The shapes a refused page falls back to keep the bottom container;
  `docs/features/screens.md` loses "the gestures are always spelled
  out" for this page only.

```
bare (nothing to push)                 boxed (a reply is proposed)
◌ review /muxway        work/0.1       ○ review /muxway        work/0.1
──────────────────────────────         ──────────────────────────────
 line 1                                 line 2
 …                                      …
 line 8                                 line 9
 line 9                                ┌──────────────────────────────┐
                                       │» "run the tests again"       │
                                       └──────────────────────────────┘
```

Checked on the simulator only until the owner tries a test package: the
device has refused pages for reasons it does not give, and a borderless
36 px container at the bottom is new to it.

### 2.3 No `+ session` on the glasses

The host's line is `── alice-laptop · online ──`; a tap on it does
nothing. Removed: the session name page, its Say it, the phone's send
as a name, `api.session`, `sessionName`, `defaultSession`, the
`session` view and voice target. *+ pane* in the pane menu, with its
where and start pages, is untouched. `Host.sessions` is no longer
read.

The guideline's §1.6 row "a new session on a host" changes its glasses
cell to "none: the list is too small (decided by the owner on
2026-12-24)", and §1.3's grouping cell drops `+ session` for the
glasses. That is a pull request to the core repository, merged before
this one.

### 2.4 Brief answers: nothing to build

Sent with every text (typed on the phone, spoken, the proposed reply,
the fixed answers that are texts), never with a key. For an answer to
come short all of these hold: the glasses run 0.9.10 or later; *brief
answers* is on in the phone pane (the row is hidden when no host lists
the flag); the host's agent runs without `--no-brief`; the AI CLI has
muxway's hooks. The hint is a wish: a question that needs a long answer
still gets one.

## 3. Protocol and API changes

None. The client stops calling `POST /v1/hosts/{host}/sessions`.

## 4. Security analysis

- **Less to abuse.** One write endpoint fewer is reachable from the
  glasses. Nothing new is sent.
- **The proposed reply on the page** is pane text the page already
  showed on the answers page; it goes through the same charset folding
  and width fit as every line, is one line, and is sent only through
  the confirmation that shows it whole.
- **Logs.** The phone log keeps sizes, never text: the bottom
  container's content is logged as bytes, as today. `changedAt` is
  never logged with content.
- **Working from change** reads nothing new: it compares rows the
  client already holds.
- No new dependency.

## 5. Privacy check

Fixtures and screenshots use the test hub's panes (`alice-laptop`,
`test-pane`). The measurement in §2.1 names no host or session.

## 6. Test plan

Numbers follow the highest in `tests/e2e/run.py` at implementation.

| # | Test | Kind | Expected |
|---|------|------|----------|
| 1 | A read-only token: the pane page is nine lines and never boxed for a proposal; the host line has no `+ session` and a tap on it sends nothing (S60, changed) | e2e-security | no `POST` leaves the client |
| 2 | Hostile pane text in Claude's input box (control characters, 4 KiB, a line wider than the glasses): the bottom row is one fitted line or absent; the phone log has its size only | e2e-security | page accepted, no text in the log |
| 3 | `isWorking`, `markOf`, `stateWord`: an idle or quiet harness pane with an activity of now is not working; `working` event works; `changed` works with and without idle; parked never | unit | as §2.1 |
| 4 | The reader: first read, the echo, a read within 2 s of own input set no `changedAt`; any other differing read does; a `304` does not | unit | as §2.1 |
| 5 | `panePage`: bare with nine lines; boxed with eight for a proposal, a toast, an error; the notice takes one; `pageSize` agrees; a long proposal is cut | unit | as §2.2 |
| 6 | `hostLine` without `+ session`; no `session` view | unit | as §2.3 |
| 7 | Two Codex panes in one window, one printing every second, the other with an `idle` notice: on the list the second stays `○ … idle` for 30 s, never a turning mark (new; F68 rewritten: working from the screen only while the pane is open) | UI | shots `list-truth`, `open-working` |
| 8 | A Claude pane: nine lines and no box; text in its input box: eight lines and the box; a tap opens the answers with it first; sent, the box goes | UI | shots `pane-bare`, `pane-proposal`, `pane-sent` |
| 9 | A toast on the bare pane page boxes the row and unboxes it after | UI | shots `pane-toast`, `pane-after` |
| 10 | F63 changed: host lines without `+ session`, a tap on one changes nothing; the session parts removed | UI | shot `hosts` |

F15, F42, S64, S65, F74 are run again unchanged: working from events is
as it was.

## 7. Documentation

- `docs/features/screens.md`: the state table (working), the list's
  host line, the pane page and its bottom row, the gesture table's tap
  on a host line, the new-sessions section removed.
- `docs/features/lenses.md`: the lens timing.
- `docs/ARCHITECTURE.md`: the `Panes --> Session` edge removed.
- The core's `docs/ui-guideline.md` §1.3 and §1.6 (its own pull
  request).
- `README.md` and the store listing where they name `+ session`.

## 8. Implementation steps

1. The core's guideline cells (pull request there).
2. Working: `Reader.changedAt`, `Pane.changed`, `isWorking`, the word;
   unit tests.
3. The pane page's bottom row: `hintBare`, `panePage`, `pageSize`;
   unit tests.
4. `+ session` removed; unit tests.
5. End-to-end tests, the run recorded.
6. Docs; version 0.9.12.

---

## Review (after implementation)

- [x] Diff matches the plan, deviations explained here
- [x] Security rules (AGENTS.md section 2) hold
- [x] Privacy check passed: `scripts/prepush-check.sh` clean and diff read
- [x] Docs and diagrams updated

Deviations:

- **Test 7 has one pane, not two in a window.** F68 lets the test pane's
  own window print every two seconds, so every listing's `activity` is
  now: the row turns no mark for twelve seconds, and an `idle` on it is
  an idle with its banner. That is the listing path the report was
  about; a second pane in the window would add the hub's split and its
  exposure and prove the same line of code.
- **Tests 1 and 2 are in existing tests**: the reader's nine bare lines
  in S03, the host's line that starts nothing in S60, S62 and F63, the
  hostile input box on the last row in S05. Tests 8 and 9 are one test,
  F76.
- **A change counts only against a recent read**: a read with none
  before it in the last two follows is treated as a first read, so a
  pane opened again after a while is not working for what happened
  while nobody looked. Not in the plan's list of three exceptions.
- **The bare row is one line high**, 28 px from two pixels above the
  banner's top, not the banner's 36 px: it sits nearer the pitch of the
  lines above. On the simulator a gap of about seven pixels remains
  above it.
- **F64 and S62** started sessions from the glasses on their way to
  something else; F64 now ends a session the host made, S62 checks the
  tap asks for nothing. **F65** pages by eight under a notice.
- **`Host.sessions`** is still parsed and no longer read.
- **Version 0.9.12** was chosen from `docs/releases.md`; the portal was
  not read and nothing was packed or uploaded.
- The core's guideline cells are
  [muxway#522](https://github.com/notmarkopadjen/muxway/pull/522), to be
  merged before this.

## Test run

Local, against core `main` at `da71a33`, in the simulator: 201 tests,
0 failed (127 of them unit tests), run `20261224-191639-685b584`,
recorded as
[#129](https://github.com/notmarkopadjen/muxway-glasses-even/issues/129).
Nothing was run on real glasses: the borderless last row and its
rebuilds are untried on the device.
