
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { simulate } from "../src/engine/index.ts";
import {
  completeService,
  regularInterval,
} from "../src/ui/clearance.ts";

const policies = ["baseline", "extra-gate", "extra-train"];
const seeds = Array.from({ length: 30 }, (_, i) => i + 1);

const rows = [];
const paired = [];

function average(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function csvValue(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return `"${value.replaceAll('"', '""')}"`;
  return String(value);
}

for (const seed of seeds) {
  // Generate the baseline first and derive the shared train interval.
  const baselineInitial = simulate(seed, "baseline");
  const interval = regularInterval(baselineInitial);

  const initialRuns = {
    baseline: baselineInitial,
    "extra-gate": simulate(seed, "extra-gate"),
    "extra-train": simulate(seed, "extra-train"),
  };

  const finalRuns = Object.fromEntries(
    policies.map((policy) => [
      policy,
      completeService(initialRuns[policy], interval),
    ]),
  );

  const baseline = finalRuns.baseline;

  for (const policy of policies) {
    const run = finalRuns[policy];

    if (run.metrics.boarded !== 180 || run.metrics.missed !== 0) {
      throw new Error(
        `Seed ${seed}, ${policy}: expected all 180 passengers to board.`,
      );
    }

    if (run.passengers.length !== 180) {
      throw new Error(`Seed ${seed}, ${policy}: expected 180 passengers.`);
    }

    const timeSaved = baseline.end - run.end;

    rows.push({
      seed,
      policy,
      finalBoardingTimeSeconds: run.end,
      boardedCount: run.metrics.boarded,
      trainCount: run.trains.length,
      meanGateWaitSeconds: run.metrics.meanGateWait,
      meanPlatformWaitSeconds: run.metrics.meanPlatformWait,
      peakPlatformQueue: run.metrics.peakPlatform,
      timeSavedVsBaselineSeconds: timeSaved,
    });
  }

  for (const policy of ["extra-gate", "extra-train"]) {
    const saved = baseline.end - finalRuns[policy].end;
    paired.push({ seed, policy, saved });
  }
}

if (rows.length !== 90) {
  throw new Error(`Expected 90 runs, but generated ${rows.length}.`);
}

const outputDirectory = resolve("docs/results");
mkdirSync(outputDirectory, { recursive: true });

const columns = [
  "seed",
  "policy",
  "finalBoardingTimeSeconds",
  "boardedCount",
  "trainCount",
  "meanGateWaitSeconds",
  "meanPlatformWaitSeconds",
  "peakPlatformQueue",
  "timeSavedVsBaselineSeconds",
];

const csv = [
  columns.join(","),
  ...rows.map((row) =>
    columns.map((column) => csvValue(row[column])).join(","),
  ),
].join("\n");

writeFileSync(
  resolve(outputDirectory, "30-night-results.csv"),
  csv + "\n",
  "utf8",
);

const baselineRows = rows.filter((row) => row.policy === "baseline");

function policySummary(policy) {
  const policyRows = rows.filter((row) => row.policy === policy);
  const comparisons = paired.filter((item) => item.policy === policy);
  const savedValues = comparisons.map((item) => item.saved);

  return {
    policy,
    averageFinalTime: average(
      policyRows.map((row) => row.finalBoardingTimeSeconds),
    ),
    averageGateWait: average(
      policyRows.map((row) => row.meanGateWaitSeconds),
    ),
    averagePlatformWait: average(
      policyRows.map((row) => row.meanPlatformWaitSeconds),
    ),
    averageTrainCount: average(
      policyRows.map((row) => row.trainCount),
    ),
    averagePeakQueue: average(
      policyRows.map((row) => row.peakPlatformQueue),
    ),
    averageTimeSaved: average(savedValues),
    minimumTimeSaved: Math.min(...savedValues),
    maximumTimeSaved: Math.max(...savedValues),
    wins: savedValues.filter((value) => value > 0).length,
    ties: savedValues.filter((value) => value === 0).length,
    losses: savedValues.filter((value) => value < 0).length,
  };
}

const summaries = policies.map(policySummary);

function seconds(value) {
  return `${value.toFixed(2)} seconds`;
}

const summaryLines = [
  "# 30-Night Simulation Study",
  "",
  "## Study setup",
  "",
  "- Seeds: 1 through 30.",
  "- Policies: baseline, extra-gate, extra-train.",
  "- Total runs: 90 (30 nights × 3 policies).",
  "- Passengers: the same 180 generated passengers for all policies on each seed.",
  "- The train interval is derived from that seed's initial baseline run.",
  "- Every policy is completed using the application's completeService function.",
  "- Seed 0 is excluded because it is a teaching fixture.",
  "",
  "## Results",
  "",
  "| Policy | Mean final time | Mean gate wait | Mean platform wait | Mean trains | Mean peak queue |",
  "|---|---:|---:|---:|---:|---:|",
  ...summaries.map(
    (item) =>
      `| ${item.policy} | ${seconds(item.averageFinalTime)} | ${seconds(item.averageGateWait)} | ${seconds(item.averagePlatformWait)} | ${item.averageTrainCount.toFixed(2)} | ${item.averagePeakQueue.toFixed(2)} |`,
  ),
  "",
  "## Paired time comparison against baseline",
  "",
  "Time saved = baseline final boarding time − intervention final boarding time.",
  "",
  "A positive value means the intervention finished faster. A negative value means it finished slower.",
  "",
  "| Policy | Mean time saved | Range (min to max) | Wins | Ties | Losses |",
  "|---|---:|---:|---:|---:|---:|",
  ...summaries
    .filter((item) => item.policy !== "baseline")
    .map(
      (item) =>
        `| ${item.policy} | ${seconds(item.averageTimeSaved)} | ${seconds(item.minimumTimeSaved)} to ${seconds(item.maximumTimeSaved)} | ${item.wins} | ${item.ties} | ${item.losses} |`,
    ),
  "",
  "## Interpretation notes",
  "",
  "- All 90 runs completed with 180 passengers boarded and zero missed passengers.",
  "- The paired comparison uses the same seed and passenger crowd for each baseline/intervention pair.",
  "- Positive mean time saved indicates an average improvement over baseline.",
  "- Wins, ties, and losses count the 30 paired nights separately.",
  "- Waiting-time and queue results describe the completed service, not only the initial 600-second simulation window.",
  "",
  "## Reproducibility",
  "",
  "Run `node --experimental-strip-types scripts/run-study.mjs` from the repository root to regenerate the CSV and this summary.",
  "",
];

writeFileSync(
  resolve(outputDirectory, "30-night-summary.md"),
  summaryLines.join("\n"),
  "utf8",
);

console.log("30-night study completed successfully.");
console.log(`Runs generated: ${rows.length}`);
console.log("CSV: docs/results/30-night-results.csv");
console.log("Summary: docs/results/30-night-summary.md");

for (const item of summaries) {
  console.log(
    `${item.policy}: mean final time ${seconds(item.averageFinalTime)}`,
  );
}

for (const item of summaries.filter((s) => s.policy !== "baseline")) {
  console.log(
    `${item.policy} vs baseline: mean saved ${seconds(item.averageTimeSaved)}, wins ${item.wins}, ties ${item.ties}, losses ${item.losses}`,
  );
}
