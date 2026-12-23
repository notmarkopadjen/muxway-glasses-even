# Feature: the pane list is not grouped by directory, every row says its own

> Status: planned and implemented on 2026-12-23 on one branch. The
> owner decided the rule in the core on 2026-12-22
> ([muxway#511](https://github.com/notmarkopadjen/muxway/pull/511)),
> wrote it up for this client as
> [#125](https://github.com/notmarkopadjen/muxway-glasses-even/issues/125)
> and gave the go-ahead for it on 2026-12-23; the plan is reviewed in
> the pull request.

## 1. Goal

The core's `docs/ui-guideline.md` §1.3 (*directory*) now reads: **the
list is not grouped by directory: every row says its own.** Inside a
host the rows stand in the order they have; there are no directory
headings and no last group for the panes without a directory. This
client gathered its list by project in
[#113](https://github.com/notmarkopadjen/muxway-glasses-even/issues/113)
(2026-12-05). That gathering goes; the rest of #113 stays.

## 2. Design

One call is removed. `listLayout` handed each host's panes to
`byProject`, which moved the rows of one directory together and the
panes without one to the end. It now takes the host's panes as the
model has them: those that need you first, the parked ones last, by
address between, a talk group kept together, as before #113.

What a row says is unchanged, and is how this screen says the
directory in a row of 63 bytes:

- the directory's **mark** first, the letter `a`…`l` (the guideline's
  monochrome form of the colour);
- the **folder** after the name, `review · /muxway · …`, which the
  guideline's *folder* element gives the glasses in place of the web's
  path column. No column is added: the screen has no room for one.

```mermaid
flowchart LR
    L[listing: panes of a host] --> S[sorted: need first, parked last, by address, talk groups together]
    S --> R[one row per pane: letter, mark, name, folder, status, state]
    S -. removed .-> G[gathered by directory, none last]
```

Before and after, one host, panes `0.0` (no directory), `1.0` in
`/home/alice/src/muxway`, `2.0` in `/home/alice/src/app`, `3.0` in
`/home/alice/src/muxway`:

```
before                                after
  f ◌ bash · one · /muxway · quiet      ◌ bash · test-pane · quiet
  f ◌ bash · three · /muxway · quiet    f ◌ bash · one · /muxway · quiet
  d ◌ bash · two · /app · quiet         d ◌ bash · two · /app · quiet
  ◌ bash · test-pane · quiet            f ◌ bash · three · /muxway · quiet
```

Not on every row, and left so (said on the issue, as it asks):

- a pane the listing gives no directory for (a reader's, or one an
  older agent keeps back) has neither letter nor folder: the client was
  told nothing to say;
- a row too long for its width drops the folder and keeps the letter
  (the rule of 2026-11-04, F43).

## 3. API and protocol changes

None. The same listing is read; `GET /v1/colours` is still never asked.

## 4. Security analysis

Nothing new is read, sent or stored. A directory is still text, hashed
for its letter and drawn from its tail; it no longer orders anything,
so a hostile `cwd` from a hub can no longer move a row either. A reader
is given no `cwd` and sees no letter and no folder (S51). Nothing is
logged that was not.

## 5. Privacy check

Fixtures use `alice-laptop`, `bob-desktop`, `/home/alice/src/…` and the
suite's throwaway directories. No real host, path, person or secret is
in the code, the docs, the tests or the commits.

## 6. Test plan

| # | Test | Kind | Expected |
|---|------|------|----------|
| S50 | (existing) hostile `cwd` from the proxy | e2e-security | rows within the budget, no control byte, the page accepted; the order is the addresses' |
| S51 | (existing) a reader under a preview root | e2e-security | no `cwd` from the hub, no letter, no folder |
| S79 | (existing) a proxy that names directories the host never gave | e2e-security | as before; the row keeps its letter and folder |
| unit | the list is not grouped by directory | unit | two hosts, two directories interleaved with a pane without one: the model's order kept, the same letter and folder on the rows of one directory, none on the pane without, one row per pane and no heading; need still leads; a reader's list as it was |
| F73 | The list is not grouped by directory | UI | rows in the listing's order: the pane without a directory first and unmarked, the two panes of one directory apart behind one letter and folder, the other between them; a host line and four rows, nothing else; the pane page's state leads with the letter. Screens: `list-directories`, `pane-letter`, `phone-mark-phone` |
| F43 | (existing) a named pane, its folder | UI | the pane with a directory stands second, by its address; the folder leaves a row with no room and comes back |
| F75 | (existing) + pane asks where and what | UI | the first pane with a directory is the second row |

## 7. Documentation

- `docs/features/screens.md`: *By project* becomes *Every row says its
  directory*; the list's sample; the security notes.
- `README.md`, `docs/store-listing.md` (changelog), `docs/releases.md`:
  version 0.9.11.

## 8. Implementation steps

1. `byProject` out of `src/views.ts` and `listLayout`; the unit test
   and F73, F43, F75 for the order; the feature page and README.
2. Version 0.9.11 with the listing's changelog and the releases row.
3. This plan's review and the recorded run.

---

## Review (after implementation)

- [x] Diff matches the plan, deviations explained here
- [x] Security rules (AGENTS.md section 2) hold
- [x] Privacy check passed: `scripts/prepush-check.sh` clean and diff read
- [x] Docs and diagrams updated

Deviations and what is left as it was:

- **The order is this client's own**, not strictly the listing's: need
  first, parked last, by address between, a talk group together, as it
  was before #113. The issue asks that no directory orders a row, and
  none does.
- **The letter and the folder are not on every row**: none for a pane
  the listing gives no directory for, and no folder on a row too long
  for it. Said on #125, as it asks, and not changed.
- **Version 0.9.11** was chosen from `docs/releases.md`; the portal was
  not read and nothing was packed or uploaded.

## Test run

Local, against core `main` at `d2e0e6b`, in the simulator: 197 tests,
0 failed (124 of them unit tests), run `20261223-122745-e2011a6`,
recorded as
[#126](https://github.com/notmarkopadjen/muxway-glasses-even/issues/126).
Nothing was run on real glasses.
