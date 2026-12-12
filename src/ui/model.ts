import type { Policy, Run, Simulate } from "../contract";
import baseline from "../../fixtures/baseline.json";
import extraGate from "../../fixtures/extra-gate.json";
import extraTrain from "../../fixtures/extra-train.json";

import concertBaseline from "../../fixtures/concert-42/baseline.json";
import concertGate from "../../fixtures/concert-42/extra-gate.json";
import concertTrain from "../../fixtures/concert-42/extra-train.json";

const concert = {
  baseline: concertBaseline,
  "extra-gate": concertGate,
  "extra-train": concertTrain,
};

export const policies: Policy[] = ["baseline", "extra-gate", "extra-train"];
export const names = {
  baseline: "Original service",
  "extra-gate": "Extra gate",
  "extra-train": "Extra train",
};
const fixtures = {
  baseline,
  "extra-gate": extraGate,
  "extra-train": extraTrain,
};
export const sample: Simulate = (seed, policy) => {
  if (seed === 42) return structuredClone(concert[policy]) as Run;
  if (seed !== 0) throw new RangeError("Available preview seeds are 0 and 42.");
  return structuredClone(fixtures[policy]) as Run;
};
export function counts(run: Run, t: number) {
  let gate = 0,
    platform = 0,
    boarded = 0;
  for (const p of run.passengers) {
    if (p.arrival > t) continue;
    if (p.start === null || t < p.start) gate++;
    if (
      p.platform !== null &&
      p.platform <= t &&
      (p.boarded === null || t < p.boarded)
    )
      platform++;
    if (p.boarded !== null && p.boarded <= t) boarded++;
  }
  return { gate, platform, boarded };
}
export const clock = (t: number) =>
  new Date((23 * 3600 + 40 * 60 + Math.floor(t)) * 1000)
    .toISOString()
    .slice(11, 19);
export function experiment(simulate: Simulate) {
  let gateGain = 0,
    trainGain = 0,
    gateWins = 0,
    trainWins = 0,
    ties = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const [base, gate, train] = policies.map(
      (policy) => simulate(seed, policy).metrics.boarded,
    );
    gateGain += gate - base;
    trainGain += train - base;
    if (gate > train) gateWins++;
    else if (train > gate) trainWins++;
    else ties++;
  }
  return {
    gateGain: gateGain / 30,
    trainGain: trainGain / 30,
    gateWins,
    trainWins,
    ties,
  };
}
