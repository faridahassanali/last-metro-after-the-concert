import type { Run, Train } from "../contract";

/** Continue the timetable until the complete concert crowd has boarded. */
export function completeService(source: Run, interval: number): Run {
  if (!Number.isFinite(interval) || interval <= 0)
    throw new RangeError("Train interval must be positive.");
  const run = structuredClone(source);
  const gates = Array(run.gates).fill(0) as number[];
  if (!gates.length && run.passengers.length)
    throw new RangeError("At least one gate is required.");
  for (const p of [...run.passengers].sort(
    (a, b) => a.arrival - b.arrival || a.id - b.id,
  )) {
    if (p.start === null) {
      p.start = Math.max(p.arrival, Math.min(...gates));
      p.gate = gates.findIndex((t) => t <= p.start!) + 1;
    }
    gates[p.gate! - 1] = p.start + p.service;
    p.platform ??= p.start + p.service + 5;
  }
  const waiting = run.passengers
    .filter((p) => p.boarded === null)
    .sort((a, b) => a.platform! - b.platform! || a.id - b.id);
  const template = run.trains.at(-1);
  if (waiting.length && (!template || template.capacity <= 0))
    throw new RangeError("A train with available places is required.");
  let index = 0;
  let last = template;
  let id = Math.max(0, ...run.trains.map((t) => t.id));
  while (index < waiting.length) {
    const open = last!.open + interval;
    const train: Train = {
      id: ++id,
      open,
      close: open + (template!.close - template!.open),
      capacity: template!.capacity,
    };
    if (train.close - train.open <= 0)
      throw new RangeError("Train dwell must be positive.");
    let load = 0;
    for (let t = train.open; t < train.close && load < train.capacity; t += 2) {
      const passenger = waiting[index];
      if (!passenger || passenger.platform! > t) continue;
      passenger.boarded = t;
      passenger.train = train.id;
      index++;
      load++;
    }
    run.trains.push(train);
    last = train;
  }
  run.end = Math.max(0, ...run.passengers.map((p) => p.boarded ?? 0));
  run.trains = run.trains.filter((t) => t.open <= run.end);
  // Once the final passenger is aboard, close the active train and play its departure.
  for (const train of run.trains)
    train.close = Math.min(train.close, run.end + 1);
  const n = run.passengers.length;
  let peak = 0,
    platform = 0;
  const changes = new Map<number, number>();
  for (const p of run.passengers) {
    changes.set(p.platform!, (changes.get(p.platform!) ?? 0) + 1);
    changes.set(p.boarded!, (changes.get(p.boarded!) ?? 0) - 1);
  }
  for (const [, change] of [...changes].sort(([a], [b]) => a - b)) {
    platform += change;
    peak = Math.max(peak, platform);
  }
  run.metrics = {
    boarded: n,
    missed: 0,
    meanGateWait: n
      ? run.passengers.reduce((sum, p) => sum + p.start! - p.arrival, 0) / n
      : null,
    meanPlatformWait: n
      ? run.passengers.reduce((sum, p) => sum + p.boarded! - p.platform!, 0) / n
      : null,
    peakPlatform: peak,
  };
  return run;
}
export function regularInterval(baseline: Run) {
  const trains = [...baseline.trains].sort((a, b) => a.open - b.open);
  if (trains.length < 2)
    throw new RangeError(
      "Two original departures are required to continue the timetable.",
    );
  return trains.at(-1)!.open - trains.at(-2)!.open;
}
export const duration = (seconds: number) => {
  const value = Math.round(seconds);
  return (
    Math.floor(value / 60) + "m " + String(value % 60).padStart(2, "0") + "s"
  );
};
export function fastest(runs: Run[]) {
  const end = Math.min(...runs.map((run) => run.end));
  return runs.filter((run) => run.end === end).map((run) => run.policy);
}
