import { useCallback, useMemo, useState, useRef } from "react";
import { motion } from "framer-motion";
import { zones, type Asset, type ThreatEvent, type Zone } from "@/types";
import { severity, random } from "@/lib/data";
import { dot, hubs, line, tau } from "@/lib/canvas";
import { useCanvas, type Draw } from "@/hooks/useCanvas";
const cyan = "#04ffda",
  red = "#ff2559";
const links = [
  [0, 4],
  [0, 3],
  [0, 2],
  [1, 4],
  [1, 5],
  [1, 2],
  [2, 3],
  [2, 5],
  [3, 4],
  [4, 5],
  [4, 2],
];
const branches = hubs.map((_, i) =>
  Array.from({ length: [3, 4, 3, 10, 3, 4][i] }, (_, j) => {
    const a =
      ((j + random(i + j) * 0.45) * tau) / [3, 4, 3, 10, 3, 4][i] + i * 0.67;
    return [Math.cos(a) * (52 + random(j) * 31), Math.sin(a) * 32 + 26];
  }),
);
function pulse(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  r: number,
) {
  const radius = r * 4 + 7;
  const glow = c.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, color + "88");
  glow.addColorStop(1, color + "00");
  c.fillStyle = glow;
  c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  dot(c, x, y, r * 2.5, color + "38");
  dot(c, x, y, r * 1.6, color + "94");
  dot(c, x, y, r, "#eaffff");
}

function drawBase(c: CanvasRenderingContext2D, points: number[][]) {
  c.save();
  c.translate(510, 347);
  c.scale(1, 0.56);
  const glow = c.createRadialGradient(0, 0, 5, 0, 0, 390);
  glow.addColorStop(0, "#00ffd429");
  glow.addColorStop(1, "#00ffd400");
  dot(c, 0, 0, 390, "transparent");
  c.fillStyle = glow;
  c.fill();
  c.strokeStyle = "#00ddc9";
  c.setLineDash([3, 6]);
  c.beginPath();
  c.arc(0, 0, 368, 0, tau);
  c.stroke();
  for (let n = -4; n <= 4; n++) {
    const span = Math.sqrt(368 ** 2 - (n * 74) ** 2);
    line(c, n * 74, -span, n * 74, span, "#1bfedd20");
    line(c, -span, n * 74, span, n * 74, "#1bfedd20");
  }
  c.setLineDash([]);

  c.restore();
  points.forEach(([x, y], i) => {
    if (i === 4) return;
    const color = i < 3 ? red : cyan;
    c.beginPath();
    for (let j = 0; j <= 6; j++)
      c.lineTo(
        x + Math.cos((j * tau) / 6 + 0.15) * 94,
        y + 58 + Math.sin((j * tau) / 6 + 0.15) * 49,
      );
    c.fillStyle = color + (i < 3 ? "28" : "08");
    c.fill();
    c.strokeStyle = color + (i < 3 ? "aa" : "44");
    c.stroke();
    c.setLineDash([2, 4]);
    for (let j = 0; j < 3; j++)
      line(
        c,
        x + (j - 1) * 60,
        y + 45,
        x + (j - 1) * 60,
        470 - j * 21,
        "#139f9b44",
      );
    c.setLineDash([]);
  });
  links.forEach(([a, b]) => {
    const [x, y] = points[a],
      [u, v] = points[b];
    line(c, x, y, u, v, "#11e6c6ce");
  });
  points.forEach(([x, y], i) => {
    branches[i].forEach(([dx, dy], j) => {
      const color =
        j === 1 && i !== 4 ? (i === 2 || i === 3 ? red : "#ffcc49") : cyan;
      line(c, x, y, x + dx, y + dy, color + "aa");
      if (i !== 3) {
        c.beginPath();
        c.ellipse(x + dx, y + dy, 11, 6, 0, 0, tau);
        c.strokeStyle = color + "70";
        c.stroke();
      }
      pulse(c, x + dx, y + dy, color, i === 3 ? 1 : 2.4);
      if (i === 3) {
        for (let n = 1; n <= 4; n++)
          dot(
            c,
            x + dx + random(j + n) * 26 - 13,
            y + dy + random(j - n) * 16,
            1,
            cyan,
          );
      }
    });
    const size = i === 4 ? 17 : 11;
    line(c, x, y - 53, x, y + 20, "#44ffdc99");
    for (const sign of [-1, 1]) {
      line(c, x - size, y, x, y + sign * size * 1.25, cyan);
      line(c, x + size, y, x, y + sign * size * 1.25, cyan);
      line(
        c,
        x + size * 0.5 * sign,
        y + size * 0.6,
        x - size * 0.5 * sign,
        y - size * 0.6,
        cyan,
      );
    }
    c.beginPath();
    c.ellipse(x, y, size * 1.7, size, 0, 0, tau);
    c.strokeStyle = "#09edce77";
    c.stroke();
  });
}
function sweepRadar(c: CanvasRenderingContext2D, t: number) {
  c.save();
  c.translate(510, 347);
  c.scale(1, 0.56);
  c.strokeStyle = "#00ddc9";
  c.rotate((t / 7800) * tau + 1.85);
  const sweep = c.createConicGradient(-1, 0, 0);
  sweep.addColorStop(0, "#00efbd00");
  sweep.addColorStop(1 / tau, "#00efbd44");
  c.beginPath();
  c.moveTo(0, 0);
  c.arc(0, 0, 368, -1, 0);
  c.fillStyle = sweep;
  c.fill();
  line(c, 0, 0, 368, 0, cyan);
  pulse(c, 368, 0, cyan, 4);
  for (let j = 0; j < 4; j++) {
    c.rotate(tau / 4);
    c.beginPath();
    c.arc(0, 0, 368, 0, 0.22);
    c.stroke();
  }
  c.restore();
}

