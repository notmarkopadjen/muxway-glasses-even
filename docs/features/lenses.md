# Lenses

Every muxway client names the AI harness in a pane the same way, from
the pane's command and its title: *Claude* (`claude`, or a spark leading
the title), *Codex* (`codex`), *Gemini* (`gemini`), *Antigravity*
(`agy`), *OpenCode* (`opencode`), *Copilot* (`copilot`), *aider*,
*goose*, *Amp* (`amp`) and *Cursor* (`cursor-agent`); Gemini,
Antigravity and Copilot also by their name in the title when the command
is an interpreter (`node`, `bun`, `deno`, `python`, `python3`, `uv`). The
name is the pane's, with what the harness says about itself as its
status (`★ Codex · build · asks a question`, `◐ Claude · fixing the
build · working`; for a pane its owner named, after the name and before
the codename, `★ review · Claude · build · asks a question`), and the
word *working* applies to any of them and to no other program. A
harness is **working** from its last `working` event until its next
event; and a pane the glasses have open (the pane page, the columns)
also while its rows change: a read that differs from the one before it
makes it working for ten seconds, the guideline's rule as the web keeps
it. The listing's `activity` is not asked: it is the last output of the
pane's whole window, so one busy pane made every pane beside it work
(the owner's glasses, 2026-12-24). **Quiet**
otherwise, with the age of its window's last output (`quiet 4m`; nothing
in its first ten seconds), and with the
check `√` in place of `◌` while the listing says its turn ended
(`done_at`; see [a turn that ended](notifications.md#a-turn-that-ended)). An
`idle` notice while an open pane's rows still change counts as working,
not waiting, and draws no banner (see [notifications](notifications.md));
on start the recent events are read, so a pane that was working is
working at once. What the glasses did themselves is no change: the
pane's first read (and the first after a pause), the echo of an input,
and any read within two seconds of one. A working pane is plain, as on every client since
2026-11-02, its mark the half circle `◐` `◑` turned once a second in
place of the ring, which the firmware font does not draw. The glasses
draw no mark for a harness beyond the name: a row has 63 bytes and the
font drops glyphs it lacks without a trace. A shell or any other
program says `active` while its window moves and `quiet` with the age after.

```mermaid
stateDiagram-v2
    [*] --> Quiet
    Quiet --> Working: a working event, or an open pane's rows changed
    Working --> Quiet: a later event that is no working one, and 10 s without a change
    Quiet --> Waiting: a notification
    Working --> Waiting: a question, a permission, done, or idle once an open pane's rows are still
    Waiting --> Quiet: cleared by a working event or an answer
    Waiting --> Ended: a key into the pane clears the notice, done_at stays
    Ended --> Working: the harness works again
```

*Ended* is quiet with the check kept: `√ Claude · quiet 4m`. It is a
harness's state only; a shell with a `done_at` is drawn as any shell.

Only one lens reshapes a screen, Claude Code's.

## The Claude Code lens

The Claude Code lens of the Java ME client, ported to the glasses: it
reshapes the rows of a pane that runs Claude Code so that only the
conversation is on the screen. A terminal that is eight lines tall would
otherwise show nothing but Claude's chrome.

Claude Code draws, from the bottom of the terminal up:

```
● pong                                                             transcript
✻ Crunched for 58s · done 8:36 AM                                  summary of the turn
                                                                   blank rows
                           ↓ Update installed · Restart to apply   notice, right-aligned
─────────────────────────────────────────────────── demo ─         rule, with the session name
❯ say only the word pong, nothing else                             input box
────────────────────────────────────────────────────────────────   rule
  ⏵⏵ auto mode on (shift+tab to cycle) · ← 5 agents                footer
```

The lens:

- finds the last two **rules**: rows of `─`, `━` or `═` (three or more)
  or of twenty or more `-` or `=` once the hub spelt them in Latin-1. The
  bottom one is clean; the top one may carry the session name, text up
  to half as long as the line. Rules are never shown;
- hides the **footer** (everything after the bottom rule), the
  **notices** (blank rows and rows starting with eight spaces right above
  the top rule) and the **summary** (the one row above those that starts
  with a spinner mark and names a duration such as `58s` or `5m 27s`);
- hides the **input box**. On a pane the hub says runs `claude`, when it
  holds more than the prompt mark or Claude's own hint (`Try "..."`),
  that is Claude's suggestion of what to say next, and it becomes the
  **first answer** on the answers page ([screens](screens.md)): the text
  in quotes, which sends it and `Enter` after a confirmation that shows
  every word. The body keeps the whole height;
- drops the **blank rows** between the transcript and the chrome.

On a pane whose program is `claude` (the list's command column) the lens
is forced: it does the same when it finds the rules and guesses when it
does not (the last row among the final eight that starts with `❯` or
`> ` is the box). On other programs it applies only when it finds the
two rules, else the rows are shown as they are, so a plain shell never
loses a row. It never offers a suggestion there: only a pane the hub
names `claude` has a box.

**Reveal all** in the menu shows everything in place, without the rules
or the blank rows; **Lens on** hides it again. The phone pane's **Claude
Code lens** switch turns the lens off for every pane.

```mermaid
flowchart LR
    subgraph terminal
        T[transcript] --> S[summary] --> E[blank rows] --> N[notice] --> R1[rule + name] --> B[input box] --> R2[rule] --> F[footer]
    end
    T --> body
    B -- "holds text" --> answer[first answer]
    S -. "reveal" .-> body
    N -. "reveal" .-> body
    B -. "reveal, empty" .-> body
    F -. "reveal" .-> body
```

## Text: Latin-1 by default

The firmware font drops glyphs it lacks without a trace, and Claude Code
draws with many it lacks (`❯ ✻ ⎿`). The app therefore asks the hub for
`charset=latin1`: the hub spells rules as `-`, the prompt as `>`, bullets
and spinner marks as `*`, and folds the letters Latin-1 lacks (the core's
text-mode page has the table). Every character that arrives is one the
font has. **Unicode** is a setting on the phone pane for those who prefer
the real glyphs and accept the gaps. The app decodes every answer by the
charset in its `Content-Type`, reads anything that is not well-formed
UTF-8 as Latin-1, and the lens understands both spellings.

## Security

A hub or proxy can craft rows that look like Claude Code's chrome:
thousands of rules, a 400-column rule, a footer after a fake rule, control
characters in the box. The lens runs over rows the app has already
stripped of control characters and capped at 256 KiB, and it can only
hide rows after the last rule, the empty box between the rules, the blank
and right-aligned rows above the top rule and one summary row above
those; forced, at most the rows after the last prompt row among the final
eight. Reveal all shows everything it hid. The worst a crafted screen
does is hide its own last rows until the wearer picks Reveal all.

What the box holds is offered as an answer only when the hub's listing
names the pane's program `claude`. Two rules are easy to come by in any
pane: a README, a log or `git log` can print them around a line of its
choosing, and a shell pane's "box" would be a command the wearer never
typed. The hub takes the program's name from tmux on the host, which a
pane's own output cannot change.

The wearer sees every word before it goes. The answers row shows the text
in quotes, cut to the row, and the confirmation is a page with the whole
text in a box; a box that would not fit that page whole (over 200 bytes
or more rows than it has) is not offered at all, so nothing can hide
behind a cut. Sent, the text goes back to the same pane, cleaned of
control characters, so a crafted box can type into its own program what
the program could have typed itself, and nothing more. The end-to-end
suite has these cases (S05, S08).
