# Notifications

An AI coding agent in a pane tells muxway when it needs its owner: its
hooks run `muxway notify` on the host, or the host's watcher reads its
screen (see the core's notifications feature, which has hooks for Claude
Code, Codex, Gemini, Antigravity, Copilot and OpenCode). The glasses
show it, and when a process asked a question with fixed answers
(`muxway ask`), offer the answers.

```mermaid
sequenceDiagram
    participant CC as Claude Code in a pane
    participant H as Hub
    participant A as App
    A->>H: GET /v1/events?after=12&wait=25
    CC->>H: permission "Claude needs your permission to use Bash" (through the agent)
    H-->>A: {seq 13, alice-laptop/work/1.0, permission, Claude needs ...}
    A->>A: mark ★ on work/1.0, toast in the hint line, list read
    A->>H: GET /v1/events?after=13&wait=25
```

- While the app is in the foreground it keeps one **long poll** on
  `GET /v1/events` with `wait=25`, and starts the next as the last
  returns. The first call, without `after`, takes the hub's recent
  events for the cursor and for what was working: a pane whose last
  event among them said `working` is working before its next event, as
  the guideline has every client do on start; nothing among them draws
  a toast.
- An event of kind `question`, `permission`, `idle` or `done` sets the
  pane's **mark** (`★ √ ○`) in the list and the pane's title, shows a
  **toast** in the hint line for ten seconds, brightest (`★ build: Claude
  needs your permission to use Bash`), reads the list again, and reads the
  pane again when it is the open one. `working` clears the mark and
  gives the row the word *working*. An `idle` on an open pane whose rows
  still change draws no toast and shows working: Claude is at its prompt
  but its background tasks still print, so the pane is not waiting on
  you; the words follow once the rows are still ([lenses](lenses.md)).
  On the list an `idle` is an idle, with its toast: nothing there says
  the pane still prints.
