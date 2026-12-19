import { memo, useState } from "react";
import { CircleAlert, Search, ShieldCheck, X } from "lucide-react";
import { zones, levels, type ThreatEvent, type Zone } from "@/types";
import { colors, time } from "@/lib/format";
import { services } from "@/lib/data";
import { Panel, Heading, Empty, type ViewProps } from "../ui/Panel";
import { Playback } from "../shell/TopBar";
import { Topology } from "../hero/Topology";
import { Risk } from "../charts/ThreatGauge";
export function ThreatsView({
  state: s,
  limit,
  resetLimit,
  dispatch,
}: ViewProps) {
  const [query, setQuery] = useState(""),
    [search, setSearch] = useState(false),
    [zone, setZone] = useState<Zone | "">("");
  function reset() {
    setQuery("");
    setZone("");
    setSearch(false);
    resetLimit();
  }
  const term = query.trim().toLowerCase();
  const rows = s.events.filter((e) => {
    const a = s.assets[e.target];
    return (
      a &&
      (!zone || zone === a.zone) &&
      levels.indexOf(e.severity) <= limit &&
      (!term ||
        [a.host, e.name, e.source, e.action, services[zones.indexOf(a.zone)]]
          .join(" ")
          .toLowerCase()
          .includes(term))
    );
  });
  const counts = new Map<number, number>();
  for (const e of rows) counts.set(e.target, (counts.get(e.target) ?? 0) + 1);
  const targets = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 6);
  return (
    <>
      <Heading
        label={"Threats · " + (s.running ? "Live" : "Paused")}
        title="Attack surface under watch"
        description={
          "Vantage Freight · 6 zones · " +
          s.assets.length +
          " assets · edge firewall armed"
        }
      >
        <span className="pill">
          <CircleAlert className="red" />
          <strong>
            {
              new Set(
                rows.filter((e) => e.action === "Flagged").map((e) => e.source),
              ).size
            }
          </strong>{" "}
          active sources
        </span>
        <Playback state={s} dispatch={dispatch} />
      </Heading>
      <div className="grid12 threats">
        <Topology
          assets={s.assets}
          events={s.events}
          running={s.running}
          selected={zone}
          choose={(z) => {
            setQuery("");
            setZone(z === zone ? "" : z);
          }}
        />
        <Risk state={s} />
        <Panel
          label="Attack feed"
          title="Inbound events, newest first"
          className="span7 feed"
          actions={
            <div className="tools">
              {search && (
                <input
                  className="search"
                  aria-label="Search events"
                  type="search"
                  placeholder="Search events"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              )}
              {(zone || search || query) && (
                <button className="btn" onClick={reset}>
                  {zone || "Reset"}
                  <X />
                </button>
              )}
              {!search && (
                <button
                  aria-label="Find events"
                  onClick={() => setSearch(true)}
                >
                  <Search />
                </button>
              )}
              <span className="tag red">
                <i className="dot" />
                {s.running ? "Streaming" : "Paused"}
              </span>
            </div>
          }
        >
          <div className="scroll events">
            {rows.length ? (
              <table aria-label="Recent simulated events">
                <thead>
                  <tr>
                    {["Time", "Source", "Vector", "Target", "Action"].map(
                      (h) => (
                        <th key={h}>{h}</th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((e) => (
                    <EventRow
                      key={e.id}
                      e={e}
                      host={s.assets[e.target].host}
                      choose={setQuery}
                    />
                  ))}
                </tbody>
              </table>
            ) : (
              <Empty reset={reset} />
            )}
          </div>
        </Panel>
        <Panel
          label="Top targeted services"
          title="Attempts in the latest events"
          className="span5"
          actions={<span className="mono tiny">% of feed</span>}
        >
          {targets.length ? (
            <div className="targets">
              {targets.map(([id, n]) => (
                <button
                  key={id}
                  title={s.assets[id].zone + " · " + n + " events"}
                  onClick={() => setQuery(s.assets[id].host)}
                >
                  <span>
                    {services[zones.indexOf(s.assets[id].zone)]}{" "}
                    <small>{s.assets[id].host}</small>
                  </span>
                  <div className="track">
                    <i style={{ width: (n / targets[0][1]) * 100 + "%" }} />
                  </div>
                  {n}
                  <b className={n > rows.length * 0.05 ? "red" : "teal"}>
                    {Math.round((n / rows.length) * 100)}%
                  </b>
                </button>
              ))}
            </div>
          ) : (
            <Empty reset={reset} />
          )}
        </Panel>
      </div>
    </>
  );
}
const EventRow = memo(function EventRow({
  e,
  host,
  choose,
}: {
  e: ThreatEvent;
  host: string;
  choose: (host: string) => void;
}) {
  return (
    <tr>
      <td>{time(e.at)}</td>
      <td>
        <i
          className="dot"
          style={{ color: colors[e.severity] }}
          title={e.severity}
        />
        <span className="sr-only">{e.severity}</span> {e.source}
      </td>
      <td>{e.name}</td>
      <td>
        <button onClick={() => choose(host)}>{host}</button>
      </td>
      <td>
        <span className={"tag " + (e.action === "Blocked" ? "teal" : "red")}>
          <ShieldCheck />
          {e.action}
        </span>
      </td>
    </tr>
  );
});
