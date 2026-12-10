import { describe, expect, it } from "vitest";
import { counts, experiment, policies, sample } from "./model";
describe("reference night playback", () => {
  it("keeps gate service distinct from a gate queue at second zero", () => {
    expect(counts(sample(0, "baseline"), 0)).toEqual({
      gate: 0,
      platform: 0,
      boarded: 0,
    });
  });
  it("applies boarding at the recorded second", () => {
    const run = sample(0, "baseline");
    expect(counts(run, 9).platform).toBe(2);
    expect(counts(run, 10)).toEqual({ gate: 0, platform: 1, boarded: 1 });
  });
  it("matches each reference outcome at closing", () => {
    for (const p of policies) {
      const r = sample(0, p);
      expect(counts(r, r.end).boarded).toBe(r.metrics.boarded);
    }
  });
  it("compares outcomes within each seed", () => {
    expect(experiment((_, p) => sample(0, p))).toEqual({
      gateGain: 0,
      trainGain: 1,
      gateWins: 0,
      trainWins: 30,
      ties: 0,
    });
  });
});

it("replays the same 180 concertgoers and conserves passengers at closing", () => {
  const arrivals = (policy: (typeof policies)[number]) =>
    sample(42, policy).passengers.map(({ id, arrival, service }) => [
      id,
      arrival,
      service,
    ]);
  for (const policy of policies) {
    const r = sample(42, policy);
    expect(r.passengers).toHaveLength(180);
    expect(arrivals(policy)).toEqual(arrivals("baseline"));
    expect(counts(r, r.end).boarded).toBe(policy === "extra-train" ? 48 : 36);
    expect(r.metrics.boarded + r.metrics.missed).toBe(180);
    for (const train of r.trains)
      expect(
        r.passengers.filter((p) => p.train === train.id).length,
      ).toBeLessThanOrEqual(train.capacity);
  }
});
