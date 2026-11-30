# Feature: a page the glasses refuse is never taken for shown

> Status: planned on 2026-11-27, awaiting the owner's approval.
> Reported from the device: the pane list shows, but a tap on a pane
> does not open it; a second tap opens the answers, "like I was already
> there"; the first double-tap back does nothing and the second returns
> to the list.

## 1. Goal

The firmware refuses a page without a word. `rebuildPageContainer`
answers `false`, the glasses keep the page they hold, and the app
carries on as if the new one were up: it redraws the same payload every
500 ms, then every 1, 2, 4 and 5 seconds, for as long as the wearer
stays on that view, and it aims every gesture at a page the wearer
cannot see.

That is the whole of the reported fault, and it explains both halves of
it. The pane page is refused, so the pane never appears. The app
believes it is on the pane page, so the next tap is the pane page's tap
(`● answer`), which builds the answers — a list page the device does
take — and the wearer sees the answers open out of nowhere. The first
back then pops the answers to the pane page, which is refused again and
changes nothing on the glass; the second back reaches the list, which
is taken. Four symptoms, one cause.

It has come back more than once. The device refused a rebuild carrying
a pane's eight lines (2026-11-06, fixed by `LIGHT_BYTES`: a heavy block
goes in as a space and its text follows as an upgrade); it refused a
page whose containers overlapped (2026-11-06, fixed by shortening the
rule to the catcher's corner); it refused a pane page with nine, eight
and seven menu entries (2026-11-09, unfixed). Every fix so far named
one suspected rule and closed it. The device keeps another.

Goal: stop guessing. A page that is refused is tried again in simpler
shapes until the device takes one, so the glasses always show the view
the app is on and every gesture lands where the wearer is looking; and
the trace says exactly what the refused page carried, so the next report
names the rule instead of guessing at it.

Out of scope: finding the firmware's rule (this change gathers the
evidence for it); how much the app reads from the hub, which is already
one pane at a time, on demand (section 9); the line-wrapping width,
whose own unfinished work sits on `refusal-trace`.

## 2. Design

`src/glasses.ts`, with a line of logging in `src/app.ts`. Nothing is
stored and nothing crosses the network.

### The ladder

A page is a shape. The whole page is the first shape; each one after it
gives something up:

| Shape | What it gives up |
|---|---|
| `whole` | nothing: the page as the view built it |
| `short` | the menu's labels cut to 20 bytes |
| `no-menu` | the menu; the hint says the menu is gone |
| `bare` | every block but the body, the hint and the catcher: no title, no state, no rule |
| `plain` | the body too: the hint and one short line naming the view |

`plain` is the shape of the first page the app ever draws, which the
device has always taken, so the ladder ends somewhere the wearer still
sees where they are and the gestures still line up.

### Climbing it

```mermaid
stateDiagram-v2
    [*] --> Draw
    Draw --> Shown: taken
    Draw --> Again: refused (1st, 2nd)
    Again --> Draw: the same shape, after the backoff
    Draw --> Simpler: refused (3rd and on)
    Simpler --> Draw: one shape down
    Shown --> [*]
```

The first two refusals retry the same shape, as today: the OS refuses a
rebuild while its own menu is on top, which is what happens when a menu
entry changes the page, and that clears within a second. From the third
refusal of the same page, each retry drops one shape. The shape the
device takes becomes the session's floor: every later page starts
there, so the app does not pay for the ladder again on every redraw.

The floor only falls, and it is forgotten when the app restarts. A
transient refusal that happens three times therefore costs the session
its menu, which is the price of never leaving the wearer on a page the
glasses do not hold. The log says, once, which shape the device took.

### A refused upgrade

`textContainerUpgrade` can be refused too, and the body's text is the
biggest thing the app sends. A refused upgrade is sent again with half
the lines, down to one; `last` records what was actually sent, so the
next apply of the page sends the rest rather than believing it is up.
Today a refused upgrade is not noticed at all and the block stays as it
was, blank, which is the other way a pane page shows no pane.

### What the app learns

`Glasses.show()` resolves with whether the glasses hold the page. The
app logs a page no shape could place. It needs nothing more: the ladder
guarantees that what the wearer sees is the view the app is on, which
is what keeps the gestures honest.

### The trace

A refused create or rebuild logs what the page carried: its JSON size,
every text container with its place, box and bytes of text, the list's
rows, the pictures, and every menu entry with its bytes. The device
says nothing, so these are the only words there are. The parts of this
already drafted on the unpushed `refusal-trace` branch are folded in;
that branch's wrapping-width work is left where it is.

## 3. Protocol and API changes

None. No call to the hub changes, and no page of the protocol is
touched.

## 4. Security analysis

- **What an attacker gains.** Nothing. The change is between the app
  and the glasses it is already paired with; no input is accepted, no
  grant is read, no call is made.
