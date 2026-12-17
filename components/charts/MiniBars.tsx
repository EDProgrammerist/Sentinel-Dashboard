import { useState } from "react";
import type { State } from "@/lib/simulation";
export function MiniBars({
  samples,
  field,
  tick,
}: {
  samples: State["samples"];
  field: keyof State["totals"];
  tick: number;
}) {
  const [index, setIndex] = useState(29);
  const history = samples.slice(-30);
  const label =
    history[index][field] +
    " " +
    field +
    " · " +
    (29 - index) * 3 +
    "–" +
    (30 - index) * 3 +
    "s ago";
  return (
    <div
      className="bars"
      role="slider"
      tabIndex={0}
      aria-label={field + " history"}
      aria-valuemin={0}
      aria-valuemax={29}
      aria-valuenow={index}
      aria-valuetext={label}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") setIndex(Math.max(0, index - 1));
        if (event.key === "ArrowRight") setIndex(Math.min(29, index + 1));
      }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setIndex(
          Math.max(
            0,
            Math.min(
              29,
              Math.floor((30 * (event.clientX - rect.left)) / rect.width),
            ),
          ),
        );
      }}
    >
      <output>{label}</output>
      {history.map((s, i) => (
        <i
          key={Math.floor(tick / 3) + i}
          className={i === index ? "current" : ""}
          style={{ height: Math.max(4, s[field] * 11) + "%" }}
        />
      ))}
    </div>
  );
}
