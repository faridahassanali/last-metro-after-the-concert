# Release verification

Reviewed on 12 December 2026 against the integrated main source (6b15f1d89ec525851bbc03117fd8d5da65426ebf), with documentation and deployment preparation on top.

## Completed locally

| Check | Result |
| --- | --- |
| Clean dependency installation from lockfile | Passed with npm ci |
| Automated engine, completion, motion and integration tests | 31 tests passed |
| TypeScript and production bundle | Passed |
| Hosted repository base path | Built with /last-metro-after-the-concert/ |
| Browser load and reload at the hosted base path | Passed |
| Three services for seed 42 | All 180 board; isolated results; comparison after three completions |
| Another production seed and the teaching fixture | Passed |
| Replay invalidation and changed-seed reset | Passed |
| Keyboard controls and mobile viewport | Passed |
| Browser runtime exceptions | None observed |
| External asset independence | Passed local preview reload with external HTTPS requests blocked; no external asset requests observed |
| Revised guide rendering | Six pages rendered and visually inspected |

The browser checks used a local preview of the production build. They do not verify the eventual public deployment or a physical projector.

## Presentation images

- docs/screenshots/station-crowd.png shows the seed-42 crowd at 23:42:40.
- docs/screenshots/service-comparison.png shows all three services completed for seed 42.

## Pending publication and rehearsal

- [ ] Enable GitHub Actions as the Pages source in repository Settings.
- [ ] Merge the release-preparation PR and confirm the Deploy metro demo workflow succeeds.
- [ ] Open the actual published URL in a fresh browser tab and complete the three-service comparison.
- [ ] Check a live reload and mobile viewport.
- [ ] Add the verified demo URL to the README.
- [ ] Rehearse on the presentation laptop and physical projector.

See docs/run-guide.md for the exact commands and demonstration sequence. The local build can be served during the presentation if external internet is unavailable. Statistical analysis and the shared submission report proceed in parallel with publication.