- **Authentication and authorisation.** Unchanged. A read-only token
  still sees a read-only pane page; dropping the menu removes actions,
  it never adds one.
- **Input across a trust boundary.** The only new input is the bridge's
  own `false` from `rebuildPageContainer` and `textContainerUpgrade`,
  read as a refusal and nothing else.
- **What is logged.** Sizes, boxes, container names and menu labels.
  Menu labels carry pane names, which is what the phone's log already
  holds on every line; block *text* is logged as a byte count, never as
  text. The log is the phone's own, shown in the app's pane and never
  sent anywhere. The trace stays behind the switch, off by default.
- **New dependencies.** None.

## 5. Privacy check

No host, person, service or secret in the code, the docs or the tests:
the unit tests drive a fake bridge with synthetic pages. A log from the
device carries the owner's own pane names and is never committed; a
test run records sizes and verdicts, not log text.

## 6. Test plan

| # | Test | Kind | Expected |
|---|------|------|----------|
| 1 | A fake bridge that refuses every page with a menu: the third refusal drops to `short`, the fourth to `no-menu`, which is taken | unit | the page is placed, the menu is gone, the floor is `no-menu` |
| 2 | The floor holds: the next page of another view goes out at `no-menu` without a refusal | unit | one call, no retry |
| 3 | A bridge that refuses twice and then takes the page | unit | the page is placed whole; the floor stays `whole` |
| 4 | A bridge that refuses everything | unit | the ladder ends at `plain`, the page is placed, `show()` resolves false only if `plain` is refused too |
| 5 | A refused upgrade halves its lines | unit | the block is sent again at half, then a quarter; `last` holds what was sent |
| 6 | A refused upgrade that never succeeds | unit | one line is tried, the block is left blank in `last`, the log says so |
| 7 | The refused page's trace names its containers, boxes, bytes and menu | unit | the line holds every container and no block text |
| 8 | The suite as it stands | unit + e2e | no regression; the simulator takes every page, so the ladder never runs there |
| 9 | On the device: the pane opens, the menu works, back returns to the list | by hand | the four reported symptoms are gone; the trace names the shape |

The simulator takes pages the glasses refuse, so tests 1 to 7 drive a
fake bridge and test 9 is the owner's, on the device, with the trace on.
There is no security test: the change crosses no trust boundary.

## 7. Documentation

- `docs/ARCHITECTURE.md`: the display's rules gain the ladder — a
  refused page is not retried for ever but simplified until it is taken.
- `docs/features/screens.md`: what the wearer sees when the device
  refuses a page (no menu, or a page naming the view).
- This plan, with its review and its run.

## 8. Implementation steps

1. The trace: `carried()` and the refused-upgrade log, folded in from
   `refusal-trace`.
2. `show()` resolves with whether the page was placed; `Glasses` keeps
   the shape it is drawing at.
3. The ladder: the shapes, the step-down from the third refusal, the
   session's floor, the log line naming the shape the device took.
4. The upgrade's halving.
5. The unit tests (1 to 7).
6. The docs.

## 9. The question behind the report: what the app loads

Asked with the report: can the app load from the server on every pane?
It already does. There is no bulk load of pane content: the listing
(`GET /v1/panes`) carries names and state, never screens, and a pane's
rows are read one pane at a time from `GET /v1/panes/{address}`, for
the pane that is open (and for each of the two or three columns while
they are open), every three seconds by the setting, with `If-None-Match`
so an unchanged pane costs a `304`. The read asks for the last 200 rows
by default, 50 to 500 by the setting.

So the content that is too much is not what comes from the hub but what
goes to the glasses in one page, which is what this plan is about. If
the device still refuses after it, the `lines` setting is the dial to
turn down first.

---

## Review (after implementation)

- [x] Diff matches the plan, no deviations
- [x] Security rules (AGENTS.md section 2) hold: nothing crosses a trust
      boundary but the bridge's own refusal, and a shape only ever takes
      actions away
- [x] Privacy check passed: `scripts/prepush-check.sh` clean and the
      diff read, commit headers included
- [x] Docs and diagrams updated: `docs/ARCHITECTURE.md` on the display
      rules and the ladder, `docs/features/screens.md` on what the
      wearer sees when a page is refused

Tests 1 to 8 of section 6 are unit tests against a fake bridge
(`tests/unit/glasses.test.ts`): 108 tests, all passing. Test 9 is the
owner's, on the device, with the trace switch on.

## Test run

[Run 20261127-121740-34907c3](https://github.com/notmarkopadjen/muxway-glasses-even/issues/103):
passed, 172 tests, 0 failed, against core `6cb3b51`. The simulator takes
pages the real glasses refuse, so the suite shows the ladder breaks
nothing; the fault itself is reproduced in the unit tests and verified
on the device by the owner.
