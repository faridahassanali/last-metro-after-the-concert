# 30-Night Simulation Study

## Study setup

- Seeds: 1 through 30.
- Policies: baseline, extra-gate, extra-train.
- Total runs: 90 (30 nights × 3 policies).
- Passengers: the same 180 generated passengers for all policies on each seed.
- The train interval is derived from that seed's initial baseline run.
- Every policy is completed using the application's completeService function.
- Seed 0 is excluded because it is a teaching fixture.

## Results

| Policy | Mean final time | Mean gate wait | Mean platform wait | Mean trains | Mean peak queue |
|---|---:|---:|---:|---:|---:|
| baseline | 3352.00 seconds | 106.80 seconds | 1480.41 seconds | 15.00 | 156.00 |
| extra-gate | 3352.00 seconds | 35.20 seconds | 1552.02 seconds | 15.00 | 156.13 |
| extra-train | 3122.00 seconds | 106.80 seconds | 1288.75 seconds | 15.00 | 144.03 |

## Paired time comparison against baseline

Time saved = baseline final boarding time − intervention final boarding time.

A positive value means the intervention finished faster. A negative value means it finished slower.

| Policy | Mean time saved | Range (min to max) | Wins | Ties | Losses |
|---|---:|---:|---:|---:|---:|
| extra-gate | 0.00 seconds | 0.00 seconds to 0.00 seconds | 0 | 30 | 0 |
| extra-train | 230.00 seconds | 230.00 seconds to 230.00 seconds | 30 | 0 | 0 |

## Interpretation notes

- All 90 runs completed with 180 passengers boarded and zero missed passengers.
- The paired comparison uses the same seed and passenger crowd for each baseline/intervention pair.
- Positive mean time saved indicates an average improvement over baseline.
- Wins, ties, and losses count the 30 paired nights separately.
- Waiting-time and queue results describe the completed service, not only the initial 600-second simulation window.

## Reproducibility

Run `node --experimental-strip-types scripts/run-study.mjs` from the repository root to regenerate the CSV and this summary.
