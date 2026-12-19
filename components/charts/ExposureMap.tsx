import { useRef, useState } from "react";
import { zones, type Asset } from "@/types";
import { colors } from "@/lib/format";
import { severity } from "@/lib/data";
import { project, diamondHit, dot, line, tau } from "@/lib/canvas";
import { useCanvas, type Draw } from "@/hooks/useCanvas";
import { Panel } from "../ui/Panel";
type Context = CanvasRenderingContext2D;
type Tower = {
  x: number;
  y: number;
  unit: number;
  height: number;
  asset: Asset;
};
const districts = [
  { x: 396, y: 542, w: 164, d: 132, zone: 0 },
  { x: 386, y: 326, w: 142, d: 144, zone: 1 },
  { x: 632, y: 206, w: 174, d: 118, zone: 2 },
  { x: 221, y: 424, w: 145, d: 128, zone: 4 },
  { x: 545, y: 432, w: 193, d: 129, zone: 5 },
];
const scanDuration = 1350;

function drawEntryScan(c: Context, progress: number) {
  c.save();
  c.translate(160 + progress * 610, 150 + progress * 325);
  c.rotate(-0.52);
  c.globalAlpha = Math.sin(progress * Math.PI) * 0.7;
  const trail = c.createLinearGradient(0, -70, 0, 0);
  trail.addColorStop(0, "#1af5d400");
  trail.addColorStop(1, "#1af5d440");
  c.fillStyle = trail;
  c.fillRect(-305, -70, 610, 70);
  line(c, -305, 0, 305, 0, "#58fff0");
  c.restore();
}
function polygon(
  c: Context,
  coords: number[][],
  fill: string,
  stroke?: string,
) {
  c.beginPath();
  for (const [x, y] of coords) c.lineTo(x, y);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function platform(
  c: Context,
  { x, y, w, d, zone }: (typeof districts)[number],
  active: boolean,
) {
  c.save();
  c.translate(x, y);
  const front = (w + d) * 0.29,
    side = (w - d) * 0.29;
  for (const [u, v] of [
    [w - d, front],
    [w, side],
    [-d, -side],
  ]) {
    c.setLineDash([2, 4]);
    line(c, u, v, u, v + 120, "#1dd5e460");
  }
  c.setLineDash([]);
  polygon(
    c,
    [
      [0, -front],
      [w, side],
      [w - d, front],
      [-d, -side],
    ],
    active ? "#0d2530" : "#0b1721",
    "#17dddc",
  );
  c.translate(-d + 15, -side - 1);
  c.rotate(0.52);
  c.transform(1, 0, -0.48, 1, 0, 0);
  c.fillStyle = "#ffffff";
  c.font = "bold 12px monospace";
  c.fillText(zones[zone].toUpperCase().split("").join(" "), 0, 0);
  c.restore();
}
function device(
  c: Context,
  { x, y, unit: r, height: h, asset }: Tower,
  selected: boolean,
  rising: boolean,
) {
  c.save();
  c.translate(x, y);
  const color = colors[severity(asset.risk)],
    dim = asset.risk < 24,
    top = dim ? "#304556" : color + "aa";
  const disk = asset.kind === "Object storage" && asset.risk >= 40,
    pc = asset.kind === "Laptop" || asset.kind === "Workstation";
  c.shadowColor = "#000";
  c.shadowBlur = rising ? 0 : 10;
  if (disk) {
    const shade = c.createLinearGradient(-r, 0, r, 0);
    shade.addColorStop(0, "#142533");
    shade.addColorStop(0.5, "#223243");
    shade.addColorStop(1, "#0b141d");
    c.fillStyle = shade;
    c.fillRect(-r, -h, r * 2, h);
    for (let i = 0; i <= 3; i++) {
      c.beginPath();
      c.ellipse(0, (-h * i) / 3, r, r * 0.54, 0, 0, tau);
      c.fillStyle = i === 3 ? top : shade;
      c.fill();
      c.strokeStyle = i === 2 ? color : "#365064";
      c.stroke();
    }
  } else {
    polygon(
      c,
      [
        [0, 0],
        [-r, -r * 0.57],
        [-r, r * -0.57 - h],
        [0, -h],
      ],
      "#21303e",
    );
    polygon(
      c,
      [
        [0, 0],
        [r, -r * 0.57],
        [r, -r * 0.57 - h],
        [0, -h],
      ],
      "#101b27",
    );
    polygon(
      c,
      [
        [-r, -r * 0.57],
        [0, 0],
        [r, -r * 0.57],
        [0, -r * 1.14],
      ].map(([u, v]) => [u, v - h]),
      pc || asset.kind === "Controller" ? "#283848" : top,
      "#ffffff26",
    );
    c.shadowBlur = 0;
    if (pc)
      polygon(
        c,
        [
          [0, -h - r],
          [r * 0.2, -h - r * 2.3],
          [r * 1.42, -h - r * 1.61],
          [r * 1.25, -h - r * 0.32],
        ],
        top,
        "#ffffff26",
      );
    else if (asset.kind === "Controller")
      polygon(
        c,
        [
          [-r + 3, -h - r * 0.57 + 4],
          [-3, -h + 4],
          [-3, -4],
          [-r + 3, -r * 0.57 - 4],
        ],
        top,
      );
    else {
      c.shadowColor = color;
      c.shadowBlur = dim || rising ? 0 : 5;
      c.lineWidth = dim ? 1.3 : 2.8;
      for (let j = 7; j < h - 3; j += 13)
        line(c, -r + 3, -j - r * 0.48, -4, -j - 2, dim ? "#419ea7" : color);
    }
  }
  if (asset.external || selected) {
    const base = -h - (disk ? 0 : r * 0.57);
    line(c, 0, base, 0, base - (selected ? 46 : 30), "#fff");
    dot(
      c,
      0,
      base - (selected ? 46 : 30),
      selected ? 4 : 2.5,
      selected ? "white" : color,
    );
  }
  c.restore();
}
export function ExposureMap({
  assets,
  selected,
  choose,
  running,
  trace,
}: {
  trace: (id: number | undefined) => void;
  assets: Asset[];
  selected?: Asset;
  choose: (id: number) => void;
  running: boolean;
}) {
  const shapes = useRef<Tower[]>([]),
    [hover, setHover] = useState<number>();
  const groups = districts.map(({ zone }) =>
    assets.filter(
      (a) => a.zone === zones[zone] || (zone === 4 && a.zone === "Endpoints"),
    ),
  );
  const draw: Draw = (c, w, h, t) => {
    c.save();
    c.scale(w / 894, h / 718);
    line(c, 418, 310, 574, 175, "#30848b");
    const towers: Tower[] = [];
    let rising = false;
    districts.forEach((d, i) => {
      const rows = groups[i],
        count = i === 2 ? 6 : i === 4 ? 8 : 9;
      const active = selected && rows.includes(selected);
      platform(c, d, !!active);
      const visible =
        rows.length > count
          ? Array.from(
              { length: count },
              (_, k) =>
                rows[
                  k < 3
                    ? k
                    : Math.floor(
                        ((k - 2) ** 1.75 * (rows.length - 3)) /
                          (count - 2) ** 1.75,
                      ) + 2
                ],
            )
          : rows.slice();
      if (active && !visible.includes(selected)) visible[count - 1] = selected;
      visible.forEach((asset, j) => {
        const pos = project(
          (j % 3) - 1,
          Math.floor(j / 3) - 1,
          i === 4 ? 47 : 41,
        );
        const progress = running
          ? Math.min(1, Math.max(0, (t - i * 90 - j * 45) / 690))
          : 1;
        if (progress < 1) rising = true;
        const height = [49, 71, asset.risk < 40 ? 22 : 51, 6, 72][i];
        towers.push({
          asset,
          x: d.x + (d.w - d.d) / 2 + pos.x,
          y: d.y + pos.y * 1.15,
          unit: i === 3 ? 19 : i === 0 ? 17 : 21,
          height: height * (1 - (1 - progress) ** 3),
        });
      });
    });
    shapes.current = towers.sort((a, b) => a.y - b.y);
    for (const tower of towers)
      device(c, tower, tower.asset.id === (hover ?? selected?.id), rising);
    const scanning = running && towers.length > 0 && t < scanDuration;
    if (scanning) drawEntryScan(c, t / scanDuration);
    c.restore();
    return rising || scanning;
  };
  const ref = useCanvas(draw, running);
  function hit(e: React.MouseEvent<HTMLCanvasElement>) {
    const x = (e.nativeEvent.offsetX * 894) / e.currentTarget.clientWidth,
      y = (e.nativeEvent.offsetY * 718) / e.currentTarget.clientHeight;
    return shapes.current.findLast((t) =>
      diamondHit(
        x - t.x,
        y - t.y + t.unit * 0.57,
        t.unit,
        t.asset.kind === "Laptop" || t.asset.kind === "Workstation"
          ? 40
          : t.height,
      ),
    )?.asset;
  }
  const focus = assets.find((a) => a.id === hover);
  return (
    <Panel
      label="Explore map"
      title="Zones lit by risk"
      className="span7 exposure corners"
      actions={
        <div className="tools tiny">
          {Object.entries(colors).map(([name, color]) => (
            <span key={name}>
              <b style={{ color }}>■</b> {name}
            </span>
          ))}
          <span>╿ Internet-facing</span>
        </div>
      }
    >
      <canvas
        aria-label="Device map. Use the inventory to select any device."
        ref={ref}
        onMouseMove={(e) => {
          const id = hit(e)?.id;
          setHover(id);
          trace(id);
        }}
        onMouseLeave={() => {
          setHover(undefined);
          trace(undefined);
        }}
        onClick={(e) => {
          const a = hit(e);
          if (a) choose(a.id);
        }}
        style={{ cursor: focus ? "pointer" : "default" }}
      />
      <p className="mapHint mono tiny muted">
        {focus
          ? focus.host + " · " + severity(focus.risk) + " " + focus.risk
          : "Hover an object or a card to trace it"}
      </p>
      <div className="zoneSummary">
        {districts.map(({ zone }, i) => (
          <span key={zone}>
            <i className="dot red" /> {zones[zone]}{" "}
            <b>{groups[i].filter((a) => a.risk >= 65).length} at risk</b>
          </span>
        ))}
      </div>
    </Panel>
  );
}
