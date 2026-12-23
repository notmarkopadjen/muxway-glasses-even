# Store listing: muxway

Everything the Even Hub developer portal asks for, ready to paste.
Nothing here names a real host, person or key: the hub and the package
id are typed into the portal and into `scripts/pack.sh`.

## 1. Before you pack

| What | Where | Why |
|---|---|---|
| the `network` whitelist | `app.json` | the Even app lets the page reach only the hosts named here; `pack.sh` writes your hub's origin in, the committed file says `https://hub.example.com` |
| the `package_id` | `app.json` | the committed `com.example.muxway` is a placeholder; give `pack.sh` yours, and keep it from the first submission on, since a new id is a new app |

```sh
scripts/pack.sh https://<your hub> <your package id> muxway.ehpk
```

## 2. Manifest values

| Field | Value | Limit |
|---|---|---|
| `package_id` | yours, via `pack.sh` | reverse-domain, lowercase, three segments |
| `name` | `muxway` | 6 of 20 characters, no "Even" |
| `version` | `0.9.11` | greater than every build in the portal; see [releases](releases.md) | three-part semver |
| `edition` | `202601` | exact |
| `min_sdk_version` | `0.0.16` | the SDK the page is built against |
| `min_app_version` | `2.2.10` | stamped by `evenhub pack` |
| `entrypoint` | `index.html` | in `dist/` |
| `supported_languages` | `["en"]` | |

## 3. Listing copy

**Name**: `muxway`

**Tagline** (43 / 50 characters)

```
Your tmux panes, and a word back, on the G2
```

**Description** (1996 / 2000 characters)

```
muxway puts your tmux panes on the Even G2: see what is running on your machines, read the last lines of a pane, and answer it, without reaching for a laptop.

It is the glasses client of muxway (github.com/notmarkopadjen/muxway), an open, self-hosted service: a small agent next to each tmux server exposes only the panes you mark, a hub you run connects your devices to them, and every connection is authenticated and encrypted. The glasses talk to your hub and nothing else.

On the glasses, text from top to bottom, made for a glance:

- The pane list: a line per host, every pane your token may see, those that need you first, with a mark, the name, the program and a word: asks a question, needs permission, done, idle, working, later, or quiet and for how long. A tap opens a pane, a hold selects two or three for side by side.
- The inbox: every pane that waits, oldest first, with the notice's text and a question's choices; park one for later from there or from its menu.
- A pane: its last lines, following as they change, through a lens for Claude Code that keeps the conversation and hides the chrome; the menu moves on, mails the pane, lays its partner beside it, closes it or splits one more.
- Answers: a question's own choices, Claude Code's suggestion, Enter, y, n, 1 2 3, Esc, Ctrl-C, the keys and the program's commands, each confirmed. Or Say it: speak, read it back, send it.
- Messages and mail: what your agents said to each other, and a mail back, never typed into a pane.
- Notifications: when a pane needs you, a banner at the foot of whatever you are looking at.

Scroll moves, tap opens, hold starts a selection (on a pane, the menu), double tap goes back. The phone screen holds the hub address, the token, a few settings and a box for longer replies or a mail.

No account, no analytics, no server of ours: you point the app at your own muxway hub, and spoken replies go to the transcriber you configured on it. Source: github.com/notmarkopadjen/muxway-glasses-even
```

**Changelog** (0.9.11)

```
Every row of the pane list says its directory: it starts with the directory's letter, a to l, where the web client draws a colour, and carries the folder after the name. The list is not grouped by directory: the panes stay in their own order. A coding agent whose turn ended keeps its check after you have looked at the notice, without the word done, so you still see which ones are finished. + pane now asks where the new pane starts (here, another directory of that host, or home) and, where the host has AI CLIs installed, whether it begins with a shell or one of them. And a text you send to an AI CLI from the glasses asks for a brief answer, two or three sentences where that is enough; the setting is on the phone screen, on by default.
```

**Category**: Productivity (developer tools if offered)

**Links** (where the portal asks for a website, source or support):
`https://github.com/notmarkopadjen/muxway` for the project,
`https://github.com/notmarkopadjen/muxway-glasses-even` for this client
and its issues.

## 4. Permission justifications

The `desc` strings in `app.json`; both permissions are used.

- **network**: Reads the tmux panes your muxway token may see and sends
  the answers you confirm on the glasses to the hub you set on the
  phone.
- **g2-microphone**: Records what you say when you choose Say it on a
  pane, and sends that clip to your muxway hub for transcription.
  Recording starts only on that action and stops when you tap, cancel
  or leave.

## 5. Backend domains

- **Your muxway hub**: the one host in the whitelist, run by you. It
  terminates TLS, checks the bearer token, enforces the token's grants,
  answers CORS for the WebView, and forwards spoken clips to the
  transcriber you configured, if any.
