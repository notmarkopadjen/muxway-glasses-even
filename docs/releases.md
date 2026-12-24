# Releases

The version in `app.json` (and `package.json` and the lockfile, which
must match it) is what the Even Hub portal reads from a `.ehpk`. **The
portal refuses a build whose version equals one it already holds**, and
it keeps every build ever uploaded, so a new build needs a version
greater than the greatest one there — not merely greater than the one
this repository last committed. Those two drift apart whenever a build
is packed without the bump being committed, which is how this file came
to exist.

So, before packing:

1. Read the portal's build list for the app and take the greatest
   version in it. **The portal is the source of truth**, this table only
   remembers what was last seen there.
2. Set that version plus one patch step in `app.json`, `package.json`
   and `package-lock.json`, and in the version row and changelog of
   [the store listing](store-listing.md).
3. Add a row below, in the same commit.
4. Pack (`scripts/pack.sh`), upload as a **beta** build, and only then
   tell the owner it is ready.

`scripts/check-listing.py` checks the shape of the version, never its
size: nothing here can be automated away until the portal can be asked
over an API.

| Version | Committed | Note |
|---|---|---|
| 0.5.1 — 0.9.0 | yes | one commit each, titled `Version <n>` |
| 0.9.1 — 0.9.8 | **no** | uploaded to the portal without a commit here; the greatest the portal held on 2026-12-01, which is why this build is 0.9.9 and not 0.9.1 |
| 0.9.9 | yes | the refused-page fix ([#104](https://github.com/notmarkopadjen/muxway-glasses-even/pull/104)): a page the glasses refuse is tried in simpler shapes until they take one |
| 0.9.10 | yes | brief answers, the list by project, a turn that ended, where a new pane starts ([#111](https://github.com/notmarkopadjen/muxway-glasses-even/issues/111), [#113](https://github.com/notmarkopadjen/muxway-glasses-even/issues/113), [#114](https://github.com/notmarkopadjen/muxway-glasses-even/issues/114), [#115](https://github.com/notmarkopadjen/muxway-glasses-even/issues/115)). Chosen from this table, whose greatest was 0.9.9: **the portal was not read** for it and nothing was packed or uploaded, so step 1 above is still to do before the pack |
| 0.9.11 | yes | the list no longer gathered by directory, every row saying its own ([#125](https://github.com/notmarkopadjen/muxway-glasses-even/issues/125)); its changelog also carries what 0.9.10 brought, which this table does not record as uploaded. Chosen from this table, whose greatest was 0.9.10: **the portal was not read** for it and nothing was packed or uploaded, so step 1 above is still to do before the pack |
| 0.9.12 | yes | the working mark from the harness's word or the rows read, never the window's activity; the pane page's last row is the pane's or the proposed reply; no session from the glasses (plan `2026-12-24-glance-truth`). Chosen from this table, whose greatest was 0.9.11: **the portal was not read** for it, so step 1 above is still to do before the pack |
