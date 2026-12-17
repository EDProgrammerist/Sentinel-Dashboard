import { motion, useReducedMotion } from "framer-motion";
import { controls, coverage } from "@/lib/data";
import { frameworks, type Framework } from "@/types";
import { Panel } from "../ui/Panel";
const groups = frameworks.map((f) => controls.filter((c) => c.framework === f));
const palette = ["#00f3bf", "#43a9ff", "#ffb800", "#a5f5ef"];
export function FrameworkRings({
  selected,
  choose,
}: {
  selected: Framework;
  choose: (f: Framework) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <Panel
      label="Frameworks"
      title="Coverage by framework"
      className="span5 corners"
      actions={<span className="tiny">↥ Live · simulated</span>}
    >
      <div className="rings">
        <svg viewBox="0 0 330 330" aria-hidden>
          {frameworks.map((f, i) => {
            const r = 146 - i * 23,
              p = coverage(groups[i]) / 100;
            return (
              <g
                key={f}
                transform="rotate(-90 165 165)"
                onClick={() => choose(f)}
                style={{ cursor: "pointer" }}
              >
                <circle
                  cx="165"
                  cy="165"
                  r={r}
                  fill="none"
                  stroke="#1e292f"
                  strokeWidth="14"
                />
                <motion.circle
                  cx="165"
                  cy="165"
                  r={r}
                  fill="none"
                  stroke={palette[i]}
                  opacity={selected === f ? 1 : 0.72}
                  strokeWidth="14"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: p }}
                  transition={{
                    duration: reduced ? 0 : 1.2,
                    delay: reduced ? 0 : i * 0.1,
                  }}
                />
                <motion.circle
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: reduced ? 0 : 1.2 }}
                  cx={165 + r * Math.cos(p * Math.PI * 2)}
                  cy={165 + r * Math.sin(p * Math.PI * 2)}
                  r="5.8"
                  fill="white"
                  opacity=".7"
                />
              </g>
            );
          })}
          <text
            x="165"
            y="173"
            fill="white"
            textAnchor="middle"
            style={{ font: "500 49px var(--display)" }}
          >
            {coverage(controls)}
          </text>
          <text x="165" y="196" textAnchor="middle" fontSize="11" fill="white">
            OVERALL SCORE
          </text>
        </svg>
        <div>
          {frameworks.map((f, i) => (
            <button
              key={f}
              aria-pressed={f === selected}
              onClick={() => choose(f)}
              className="tile"
            >
              <span className="row">
                <strong>
                  <i className="dot" style={{ color: palette[i] }} /> {f}
                </strong>
                <b>{coverage(groups[i])}%</b>
              </span>
              <span className="row tiny muted">
                {
                  [
                    "Information security",
                    "Personal data",
                    "Cloud workloads",
                    "Card payments",
                  ][i]
                }
                <span>
                  {groups[i].filter((c) => c.status === "Collected").length}/
                  {groups[i].length}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </Panel>
  );
}