- **No other outbound host**: no analytics, no CDN, no font or script
  fetched at run time.

## 6. Reviewer access

A reviewer without a hub sees an unconfigured app. Stand up a throwaway
hub with synthetic panes from the core repository's test tooling (a
tmux server with a few shells, an agent, the hub behind TLS at a host
you own, a token that reads and writes them, a transcriber if you want
Say it reviewed) and put in the notes:

```
Setup: open the app on the phone, enter
  hub URL:  https://<review host>
  token:    <review token>
then tap "save & test" and open the app on the glasses.
Gestures: scroll = move or page, tap = open or answer, hold = start selecting
(on a pane or the inbox, the menu), double tap = back (and out of the app from the pane list, confirmed).
The hub above serves synthetic panes only; no real machine is reachable through it.
```

Keep it up until the review clears.

## 7. Screenshots

From the simulator, 576 x 288, synthetic panes only. Most are taken
against a demo hub with made-up content (two hosts, a C# project under
test, a scripted Claude Code screen, a log), through the simulator's
automation API with the test build pointed at that hub. The lens and
the spoken replies come from the end-to-end run (`scripts/store-shots.sh`),
since the demo hub has no transcriber and its Claude Code screen is a
shell script, so the hub does not name the program `claude`.

| File | Shows | From |
|---|---|---|
| `store/shots/01-list.png` | the pane list under its host's line: a pane that needs permission and one that is done first, with their words | demo hub |
| `store/shots/02-selected.png` | two rows held, the open row under them | demo hub |
| `store/shots/03-split.png` | two panes side by side, the first marked | demo hub |
| `store/shots/04-pane.png` | a pane under its title, the permission's text first, the place beside the title | demo hub |
| `store/shots/05-lens.png` | Claude Code through the lens: the conversation, no chrome | end-to-end run |
| `store/shots/06-answers.png` | the answers, Claude Code's suggestion first, the keys and the commands behind two rows | end-to-end run |
| `store/shots/07-listening.png` | listening, with the graph of your voice | end-to-end run |
| `store/shots/08-heard.png` | the transcript read back in its box | end-to-end run |
| `store/shots/09-banner.png` | a notification banner at the foot of a pane | demo hub |
| `store/shots/10-phone.png` | the phone screen after save & test, amber | demo hub |
| `store/shots/11-answers-permission.png` | the answers to a permission prompt: Enter, y, n, Claude Code's 1 2 3 | demo hub |
| `store/shots/12-messages.png` | the messages page: who said what to whom | end-to-end run |
| `store/shots/13-mail.png` | a pane's mail, a received mail unread | end-to-end run |
| `store/shots/14-inbox.png` | the inbox with the notices' text and a question's choices | end-to-end run |

Pick `01`, `03`, `04`, `11`, `05`, `12`, `07`, `09` and `10` for the
listing, in that order: the list, the columns, a pane, its answers, the
lens, the messages, listening, a banner, the phone.

## 8. Icon

A terminal box with a prompt and a cursor, drawn from a pixel map by
`tools/icons.py` the way the portal validates an upload: 24 x 24, every
pixel either `#F4F4F4` at full opacity or fully transparent, no
anti-aliasing, strokes two pixels wide (every lit pixel in a 2 x 2
block). The portal's own pixel editor accepts the same drawing.

| File | Size | Format | Use |
|---|---|---|---|
| `public/icon.png` | 24 x 24 | RGBA, `#F4F4F4` on transparent | inside the package |
| `store/icon-24-foreground.png` | 24 x 24 | the same file | portal foreground |
| `store/icon-24-background.png` | 24 x 24 | RGBA, fully transparent | portal background; if the portal wants a non-empty one, draw it black in its editor |

## 9. QA self-check

| Check | Where it stands |
|---|---|
| no black screen on launch; setup explained | the list and the hint say `set the hub and token on the phone`; the phone pane explains the gestures |
| settings persist | `localStorage` and the Even app's store (`src/settings.ts`) |
| five-minute locked-phone test | on a beta install, by hand |
| root double tap exits | `shutDownPageContainer` from the pane list (`src/app.ts`, `back`) |
| responsive after two minutes idle | polling restarts on foreground enter and on any gesture |
| CORS on the backend | the hub answers preflights on the bearer-token endpoints (protocol v1) |
| no unused permission | network and the microphone are both used |
| content safety | panes are the operator's own terminals; nothing medical, financial or emergency |

## 10. Sources

- App Submission & QA Guidelines (hub.evenrealities.com/docs/reference/app-submission)
- Beta Testing (hub.evenrealities.com/docs/test/beta-testing)
