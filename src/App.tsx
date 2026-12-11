import { advancePlayback, departureSeconds } from "./scene/motion";
import { useEffect, useMemo, useState } from "react";
import type { Policy, Simulate } from "./contract";
import { Station } from "./scene/Station";
import { clock, counts, experiment, names, policies, sample } from "./ui/model";

const speedOptions = [1, 4, 12];
export function App({ engine }: { engine?: Simulate }) {
  const simulate = engine ?? sample;
  const [policy, setPolicy] = useState<Policy>("baseline");
  const [seed, setSeed] = useState(42);
  const [seedInput, setSeedInput] = useState(String(seed));
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(12);
  const [mode, setMode] = useState<"ready" | "playing" | "paused">("ready");
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const runs = useMemo(
    () => policies.map((p) => simulate(seed, p)),
    [simulate, seed],
  );
  const run = runs[policies.indexOf(policy)];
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
    if (done) {
      setTime(0);
      setMode("playing");
    } else setMode(mode === "playing" ? "paused" : "playing");
  }
  const live = counts(run, serviceTime);
  const batch = useMemo(
    () => (done && engine ? experiment(engine) : null),
    [done, engine],
  );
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
              Replay the same crowd. See who catches the last train in Cairo.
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
                </button>
              ))}
            </div>
            <div className="settings">
              {engine ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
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
        {done && (
          <section className="panel results">
            <h2>Night results</h2>
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    {[
                      "Service",
                      "Boarded",
                      "Change",
                      "Missed",
                      "Gate wait (n)",
                      "Platform wait (n)",
                      "Peak platform",
                    ].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {runs.map((r) => (
                    <tr key={r.policy}>
                      <th>{names[r.policy]}</th>
                      <td>{r.metrics.boarded}</td>
                      <td>{r.metrics.boarded - runs[0].metrics.boarded}</td>
                      <td>{r.metrics.missed}</td>
                      <td>
                        {fmt(r.metrics.meanGateWait)} (
                        {r.passengers.filter((p) => p.start !== null).length})
                      </td>
                      <td>
                        {fmt(r.metrics.meanPlatformWait)} ({r.metrics.boarded})
                      </td>
                      <td>{r.metrics.peakPlatform}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {batch ? (
              <>
                <h3>30 paired nights</h3>
                <p>
                  Mean change in passengers boarded · Extra gate{" "}
                  {batch.gateGain.toFixed(1)} / Extra train{" "}
                  {batch.trainGain.toFixed(1)}
                </p>
                <p>
                  Extra gate wins {batch.gateWins} · Extra train wins{" "}
                  {batch.trainWins} · Ties {batch.ties}
                </p>
              </>
            ) : (
              <p>
                All three scenarios replay the same {run.passengers.length}{" "}
                passengers.
              </p>
            )}
          </section>
        )}
      </main>
    </>
  );
}
