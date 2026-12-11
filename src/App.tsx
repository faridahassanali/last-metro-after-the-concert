import {
  completeService,
  regularInterval,
  duration,
  fastest,
} from "./ui/clearance";
import { advancePlayback, departureSeconds } from "./scene/motion";
import { useEffect, useMemo, useState } from "react";
import type { Policy, Run, Simulate } from "./contract";
import { Station } from "./scene/Station";
import { clock, counts, names, policies, sample } from "./ui/model";

const speedOptions = [1, 4, 12, 60];
export function App({ engine }: { engine?: Simulate }) {
  const simulate = engine ?? sample;
  const [policy, setPolicy] = useState<Policy>("baseline");
  const [seed, setSeed] = useState(42);
  const [seedInput, setSeedInput] = useState(String(seed));
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(12);
  const [mode, setMode] = useState<"ready" | "playing" | "paused" | "finished">(
    "ready",
  );
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [completed, setCompleted] = useState<Partial<Record<Policy, Run>>>({});
  const run = useMemo(() => {
    const original = simulate(seed, "baseline");
    const selected = policy === "baseline" ? original : simulate(seed, policy);
    return completeService(selected, regularInterval(original));
  }, [simulate, seed, policy]);
  const done = time >= run.end + departureSeconds;
  const serviceTime = Math.min(time, run.end);
  const departing = time >= run.end && !done;
  useEffect(() => {
    if (mode !== "playing" || done) return;
    let frame = 0,
      last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((t) => advancePlayback(t, dt, speed, run.end));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [mode, done, run, speed]);
  function reset() {
    setMode("ready");
    setTime(0);
  }
  function play() {
    if (done || mode === "ready") {
      setCompleted((previous) => {
        const next = { ...previous };
        delete next[policy];
        return next;
      });
      setTime(0);
      setMode("playing");
    } else setMode(mode === "playing" ? "paused" : "playing");
  }
  const live = counts(run, serviceTime);
  useEffect(() => {
    if (done && mode === "playing") {
      setCompleted((previous) => ({ ...previous, [policy]: run }));
      setMode("finished");
    }
  }, [done, mode, policy, run]);
  const results = policies.flatMap((p) =>
    completed[p] ? [completed[p]!] : [],
  );
  const allComplete = results.length === policies.length;
  const winners = allComplete ? fastest(results) : [];
  const currentResult = completed[policy];
  const state = departing
    ? "Last train departing"
    : done
      ? "Finished"
      : mode === "playing"
        ? "Live"
        : mode === "paused"
          ? "Paused"
          : "Ready";
  const fmt = (n: number | null) => (n === null ? "—" : n.toFixed(1) + " s");
  return (
    <>
      <header>
        <div className="bar">
          <div className="brand">
            <b className="logo">M</b> Last Metro
          </div>
          <span className="product">Station simulator</span>
        </div>
      </header>
      <main>
        <div className="intro">
          <div>
            <h1>
              Last metro after
              <br className="mobile" /> the concert<span>.</span>
            </h1>
            <p>
              Run each service until every concertgoer is aboard. Then compare
              the time.
            </p>
          </div>
          <div className="ticket">
            <b>CAIRO</b>
            <span>القاهرة</span>
          </div>
        </div>
        <section className="station" aria-label="Station playback">
          <div className="sceneHead">
            <strong>
              <i /> Platform view
            </strong>
            <span>
              {seed === 0
                ? "Reference night · 3 passengers"
                : "Night " +
                  seed +
                  " · " +
                  run.passengers.length +
                  " passengers"}
            </span>
          </div>
          <Station
            run={run}
            time={time}
            ready={mode === "ready"}
            reduced={reduced}
          />
          <div className="transport">
            <button className="play" onClick={play}>
              <span aria-hidden="true">
                {mode === "playing" && !done ? "Ⅱ" : "▶"}
              </span>{" "}
              {done
                ? "Replay night"
                : mode === "playing"
                  ? "Pause"
                  : mode === "paused"
                    ? "Resume"
                    : "End concert"}
            </button>
            <button
              onClick={reset}
              className="reset"
              aria-label="Reset to start"
              title="Reset to start"
            >
              ↺
            </button>
            <input
              aria-label="Simulation time in seconds"
              type="range"
              min="0"
              max={run.end + departureSeconds}
              step=".1"
              value={time}
              onChange={(e) => {
                setMode("paused");
                setTime(Number(e.target.value));
              }}
            />
            <output className="clock">{clock(serviceTime)}</output>
            <select
              aria-label="Playback speed"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              {speedOptions.map((s) => (
                <option key={s} value={s}>
                  {s}×
                </option>
              ))}
            </select>
          </div>
        </section>
        <div className="panels">
          <section className="panel">
            <h2>Service scenario</h2>
            <div className="choices">
              {policies.map((p, i) => (
                <button
                  key={p}
                  aria-pressed={policy === p}
                  onClick={() => {
                    setPolicy(p);
                    reset();
                  }}
                >
                  <span>{["◉", "⊞", "⇄"][i]}</span>
                  {names[p]}
                  {completed[p] ? " ✓" : ""}
                </button>
              ))}
            </div>
            <div className="settings">
              {engine ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (Number(seedInput) !== seed) setCompleted({});
                    setSeed(Number(seedInput));
                    reset();
                  }}
                >
                  <label>
                    Night seed{" "}
                    <input
                      aria-label="Night seed"
                      type="number"
                      required
                      min="0"
                      max="4294967295"
                      step="1"

                      value={seedInput}
                      onChange={(e) => setSeedInput(e.target.value)}
                    />
                  </label>
                  <button>Apply</button>
                </form>
              ) : (
                <label>
                  Night{" "}
                  <select
                    aria-label="Preview night"
                    value={seed}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setCompleted({});
                      setSeed(next);
                      setSeedInput(String(next));
                      setSpeed(next === 0 ? 1 : 12);
                      reset();
                    }}
                  >
                    <option value={42}>Concert crowd (180)</option>
                    <option value={0}>Reference example (3)</option>
                  </select>
                </label>
              )}
              <label>
                <input
                  type="checkbox"
                  checked={reduced}
                  onChange={(e) => setReduced(e.target.checked)}
                />{" "}
                Reduce motion
              </label>
            </div>
          </section>
          <section className="panel">
            <div className="sectionTitle">
              <h2>Passenger flow</h2>
              <small>{state}</small>
            </div>
            <div className="metrics">
              {[
                ["At gates", live.gate],
                ["On platform", live.platform],
                ["Boarded", live.boarded],
              ].map(([name, val]) => (
                <div key={name}>
                  <strong>{val}</strong>
                  <span>{name}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
        <p className="serviceRule">
          Trains keep running until everyone boards. {results.length} of 3
          services completed for this crowd.
        </p>
        {currentResult && (
          <section
            className="panel results"
            aria-label="Selected service result"
          >
            <h2>{names[policy]} results</h2>
            <p>
              All {currentResult.metrics.boarded} passengers boarded in{" "}
              <strong>{duration(currentResult.end)}</strong>.
            </p>
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    <th>Gate wait</th>
                    <th>Platform wait</th>
                    <th>Peak platform</th>
                    <th>Trains used</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{fmt(currentResult.metrics.meanGateWait)}</td>
                    <td>{fmt(currentResult.metrics.meanPlatformWait)}</td>
                    <td>{currentResult.metrics.peakPlatform}</td>
                    <td>{currentResult.trains.length}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}
        {allComplete && (
          <section
            className="panel results comparison"
            aria-label="Service comparison"
          >
            <h2>Which service cleared the crowd fastest?</h2>
            <p className="winner" role="status">
              {winners.length === 1
                ? names[winners[0]] + " is fastest."
                : "Tie: " +
                  winners.map((p) => names[p]).join(" and ") +
                  ". "}{" "}
              Everyone boarded in{" "}
              {duration(Math.min(...results.map((r) => r.end)))}.
            </p>
            <p>
              Ranked by time from the concert ending until the final passenger
              boards. Each service used the same crowd. Waiting times explain
              the result.
            </p>
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Everyone aboard</th>
                    <th>Boarded</th>
                    <th>Gate wait</th>
                    <th>Platform wait</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr
                      key={r.policy}
                      className={winners.includes(r.policy) ? "best" : ""}
                    >
                      <th>{names[r.policy]}</th>
                      <td>{duration(r.end)}</td>
                      <td>{r.metrics.boarded}</td>
                      <td>{fmt(r.metrics.meanGateWait)}</td>
                      <td>{fmt(r.metrics.meanPlatformWait)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
