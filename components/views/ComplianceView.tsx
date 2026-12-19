import { memo, useCallback, useState } from "react";
import { Check, X, AlertCircle } from "lucide-react";
import { controls, domains, coverage, health } from "@/lib/data";
import { colors, duration } from "@/lib/format";
import { evidence, frameworks, levels, type Framework } from "@/types";
import {
  Panel,
  Heading,
  Options,
  Avatar,
  Empty,
  type ViewProps,
} from "../ui/Panel";
import { FrameworkRings } from "../charts/FrameworkRings";
const tones = {
  Collected: "#19edc5",
  Pending: "#49baff",
  Expired: "#ffbf10",
  Missing: "#ff345c",
};
const day = 86400000;
function Audit({
  tick,
  now,
  framework,
}: {
  tick: number;
  now: number;
  framework: Framework;
}) {
  const remaining =
    (23 * day + 34058000 - ((tick * 1000) % (90 * day)) + 90 * day) %
    (90 * day);
  const score = coverage(controls.filter((c) => c.framework === framework));
  const days = Math.floor(remaining / day);
  return (
    <Panel
      label="◷ External audit"
      title={framework + " recertification audit"}
      className="span3 audit corners"
    >
      <p>Norme & Lind Assurance</p>
      <div className="days tools">
        <strong className="display">{Math.floor(remaining / day)}</strong>
        <div>
          <span className="label">Days</span>
          <p className="mono">{duration(remaining % day)}</p>
        </div>
      </div>
      <div className="row mb-2">
        Readiness<strong>{score}%</strong>
      </div>
      <div className="track">
        <i style={{ width: score + "%" }} />
      </div>
      <div className="row tiny mt-4">
        Today<span>{days} days to audit</span>
      </div>
      <div className="calendar">
        {Array.from({ length: Math.min(26, days + 3) }, (_, i) => (
          <i
            key={i}
            title={"Day +" + i}
            style={{
              background:
                i === 0
                  ? "white"
                  : i >= days
                    ? "var(--red)"
                    : i === days - 7
                      ? "var(--blue)"
                      : i === days - 3
                        ? "var(--amber)"
                        : undefined,
            }}
          />
        ))}
      </div>
      <div className="dates">
        {["Evidence freeze", "Mock audit", "Fieldwork"].map((v, i) => (
          <div className="row" key={v}>
            <span>
              <i className="dot teal" /> {v}
            </span>
            {new Date(now + remaining - [7, 3, 0][i] * day).toLocaleDateString(
              "en-US",
              { month: "short", day: "numeric", timeZone: "UTC" },
            )}
          </div>
        ))}
      </div>
    </Panel>
  );
}
function Evidence({
  activeFilter,
  choose,
}: {
  activeFilter: string;
  choose: (value: string) => void;
}) {
  const totals = evidence.map(
    (e) => controls.filter((c) => c.status === e).length,
  );
  return (
    <Panel
      label="Evidence"
      title={controls.length + " artifacts across 4 frameworks"}
      className="span4 evidence"
    >
      <div className="strip">
        {evidence.map((e, i) => (
          <i key={e} style={{ background: tones[e], flex: totals[i] }} />
        ))}
      </div>
      <div className="pair">
        {evidence.map((e, i) => (
          <button
            key={e}
            className="tile"
            aria-pressed={activeFilter === e}
            style={{ borderLeftColor: tones[e] }}
            onClick={() => choose(e)}
          >
            <div className="row">
              {e}
              <span className="mono tiny">
                {Math.round((totals[i] / controls.length) * 100)}%
              </span>
            </div>
            <strong className="display">{totals[i]}</strong>
            <p className="tiny muted">
              {
                [
                  "Pulled automatically",
                  "Awaiting review",
                  "Refresh required",
                  "Blocking controls",
                ][i]
              }
            </p>
          </button>
        ))}
      </div>
      <p className="expiry">
        <i className="dot amber" /> Next expiry: firewall rule review, in 3 days
      </p>
    </Panel>
  );
}
export function ComplianceView({ state: s, limit, resetLimit }: ViewProps) {
  const [framework, setFramework] = useState<Framework>(frameworks[0]),
    [filter, setFilter] = useState("All"),
    [domain, setDomain] = useState(""),
    [cell, setCell] = useState("");
  const reset = useCallback(() => {
    setFilter("All");
    setDomain("");
    setCell("");
    resetLimit();
  }, [resetLimit]);
  return (
    <>
      <Heading
        label="Compliance / Continuous"
        title="Audit readiness, control by control"
        description={
          "4 frameworks · " +
          controls.length +
          " controls · evidence collected automatically where possible"
        }
      >
        <span className="pill">
          <Avatar index={2} />
          Owner <strong>Ines Varga</strong>, GRC lead
        </span>
      </Heading>
      <div className="grid12 compliance">
        <FrameworkRings
          selected={framework}
          choose={(f) => {
            reset();
            setFramework(f);
          }}
        />
        <Audit tick={s.tick} now={s.now} framework={framework} />
        <Evidence
          activeFilter={filter}
          choose={(v) => {
            reset();
            if (filter !== v) setFilter(v);
          }}
        />
        <Checklist
          framework={framework}
          filter={filter}
          domain={domain}
          limit={limit}
          reset={reset}
          setFilter={setFilter}
        />
        <Panel
          label="Control health"
          title="Passing rate by domain"
          className="span4 health"
          actions={<span className="mono tiny">{cell || "12 weeks"}</span>}
        >
          <div className="heat">
            {domains.map((d, i) => (
              <div key={d}>
                <span>{d}</span>
                {health[frameworks.indexOf(framework)][i].map((value, j) => {
                  const label = d + " · W" + (j + 1) + " · " + value + "%";
                  return (
                    <button
                      key={j}
                      title={label}
                      aria-label={label}
                      aria-pressed={cell === label}
                      style={{
                        background:
                          value >= 90
                            ? "#00eab5"
                            : value >= 80
                              ? "#4b5868"
                              : "#f4214e",
                        opacity: 0.4 + (value % 10) * 0.06,
                      }}
                      onClick={() => {
                        reset();
                        if (cell !== label) {
                          setCell(label);
                          setDomain(d);
                        }
                      }}
                    />
                  );
                })}
              </div>
            ))}
            <div>
              <span />
              {Array.from({ length: 12 }, (_, j) => (
                <small key={j}>W{j + 1}</small>
              ))}
            </div>
          </div>
          <div className="row tiny key">
            <span>Below 80%</span>
            <span>80%–89%</span>
            <span>≥ 90%</span>
          </div>
        </Panel>
      </div>
    </>
  );
}
const Checklist = memo(function Checklist({
  framework,
  filter,
  domain,
  limit,
  reset,
  setFilter,
}: {
  framework: Framework;
  filter: string;
  domain: string;
  limit: number;
  reset: () => void;
  setFilter: (v: string) => void;
}) {
  const global = evidence.some((e) => e === filter);
  const rows = controls.filter(
    (c) =>
      (global ? c.status === filter : c.framework === framework) &&
      levels.indexOf(c.severity) <= limit &&
      (!domain || c.domain === domain) &&
      (global ||
        filter === "All" ||
        (filter === "Passing") === (c.status === "Collected")),
  );

  return (
    <Panel
      label="Control checklist"
      title={
        (global ? filter : framework) +
        " controls" +
        (domain ? " · " + domain : "")
      }
      className="span8 checklist"
      actions={
        <div className="tools">
          {(domain || global) && (
            <button className="btn" onClick={reset}>
              Reset
            </button>
          )}
          <Options
            items={["All", "Needs work", "Passing"]}
            value={filter}
            choose={setFilter}
          />
        </div>
      }
    >
      <div className="scroll checks">
        {rows.length ? (
          <table>
            <thead>
              <tr>
                <th />
                <th>ID</th>
                <th>Control</th>
                <th>Criticality</th>
                <th>Evidence</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => {
                const Icon =
                  c.status === "Collected"
                    ? Check
                    : c.status === "Pending"
                      ? AlertCircle
                      : X;
                return (
                  <tr key={c.id}>
                    <td>
                      <Icon style={{ color: tones[c.status] }} />
                    </td>
                    <td className="mono">{c.id}</td>
                    <td>
                      <strong>{c.name}</strong>
                      <p className="tiny muted">
                        {global ? c.framework + " · " : ""}
                        {c.domain}, {c.scope}
                      </p>
                    </td>
                    <td>
                      <span
                        className="tag"
                        style={{ color: colors[c.severity] }}
                      >
                        ● {c.severity}
                      </span>
                    </td>
                    <td>
                      <span className="tag" style={{ color: tones[c.status] }}>
                        ● {c.status}
                      </span>
                    </td>
                    <td>
                      <Avatar index={i % 4} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <Empty reset={reset} />
        )}
      </div>
    </Panel>
  );
});