interface Strike {
  event: ThreatEvent;
  zone: number;
  start: number;
}

function drawStrike(
  c: CanvasRenderingContext2D,
  points: number[][],
  { event, zone, start }: Strike,
  t: number,
  width: number,
) {
  const age = t - start;
  if (age < 0 || age >= 1900) return;
  const [dx, dy] = branches[zone][event.id % branches[zone].length];
  const x = points[zone][0] + dx;
  const y = points[zone][1] + dy;
  if (age < 720) {
    // Approach from beyond the panel, keeping the destination attached during drag.
    const angle = random(event.id + 29) * tau;
    const remaining = (1 - age / 720) ** 1.65;
    const u = Math.cos(angle) * 1650;
    const v = Math.sin(angle) * 850;
    const headX = x + u * remaining;
    const headY = y + v * remaining;
    const tailX = headX + u * 0.065;
    const tailY = headY + v * 0.065;
    const trail = c.createLinearGradient(tailX, tailY, headX, headY);
    trail.addColorStop(0, red + "00");
    trail.addColorStop(1, red);
    c.save();
    c.strokeStyle = trail;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(tailX, tailY);
    c.lineTo(headX, headY);
    c.stroke();
    pulse(c, headX, headY, red, 3);
    c.restore();
    return;
  }

  const progress = (age - 720) / 1180;
  const color = event.action === "Blocked" ? cyan : red;
  c.save();
  c.globalAlpha = 1 - progress;
  pulse(c, x, y, color, 8 - progress * 6);
  for (const delay of [0, 0.22]) {
    if (progress < delay) continue;
    const radius = 9 + (progress - delay) * 78;
    c.strokeStyle = color;
    c.beginPath();
    c.ellipse(x, y, radius, radius * 0.5, 0, 0, tau);
    c.stroke();
  }
  if (width >= 650) {
    c.globalAlpha = Math.min(1, (1 - progress) * 2);
    c.font = "bold 11px monospace";
    c.textAlign = "center";
    const offset = 18 + progress * 22;
    const baseline = dy < 32 ? y + offset + 8 : y - offset;
    c.fillStyle = "#041015dc";
    c.fillRect(x - 30, baseline - 11, 60, 15);
    c.fillStyle = color;
    c.fillText(event.action.toUpperCase(), x, baseline);
  }
  c.restore();
}

