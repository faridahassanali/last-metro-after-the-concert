import { describe, expect, it } from "vitest";
import { sample } from "../ui/model";
import { advancePlayback, crowdPositions } from "./motion";
const doors = new Map([
  [1, 0],
  [2, 0],
  [3, 1],
]);
describe("deterministic station motion", () => {
  it("animates the final departure at real-time speed while preserving the service horizon", () => {
    expect(advancePlayback(599.9, 0.1, 12, 600)).toBe(600);
    expect(advancePlayback(600, 0.1, 12, 600)).toBe(600.1);
    expect(advancePlayback(602.9, 0.5, 12, 600)).toBe(603);
  });
  it("removes a boarding passenger at the recorded second", () => {
    const run = sample(0, "baseline");
    expect(crowdPositions(run, 9.9, doors, false).some((p) => p.id === 1)).toBe(
      true,
    );
    expect(crowdPositions(run, 10, doors, false).some((p) => p.id === 1)).toBe(
      false,
    );
  });
  it("replays the same layout after scrubbing and separates platform places", () => {
    const run = sample(42, "baseline");
    const first = crowdPositions(run, 400, doors, false);
    crowdPositions(run, 500, doors, false);
    expect(crowdPositions(run, 400, doors, false)).toEqual(first);
    const waiting = first.filter(
      (f) => run.passengers.find((p) => p.id === f.id)!.platform! <= 400,
    );
    expect(new Set(waiting.map((p) => p.x + "," + p.y)).size).toBe(
      waiting.length,
    );
  });
  it("advances a queue smoothly when the front passenger boards", () => {
    const run = sample(0, "baseline");
    const before = crowdPositions(run, 9.999, doors, false).find(
      (p) => p.id === 2,
    )!;
    const after = crowdPositions(run, 10.001, doors, false).find(
      (p) => p.id === 2,
    )!;
    expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeLessThan(1);
  });
});
