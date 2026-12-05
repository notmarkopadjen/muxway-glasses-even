# The phone pane

The page the Even app shows on the phone while the app runs. It is the
only place a token is typed, and the way to send free text to a pane.
Amber on black by default, the guideline's tokens, monospace, box
frames: a terminal, as every muxway UI.
Setting the hub and the token here is the last step of the
[install](install.md), which has the flow as a diagram.

## Hub

| Field | Meaning |
|---|---|
| hub URL | `https://` required; `http://` only for `localhost`, `127.0.0.1` and `::1`; no user name, path, query or fragment |
| token | pasted once, then stored; the field is a password field, empty after saving, and says `stored` |
| follow every | seconds between reads of the open pane while following, 1 to 30, default 3 |
| lines | rows asked from the hub per read, 50 to 500, default 200 |
| text | Latin-1 (default: every glyph the font has) or Unicode |
| Claude Code lens | on by default; see [lenses](lenses.md) |
| Spoken replies | on by default; offered on the glasses when the hub has a transcriber; see [spoken replies](spoken-replies.md) |
| brief answers | on by default; a text sent to a pane that runs an AI CLI asks for a short answer; shown only while a host of the hub lists the flag (read by **test**, and by the glasses with every listing); see [brief answers](brief-answers.md) |
| theme | amber (the default, as on every client), green or paper: the core's tokens (`docs/ui-guideline.md` §1.5) for the phone pane; the glasses are four greys and have no theme. The select applies at once; save keeps it |
| trace | off by default; on, the log keeps what the app did with every gesture and timer (below), four hundred lines instead of forty. Saved with the rest; takes effect on save |

**save & test** checks the URL and the token, stores them and calls
`GET /v1/me`; the status line says how long the hub took, the token's
name and whether the hub has a transcriber, never the token. **test** repeats the call. **forget token**
deletes the token from the phone.

Settings are one JSON record under one key in the WebView's
`localStorage` and in the Even app's own key/value store, which survives
a wipe of the WebView's storage.

A page served from loopback (the simulator, the test harness) also takes
settings from its own URL (`?hub=…&token=…&every=…`), stores them and
strips them from the address. A packed or sideloaded app never does: the
status line says `settings in the URL are ignored here`.

## Reply

A text box for the pane that is open on the glasses; the line above it
names that pane, or says to open one first, and names the pane a mail
would go to (`mail to review`). The phone has the colour the glass
lacks, so the line leads with the two marks the glasses can only spell:
`▌` in the hue of the pane's directory, the entry of the core's table
(`docs/ui-guideline.md` §1.5) that the glasses draw as a letter, in the
dark set on amber and green and the paper set on paper; and `✓` in an
outlined chip, the ink's border and no ground, for a pane whose
[turn ended](notifications.md#a-turn-that-ended). A pane without a
directory, and one in any other state, has neither. **send ⏎** posts the text and then
`Enter`; **type only** posts the text alone. Control characters are
removed and the text is cut to 4096 bytes before it goes, since the hub
refuses both. The glasses flash `sent from the phone, Enter` in the head and
show the screen that came back with the input ([the echo](screens.md#the-pane),
`?read=1`); on a hub before it they read the pane at once. **mail** leaves the text for the pane's process
instead, never typed: the glasses show `mail this to review?` with the
first words and Cancel / Confirm, and Confirm posts it
([messages and mail](messages.md)). While the glasses ask for a new
session's name, **send ⏎** gives the name.

## Log

The last forty lines of what the app did: status codes, byte counts and
timings (`GET pane 304 0 chars 80 ms`, `event permission on build`),
what failed and in which words. Never a token, never pane content, never
an event's text.

With **trace** on, four hundred lines, and dimmer ones for what the app
did in between, which is what a lag or a refused page is chased with:

| line | meaning |
|---|---|
| `glasses: rebuild 5 containers · 1.4 KB · 280 ms · ok` (or `refused`), `glasses: create …`, `glasses: upgrade b0 · 212 B · 95 ms`, `glasses: picture c0 · 34 KB · 1200 ms · ok` | every call to the Even app's bridge: the JSON bytes handed to it and the time to its answer |
| `glasses: rebuild: menu changed`, `glasses: rebuild: the last one was refused`, `glasses: retry in 1000 ms` | why a page was rebuilt rather than upgraded in place (kind, items, blocks, charts or menu), and when a refused one is tried again |
| `view: list → pane build (2)`, `view: pane build → list (1) · back`, `… · home`, `… · settings saved` | every move between pages, with the stack's depth |
| `draw pane · 290 ms`, `draw answers (OS list) · 120 ms` | every redraw, from the request to the bridge's answer |
| `spin on`, `spin off`, `tick: 1 draw still in flight` | the working mark's once-a-second timer, and a tick that found the last draw unanswered |
| `wake`, `sleep`, `read now`, `read in 3 s`, `list now`, `list in 10 s`, `toast done on build`, `clear in 10 s` | the timers set and the events shown, by kind and pane name, never the text |

**copy** puts the whole log on the clipboard, oldest line first, and
says `copied 212 lines`; where the WebView has no clipboard API the
page's own copy command is used, and if that fails too the status says
to select the log by hand.

## Security considerations

- The token can type into a shell. It is stored on the phone, in the Even
  app's storage, readable by anyone with the unlocked phone and the app.
  A token per pair of glasses, scoped to the panes it needs, read-only
  unless answering is the point, short-lived, revoked when the phone or
  the glasses are lost.
- A refused token (`401`) is deleted at once and the glasses say so;
  nothing retries it, so the app cannot lock its own network out (ten
  failures in ten minutes lock an address for ten minutes).
- The URL rules keep the token off plain HTTP on the internet. The query
  path is loopback-only.
- The token is never shown after saving, never logged, never part of an
  error message, never in a URL.
