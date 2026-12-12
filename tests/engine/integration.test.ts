import { describe, expect, it } from "vitest";
import { simulate } from "../../src/engine";
import { completeService, regularInterval } from "../../src/ui/clearance";
import { counts, policies, sample } from "../../src/ui/model";

describe("Engine integration with the full-service interface", () => {
  it("reproduces the concert preview before the timetable is extended", () => {
    for (const policy of policies)
      expect(simulate(42, policy)).toEqual(sample(42, policy));
  });

  it("finishes every service for the same crowd and keeps the raw engine result independent", () => {
    for (const seed of [0, 1, 7, 42, 12345, 4294967295]) {
      const baseline = simulate(seed, "baseline");
      const inputs = baseline.passengers.map((p) => [
        p.id,
        p.arrival,
        p.service,
      ]);
      for (const policy of policies) {
        const raw = simulate(seed, policy);
        const untouched = structuredClone(raw);
        const completed = completeService(raw, regularInterval(baseline));
        expect(raw).toEqual(untouched);
        expect(
          completed.passengers.map((p) => [p.id, p.arrival, p.service]),
        ).toEqual(inputs);
        expect(completed.metrics.boarded).toBe(seed === 0 ? 3 : 180);
        expect(counts(completed, completed.end)).toEqual({
          gate: 0,
          platform: 0,
          boarded: completed.passengers.length,
        });
        expect(completed.end).toBe(
          Math.max(...completed.passengers.map((p) => p.boarded!)),
        );
        expect(completeService(raw, regularInterval(baseline))).toEqual(
          completed,
        );
        for (const train of completed.trains) {
          const riders = completed.passengers.filter(
            (p) => p.train === train.id,
          );
          expect(riders.length).toBeLessThanOrEqual(train.capacity);
          for (const p of riders) {
            expect(p.boarded!).toBeGreaterThanOrEqual(p.platform!);
            expect(p.boarded!).toBeGreaterThanOrEqual(train.open);
            expect(p.boarded!).toBeLessThan(train.close);
            expect((p.boarded! - train.open) % 2).toBe(0);
          }
        }
      }
    }
  });

  it("allocates simultaneous arrivals and available gates in FCFS order", () => {
    for (const seed of [1, 7, 42, 12345, 4294967295]) {
      for (const policy of policies) {
        const run = simulate(seed, policy);
        const free = Array(run.gates).fill(0) as number[];
        for (const passenger of [...run.passengers].sort(
          (a, b) => a.arrival - b.arrival || a.id - b.id,
        )) {
          const start = Math.max(passenger.arrival, Math.min(...free));
          const gate = free.findIndex((t) => t <= start);
          free[gate] = start + passenger.service;
          expect(passenger.start).toBe(start <= run.end ? start : null);
          expect(passenger.gate).toBe(start <= run.end ? gate + 1 : null);
          expect(passenger.platform).toBe(
            start + passenger.service + 5 <= run.end
              ? start + passenger.service + 5
              : null,
          );
        }
      }
    }
  });

  it("reports the platform peak after boarding events at each second", () => {
    for (const policy of policies) {
      const run = simulate(42, policy);
      let peak = 0;
      for (let t = 0; t <= run.end; t++)
        peak = Math.max(peak, counts(run, t).platform);
      expect(run.metrics.peakPlatform).toBe(peak);
    }
  });
});