- The pane page leads with the notice's text for a question or a
  permission, and the [inbox](screens.md#the-inbox) carries the text and
  a question's choices under every row.
- A `question` may carry **choices** (`"choices": ["yes", "no"]`, from
  `muxway ask`): the toast cannot be touched, but the pane's answers page
  leads with them, and a confirmed choice goes back through `POST
  /v1/panes/{address}/answer` ([screens](screens.md#answers-and-confirmation)).
- The pane's menu entry **Go to: *name*** opens the hub's inbox's first
  awake entry: the pane that has waited longest by the hub's clock, a
  question, a permission, idle or done alike, parked panes skipped. The
  inbox is read with every listing, so the entry is there before its
  page was ever opened.
- Attention and its choices also come with every pane list, so the marks
  are right after a restart, before any event.
- A message between panes, typed or mailed, is **not** a notification:
  no toast, no row in the inbox, no count in the hint. The list shows the
  panes that talk as one group and the unread mail after a pane's name
  ([screens](screens.md#the-pane-list-the-main-screen)).

Out of scope, each its own feature later: notifications while the app is
not open (an Even Hub app runs only while open), and sounds.

## A turn that ended

A notice looked at is not a turn answered. A harness that ended its
turn raises `done` (or `idle`, a question, a permission); a key typed
into the pane from any client clears that attention, and the harness
still waits for its owner. The host keeps when the turn ended and the
listing carries it as `done_at`, beside the attention or without it,
until the harness works again (the core's notifications feature, *A
turn that ended*).

The glasses draw it as one more state between waiting and quiet: a
**named harness** that neither waits nor works and whose listing
carries `done_at` keeps the check, `√`, where a pane with nothing
reported has `◌`.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> quiet: ◌ quiet 4m
    quiet --> working: ◐ ◑ working
    working --> waiting: √ done (or ○ idle, ★), listed first, a banner
    waiting --> ended: a key into the pane: √ quiet 4m
    ended --> working: the harness works again
    waiting --> working: an answer is submitted
```

| The listing says | The row |
|---|---|
| attention `done` (with or without `done_at`) | `√ Claude · /muxway · done`, among the waiting, in the inbox |
| `done_at`, no attention, a harness that is still | `√ Claude · /muxway · quiet 4m`, among the quiet |
| `done_at`, and the harness works (its event, or an open pane's rows change) | `◐ Claude · /muxway · working` |
| `done_at` on a parked pane | `zz Claude · /muxway · later` |
| `done_at` on a shell or any program that is no harness | `◌ bash · quiet 4m`, as before |
| no `done_at` (an agent before 2026-12-04) | `◌ Claude · /muxway · quiet 4m`, as before |

It calls for nothing: no banner, no row in the inbox, no count in the
hint, no place in the order, and *Go to* does not take it.

**The two checks are told apart by the word, not by the grey.** The
guideline has the waiting check in a filled chip and the quiet one in
an outlined chip; the owner's choice for the glass was the quiet one in
the dim grey. The list's rows are one text container, and a container
has one brightness ([screens](screens.md)); a dimmer mark would need a
container of its own, which is a different page for the firmware
whenever a turn ends. So the waiting pane says `done` and stands first,
and the quiet one says how long it has been still. The
[phone pane](phone-pane.md) has the room: its *to* line draws the
outlined chip.

## Later

**Later** is the owner's own mark on a pane, kept by the host's agent
and seen by every muxway client (the core's notifications feature): the
owner has looked, decided not now, and wants the pane out of the way
without losing it. The listing carries `"later": true` and `later_at`
on a parked pane, with whatever attention it has underneath.

```mermaid
stateDiagram-v2
    [*] --> Awake
    Awake --> Parked: Later in the pane's menu (a writer)
    Parked --> Awake: Wake in the menu
    Parked --> Awake: opened from the list, the inbox or the columns
    Parked --> Awake: an answer, text or a spoken reply (the host wakes it)
    Parked --> Parked: a notification arrives: the mark and the words, no toast
```

- A parked pane's mark is `zz` (the glasses' font has no moon) and its
  state word `later`, with the attention after it where there is one:
  `zz build · Claude · later · needs permission` (the pane page's state,
  with room for a few words, says `later · permission`). It sorts after every
  other pane in the list, and the [inbox](screens.md#the-inbox) lists
  it after every awake pane, counted with the rest in the `◆ inbox · n
  waiting` row.
- A notification on a parked pane sets the mark and the words and reads
  the list again, but draws **no toast**: the owner said later.
- The pane's menu offers **Later** on an awake pane and **Wake** on a
  parked one, `POST /v1/panes/{address}/later`, for a writable pane on
  a host whose agent parks (`hosts[].later`); a read-only pane and an
  older host have no entry. The state flashes `parked` or `woken`, or
  the hub's refusal in words. The inbox page's menu has the same entry
  for the entry under its cursor, and says the words in the hint.
- Opening a parked pane from the list, the inbox or the columns is the
  owner coming back: the app wakes it first, when it may. *Go to* skips
  parked panes.
- The name is not slanted: the Even Hub text container takes text and a
  grey, no font style, so, as the clients' guideline allows where the
  font has no italics, the mark alone says it.

## Security considerations

- The hub delivers only events for panes the token may read; the app
  cannot see more than it could list.
- Event text is sanitised by the hub and again here: control characters
  dropped, at most 200 characters, fitted to the line. A hostile hub's
  10 KiB line is one toast. Choices are taken only from a `question`,
  two to eight of them, each 1 to 40 clean characters without `|`,
  distinct; a list that breaks a rule is no list.
- The cursor is a number; anything else restarts the poll without one,
  after the wait of a failed poll (five seconds, doubling): an answer
  the app cannot read, a body over the 256 KiB cap or a garbled one,
  is asked again in five seconds, never at once, so a hub that answers
  that way is not asked two hundred times a second (S65).
- The recent events at start only set what is working: a hostile fifty
  of them with bad kinds, bad addresses and 4 KiB texts set nothing
  else and draw nothing (S64); fifty with 10 KiB texts are over the cap
  and set nothing at all (S65).
- A failed poll waits five seconds and doubles up to a minute; `401`
  forgets the token and stops.
- `done_at` is read as a number and compared with nothing but zero: a
  string, a negative number and a list are no time, and a time ahead of
  the clock counts as now (S78). Nothing is ever sent for it, and it
  cannot raise a banner or put a pane into the inbox, whatever a hub
  says.
