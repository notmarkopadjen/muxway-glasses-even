# Screens and gestures

Four gestures reach everything:

| Gesture | Does |
|---|---|
| scroll | moves the cursor on the pane list; by entry on the inbox, the messages and the mail; marks the next or previous column on the columns; moves the highlight in a list; pages the pane |
| tap | opens the row under the cursor (the inbox and the messages from their rows; a host's line opens nothing); on the columns, opens the marked pane; on a pane, its answers (or reads it again when it is read-only); in the inbox, the pane of the entry; in the messages, the mail page or the two panes side by side; on the mail page, mail back |
| hold | on the pane list, starts selection mode with the row under the cursor selected; on a pane, the OS menu ([the pane](#the-pane)); on the inbox, Later or Wake for the entry; on the mail page, Mail and Messages |
| double tap | back one page; leaves selection mode; from the pane list, out of the app, which the OS confirms first |

Every page is text from the top of the glasses down to a **hint** at the
foot, which names the gestures that work on the page; the pane page
alone has none, and gives that row to [the pane](#the-pane). There is no status
line: the list's order and marks say which panes need you. A notification
arrives as a **banner**, the hint's box brighter, for ten seconds; the
result of an answer flashes on the pane for four.

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> List: the first listing
    List --> Pane: tap the desk row
    List --> Inbox: tap the inbox row
    Inbox --> PaneI: tap an entry
    PaneI --> Inbox: double tap
    Inbox --> List: double tap
    List --> Messages: tap the messages row
    Messages --> Mail: tap a mail entry
    Messages --> Split: tap a typed entry
    List --> Session: tap a host's line
    Session --> Confirm: the name
    List --> Pane: tap a pane row
    List --> Selecting: hold a row
    Selecting --> Selecting: tap a row (select / unselect)
    Selecting --> Split: tap "open N side by side"
    Selecting --> List: tap "clear selection", double tap
    Pane --> List: double tap
    Split --> Split: scroll (mark the next or previous column)
    Split --> PaneS: tap, with a column marked
    PaneS --> Split: double tap (the column stays marked)
    Split --> List: double tap
    Pane --> Mail: menu, Mail
    Pane --> Split: menu, Beside
    Pane --> Pane: menu, Next or Previous pane
    Pane --> Confirm: menu, Close pane
    Pane --> Where: menu, + pane (the host has something to ask)
    Pane --> Start: menu, + pane (only starters to ask)
    Pane --> Confirm: menu, + pane (nothing to ask)
    Where --> Start: a pick, the host lists starters
    Where --> Confirm: a pick, no starters
    Start --> Confirm: shell or an AI CLI
    Where --> Pane: double tap
    Start --> Where: double tap
    Pane --> Answers: tap (writable)
    PaneS --> Answers: tap (writable)
    PaneI --> Answers: tap (writable)
    Answers --> Keys: → keys
    Answers --> Commands: → commands
    Answers --> Confirm: tap an answer or a choice
    Keys --> Confirm: tap a key
    Commands --> Confirm: tap a command
    Confirm --> Pane: Confirm sends or answers, Cancel does not
    List --> [*]: double tap, the OS asks
```

## Loading

```
reading the hub…






reading the hub ··
```

Until the first listing has arrived the list has one row and the hint's
dots move every half second. A failed first read puts the error in the
hint; the row stays. Nothing on the page says what the panes are doing
before the hub has said so.

## The pane list: the main screen

```
  ◆ inbox · 2 waiting
  » messages · mail 3
  ── alice-laptop · online ──
  f [x] ★ build · /muxway · Claude · needs permission
  f [x] √ review · /muxway · Claude · quiet 4m
> d │ [ ] ◌ tail · /app · logs · mail 1 · active
  f │ [ ] ◐ Codex · /muxway · api · working
  ── bob-desktop · nothing exposed ──
  → open 2 side by side

◆ 2 · ○ carol-pc offline · ▽ move · ● select · 3 at most · ×× done
```

The list groups by **host**, as every client does: a line per online
host, `── name · online ──`, or `nothing exposed` when none of its panes
is in the listing. The line starts nothing and a tap on it does nothing:
the glasses [start no session](#new-panes); offline hosts are named in the hint, `○ carol-pc offline`, and spend no
row. Under its line, one row per pane, those that need you first, the
panes parked for later last, then by address, and **never gathered by
directory** (below): the directory's letter, the mark (`★` asks a
question or needs permission, `√` done, `○` idle, `◐` turning while the
pane works, `◌` nothing reported, `zz` parked for
[later](notifications.md#later)), the name, its mail, the folder, the
program and its status, a **state word**, and `read-only` where the
token cannot write. The program is named as every muxway client names
it ([lenses](lenses.md)): *Claude*, *Codex*, *Gemini*, *Antigravity*,
*OpenCode*, *Copilot*, *aider*, *goose*, *Amp* or *Cursor* for an AI
harness, else the command.

The **name** is the pane's alias when its owner gave it one (`muxway
expose --name review`, or from the web): then the program and what it
says about itself follow as its **status**, `◌ review · Claude ·
fixing the build · working`, `◌ notes · bash · notes.md · active`.
Without an alias the pane is named by what runs in it, the program
before what it says, as the guideline's §1.1 has it: a harness is its
name and its codename is its status, `◐ Claude · fixing the build ·
working`; any other program is named with its title, `◌ vim · notes.md
· active`, `◌ bash · quiet 3m` when the title only repeats the command.
The **folder** is the last segment of the directory the pane works in,
with a slash in front, after the name and the mail: `◌ Claude · /muxway
· fixing the build · working`. The hub gives it (the listing's `cwd`)
only to a token that may write the pane, wherever the directory lies
(the core's #481; an agent older than 2026-12-08 gave it only under
the host's preview roots); a reader and a pane whose directory is gone
show none. It is in only while the whole row fits its width, so a long
codename costs the folder before the state word is cut. The place,
`host/session/window.pane`, has no room in a row of 63 bytes: the host
is its line, and the [pane page](#the-pane) shows the rest.

**Every row says its directory.** The list is not grouped by
directory (the core's guideline, §1.3, as the owner decided on
2026-12-22, taking back the groups this list drew from 2026-12-05):
inside a host the rows stand in the order above and no directory moves
one, there is no heading, and the panes without a directory (a pane the
token may not write, a pane outside the preview roots of an older
agent) stand where their address puts them, not last. A row says its
directory twice, in the room a row of 63 bytes has: it starts with the
directory's **mark**, the letter `a`…`l`, where the other clients draw
a bar in a hue, and carries the **folder** after the name, where the
web has a column for the path. Two rows of one directory show the same
letter and the same folder, which is what ties them together wherever
they stand. The letter is the entry of the guideline's table of twelve
(§1.5), worked out from the path alone, FNV-1a over its bytes,
`mod 12`, so the glasses and the web agree with nothing stored:
`/home/alice/src/muxway` is entry 5, `cyan` on the web and `f` here.
The letter is of the exact path of the listing's `cwd`, so two
subdirectories of a repository have two letters. A pane without a
directory has no letter and no folder, and its row starts where it
always did; a row too long for its width loses the folder and keeps the
letter. The glasses read no pinned colours (`GET /v1/colours` is never
asked): a directory its owner pinned another colour on elsewhere keeps
the formula's letter here. The letter goes before the group's bar and
the selection's box. A talk group stays together behind its bar,
whatever directories its panes are in. *Next pane* and the columns
keep the same order: need first, across hosts.

The first row is the **desk** while the hub holds one, `» desk · build`:
the view the owner's other clients share (the web and the phone write
it as their view changes, `GET /v1/desk`), named by the pane a tap
opens: the desk's focused pane, else the first of its panes the
listing has; for a window desk its focused pane, else the window's
first pane in the list's order. The glasses read the desk with every
listing and never write it; a `desk` event from the hub (another
client changed it) brings the listing at once, so the row follows
within a second or two. A desk whose panes are none of the listing's
(another token's panes, a host away) reads `» desk · nothing to open`
and a tap says so in the hint. Before any client wrote a desk there is
no row: the nine rows are the panes'. The page reads the desk across
origins like everything else, so the hub has to answer the browser's
preflight for `/v1/desk` as it does for the listing; a hub that does
not (the core before its CORS list named the desk, 2026-11-07) shows no
row either. The row has no box in selection
mode and a tap on it does nothing there. While anything waits the
next row is the way to the
[inbox](#the-inbox), `◆ inbox · 2 waiting`, and the hint starts with
the count, `◆ 2`. While the hub's feed holds anything the next row is
the way to the [messages](messages.md), `» messages`, with ` · mail 3`
while three arrived that were not looked at. The state word says only
what is known:

| The hub said | The row says |
|---|---|
| a question or a permission | `asks a question`, `needs permission` |
| done, idle | `done`, `idle` |
| nothing now, but a harness's turn ended and it has not worked since (`done_at`) | the quiet word, `quiet 4m`, behind the check `√` instead of `◌` ([a turn that ended](notifications.md#a-turn-that-ended)) |
| later, the owner's own mark | `later`, and whatever waits underneath after it: `later · needs permission` |
| a harness: working, in its last event; or, for a pane the glasses have open, its rows changed in the last ten seconds, an idle notice and all | `working` |
| any other program, and its window wrote something in the last ten seconds | `active` |
| nothing, and the window has been still for ten seconds or more | `quiet 4m` |

`active` and `quiet` come from the listing's `activity`, which is the
last output of the pane's **window**: tmux keeps that time per window,
not per pane, so panes that share a window share it. That is why it
never makes a harness work: one busy Claude would turn the mark of
every pane beside it, and did until 2026-12-24. A harness within those
ten seconds says nothing after its name, and `quiet` with the age
after. `working` is the harness's own word, from its hook or the
host's watcher ([notifications](notifications.md)); and for a pane the
glasses read (the open pane, the columns), also the rows changing in
front of the wearer, as the web has it: a read that differs from the
one before it, the first read and the glasses' own input left out. An
`idle` notice while those rows still change counts as working
([lenses](lenses.md)). So a harness without muxway's hooks is working
on the list only once it has been opened.

The mark and the word are the whole of a state on the glasses: the
display has no paint for one. A working pane's row and title are drawn
like a quiet pane's, as the core's guideline (§1.2) has it for every
client since 2026-11-02, where the ring and the word carry the state;
the glasses' ring is the half circle, `◐` then `◑`, turned once a
second while the mark is on the screen (the row is upgraded in place,
nothing is rebuilt). The marks are of one size and were found on the
device, whose font draws no check, no ring and no flag: `√` is done,
`◌` is a pane with nothing reported, and the inbox's `◆` stands where
other clients fly a flag. A waiting pane is marked (`★`, `√`, `○`) and
listed first. The check has two readings, told apart by the word since
a row has one brightness: `√ … · done` waits for you, `√ … · quiet 4m`
is a harness whose turn ended and whose notice was already looked at.

The list is drawn by the app, nine rows at a time in one block at the
font's pitch, with a **cursor**, `>`, before the row it is on; the
scroll moves it and the rows slide under it. With more rows than fit
the hint starts with where the window sits, `4–10 of 200`; a host that
is offline is named there first, `○ alice-laptop offline`. A **tap**
opens the pane under the cursor; on a host's line it does nothing, on
the inbox and messages rows it opens those pages. A list of two hosts shows five panes at a time where it
showed seven: the inbox row, the messages row and the host lines are
what the rows go to.

Panes that **talked** to each other in the last ten minutes (a write or
a mail that named the pane it came from, partners of partners included,
from the listing's `talk`) form a **group**: their rows are kept
together after the group's first row, and each starts with a bar, `│`,
one bar down the stretch where the web draws a frame in the talk hue.
A pane whose process holds unread **mail** says so right after its
name, `· mail 1`, from the listing's `mail`; the word stands where the
web puts `✉ n`, because the firmware font drops glyphs it lacks and
the envelope has not been seen on the glasses. Nothing is announced
for a message: no toast, no row in the inbox. The messages themselves,
the mail page, mailing a pane and laying the partner beside are on the
[messages and mail](messages.md) page.

A **hold** starts **selection mode** with that pane selected: every pane
row gets a box, `[x]` or `[ ]`, a tap on a row selects or unselects it,
three at most, and a fourth says so in the hint. Two action rows follow
the panes: **open N side by side** (from two selected) and **clear
selection**, which also leaves the mode, as does a double tap. The
selection survives the columns, so a double tap back and a tap reopens
the same view; it is pruned to the listing and forgotten when the app
restarts.

A **double tap** on the list asks the OS to leave the app, which the OS
confirms. Nowhere else leaves the app.

## The inbox

```
> ★ build · Claude · needs permission · 3m
    Claude needs your permission to use Bash
  ★ tests · Codex · asks a question · 40s
    deploy to staging? » yes · no
  zz api · Claude · later · done · 12s

inbox · 3 waiting · ▽ move · ● open · ≡ later · ×× back
```

Every pane that waits for you, on every host the token reads, **oldest
first**, then the panes parked for [later](notifications.md#later),
oldest parking first: `GET /v1/inbox`, read with every listing. An
entry is its row, the mark, the name (the program too for a named
pane), the attention in words (`later` first on a parked pane, `zz
build · Claude · later · needs permission · 3m`) and how long it has
waited, or has been parked, then under it the notice's **text** and a
question's **choices** after `»`, cut to the row; a pane without either
is one row. Twenty entries at most, drawn by the app as the list is,
nine rows at a time with a cursor that moves by entry. A **tap** opens
the pane of the entry, where a tap leads to the answers as from the
list, and a **double tap** comes back to the inbox, then to the list;
opening a parked pane wakes it. The **menu** (hold) has **Later** on an
awake entry and **Wake** on a parked one, for a writer on a host that
parks; the words `parked` or `woken` go to the hint. With nothing
waiting the page says so. The pane menu's **Go to** takes the first
awake entry: the pane that has waited longest by the hub's clock, a
question, a permission, idle or done alike, parked panes skipped.

## Side by side

```
» ★ build · claude       √ tests · bash
● Bash(make test)        $ make test
  ok                     ok
  ...                    $
▽ next pane · ● open build · ×× the list
```

The selected panes in the list's order, two or three columns, each a
title line with its mark, name and program, and the last eight lines
through the lens wrapped to the column. All of them follow, each with
its own ETag, and each is held by its id as [the pane](#the-pane) is:
a column follows its pane when the host renumbers, and a pane that is
gone leaves the columns. Titles are text, so the page carries no pictures. A rule
runs under the titles with two columns; with three, the three titles,
the three bodies, the unseen corner square that takes the gestures and
the hint are the page's eight containers, so the gap between the
columns is the separation. The last title ends short of that corner.

Every screen but the pane's ends the same way: the hint is a box with
exactly one line inside, the banner's shape, and its top edge is the
rule above the footer. A banner is the same box, brighter.

The **scroll marks a column** and opens nothing: forward marks the next
one, or the first when none is marked; back the previous one, or the
last. At either end it stays. The marked column's title starts with `»`
and is brightest, its text too. A **tap** opens the marked pane full,
where the scroll pages and a tap answers as on any pane; with none
marked, the tap reads the columns again. A **double tap** on the open
pane comes back to the columns with the mark kept; on the columns, back
to the list with the selection kept. The columns are three at most:
four would be ten containers where the firmware takes eight. The pane
menu's **Beside** and a typed entry of the [messages](messages.md)
open the columns too, with two panes and nothing marked.

## The pane

```
★ build · /muxway · Claude            needs permission
★ Claude needs your permission to use Bash
  ● Bash(make test)
    ok
  ...



▽ page · ● answer · ≡ menu · ×× back
```

The **title** (the bar when the pane is in a group, mark, name, its
mail, the folder while the title has room, program and status, as the
list's row has them; the title ends short of the corner square that
takes the gestures), a rule under it, with the pane's **state** beside
it: the attention in words (`asks a question`, `needs permission`,
`idle`, `done`), on a parked pane `later` with the kind after it as the
hub names it (`later · permission`: the state has room for a few words),
else, while the pane follows at the bottom, its **place**,
`work/1.0` (the host is the list's line; `read-only · work/1.0` on a
pane the token cannot write, `read-only` alone when both do not fit),
`paused · 2 pages up`, `reading…`, or the error. The state leads with
the **directory's letter** where the words leave it room, `f ·
work/1.0`, `f · needs permission`: the mark the list's rows start
with, where the web tints the header; a flash and an error are said
alone. The error reads (`host offline`, `no
connection`, `not found`); after an answer the state flashes what
happened for a few seconds (`sent y, Enter`, `read only`), and after
the menu's Later or Wake `parked` or `woken`. For a question or a
permission the body leads with the **notice's text**, the mark and the
words as the toast said them, and the pane's lines follow, one fewer
for it. The body is the last lines of the pane, `GET
/v1/panes/{address}` in text mode with `lines` (setting, default 200)
and `width=400`, wrapped by the app to the body's width, through the
[lens](lenses.md). Claude Code's input box is not drawn; what it holds
is the first answer.

**The last row** is the pane's, not a legend of gestures (the owner,
2026-12-24: the row is one line of the pane in nine). What it holds,
the first that applies:

| When | The last row | Lines of the pane |
|---|---|---|
| a banner: a notification, an error | the banner in its box, as on every page | eight |
| Claude Code's input box holds a proposed reply | the reply in the box, one line, cut with `…` when longer: `» "run the tests again"` | eight |
| else | the pane's newest line, without a box | nine |

```
◌ review · /muxway        work/0.1     ○ review · /muxway        work/0.1
──────────────────────────────────     ──────────────────────────────────
 eight lines of the pane                eight lines of the pane
 …                                      …
 the ninth, its newest                 ┌──────────────────────────────────┐
                                       │» "run the tests again"           │
                                       └──────────────────────────────────┘
```

So a box under a pane that is no banner means one thing: there is a
reply to push. The tap opens the answers as ever, with that reply
[first](#answers-and-confirmation), and its confirmation shows every
word. The box coming or going rebuilds the page once (its border is the
container's shape); everything else on the page is still a text change.
A reader's pane, a lens that is off and any program but Claude Code
never have a proposal.

- **Following**: at the bottom, the pane is read every *follow* seconds
  with `If-None-Match`, and a `304` costs nothing on the glasses.
- **The echo**: every text and key the glasses send asks for the screen
  with it (`POST …/input?read=1`, with the read's `lines`, `width` and
  `charset`), and the hub answers `200` with the rows as a read gives
  them, taken 30 ms after the keys landed, so the result is on the page
  with the flash, one round trip after the last piece, and the follow
  timer goes on unchanged. A hub or host before the echo answers `204`,
  and the pane is read at once as before.
- **Scroll up** pages back and pauses following; **scroll down** pages
  forward, and past the last page following resumes.
- **Tap** opens the answers on a writable pane; on a read-only pane it
  reads the pane again.
- **Menu** (hold), ten entries at most, the firmware's cap, each where
  it applies: **Reveal all** / **Lens on** (the lens on); **Bottom**,
  which reads the pane again and goes to its end (Refresh has no entry
  of its own: a following pane is read every *follow* seconds, and a
  tap on a read-only pane reads it again); **Next pane** and **Previous
  pane**, the neighbour in the list's order across hosts, round at
  either end, parked panes skipped (they would only wake); **Later** or
  **Wake** on a writable pane whose host parks
  ([later](notifications.md#later)); **Go to: *name*** when another
  pane waits; **Mail**, the pane's [mail page](messages.md) on a host
  that holds mail; **Beside: *name*** on a pane that talked with
  another, the columns with the two; **Close pane** on a writable pane
  whose host closes panes (`hosts[].close`), through `close build on
  alice-laptop?`, or `end session work on alice-laptop?` for the last
  pane of its session, then back to the list; **+ pane** on a writable
  pane, which asks [where it starts and what it begins
  with](#new-panes) where the host has something to ask,
  then confirms: the window is split beside on a pane twice as wide as
  tall, below otherwise, the web's rule, and the new pane opens.
- **Double tap** goes back where the pane was opened from: the columns
  or the list.

The page shows **its own pane or nothing**. A tmux address is a
position, and the host renumbers panes when one closes (`work/1.1`
becomes `work/1.0`), so the app knows the pane by the listing's
`pane_id`, with its host, from the moment it opens, and what it reads
is held under that key, never under an address: a pane opened at an
address another pane had before starts blank, not with the other's
rows. After every listing (ten seconds, on every event, and at once
when a read answers `not found` while the listing still names the
pane there) the page **follows** its pane to its new address: the
title stays, the state shows the new place, what was read at the old
address is dropped, and the body is blank with `reading…` until the
pane's own rows arrive at the new address. That blank is the glasses'
form of the web's CRT warm-up (an animation would be several text
upgrades over Bluetooth for a box the wearer glances at). When the
listing no longer has the pane while its host is there, the page and
every page over it (the answers, a confirmation, the voice pages, the
mail) close with a word in the hint, `build is gone`, and the page
under them comes back: the columns the pane was opened from, or the
list. A pane whose host is away stays, and the state says `host
offline`, as before. Every write confirmed on the glasses, an answer,
a mail, Later, Close pane, + pane, goes to the address the latest
listing gives the pane, so a confirmation taken after a renumber
reaches the pane, not its old address.

A read names its pane: the hub answers every read, `200` or `304`,
and every input's echo, with `Muxway-Pane`, the id of the pane that
answered. The page checks it against the pane it holds; when another
pane answers (the host renumbered since the listing, and another pane
sits at the address now), nothing of those rows is drawn or kept, and
the listing is asked for at once, so the page follows its pane within a
second. A hub without the header is read as before.

```mermaid
sequenceDiagram
    participant G as Glasses app
    participant H as Hub
    G->>H: GET /v1/panes/alice-laptop/work/0.1 (text)
    H-->>G: 200, rows, Muxway-Pane: %7
    G->>G: the page holds %3: nothing taken
    G->>H: GET /v1/panes (at once)
    H-->>G: work/0.0 is %3
    G->>G: follow to work/0.0, blank until its own rows
```

## New panes

**+ pane** is the pane page's menu entry above, not a row of the list
as on the web: the list orders a host's panes by need, so a window's
panes are not neighbours, and a row per window would cost the rows the
glasses do not have; the pane page knows its window.

**Where it starts.** On a host that says a split may name a place
(`hosts[].cwd`, `hosts[].home`), *+ pane* first asks where, on one page
of rows, seven at most:

```
here · f /home/alice/src/muxway
d /home/alice/src/app
l /srv/www
~ home
a pane beside build starts where? · ● pick · ×× back
```

- **here** first: where the pane being split stands, with its
  directory when the client was told it and `here · where it stands`
  when it was not. The hub splits from the window's active pane, which
  need not be the pane on the glass: where the host takes a directory
  and the pane's is known, the split names it (`dir`), so the new pane
  starts where the row says. Without one it sends nothing, which is
  how *+ pane* always worked: the pane starts where the split's source
  stands.
- **the host's other directories**, on a host that lists `cwd`: the
  directories of that host's panes the token may type into (the only
  ones whose directory the listing gives), newest `activity` first,
  each once, **five at most**, each drawn as a folder is on the glass:
  the letter, then the path, from its tail when it is long (`d
  …/src/app`). The directories are the host's, not the window's.
- **`~ home`** last, on a host that lists `home`: the home directory
  of the host's user, a word and never a path; the client is not told
  where it is.

A host with neither flag, or with `cwd` and nothing but *here* to
offer, is asked nothing. The glasses keep no list of last picks: the
listing's directories are what this page has room for.

**What it begins with.** Where the host lists starters (`hosts[].start`
and at least one word in `hosts[].starters`, the AI CLIs its agent
found installed), a second page asks: `shell`, then the installed ones
by name (*Claude*, *Codex*, *Antigravity*, *Gemini*, *Copilot*,
*OpenCode*); the choice made last since the app started stands first
(kept in memory, nowhere else). The host's agent makes the pane with
the host's shell and types the starter's word and `Enter` itself:
nothing the glasses wrote reaches the pane.

**The confirmation** names the pick, in the hint, with Cancel first:
`start Claude in …/src/app, beside build?`, `one more pane in ~ home,
beside build?`, `one more pane here, beside build?`; on a host that
was asked nothing it reads as it always has, `one more pane beside
build?`. A double tap on the start page goes back to the where page,
on the where page to the pane; from the confirmation, to the pane.

```mermaid
sequenceDiagram
    participant G as Glasses app
    participant H as Hub
    participant A as Host agent
    Note over G: + pane · d …/src/app · Claude · Confirm
    G->>H: POST /v1/windows/alice-laptop/work/1/panes {"direction": "h", "dir": "/home/alice/src/app", "start": "claude"}
    H->>A: split {direction, path, start}
    A->>A: the path resolved under its preview roots, the pane made, claude and Enter typed
    A-->>H: the pane
    H-->>G: 201 {"pane": {…}}
    G->>G: the new pane opens
```

| The pick | In the body beside `direction` |
|---|---|
| *here* | `"dir": "<the open pane's directory>"` where the host lists `cwd` and the directory is known; else nothing |
| a directory | `"dir": "<the listing's path>"` |
| *home* | `"home": true` |
| *shell*, or no start page | nothing |
| an AI CLI | `"start": "<its word>"` |

`dir` and `home` are one pick and never go together. The host's flags
are read again at the send: a pick the host no longer offers is said,
`not offered there now`, and nothing is sent. The hub's refusal of a
directory outside the host's roots or a starter it does not list
(`400 bad_input`) reads `refused by the hub`, and nothing is made.

**No new session.** The glasses start panes and no sessions (the
owner, 2026-12-24: the list is too small a place for it). A host's line
carried `+ session` until then; the web, the phone and the feature
phone start them.

## Answers and confirmation

```
» yes
» no
» "run the tests again"
» Say it
Enter
y, Enter
n, Enter
1 · Claude Code's first choice
2 · second choice
3 · third choice
Esc
Ctrl-C
→ keys
→ commands: Claude Code's
answer build · ▽ choose · ● pick · ×× back
```

When a process in the pane asked a **question with fixed answers**
(`muxway ask` on the host; the listing and the event carry its
`choices`), the choices lead the list, `» yes`, `» no`. Picking one opens
the confirmation (`answer yes to build?`); Confirm posts the choice to
`POST /v1/panes/{address}/answer`, which hands it to the process that
asked and types nothing into the pane. The hub refuses a choice it did
not offer (`not one of the choices`) and a question that has been
answered or has ended (`no question there now`); the words flash on the
pane like every result. The choices are the ones the pane had when the
answers opened.

When Claude Code suggests what to say next, its input box holds the
suggestion, and on a pane the hub says runs `claude` the list opens with
it in quotes: picking it sends that text and `Enter`. It is taken from
the pane when the answers open, and the confirmation sends exactly that.
When the hub has a transcriber the next row is **» Say it**, which leads
to the [spoken reply](spoken-replies.md) pages.

Then the eight answers used most, in this order: `Enter`, `y, Enter`,
`n, Enter`, `1 · Claude Code's first choice`, `2`, `3`, `Esc`, `Ctrl-C`.
`y, Enter` and `n, Enter` send the letter and then `Enter`; `1`, `2` and
`3` send the digit alone, which is how Claude Code takes a choice on a
question or a permission prompt; the rest are the protocol's keys
(`Enter`, `Escape`, `C-c`). The OS list holds twenty rows, and eight
choices, the suggestion, Say it and the eight are nineteen, so two rows
open lists of their own:

- **→ keys**: the console keys, `Up`, `Down`, `Left`, `Right`,
  `PageUp`, `PageDown`, `Home`, `End`, `Tab`, `Shift-Tab`, `Enter`,
  `Esc`, the protocol's names; the six in the middle only on a host
  whose agent takes the key grammar (`hosts[].keys` is 2).
- **→ commands**: the command row as rows, for the program the hub
  names in the listing's `command` and never from a title: Claude
  Code's slash commands (`claude`), Codex's (`codex`), Antigravity's
  (`agy`), a shell's starters (`bash`, `zsh`, `fish`, `sh` and their
  kind), from the core's lists in their order, twenty at most, the
  ones that only fill the line and wait for more (`/rename`,
  `/mention`, a goal) left out, since the glasses type no rest. The
  row is absent for any other program. A command is sent as its text
  and `Enter`, two requests, as `y, Enter` is.

Each key and command is confirmed as every answer (`send PageUp to
build?`, `send /compact to build?`). Free text beyond the suggestion
comes from the [phone pane](phone-pane.md) or your voice.

A tap on a fixed answer opens the confirmation, a two-row list with
**Cancel** first and highlighted, **Confirm** second, the question in the
hint (`send y, Enter to build?`). Confirm posts to
`POST /v1/panes/{address}/input?read=1`, one request per piece, goes
back to the pane and flashes the result over the screen the last
piece's answer brought ([the echo](#the-pane); a `204` from an older
hub, and the pane is read at once instead). A double tap on
either page goes back without sending. The same two rows ask before
anything else the glasses do to a host: a mail, a pane closed, a pane
started.

The suggestion's confirmation is the page the [spoken
reply](spoken-replies.md) uses: `send this to build?` over the whole
text in a box, a tap sends it and `Enter`, a double tap goes back. A
suggestion too long for that box is not offered.

```
send this to build?
┌────────────────────────────────────────────┐
│ run the tests again                        │
└────────────────────────────────────────────┘
● send + Enter · ×× back
```

## When the glasses refuse a page

The firmware refuses a page it does not like without a word: nothing is
drawn and no reason is given. Rather than send the same page for ever,
the app gives something up with each retry until the glasses take one —
the menu labels cut short, then no menu, then the body alone without
its title and rule, then one line naming where the wearer is. Every
shape keeps the hint (on the pane page its last row), and keeps
the corner that takes them, so a tap still lands where it should.

What this looks like when it happens: the menu stops opening on `≡`, or
the pane's title goes, or the page thins to one line. What it no longer
looks like is the fault it replaces — a pane that would not open, a tap
that seemed to skip a page, a first double tap that did nothing.

The shape the glasses take is how every page goes out until the app is
started again, so the display does not flicker between shapes. The
phone's log says which shape it settled on, and the trace switch adds
everything the refused page carried: its size, every container with its
box and its bytes, and every menu entry. That is what to send when a
page is refused; the device itself says nothing.

## Security considerations

- The glasses send only the answers above, each after a confirmation, or
  a transcript read back first; a mis-tap cannot send `Ctrl-C` to a
  running build. Keys are the protocol's names.
- A choice is a write with the rules of input: the hub checks the write
  grant and the pane's mark, and the host's agent checks the choice
  against the list it gave, so the glasses can send the asking process
  nothing it did not offer. The choices themselves are checked on
  arrival (two to eight, each 1 to 40 characters, no control characters,
  no `|`, distinct) and dropped as a whole otherwise, so a hostile hub
  cannot put a row on the page that the firmware refuses or that hides
  what it does. The glasses offer them only on a pane the hub lists as
  writable; a proxy that lies about that earns a `403 read only`.
- The inbox shows what the token may read, as the pane list does, and
  is read with the same bearer header and caps.
- The desk is read, never written: no request but `GET` ever goes to
  `/v1/desk` (S67). The hub answers only the panes the token may read;
  the app takes the first four addresses that pass the grammar and
  names the row by a pane of the *listing* the desk points at, never
  by a string of the desk's, so a hostile desk of a thousand panes or
  of junk is a row naming a listed pane, or `nothing to open`, and
  opens nothing else. The log keeps the view and the count, not the
  addresses.
- The suggestion is the pane's own text sent back to the same pane, only
  when the wearer picks it and confirms it on a page that shows every
  word: what is shown is what is sent, with no cut in between, and a text
  that would not fit (200 bytes) is not offered. It is offered only on a
  pane the hub names `claude`; two rules in a shell's output are not a
  box (see [lenses](lenses.md)). Control characters are removed before it
  is shown or sent, and the log keeps its size, not its words. The hub
  checks the write grant as for every answer.
- Whether a pane may be written to comes from the hub's `mode`; a title
  cannot forge it, and a hub or proxy that lies about the mode gains a
  refused request (`403 read only`). A read-only pane offers no
  suggestion and no commands, and its menu has no Later, Close pane or
  + pane; a proxy that lies about the mode or the host's flags earns
  the refusal in words (S60, S62).
- The commands are the app's fixed strings, chosen by the hub's
  `command`: a title with a forged spark names no commands (S63). The
  keys are the grammar's names.
- The glasses start no session: nothing on them reaches `POST
  /v1/hosts/{host}/sessions`.
- A close and a split each pass Cancel / Confirm and the
  hub's write grant, pane mark and host flags; the hub's one creation
  or close per two seconds reads `locked out, wait`.
- Where a new pane starts and what it begins with are **picked, never
  written**: a directory the listing named, the word home, or one of
  the protocol's six starter words that the host also lists. Nothing
  said or typed reaches the split. A directory is offered and sent only
  when it has the shape the hub asks of a `dir` (absolute, no empty,
  `.` or `..` segment, no control character, 1024 bytes at most), each
  field only to a host that lists its flag, and the host resolves the
  path under its own preview roots. A proxy that claims the flags,
  lists starters that are no words and names directories the host
  never gave gets one row for the one real word, and the pick it
  tempted earns the hub's `400`: no pane is made (S79).
- A pane's directory is **text**: hashed for its letter, drawn from
  its tail, never opened or completed, and it orders nothing. It is
  kept as the listing gave it or not at all: a `cwd` with a control
  character, an empty segment or more than 1024 bytes is no directory,
  so no letter, no folder and no row on the where page (S50). The hub
  gives `cwd` only for a pane the token may write, so a reader's list
  has no letters and no folders (S51). The log
  names a split's place by its kind (`dir`, `home`) and the starter by
  its word, never a path.
- The host lines come from the hosts call and the listing, never from
  a title; a host the hosts call did not name is drawn from its panes.
- Rows are clamped by pixels before they reach the firmware, so a
  hostile title cannot reject the page; the mark and the selection's
  box come from the listing's fields and the wearer's gestures, never
  from the title; a listing of hundreds of panes is nine rows and a
  cursor.
- The selection is a list of pane keys (the host and the listing's
  `pane_id`, or the address for a hub without ids), held in memory
  only and pruned to every listing; a hostile listing cannot select
  anything.
- The pane page, the columns and every write know the pane by that
  key: what is read is held under it, never under an address, so a
  pane opened where another pane was never starts with the other's
  rows, and an answer confirmed after the host renumbered reaches the
  pane where the latest listing has it (S66). Every read names the
  pane that answered (`Muxway-Pane`), and rows named as another pane's
  are never drawn under a pane's title, whatever the hub or anything
  between answers (S72); a read without the header is taken as before,
  so a hub that drops it can only make the app show as much as it did.
  An input's echo is a read's answer and is treated as one: capped,
  decoded, cleaned and checked against the pane's id the same way, so a
  forged echo is never drawn under the pane's title either (S73).
- Pictures are drawn by the app from numbers it computed; nothing from
  the network is read as an image. The only one left is the loudness
  graph while listening.
- The hint and the state never carry the token or an error body, only
  words.
