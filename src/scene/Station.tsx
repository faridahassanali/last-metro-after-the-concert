import { useEffect, useMemo, useRef, useState } from "react";
import type { Run } from "../contract";

type Ink = CanvasRenderingContext2D;
const W = 1100,
  H = 325;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
function box(
  c: Ink,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function shape(c: Ink, points: number[][], color: string) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function line(
  c: Ink,
  x: number,
  y: number,
  xx: number,
  yy: number,
  color: string,
  width = 1,
) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(xx, yy);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function sign(
  c: Ink,
  x: number,
  y: number,
  text: string,
  size: number,
  color: string,
) {
  c.fillStyle = color;
  c.font = "bold " + size + "px Arial";
  c.fillText(text, x, y);
}
function scenery(c: Ink) {
  const sky = c.createLinearGradient(0, 0, 0, 210);
  sky.addColorStop(0, "#102733");
  sky.addColorStop(0.7, "#42636a");
  sky.addColorStop(1, "#ba8e79");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 64; i++)
    box(c, (i * 181 + 29) % 1100, (i * 47 + 13) % 90, 1.2, 1.2, "#9db3ae");
  c.fillStyle = "#edcf98";
  c.beginPath();
  c.arc(900, 43, 16, 0, 2 * Math.PI);
  c.fill();
  for (let i = 0; i < 45; i++) {
    const x = i * 26,
      h = 22 + ((i * 37) % 68),
      y = 135 - h;
    box(c, x, y, 24, h, "#253e49");
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 3; k++)
        if ((i + j + k) % 3 === 0)
          box(c, x + 3 + k * 6, y + 6 + j * 10, 3, 4, "#a39d80");
  }
  // An illuminated Cairo Tower above the west end of the station.
  shape(
    c,
    [
      [164, 123],
      [172, 40],
      [180, 40],
      [187, 123],
    ],
    "#213a42",
  );
  for (let y = 47; y < 105; y += 9) {
    line(c, 171, y, 182, y + 7, "#aaad8f");
    line(c, 182, y, 171, y + 7, "#a8ae92");
  }
  box(c, 167, 34, 18, 7, "#cdbb91");
  box(c, 171, 30, 10, 4, "#dbbd8a");
  line(c, 176, 29, 176, 10, "#bac3b5");
  shape(
    c,
    [
      [0, 128],
      [1100, 98],
      [1100, 131],
      [0, 159],
    ],
    "#0f252e",
  );
  shape(
    c,
    [
      [0, 147],
      [1100, 118],
      [1100, 131],
      [0, 160],
    ],
    "#475455",
  );
  for (let x = 0; x < W; x += 63)
    line(c, x, 147 - x * 0.026, x + 39, 130 - x * 0.026, "#76817a", 2);
  for (const x of [80, 300, 545, 790, 1035]) {
    const y = 151 - x * 0.026;
    box(c, x, y, 8, 81, "#36494a");
    box(c, x + 1, y, 2, 80, "#90a299");
    box(c, x + 15, y - 4, 96, 3, "#ffe6ad");
    const glow = c.createRadialGradient(x + 60, y + 8, 1, x + 60, y + 8, 65);
    glow.addColorStop(0, "#ffd58b28");
    glow.addColorStop(1, "#ffd58b00");
    c.fillStyle = glow;
    c.fillRect(x - 10, y, 155, 70);
  }
  box(c, 0, 215, W, 60, "#83908a");
  shape(
    c,
    [
      [0, 226],
      [1100, 210],
      [1100, 259],
      [0, 276],
    ],
    "#a6aaa0",
  );
  for (let x = -100; x < 1200; x += 60) line(c, x, 270, x + 49, 223, "#747f79");
  for (let y = 232; y < 270; y += 13) line(c, 0, y, 1100, y - 17, "#939b92");
  shape(
    c,
    [
      [0, 272],
      [1100, 255],
      [1100, 263],
      [0, 280],
    ],
    "#edb45a",
  );
  shape(
    c,
    [
      [0, 281],
      [1100, 264],
      [1100, 279],
      [0, 296],
    ],
    "#475859",
  );
  shape(
    c,
    [
      [0, 296],
      [1100, 279],
      [1100, 325],
      [0, 325],
    ],
    "#22373b",
  );
  for (let x = -20; x < 1140; x += 37)
    line(c, x, 310 - x * 0.015, x + 18, 324 - x * 0.015, "#445453", 5);
  line(c, 0, 305, 1100, 288, "#80928e", 3);
  line(c, 0, 324, 1100, 307, "#899791", 3);
  // Recessed entrance, tiled walls and a lit stairwell under the canopy.
  box(c, 0, 154, 254, 71, "#53666a");
  for (let x = 0; x < 253; x += 21) line(c, x, 154, x, 224, "#697b7c");
  for (let y = 162; y < 224; y += 12) line(c, 0, y, 254, y, "#6d7e7b");
  box(c, 154, 163, 85, 59, "#283942");
  for (let i = 0; i < 6; i++)
    box(c, 158, 216 - i * 7, 72 - i * 8, 3, "#8e8795");
  line(c, 157, 212, 205, 166, "#b4a7b4", 3);
  for (let x = 269; x < 375; x += 52) {
    box(c, x, 172, 36, 43, "#2d4248");
    box(c, x + 3, 175, 30, 37, "#6e567d");
    shape(
      c,
      [
        [x + 3, 207],
        [x + 20, 180],
        [x + 33, 206],
      ],
      "#b491ab",
    );
    box(c, x + 5, 208, 24, 2, "#ddd2b6");
  }
  // A station bench viewed slightly from above.
  for (const x of [577, 630]) box(c, x, 220, 4, 12, "#354a49");
  box(c, 570, 206, 71, 6, "#826b57");
  box(c, 570, 214, 71, 5, "#96826a");
  box(c, 568, 221, 75, 3, "#5a584c");
  box(c, 34, 161, 116, 60, "#19343b");
  box(c, 39, 167, 106, 3, "#a775cc");
  sign(c, 41, 188, "CONCERT EXIT", 13, "#e4d8dc");
  sign(c, 48, 207, "خروج الحفل", 14, "#cdb4da");
  box(c, 428, 153, 130, 34, "#193639");
  sign(c, 439, 175, "TICKETS  /  تذاكر", 13, "#dfd9b6");
  box(c, 898, 146, 165, 33, "#203739");
  sign(c, 910, 168, "PLATFORM  /  رصيف", 12, "#eff2d9");
}
function train(
  c: Ink,
  x: number,
  doors: number,
  free: number,
  loads: number[],
) {
  c.save();
  c.translate(x, 0);
  for (let car = 0; car < 3; car++) {
    const a = car * 150;
    shape(
      c,
      [
        [a, 199],
        [a + 8, 187],
        [a + 133, 187],
        [a + 146, 197],
        [a + 146, 236],
        [a, 236],
      ],
      "#d3d9bf",
    );
    box(c, a + 1, 229, 145, 8, "#247e79");
    box(c, a + 3, 235, 141, 4, "#203b40");
    // Each illustrated car holds 24 riders. Model capacity is the free places on arrival.
    const freeInCar = Math.floor(free / 3) + Number(car < free % 3);
    const existing = Math.max(0, 24 - freeInCar);
    const windows = [8, 35, 89, 116];
    for (const wx of windows) {
      box(c, a + wx, 193, 25, 24, "#213c42");
      box(c, a + wx + 1, 195, 23, 20, "#e0bd85");
    }
    for (let n = 0; n < Math.min(24, existing + loads[car]); n++) {
      const slot = Math.floor(n / 4),
        row = Math.floor(slot / 3);
      const px = a + windows[n % 4] + 2 + (slot % 3) * 7 + row,
        py = 197 + row * 6;
      box(c, px, py, 5, 5, ["#92705e", "#af8b71", "#c89d7d"][n % 3]);
      box(c, px, py - 1, 5, 2, "#423d39");
      box(
        c,
        px - 1,
        py + 5,
        7,
        6,
        n < existing ? ["#4e6370", "#71616a", "#596e63"][n % 3] : "#df794b",
      );
    }
    box(c, a + 64, 193, 23, 42, "#284047");
    box(c, a + 64, 194, 11 * (1 - doors), 39, "#a1b5a8");
    box(c, a + 76 + 11 * doors, 194, 11 * (1 - doors), 39, "#a1b5a8");
    box(c, a + 4, 220, 140, 3, "#de9559");
    box(c, a + 137, 216, 7, 4, "#ffe5a6");
    box(c, a + 9, 239, 13, 4, "#142d32");
    box(c, a + 124, 239, 13, 4, "#142d32");
  }
  c.restore();
}
function fan(c: Ink, x: number, y: number, id: number, stride: number) {
  const shirt = ["#ef9867", "#66c5bb", "#bd9ade", "#e6be75", "#779cb7"][id % 5];
  box(c, x - 3, y - 15, 6, 6, "#d5ad8f");
  box(c, x - 3, y - 16, 6, 2, "#353841");
  box(c, x - 4, y - 9, 8, 8, shirt);
  line(c, x - 2, y - 1, x - 2 - stride, y + 5, "#243b45", 2);
  line(c, x + 2, y - 1, x + 2 + stride, y + 5, "#243b45", 2);
}
export function Station({
  run,
  time,
  ready,
  reduced,
}: {
  run: Run;
  time: number;
  ready: boolean;
  reduced: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    backdrop = useRef<HTMLCanvasElement | null>(null);
  const doorsByPassenger = useMemo(() => {
    const map = new Map<number, number>();
    for (const tr of run.trains) {
      const riders = run.passengers
        .filter((p) => p.train === tr.id && p.boarded !== null)
        .sort((a, b) => a.boarded! - b.boarded! || a.id - b.id);
      riders.forEach((p, i) => map.set(p.id, i % 3));
    }
    return map;
  }, [run]);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const canvas = ref.current!;
    const resize = () =>
      setWidth(
        Math.max(
          1,
          Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)),
        ),
      );
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const canvas = ref.current!;
    const render = () => {
      const w = width || W;
      if (canvas.width !== w) {
        canvas.width = w;
        canvas.height = Math.round((w * H) / W);
      }
      const c = canvas.getContext("2d");
      if (!c) return;
      if (!backdrop.current) {
        const b = document.createElement("canvas");
        b.width = W * 2;
        b.height = H * 2;
        const bg = b.getContext("2d")!;
        bg.scale(2, 2);
        scenery(bg);
        backdrop.current = b;
      }
      c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      c.drawImage(backdrop.current, 0, 0, W, H);
      const next = run.trains.find((tr) => time < tr.close);
      box(c, 664, 145, 158, 28, "#162a2a");
      sign(
        c,
        672,
        164,
        next
          ? (time >= next.open ? "BOARDING" : "NEXT") +
              "  " +
              (next.open > time ? Math.ceil(next.open - time) + " s" : "NOW")
          : "SERVICE CLOSED",
        12,
        "#f5ba67",
      );
      // Show a parked train in the ready-state illustration; playback uses the timetable.
      if (ready) train(c, 642, 0, run.trains[0]?.capacity ?? 0, [0, 0, 0]);
      else
        for (const tr of run.trains) {
          if (time < tr.open - 5 || time >= tr.close + 3) continue;
          const arriving = clamp((tr.open - time) / 5),
            leaving = clamp((time - tr.close) / 3);
          if (reduced && (arriving || leaving)) continue;
          const loads = [0, 0, 0];
          for (const p of run.passengers) {
            if (p.train === tr.id && p.boarded !== null && p.boarded <= time)
              loads[doorsByPassenger.get(p.id)!]++;
          }
          train(
            c,
            642 + 500 * arriving ** 2 - 1150 * leaving ** 2,
            time >= tr.open && time < tr.close ? 1 : 0,
            tr.capacity,
            loads,
          );
        }
      for (let g = 1; g <= run.gates; g++) {
        const x = 400 + g * 23,
          y = 236 - g * 3;
        box(c, x, y - 13, 14, 18, "#455b60");
        box(c, x, y - 14, 14, 4, "#acb9af");
        const active = run.passengers.some(
          (p) =>
            p.gate === g &&
            p.start !== null &&
            time >= p.start &&
            time < p.start + p.service,
        );
        box(c, x + 4, y - 12, 5, 3, active ? "#91f2c5" : "#f0b65c");
      }
      let q = 0;
      const waiting = [0, 0, 0];
      for (const p of run.passengers) {
        // Walk from the concert exit before joining the timed gate queue.
        if (p.arrival > time) {
          const lead = p.arrival - time;
          if (lead <= 12) {
            const progress = reduced ? 0 : 1 - lead / 12;
            fan(
              c,
              150 + progress * 215,
              236 + (p.id % 5) * 3,
              p.id,
              ready || reduced ? 0 : Math.sin(time * 7 + p.id),
            );
          }
          continue;
        }
        const door = doorsByPassenger.get(p.id) ?? p.id % 3;
        const doorX = 718 + 150 * door;
        let x,
          y = 249;
        if (p.boarded !== null && time >= p.boarded) {
          if (reduced || time - p.boarded >= 0.6) continue;
          const step = clamp((time - p.boarded) / 0.6);
          x = doorX;
          y = 240 - 21 * step;
        } else if (p.platform !== null && time >= p.platform) {
          const place = waiting[door]++;
          x = doorX + ((place % 11) - 5) * 8 + (Math.floor(place / 11) % 2) * 3;
          y = 240 + Math.floor(place / 11) * 4;
        } else if (p.start === null || time < p.start) {
          x = 397 - (q % 40) * 8;
          y = 243 + Math.floor(q++ / 40) * 4;
        } else {
          const gate = 400 + (p.gate ?? 1) * 23;
          const progress = clamp((time - p.start - p.service) / 5);
          x = gate + (doorX - gate) * progress;
          y = 240;
        }
        fan(c, x, y, p.id, reduced ? 0 : Math.sin(time * 7 + p.id));
      }
    };
    render();
  }, [run, time, ready, reduced, width, doorsByPassenger]);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Side view of the concert exit, ticket gates and Cairo metro platform"
    />
  );
}
