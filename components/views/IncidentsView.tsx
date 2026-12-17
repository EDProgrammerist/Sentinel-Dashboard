import { useState } from "react";
import { Clock, FileDown, Server, Check } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { colors, duration, time } from "@/lib/format";
import { levels, type Incident } from "@/types";
import {
  Panel,
  Heading,
  Avatar,
  Score,
  Empty,
  type ViewProps,
} from "../ui/Panel";
const staff = ["Rhea Castellanos", "Javier Cruz", "Ines Varga", "Mika Santos"];
const playbooks = [
  "Account takeover",
  "Endpoint isolation",
  "Cloud permissions",
  "Travel review",
  "DNS anomaly",
  "VPN access",
  "Protocol review",
  "Device trust",
];
const stageAt = (item: Incident, now: number) =>
  item.timeline.filter((step) => step.at <= now).length - 1;
function Timeline({ item, now }: { item: Incident; now: number }) {
  const index = stageAt(item, now),
    reduced = useReducedMotion();
  const first = item.timeline[0].at;
  return (
    <Panel
      label="Timeline"
      title="Detection to containment"
      className="timeline"
      actions={
        <span className="tools mono tiny">
          <Clock /> opened {time(first)} UTC ·{" "}
          {Math.floor((now - first) / 60000)}m ago
        </span>
      }
    >
      <div className="phases label">
        {["Detection", "Triage", "Containment", "Recovery"].map((p, i) => (
          <span
            key={p}
            style={{
              color: [
                "var(--red)",
                "var(--amber)",
                "var(--teal)",
                "var(--muted)",
              ][i],
            }}
          >
            {p}
          </span>
        ))}
      </div>
      <div className="rail">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: [8, 27, 35, 55, 63, 83, 97][index] + "%" }}
          transition={{ duration: reduced ? 0 : 1.2 }}
        >
          <b>NOW</b>
        </motion.div>
        {item.timeline.slice(0, 6).map((step, i) => (
          <motion.div
            className="step"
            key={step.detail}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduced ? 0 : i * 0.14 }}
            style={{
              left: 3 + i * 14 + "%",
              color:
                i > index
                  ? "#657781"
                  : i < 2
                    ? "var(--red)"
                    : i < 4
                      ? "var(--amber)"
                      : "var(--teal)",
            }}
          >
            <i />
            <div>
              <span className="mono tiny muted">
                {i <= index ? time(step.at) : "Pending"}
              </span>
              <strong>{step.detail}</strong>
              <span className="tiny muted">
                {
                  [
                    "WAF rule 3101",
                    "Threat intel",
                    "Rhea C.",
                    "Javier C.",
                    "Auto · PB",
                    "Rhea C.",
                  ][i]
                }
              </span>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="log mono tiny">
        {item.timeline.slice(Math.max(index - 1, 0), index + 1).map((step) => (
          <p key={step.detail}>
            &gt; {time(step.at)} {item.id} · {step.stage} · {step.detail}
          </p>
        ))}
      </div>
    </Panel>
  );
}
export function IncidentsView({ state: s, limit, resetLimit }: ViewProps) {
  const [id, setId] = useState(""),
    [level, setLevel] = useState(""),
    [owners, assign] = useState<Record<string, number>>({}),
    [escalated, escalate] = useState<string[]>([]);
  const queue = s.incidents.filter(
    (i) =>
      levels.indexOf(i.severity) <= limit && (!level || level === i.severity),
  );
  const item = queue.find((i) => i.id === id) ?? queue[0];
  const open = s.incidents.filter((i) => stageAt(i, s.now) < 6).length;
  const index = item ? stageAt(item, s.now) : 0;
  const owner = item ? (owners[item.id] ?? 0) : 0;
  const book =
    "PB-0" +
    (7 + s.incidents.indexOf(item)) +
    " " +
    playbooks[s.incidents.indexOf(item)];
  const report = queue
    .map((i) =>
      [
        i.id,
        i.title,
        i.severity,
        i.timeline[stageAt(i, s.now)].stage,
        staff[owners[i.id] ?? 0],
      ].join(" | "),
    )
    .join("\n");
  return (
    <>
      <Heading
        label="Incidents · Response"
        title="Incident response queue"
        description={
          open +
          " open · " +
          s.incidents.length +
          " in the last 24 h · simulated response"
        }
      >
        <span className="pill">
          On shift{" "}
          <span className="staff">
            {staff.map((name, i) => (
              <Avatar key={name} index={i} />
            ))}
          </span>
        </span>
        <a
          className="btn"
          href={
            "data:text/plain;charset=utf-8," +
            encodeURIComponent("Sentinel simulated incident report\n" + report)
          }
          download="sentinel-report.txt"
        >
          <FileDown />
          Export report
        </a>
      </Heading>
      <div className="grid12 incidents">
        <Panel
          label="Queue"
          title="By severity, newest first"
          className="span4"
          actions={<span className="mono tiny">{queue.length} shown</span>}
        >
          <div className="counts">
            {levels.map((l) => (
              <button
                className="tile"
                key={l}
                style={{ borderTopColor: colors[l] }}
                aria-pressed={level === l}
                onClick={() => {
                  resetLimit();
                  setLevel(l === level ? "" : l);
                }}
              >
                <strong className="display">
                  {s.incidents.filter((i) => i.severity === l).length}
                </strong>
                {l}
              </button>
            ))}
          </div>
          <div className="scroll queue">
            {queue.map((i) => {
              const step = stageAt(i, s.now),
                progress = Math.round((100 * (step + 1)) / 7),
                color = colors[i.severity];
              return (
                <button
                  key={i.id}
                  aria-pressed={i === item}
                  style={{ borderLeftColor: color }}
                  className="tile"
                  onClick={() => setId(i.id)}
                >
                  <div className="tools tiny muted">
                    <i className="dot" style={{ color }} />
                    <span className="mono">{i.id}</span>
                    {s.now - i.timeline[0].at >= 3600000
                      ? Math.floor((s.now - i.timeline[0].at) / 3600000) + "h"
                      : Math.floor((s.now - i.timeline[0].at) / 60000) + "m"}
                    <Avatar index={owners[i.id] ?? 0} />
                  </div>
                  <strong>{i.title}</strong>
                  <div className="tools">
                    <span className="tag" style={{ color }}>
                      ● {i.severity}
                    </span>
                    <span className="tag teal">{i.timeline[step].stage}</span>
                    <div className="track">
                      <i style={{ width: progress + "%" }} />
                    </div>
                    <span className="mono tiny muted">{progress}%</span>
                  </div>
                </button>
              );
            })}
            {!item && (
              <Empty
                reset={() => {
                  resetLimit();
                  setLevel("");
                }}
              />
            )}
          </div>
        </Panel>
        {item && (
          <div key={item.id} className="stack span8 detail">
            <div className="panel banner row">
              <div>
                <div className="tools tiny">
                  <span className="mono">{item.id}</span>
                  <span
                    className="tag"
                    style={{ color: colors[item.severity] }}
                  >
                    ● {item.severity}
                  </span>
                  <span className="tag teal">{item.timeline[index].stage}</span>{" "}
                  · {book}
                </div>
                <h3>{item.title}</h3>
                <p>
                  {item.targets.length} hosts ·{" "}
                  {
                    s.events.filter((e) => item.targets.includes(e.target))
                      .length
                  }{" "}
                  recent events · {s.assets[item.targets[0]].ip}
                </p>
              </div>
              <div className="deadline">
                <div className="label">
                  {index === 6 ? "Resolved in" : "Resolve within"}
                </div>
                <span className="display">
                  {duration(
                    index === 6
                      ? item.timeline[6].at - item.timeline[0].at
                      : item.timeline[6].at - s.now,
                  )}
                </span>
              </div>
              <div className="owner tools">
                <Avatar index={owner} />
                <div>
                  <strong>{staff[owner]}</strong>
                  <p className="tiny muted">SOC lead (shift B)</p>
                  <button
                    disabled={escalated.includes(item.id)}
                    onClick={() => escalate([...escalated, item.id])}
                  >
                    {escalated.includes(item.id) ? "Escalated" : "↑ Escalate"}
                  </button>{" "}
                  <button
                    onClick={() =>
                      assign({
                        ...owners,
                        [item.id]: (owner + 1) % staff.length,
                      })
                    }
                  >
                    Reassign
                  </button>
                </div>
              </div>
            </div>
            <Timeline now={s.now} item={item} />
            <div className="pair mobileStack">
              <Panel
                label="Affected hosts"
                title={item.targets.length + " in scope"}
                actions={<Server />}
              >
                <div className="hosts scroll">
                  {item.targets.map((id) => {
                    const a = s.assets[id];
                    return a ? (
                      <div key={id} className="tile row">
                        <div>
                          <strong>{a.host}</strong>{" "}
                          <span className="mono tiny muted">{a.ip}</span>
                          <p className="tiny">{a.zone}</p>
                        </div>
                        <div className="text-right">
                          <span
                            className={"tag " + (a.external ? "amber" : "blue")}
                          >
                            {a.external && index >= 4
                              ? "Rate-limited"
                              : "Monitoring"}
                          </span>
                          <p className="mono tiny muted">
                            {s.events.filter((e) => e.target === id).length}{" "}
                            events
                          </p>
                        </div>
                      </div>
                    ) : null;
                  })}
                </div>
              </Panel>
              <Panel
                label="Playbook"
                title={book}
                actions={
                  <span className="tools mono tiny">
                    {index + 1}/7
                    <Score
                      value={Math.round(((index + 1) * 100) / 7)}
                      color="var(--teal)"
                    />
                  </span>
                }
              >
                <div className="tasks scroll">
                  {item.timeline.map((step, i) => (
                    <div className="tools" key={step.detail}>
                      <span
                        className={i <= index ? "teal" : ""}
                        aria-label={i <= index ? "Complete" : "Pending"}
                      >
                        {i <= index && <Check />}
                      </span>
                      {step.detail}
                      <Avatar index={owner} />
                    </div>
                  ))}
                </div>
                <div className="nextTask">
                  {item.timeline[index + 1]?.detail ?? "Response complete"}
                </div>
              </Panel>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