function drawActivity(
  c: CanvasRenderingContext2D,
  points: number[][],
  t: number,
) {
  sweepRadar(c, t);
  links.forEach(([a, b], i) => {
    const [x, y] = points[a],
      [u, v] = points[b];
    const p = (t / 2450 + i * 0.28) % 1;
    pulse(c, x + (u - x) * p, y + (v - y) * p, cyan, 1.5);
  });
  points.forEach(([x, y], i) => {
    if (i < 2) {
      for (let n = 0; n < 2; n++) {
        const p = (t / 2300 + n * 0.5) % 1;
        c.beginPath();
        c.ellipse(x, y, 25 + 50 * p, 9 + 22 * p, 0, Math.PI, Math.PI * 2);
        c.strokeStyle = cyan;
        c.globalAlpha = 1 - p;
        c.stroke();
        c.globalAlpha = 1;
      }
    }
    pulse(c, x, y, cyan, 4 + Math.sin(t / 260 + i) * 1.4);
  });
}
export function Topology({
  assets,
  events,
  selected,
  choose,
  running,
}: {
  assets: Asset[];
  events: ThreatEvent[];
  selected: string;
  choose: (z: Zone) => void;
  running: boolean;
}) {
  const [angle, rotate] = useState(0),
    drag = useRef<number | null>(null);
  const points = useMemo(
    () =>
      hubs.map(([x, y]) => [
        510 + (x - 510) * Math.cos(angle) - (y - 203) * 2 * Math.sin(angle),
        203 + (y - 203) * Math.cos(angle) + (x - 510) * 0.5 * Math.sin(angle),
      ]),
    [angle],
  );
  const base = useCallback<Draw>(
    (ctx, w, h) => {
      ctx.scale(w / 1020, h / 502);
      drawBase(ctx, points);
      return false;
    },
    [points],
  );
  const strikes = useRef<Strike[]>([]);
  const activity = useCallback<Draw>(
    (ctx, w, h, t, reducedMotion) => {
      ctx.scale(w / 1020, h / 502);
      drawActivity(ctx, points, t);
      const latest = events[0];
      if (reducedMotion || !latest) {
        strikes.current = [];
        return true;
      }
      if (strikes.current[0]?.event.id !== latest.id) {
        const incoming: Strike[] = [];
        for (const event of events) {
          if (event.at !== latest.at) break;
          const zone = zones.indexOf(assets[event.target].zone);
          incoming.push({ event, zone, start: t + incoming.length * 285 });
        }
        strikes.current = [...incoming, ...strikes.current].slice(0, 9);
      }
      for (const strike of strikes.current)
        drawStrike(ctx, points, strike, t, w);
      return true;
    },
    [points, assets, events],
  );
  const background = useCanvas(base, false);
  const ref = useCanvas(activity, running);
  const counts = zones.map((z) => assets.filter((a) => a.zone === z).length);
  return (
    <motion.section
      className="panel corners topology span8"
      variants={{ enter: { opacity: 1 }, start: { opacity: 0 } }}
    >
      <canvas ref={background} aria-hidden />
      <canvas
        ref={ref}
        aria-hidden
        onPointerDown={(e) => {
          drag.current = e.clientX - angle * 170;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current !== null) rotate((e.clientX - drag.current) / 170);
        }}
        onLostPointerCapture={() => (drag.current = null)}
      />
      <div className="topCopy">
        <div className="label teal">
          <i className="dot red" /> Live network topology
        </div>
        <p className="mono tiny mt-1">
          6 zones · {branches.flat().length} monitored nodes · 1 edge firewall
        </p>
      </div>
      <div className="radarKey">
        Attack pulse <b /> <br />
        Shared, blocked <b />
        <br />
        Radar sweep <b />
      </div>
      {zones.map((z, i) => {
        const a = assets[i],
          title = a.host + " · " + severity(a.risk) + " risk " + a.risk;
        return (
          <button
            key={z}
            className="hub"
            aria-pressed={selected === z}
            aria-label={z + " " + title}
            onClick={() => choose(z)}
            style={{
              left: points[i][0] / 10.2 + "%",
              top: points[i][1] / 5.02 + "%",
            }}
          >
            <span>
              <b>{z}</b>
              {
                [
                  "Under attack",
                  "Reconnaissance",
                  "Minor attack",
                  counts[i] + " assets",
                  "",
                  counts[i] + " assets",
                ][i]
              }
            </span>
            <em>{title}</em>
          </button>
        );
      })}
      <div className="zoneKeys">
        {[1, 5, 2, 3, 0].map((i) => (
          <button
            key={i}
            aria-pressed={selected === zones[i]}
            onClick={() => choose(zones[i])}
          >
            <i className="dot teal" /> {zones[i]} <small>{counts[i]}</small>
          </button>
        ))}
      </div>
      <button
        className="rotate mono tiny"
        onClick={() => rotate(0)}
        disabled={!angle}
      >
        {angle ? "Reset rotation" : "drag to rotate"}
      </button>
    </motion.section>
  );
}
