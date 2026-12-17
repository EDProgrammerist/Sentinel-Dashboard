import { motion } from "framer-motion";
import { ShieldCheck, CircleAlert } from "lucide-react";
import { metrics, type State } from "@/lib/simulation";
import { severity } from "@/lib/data";
import { Panel } from "../ui/Panel";
import { MiniBars } from "./MiniBars";
export function Risk({ state }: { state: State }) {
  const { risk } = metrics(state);
  const drivers = [...new Set(state.events.map((e) => e.name))]
    .map((name) => ({
      name,
      count: state.events.filter(
        (e) => e.name === name && e.action === "Flagged",
      ).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
  const { blocked, flagged } = state.totals;
  return (
    <div className="stack span4 riskStack">
      <Panel
        className="risk corners"
        label="Threat level"
        title="Composite risk, now"
        actions={<span className="tag amber">↗ {risk} / 100</span>}
      >
        <div className="pair gauge">
          <svg
            viewBox="0 0 240 145"
            role="img"
            aria-label={"Composite risk " + risk + " of 100"}
          >
            {Array.from({ length: 41 }, (_, i) => (
              <path
                key={i}
                transform={"rotate(" + (-90 + i * 4.5) + " 120 125)"}
                d="M120 22V42"
                stroke={
                  i > risk * 0.4
                    ? "#583808"
                    : i < 12
                      ? "#12ead6"
                      : i < 20
                        ? "#49cdf5"
                        : i < 34
                          ? "#ffbe00"
                          : "#ff4260"
                }
                strokeWidth="2.6"
              />
            ))}
            {[0, 25, 50, 75, 100].map((n, i) => (
              <text
                key={n}
                x={[6, 39, 120, 201, 231][i]}
                y={[128, 47, 12, 47, 128][i]}
                textAnchor="middle"
                fill="white"
                fontSize="9"
              >
                {n}
              </text>
            ))}
            <motion.g
              style={{ transformOrigin: "120px 125px" }}
              initial={{ rotate: -90 }}
              animate={{ rotate: risk * 1.8 - 90 }}
              transition={{ duration: 0.9 }}
            >
              <path d="M120 44V74" stroke="white" strokeWidth="2" />
            </motion.g>
            <text
              x="120"
              y="129"
              textAnchor="middle"
              fill="white"
              style={{ font: "500 44px var(--display)" }}
            >
              {risk}
            </text>
          </svg>
          <div className="drivers">
            <strong className="display">{severity(risk)}</strong>
            <p>Top drivers</p>
            {drivers.map(({ name, count }) => (
              <div key={name}>
                <div className="row">
                  {name}
                  <span className="mono">{count}</span>
                </div>
                <div className="track">
                  <i
                    style={{
                      width: (count / Math.max(1, drivers[0].count)) * 90 + "%",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Panel>
      <div className="pair">
        {(["blocked", "flagged"] as const).map((field) => {
          const Icon = field === "blocked" ? ShieldCheck : CircleAlert;
          return (
            <section className={"panel mini " + field} key={field}>
              <div className="label tools">
                <Icon />
                {field === "blocked"
                  ? "Blocked · session"
                  : "Alerted · flagged"}
              </div>
              <motion.div
                className="display"
                key={state.totals[field]}
                initial={{ y: 3, opacity: 0.65 }}
                animate={{ y: 0, opacity: 1 }}
              >
                {state.totals[field].toLocaleString("en-US")}
              </motion.div>
              {field === "blocked" ? (
                <p>
                  {((blocked / (blocked + flagged)) * 100).toFixed(1)}% of
                  inbound attacks
                </p>
              ) : (
                ["Critical", "High"].map((l) => (
                  <div className="row" key={l}>
                    {l} · latest 250
                    <b>
                      {
                        state.events.filter(
                          (e) => e.severity === l && e.action === "Flagged",
                        ).length
                      }
                    </b>
                  </div>
                ))
              )}
              <small className="mono">Last 90 s</small>
              <MiniBars
                samples={state.samples}
                field={field}
                tick={state.tick}
              />
            </section>
          );
        })}
      </div>
    </div>
  );
}
