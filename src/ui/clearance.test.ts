import { expect, it } from "vitest";
import { sample, policies } from "./model";
import { completeService, fastest, regularInterval } from "./clearance";

it("continues each concert service until all 180 passengers board", () => {
  const source = sample(42, "baseline");
  const interval = regularInterval(source);
  const inputs = source.passengers.map((p) => [p.id, p.arrival, p.service]);
  const runs = policies.map((policy) =>
    completeService(sample(42, policy), interval),
  );
  for (const run of runs) {
    expect(run.metrics.boarded).toBe(180);
    expect(run.metrics.missed).toBe(0);
    expect(run.end).toBe(Math.max(...run.passengers.map((p) => p.boarded!)));
    expect(run.passengers.map((p) => [p.id, p.arrival, p.service])).toEqual(
      inputs,
    );
    for (const t of run.trains) {
      const boarded = run.passengers.filter((p) => p.train === t.id);
      expect(boarded.length).toBeLessThanOrEqual(t.capacity);
      for (const p of boarded) {
        expect(p.boarded!).toBeGreaterThanOrEqual(p.platform!);
        expect(p.boarded!).toBeGreaterThanOrEqual(t.open);
        expect(p.boarded!).toBeLessThan(t.close);
      }
    }
    const mean =
      run.passengers.reduce((sum, p) => sum + p.boarded! - p.platform!, 0) /
      180;
    expect(run.metrics.meanPlatformWait).toBeCloseTo(mean, 8);
  }
  expect(fastest(runs)).toEqual(["extra-train"]);
  expect(runs[0].end - runs[2].end).toBe(interval);
  expect(source.metrics.boarded).toBe(36);
  console.log(
    "Concert clearance seconds",
    runs.map((r) => [r.policy, r.end]),
  );
});
it("recognizes ties and completes the three-passenger teaching case", () => {
  const runs = policies.map((p) =>
    completeService(sample(0, p), regularInterval(sample(0, "baseline"))),
  );
  expect(runs.map((r) => r.end)).toEqual([30, 30, 20]);
  expect(fastest(runs.slice(0, 2))).toEqual(["baseline", "extra-gate"]);
});
it("continues gate service for arrivals whose transitions were outside the old horizon", () => {
  const original = sample(0, "baseline");
  original.passengers = [
    {
      id: 1,
      arrival: 100,
      service: 2,
      start: null,
      gate: null,
      platform: null,
      boarded: null,
      train: null,
    },
  ];
  const run = completeService(original, 10);
  expect(run.passengers[0].start).toBe(100);
  expect(run.passengers[0].platform).toBe(107);
  expect(run.end).toBe(110);
});
