# Last Metro After the Concert

## 30-Night Simulation Study Report

**Study date:** 12 December 2026

## 1. Objective

This study evaluates three metro service policies for managing the passenger crowd after a concert:

- **Baseline:** The original service configuration.
- **Extra Gate:** An additional passenger processing gate.
- **Extra Train:** An additional scheduled train.

The main objective is to compare the time required for all passengers to board. The study also examines gate waiting time, platform waiting time, train count, and peak platform queue.

## 2. Experimental Design

The experiment uses 30 production seeds, from 1 to 30.

For every seed:
- The same 180 generated passengers are used across all three policies.
- Each policy is simulated independently.
- The train interval is derived from that seed's initial baseline run.
- The application's `completeService` function continues each run until all passengers have boarded.

This produces:

**30 seeds x 3 policies = 90 completed simulation runs.**

Seed 0 is excluded because it is a small teaching fixture rather than a production scenario.

## 3. Measurements

The study records the following measurements for each run:

- Final boarding time, in seconds.
- Number of passengers boarded.
- Number of trains used.
- Mean gate waiting time, in seconds.
- Mean platform waiting time, in seconds.
- Peak platform queue.
- Time saved compared with the baseline for the same seed.

Time saved is calculated as:

`Baseline final boarding time - Policy final boarding time`

A positive result indicates that the policy finished faster than the baseline. A zero result indicates a tie. A negative result indicates a slower completion time.

## 4. Results

### 4.1 Average Results Across 30 Nights

| Metric | Baseline | Extra Gate | Extra Train |
|---|---:|---:|---:|
| Mean final boarding time (sec) | 3352.00 | 3352.00 | 3122.00 |
| Mean gate wait (sec) | 106.80 | 35.20 | 106.80 |
| Mean platform wait (sec) | 1480.41 | 1552.02 | 1288.75 |
| Mean train count | 15.00 | 15.00 | 15.00 |
| Mean peak platform queue | 156.00 | 156.13 | 144.03 |

All 90 runs completed with all 180 passengers boarded and zero missed passengers.

### 4.2 Paired Comparison Against Baseline

| Policy | Mean time saved (sec) | Minimum (sec) | Maximum (sec) | Wins | Ties | Losses |
|---|---:|---:|---:|---:|---:|---:|
| Extra Gate | 0.00 | 0.00 | 0.00 | 0 | 30 | 0 |
| Extra Train | 230.00 | 230.00 | 230.00 | 30 | 0 | 0 |

The Extra Gate policy tied with the baseline on all 30 nights.

The Extra Train policy finished 230 seconds earlier than the baseline on every tested night.

## 5. Discussion

### 5.1 Extra Gate

The Extra Gate policy reduced mean gate waiting time from 106.80 seconds to 35.20 seconds, a reduction of approximately 67.0%.

However, mean platform waiting time increased from 1480.41 seconds to 1552.02 seconds. The final boarding time remained unchanged at 3352 seconds.

This indicates that improving passenger processing at the gates did not improve the overall service completion time in this model. The boarding and train schedule constraints remained important after passengers reached the platform.

### 5.2 Extra Train

The Extra Train policy reduced mean final boarding time from 3352 seconds to 3122 seconds.

This represents a reduction of 230 seconds, or approximately 6.9% of the baseline completion time.

It also reduced:
- Mean platform waiting time by approximately 12.9%.
- Mean peak platform queue from 156.00 to 144.03 passengers, a reduction of approximately 7.7%.

The policy was faster than the baseline in all 30 paired comparisons.

### 5.3 Overall Interpretation

The results show that the two interventions affect different stages of the passenger journey.

Adding a gate improves the gate-processing stage, but does not reduce the final boarding time in the tested scenarios.

Adding a train improves the overall boarding outcome by providing an earlier additional boarding opportunity in the model's timetable.

Therefore, Extra Train achieved the strongest overall result when the main objective was to reduce the time required for the complete crowd to board.

The mean train count was 15.00 for all policies after service completion. This shows that the total number of trains used alone does not explain the difference in completion time; their scheduled availability also matters.

## 6. Limitations

These findings describe the implemented simulation model and its assumptions. They should not be interpreted as guaranteed outcomes for a real metro station.

The experiment uses 30 deterministic seeds and one fixed passenger-generation method. Different passenger distributions, train capacities, dwell times, or timetable assumptions could produce different results.

The study evaluates the implemented policies and does not establish that the same improvements would occur under every real-world operating condition.

## 7. Conclusion

The 30-night experiment generated 90 completed runs, with 30 runs for each policy.

The Extra Gate policy substantially reduced mean gate waiting time but did not improve final boarding time.

The Extra Train policy reduced final boarding time by 230 seconds in every tested night and also reduced platform waiting time and peak platform queue.

Under the current simulation assumptions, Extra Train is the most effective policy for reducing the time needed to board the complete concert crowd.

## 8. Reproducibility and Files

The experiment can be regenerated from the repository root using:

`node --experimental-strip-types scripts/run-study.mjs`

Generated files:

- `docs/results/30-night-results.csv` - detailed data for all 90 runs.
- `docs/results/30-night-summary.md` - compact numerical summary.
- `docs/results/30-night-report.md` - full study report.

The experiment uses the existing simulation engine and the application's `completeService` implementation.
