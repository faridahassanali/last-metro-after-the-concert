# Run and present Last Metro

## Live demo

Open https://faridahassanali.github.io/last-metro-after-the-concert/.

The three seed-42 services, deferred comparison and page reload were verified on the published application on 12 December 2026. Use docs/live-demo-script.md for the spoken explanation while operating the site.

## Install and run

Use Node.js 24 LTS. The reviewed development environment uses Node.js 24.10.0 and npm 11.6.1. Open a terminal in the repository root.

```powershell
npm ci
npm run dev
```

Open http://localhost:5180/. The development server uses a fixed port. If that port is occupied, stop the older server in its terminal with Ctrl+C and restart.

## Check the production build

```powershell
npm test
npm run build
npm run preview
```

Open the Local URL printed by the preview command, usually http://localhost:4173/. Keep this terminal running. The preview command serves the built dist directory for local rehearsal.

## Demonstrate the project

1. Start with night seed 42 and Original service.
2. Press End concert. Use 60x for a short presentation, or 12x to follow individual boarding events.
3. Pause to explain the two queues. Resume and let the full run finish.
4. Check that Boarded reaches 180, both queues reach zero and the final train leaves. Read the selected service result.
5. Select Extra gate, run it to completion, and explain how gate and platform waits change.
6. Select Extra train and run it to completion. The final comparison now appears for the same crowd.
7. Explain that the lowest final boarding time determines the fastest service. Equal times are a tie.
8. Apply a different seed to demonstrate a new crowd. Previous completion results are cleared.

Seed 0 is a three-passenger teaching example. Production seeds are integers 1 through 4294967295. Only complete playback records a service outcome. Moving the timeline to the end alone does not complete a service. Starting a replay removes that service's previous completed result until it finishes again.

## Rehearse on the presentation laptop

- Run all three services with one seed and check the comparison appears only after all three complete.
- Check pause, resume, reset, replay and speeds 1x, 4x, 12x and 60x.
- Check keyboard focus and timeline operation using Tab and arrow keys.
- Check reduced motion and readability at 1280 x 720.
- Check that a different seed clears the old comparison.
- Keep a local production build available. While its preview server runs, disconnect external internet, reload the page and repeat the demonstration.

The simulation and illustration run in the browser using bundled code and locally drawn graphics.

## Deploy with GitHub Pages

The repository's deploy workflow builds and tests the application, then publishes dist on pushes to main. Pull requests run the same checks without publishing.

One-time repository setup:

1. Open the repository's Settings, then Pages.
2. Under Build and deployment, select GitHub Actions as the Source.
3. Merge the release-preparation PR.
4. Open Actions and inspect the Deploy metro demo workflow. A successful deploy job supplies the actual published URL.
5. If Pages was enabled after the merge, run the workflow manually from main using Run workflow.

The hosted build uses the /last-metro-after-the-concert/ base path. Local development and ordinary builds retain their default root path. To rehearse the hosted asset paths locally, run:

```powershell
npm run build -- --base=/last-metro-after-the-concert/
npm run preview -- --base=/last-metro-after-the-concert/
```

Open the preview server's Local origin followed by /last-metro-after-the-concert/. Rebuild with npm run build to return to the ordinary local build.

After future deployments, repeat the three-service check on the published URL and verify a reload and a mobile viewport. The initial public deployment has passed those checks.

## Reference outcomes

For seed 42 in the current model, Original service and Extra gate each finish in 55m 52s. Extra train finishes in 52m 02s. All three board the same 180 passengers. These are elapsed durations from the concert ending. The station clock can pass midnight.

The timetable, capacities and demand are classroom assumptions. The initial engine run covers 600 simulated seconds. The application extends it at 230-second intervals until all passengers board. The final clock stops at the last boarding event and the departure animation continues for four real-time seconds.
