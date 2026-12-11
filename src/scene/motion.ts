import type { Passenger, Run } from "../contract";

export const departureSeconds = 3;
export function advancePlayback(
  time: number,
  delta: number,
  speed: number,
  end: number,
) {
  // The departure tail runs in real seconds so every playback speed shows the last train leaving.
  return time < end
    ? Math.min(end, time + delta * speed)
    : Math.min(end + departureSeconds, time + delta);
}
export interface Figure {
  id: number;
  x: number;
  y: number;
  moving: boolean;
}
const gateSpot = (rank: number) => {
  const row = Math.floor(rank / 24);
  const column = row % 2 ? 23 - (rank % 24) : rank % 24;
  return { x: 391 - column * 12, y: 231 + row * 8 };
};
const platformSpot = (rank: number, door: number) => {
  const row = Math.floor(rank / 10);
  const column = row % 2 ? 9 - (rank % 10) : rank % 10;
  return { x: 718 + door * 150 + (column - 5) * 12, y: 235 + row * 6 };
};
const blend = (
  a: { x: number; y: number },
  b: { x: number; y: number },
  amount: number,
) => ({
  x: a.x + (b.x - a.x) * amount,
  y: a.y + (b.y - a.y) * amount,
});
const ease = (n: number) => {
  const p = Math.max(0, Math.min(1, n));
  return p * p * (3 - 2 * p);
};
const arrived = (p: Passenger, t: number) => p.arrival <= t;
const onPlatform = (p: Passenger, t: number) =>
  p.platform !== null &&
  p.platform <= t &&
  (p.boarded === null || p.boarded > t);

export function crowdPositions(
  run: Run,
  time: number,
  doors: Map<number, number>,
  reduced: boolean,
): Figure[] {
  const people = [...run.passengers].sort(
    (a, b) => a.arrival - b.arrival || a.id - b.id,
  );
  const gateQueue = (t: number) =>
    people.filter((p) => arrived(p, t) && (p.start === null || p.start > t));
  const platformQueue = (t: number, door: number) =>
    people
      .filter((p) => onPlatform(p, t) && (doors.get(p.id) ?? p.id % 3) === door)
      .sort((a, b) => a.platform! - b.platform! || a.id - b.id);
  const seconds = Math.floor(time);
  const previousGates = gateQueue(seconds - 1),
    currentGates = gateQueue(seconds);
  const previousPlatforms = [0, 1, 2].map((d) => platformQueue(seconds - 1, d));
  const currentPlatforms = [0, 1, 2].map((d) => platformQueue(seconds, d));
  const progress = reduced ? 1 : ease((time - seconds) / 0.45);
  return people
    .flatMap((p) => {
      const door = doors.get(p.id) ?? p.id % 3;
      let point: { x: number; y: number },
        moving = false;
      if (p.boarded !== null && time >= p.boarded) return [];
      if (p.arrival > time) {
        if (p.arrival - time > 12) return [];
        point = blend(
          { x: 154, y: 235 + (p.id % 4) * 5 },
          gateSpot(
            Math.max(
              0,
              gateQueue(p.arrival).findIndex((q) => q.id === p.id),
            ),
          ),
          ease(1 - (p.arrival - time) / 12),
        );
        moving = true;
      } else if (p.platform !== null && time >= p.platform) {
        const current = currentPlatforms[door].findIndex((q) => q.id === p.id);
        const previous = previousPlatforms[door].findIndex(
          (q) => q.id === p.id,
        );
        const destination = platformSpot(Math.max(0, current), door);
        point = blend(
          previous < 0 ? destination : platformSpot(previous, door),
          destination,
          progress,
        );
        moving = previous !== current && progress < 1;
        if (p.boarded !== null && time > p.boarded - 0.6) {
          point = blend(
            point,
            { x: 718 + door * 150, y: 220 },
            reduced ? 0 : ease((time - p.boarded + 0.6) / 0.6),
          );
          moving = true;
        }
      } else if (p.start === null || time < p.start) {
        const current = currentGates.findIndex((q) => q.id === p.id);
        const previous = previousGates.findIndex((q) => q.id === p.id);
        const destination = gateSpot(Math.max(0, current));
        point = blend(
          previous < 0 ? destination : gateSpot(previous),
          destination,
          progress,
        );
        moving = previous !== current && progress < 1;
      } else {
        const gate = { x: 400 + (p.gate ?? 1) * 23, y: 236 };
        const exit = p.start + p.service;
        if (time < exit) {
          const prior = gateQueue(p.start - 0.001).findIndex(
            (q) => q.id === p.id,
          );
          const amount = reduced ? 1 : ease((time - p.start) / 0.45);
          point = blend(gateSpot(Math.max(0, prior)), gate, amount);
          moving = amount < 1;
        } else {
          const rank = platformQueue(exit + 5, door).findIndex(
            (q) => q.id === p.id,
          );
          point = blend(
            gate,
            platformSpot(Math.max(0, rank), door),
            reduced ? 1 : ease((time - exit) / 5),
          );
          moving = true;
        }
      }
      return [{ id: p.id, ...point, moving: moving && !reduced }];
    })
    .sort((a, b) => a.y - b.y || a.x - b.x);
}
