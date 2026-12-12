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

The checks in this table used a local preview of the production build. Public verification is recorded below.

## Presentation images

- docs/screenshots/station-crowd.png shows the seed-42 crowd at 23:42:40.
- docs/screenshots/service-comparison.png shows all three services completed for seed 42.

## Publication and live verification

Verified on 12 December 2026 at https://faridahassanali.github.io/last-metro-after-the-concert/ using the published application in Chrome.

- [x] GitHub Actions is enabled as the Pages source and deployment succeeded.
- [x] Original service completed naturally at 60x with 180 boarded in 55m 52s.
- [x] Extra gate completed naturally at 60x with 180 boarded in 55m 52s.
- [x] Extra train completed naturally at 60x with 180 boarded in 52m 02s.
- [x] Each completed service displayed its own outcome.
- [x] Comparison appeared after all three services completed for seed 42 and identified Extra train as fastest.
- [x] The published layout was inspected in the desktop browser and at a 375-pixel emulated width.
- [x] Reloading the published page returned it to seed 42, Ready, with zero completed services.
- [x] The verified demo URL is included in the proposed README update.

## Final rehearsal

- [ ] Rehearse the explanation and controls in the actual demonstration setting.
- [ ] Check the physical projector if one will be used.

Use docs/live-demo-script.md to explain the project while operating the website directly.

See docs/run-guide.md for the exact commands and demonstration sequence. The local build can be served during the presentation if external internet is unavailable. Statistical analysis and the shared submission report proceed in parallel with publication.
