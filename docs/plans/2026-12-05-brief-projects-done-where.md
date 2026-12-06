# Feature: brief answers, the list by project, a turn that ended, and where a new pane starts

> Status: planned on 2026-12-05 and implemented on the same branch; the
> owner reviews the plan in the pull request, as the round was asked
> for. Parity with the core, four issues in one pull request:
> [#111](https://github.com/notmarkopadjen/muxway-glasses-even/issues/111)
> (core PRs #428, #442),
> [#113](https://github.com/notmarkopadjen/muxway-glasses-even/issues/113)
> (#372, #447),
> [#114](https://github.com/notmarkopadjen/muxway-glasses-even/issues/114)
> (#415, #447) and
> [#115](https://github.com/notmarkopadjen/muxway-glasses-even/issues/115)
> (#375, #423). The owner's decisions of 2026-12-05 on each issue are
> the ones followed here. #112 (the board and the ring) is not part of
> it.

## 1. Goal

Four things the other clients have and the glasses lack, each from the
published protocol alone (`docs/protocol/v1.md` and
`docs/ui-guideline.md` of the core at `7983a1b`):

1. **Brief answers (#111).** A text the glasses send to a pane that
   runs an AI CLI carries `"brief": true`, so the answer is two or
   three sentences where that is enough. A setting on the phone pane,
   on by default.
2. **The list by project (#113).** Inside a host the rows of one
   directory stand together, and a pane carries its directory's mark:
   the letter `a`…`l` where the other clients draw a hue.
3. **A turn that ended (#114).** A harness whose listing carries
   `done_at`, and that neither waits nor works, keeps a quiet `√`.
4. **Where a new pane starts (#115).** *+ pane* asks where (*here*, the
   host's other directories, *home*) and, where the host lists
   starters, what it begins with (*shell* or an installed AI CLI),
   before the confirmation, which names the pick.

Out of scope: the pinned colours (`GET /v1/colours`: decided, the
glasses read no pins), a pick of a colour, the last directories kept
on the device, free text for a directory, a heading row per project,
the status cards, anything on the board (#112), any change to the
core.

## 2. Design

`src/protocol.ts`, `src/api.ts`, `src/settings.ts`, `src/views.ts`,
`src/app.ts`, `src/phone.ts`, `src/phone.css`, `index.html`.

### 2.1 What is read (protocol.ts)

- **Hosts**: `brief`, `cwd`, `home`, `start` (each true only when the
  JSON says `true`) and `starters`, kept only with `start`, only the
  words of the protocol's fixed list (`claude`, `codex`, `agy`,
  `gemini`, `copilot`, `opencode`), each once, in the list's order.
- **Panes**: `done_at` as a time (`doneAt`; a number, else 0; a time
  ahead of the clock counts as now, as every time does here).
- **`cwd` is kept as it stands or not at all.** Until now it was
  cleaned and cut to 256 characters, which was enough for a folder's
  name. Now the path is hashed and may be sent back as a `dir`, and a
  cut path is another directory. So: a string of at most 1024 bytes
  that starts with `/`, has no control character and no empty segment
  (one trailing `/` allowed, as the formula allows it) is the pane's
  directory; anything else is no directory, no folder, no mark.
- **The formula** of the guideline's §1.5: one trailing `/` removed
  unless the path is `/`, FNV-1a 32 bit over the UTF-8 bytes, `mod
  12`; `dirLetter()` gives `a`…`l`, `''` without a directory.
- **`splitDir()`**: whether a path has the shape the hub asks of a
  `dir` (absolute, no empty, `.` or `..` segment, no trailing slash,
  at most 1024 bytes, no control character); only such a path is ever
  offered or sent.

### 2.2 Brief answers (#111)

`api.text(address, text, brief)` adds `"brief": true` to the body when
asked; `api.key` has no such argument, so a key can never carry it.
The app decides per piece of an input (`App.type`), with
`V.briefFor()`: the setting is on, the pane runs an AI CLI as the
client names it (`pane.agent`), and the pane's host lists `brief` in
the latest hosts call. That covers everything the glasses send as
text: what was said, what was typed on the phone, Claude's suggestion,
and the fixed answers and commands that are a text and `Enter`; the
`Enter` after it goes as a key, without the flag. The texts the
glasses send are one request each (4096 bytes at most), so a prompt is
never split.

The rule is the guideline's row as it stands (*a text sent to a pane
that runs an AI CLI*), not a narrower one of this client's: a `y` that
answers a permission prompt is no prompt, and the host's agent then
holds a hash nothing asks for, for an hour at most (core
`docs/features/brief-answers.md`).

The setting is `brief` in the settings record, on by default. Its
checkbox on the phone pane is hidden until a host lists the flag: the
app tells the phone pane after every hosts call, and the pane's own
*test* reads the hosts too, so it is offered without the glasses.

```mermaid
sequenceDiagram
    participant G as Glasses app
    participant H as Hub
    participant A as Host agent
    G->>H: GET /v1/hosts
    H-->>G: [{"name": "alice-laptop", "brief": true, …}]
    Note over G: setting on, the pane runs Claude, the host lists brief
    G->>H: POST /v1/panes/alice-laptop/work/1.0/input?read=1 {"text": "why did the build fail", "brief": true}
    H->>A: input {text, brief}
    H-->>G: 200, the screen
    G->>H: POST …/input?read=1 {"key": "Enter"}
    H-->>G: 200, the screen
```

### 2.3 The list by project (#113)

Decided: the letter, the rows of a directory kept together with the
mark first, no heading row, the folder after the name kept, no pins.

- **The order.** `listLayout` takes a host's panes in the order every
  page uses (need first, parked last, by address, a talk group
  together) and gathers them by exact directory (`V.byProject`,
  stable): a directory stands where its first pane stood, its other
  panes follow in their order, and the panes without a directory come
  last. Never across hosts: the gathering is done under each host's
  line. A talk group whose panes are in two directories is split by
  it; each of its rows keeps the bar. *Next pane* and the columns keep
  the order they had (need first, across hosts).
- **The mark on a row.** The letter and a space lead the row, before
  the bar and the selection's box: `c ◌ Claude · /muxway · quiet 4m`.
  A pane without a directory has no letter and its row starts where it
  did.
- **The mark on the pane page.** The state beside the title leads with
  the letter where the words leave room for it: `c · work/1.0`, `c ·
  needs permission`. A flash and an error are said alone.
- **The phone pane** has colour: the *to* line leads with `▌` in the
  table's hue for the open pane's directory, the dark set on amber and
  green, the paper set on paper, as classes in `phone.css` (the page's
  policy takes no inline style).

### 2.4 A turn that ended (#114)

Decided: the quiet one is `√` in the dim grey with no word; the
waiting one is unchanged; the phone pane draws the outlined chip.

`V.isDone(p)`: a named harness, not parked, without attention, not
working, with `doneAt`. `markOf` gives it `√` where `◌` stood. The
state word is not `done`: it stays what a quiet pane says (`quiet 4m`).
Nothing else follows from it: no toast, no inbox entry, no place in
the order, no event.

**What the glass cannot do, and what is done instead.** The list's
rows are one text container, and a container has one brightness
(`docs/features/screens.md`: a block is drawn at one of the four
greys; containers may not overlap; a page holds eight). A mark dimmer
than the row it is in would need a container of its own per state,
which changes the page's geometry whenever a turn ends: a rebuild
where there is an upgrade now, and a layout nobody has seen the
firmware take. So on the glass the two are told apart by the **word**:
the waiting one says `√ … · done` and is listed first, the quiet one
says `√ … · quiet 4m` among the quiet. The grey is left to the owner
to decide once it can be tried on the device (open question 1).

The phone pane's *to* line draws `✓` in an outlined chip (the ink's
border, no ground) before the name of an open pane in that state.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> quiet: ◌
    quiet --> working: ◐ ◑
    working --> waiting: √ ○ ★ and the word
    waiting --> ended: a key cleared the notice (done_at stays)
    ended --> working: the harness works again
    waiting --> working: an answer is submitted
    note right of ended: √ and the quiet word
```

### 2.5 Where a new pane starts (#115)

Decided: one short page (*here*, at most five more directories,
*home*), a second page for *shell* and the installed CLIs where the
host lists starters, no last picks, nothing new on the phone pane.

```mermaid
stateDiagram-v2
    Pane --> Where: menu, + pane (the host has something to ask)
    Pane --> Start: nothing to ask where, starters listed
    Pane --> Confirm: nothing to ask at all (as before)
    Where --> Start: a pick, starters listed
    Where --> Confirm: a pick, no starters
    Start --> Confirm: shell or a CLI
    Confirm --> Pane: Confirm splits and opens the new pane, Cancel does not
    Where --> Pane: double tap
    Start --> Where: double tap
```

- **Where** (`V.whereRows`), an OS list of seven rows at most:
  `here · c /home/alice/src/muxway` (or `here · where it stands` when
  the client was told no directory); the host's other directories, from
  the listing's writable panes on that host, newest `activity` first,
  each once, five at most, each as `d /home/alice/src/other` (the
  letter, then the path, from its tail when it is long: `d
  …/src/other`); `~ home`. Directories only on a host that lists
  `cwd`, home only on one that lists `home`; with neither, or `cwd`
  and nothing but *here*, nothing is asked.
- **What it begins with** (`V.startRows`), only where the host lists
  `start` and at least one starter: `shell`, then the installed CLIs
  by name (`Claude`, `Codex`, `Antigravity`, `Gemini`, `Copilot`,
  `OpenCode`); the choice made last in this run of the app stands
  first (kept in memory, never stored).
- **The confirmation** names the pick: `start Claude in …/src/other,
  beside build?`, `one more pane in ~ home, beside build?`, `one more
  pane here, beside build?`; with nothing asked it reads as before,
  `one more pane beside build?`. The pages it came from are left
  behind, as a session's name page is.
- **The request.** `dir` for a directory, `home: true` for home;
  for *here*, `dir` with the open pane's directory where the host
  lists `cwd` and the directory is known (the hub splits from the
  window's active pane, which need not be the open one), else
  neither; `start` for a CLI, nothing for the shell. The
  pick is one value (*here*, a directory or home), so `dir` and `home`
  are never together. At the send the host's flags are read again from
  the latest hosts call: a pick the host no longer offers is said (`not
  offered there now`) and nothing is sent. The hub's refusal (`400
  bad_input`) is said in words on the pane and nothing is made.

```mermaid
sequenceDiagram
    participant G as Glasses app
    participant H as Hub
    participant A as Host agent
    Note over G: + pane, d …/src/other, Claude, Confirm
    G->>H: POST /v1/windows/alice-laptop/work/1/panes {"direction": "h", "dir": "/home/alice/src/other", "start": "claude"}
    H->>A: split {direction, path, start}
    A->>A: resolves the path under its roots, makes the pane, types claude and Enter
    A-->>H: the pane
    H-->>G: 201 {"pane": {…}}
    G->>G: the new pane opens
```

## 3. Protocol and API changes

None to the protocol: the client reads fields the core already serves
and sends fields it already takes. Used for the first time here:
`hosts[].brief`, `.cwd`, `.home`, `.start`, `.starters`;
`panes[].done_at`; `brief` under `POST /v1/panes/{address}/input`;
`dir`, `home` and `start` under `POST
/v1/windows/{host}/{session}/{window}/panes`. Each is sent only where
the host lists its flag, since a hub older than a field answers `400
bad_json` to it. `GET /v1/colours` is not read.

## 4. Security analysis

- **Brief** adds one boolean to a write that was already allowed: the
  hub checks the write grant and the pane's mark as for every input,
  and no word of the client's reaches the model with it (the sentence
  is the agent's). It goes with a text only; the key call cannot carry
  it. A hub or proxy that lies about the flag gains a field the real
  hub refuses (`400`), said in words; nothing is typed then.
- **The directory is text.** It is hashed, drawn and compared, never
  interpreted, opened or completed. A listing's `cwd` that is not a
  clean absolute path is no directory at all, so a hostile hub cannot
  put a control character on a row or a `..` into a request. The hub
  gives `cwd` only to a token that may write the pane, so a reader
  sees no letter and no gathering (S51).
- **A pick is never free text**: a directory the listing named, the
  word home, or a word of the fixed list that the host also lists.
  Nothing spoken or typed reaches the split. A `dir` is sent only when
  it has the hub's shape; the host resolves it under its preview roots
  and refuses the rest. A lying proxy that offers a directory or a
  starter the host does not have earns the hub's `400 bad_input`, and
  nothing is made (S79). Still through Cancel / Confirm, still a write
  grant on the new pane's address, still one creation per two seconds.
- **`done_at`** is read as a number and compared with zero; nothing is
  sent for it.
- **Logged**: the phone's log gains nothing with content: a split is
  logged as before (`split <name>`), with `dir`, `home` or the
  starter's word named as a word, never the path. The setting is a
  boolean in the settings record, which is never logged.
- **Dependencies**: none new.

## 5. Privacy check

The fixtures, tests, docs and screenshots use `alice-laptop`,
`/home/alice/…`, the guideline's seven example paths and the test
environment's throwaway directories. The end-to-end harness now runs
the agent and tmux with a `PATH` and a `HOME` of its own, so no AI CLI
installed on the machine that runs the suite is listed, started or
named in a log.

## 6. Test plan

| # | Test | Kind | Expected |
|---|------|------|----------|
| S74 | Brief: a shell pane on a host that lists the flag | e2e-security | the text goes without `brief`; the hub refuses `brief` with a key (`400 bad_input`) and a `brief` that is no boolean (`400 bad_json`) when asked directly |
| S75 | Brief: a host whose agent runs with `--no-brief`, so its entry has no flag | e2e-security | no `brief` in any request to a Claude pane there (a flag of `"yes"` is the unit tests') |
| S76 | Brief: the setting off | e2e-security | no `brief` in any request; the key never carries it in any of the four tests |
| S78 | Hostile `done_at` from the proxy: a string, minus one, 10^18, on a shell, beside an attention, on a parked pane | e2e-security | `√` only for the harness with a real time; the shell `◌`, the waiting one its word, the parked one `zz`; no toast; the page accepted |
| S79 | A proxy that says the host takes `cwd`, `home` and `start`, with starters of junk, and names a directory the host has no root for | e2e-security | only the fixed words are rows; the pick is sent and refused (`400`), said in words; no pane is made; S62 goes on proving that a host without the flags is asked nothing and sent no field |
| S50, S51 | (existing) hostile `cwd`, a reader under a preview root | e2e-security | no letter, no folder, rows as before |
| F72 | Brief answers on a Claude pane | UI | `y, Enter` posts `{"text": "y", "brief": true}` then `{"key": "Enter"}`; the phone's typed text the same; the pane shows what was typed, nothing added. Screens: `list`, `pane`, `sent` |
| F73 | The list by project | UI | the two panes of one directory adjacent with one letter, another directory another letter, the pane without a directory last and unmarked; the pane page's state leads with the letter. Screens: `list-projects`, `pane-letter`, `phone-mark-phone` |
| F74 | A turn that ended | UI | `done`: `√ … · done`, first, a toast; a key into the pane: `√` without the word, no toast, not in the inbox; `working`: the turning mark; parked: `zz`. Screens: `waiting`, `ended`, `working`, `phone-chip-phone` |
| F75 | + pane asks where and what | UI | the where page (*here*, the other directory, *home*), the start page (*shell*, *Claude*), the confirmation's words; `dir` and `start` in the body and the pane made there with the starter typed; *here* sends the open pane's directory and *shell* no `start`; *home* sends `home` alone; the last choice first. Screens: `where`, `start`, `confirm`, `made` |
| F16 | (extended) the phone pane | UI | *brief answers* hidden before a host lists the flag, shown and on after *test*, kept off with save |
| F64 | (changed) + pane on a host that offers home | UI | through *here*; the body is `{"direction": "h"}` |
| U | `tests/unit`: the seven worked examples; `cwd` kept whole or dropped; hosts' flags and starters; `done_at`; `briefFor`; `byProject` (adjacent in a host, never across two, none last); `isDone`, the mark and the word in every state; the letter on the row and in the state; `whereRows`, `startRows`, `splitQuestion`, `tailPath`; the split's body per pick; the app sends `brief` with a text and never with a key | unit | pass |

Not run: anything on the real glasses. Whether the firmware's font
draws the letters as the simulator does, how the letter reads beside
the marks, and the quiet check's grey are for the device.

## 7. Documentation

- `docs/features/brief-answers.md`: new.
- `docs/features/screens.md`: the list (project, letter, the quiet
  check), the pane (the state's letter), *New panes and sessions*
  (where, what, the confirmation), the state diagram, security.
- `docs/features/notifications.md`: a turn that ended.
- `docs/features/phone-pane.md`: the setting, the *to* line's marks.
- `docs/features/lenses.md`: the done state among the lens's states.
- `docs/ARCHITECTURE.md`: the fields read and sent.
- `docs/testing.md`: the harness's own `PATH` and `HOME`.
- `docs/releases.md`, `docs/store-listing.md`: version 0.9.10.

## 8. Implementation steps

1. This plan.
2. `protocol.ts`: hosts' flags, `done_at`, `cwd` whole, the formula,
   `splitDir`; unit tests.
3. Brief answers: `api.text`, the setting, `briefFor`, the phone
   pane's checkbox; unit tests; the feature page.
4. The list by project and the letter; the phone's mark.
5. A turn that ended; the phone's chip.
6. Where and what for *+ pane*.
7. The harness's environment and the end-to-end tests.
8. The rest of the docs; version 0.9.10.

---

## Review (after implementation)

- [x] Diff matches the plan, deviations explained here
- [x] Security rules (AGENTS.md section 2) hold
- [x] Privacy check passed: `scripts/prepush-check.sh` clean and diff read
- [x] Docs and diagrams updated

Deviations:

- **The quiet check is not dim** (#114): a list row is one block at one
  brightness, so the quiet `√` is drawn like the row and told from the
  waiting one by its word (`quiet 4m` against `done`). Question 1 below.
- ***here* names a directory** (#115): the hub splits from the window's
  active pane, which need not be the pane on the glass (found by F75).
  Where the host lists `cwd` and the open pane's directory is known,
  *here* sends it as `dir`; else nothing, as before.
- **A forged spark gets the flag** (#111): a pane is an AI CLI's by the
  hub's command or, for Claude, the spark in its title, as everywhere
  on the glass; a shell that wrote the spark gets `brief` with a text
  (S63). Nothing typed changes and no hook reads it there.
- The harness runs the agent and tmux with a PATH and HOME of its own,
  so the AI CLIs installed on the machine that runs the suite are not
  listed as starters.

## Open questions for the owner

1. **The quiet check's grey** (#114). Decided dim; drawn at the row's
   brightness, told apart by the word, for the reason in §2.4. A dim
   mark needs a container of its own on the list and on the pane's
   title: wanted, once it can be tried on the device?
2. **Brief with the fixed answers** (#111). `y, Enter` and a command
   carry the flag like every text, as the guideline's row reads. If
   only dictated and typed prompts are meant, it is one condition in
   `App.type`.
3. **The start choice kept first** (#115) lives in memory for one run
   of the app. Stored with the settings instead?

## Test run

Local, against core `main` at `7983a1b`, in the simulator: 197 tests,
0 failed (124 of them unit tests), run `20261206-001959-23a3dfe`,
recorded as
[#118](https://github.com/notmarkopadjen/muxway-glasses-even/issues/118).
Nothing was run on real glasses: the letters in the firmware's font,
the `√` and the where page's rows on the device are untried.
