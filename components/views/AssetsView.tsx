import { memo, useMemo, useState } from "react";
import { Search, Server, Cloud, Box, Laptop, Globe } from "lucide-react";
import { levels, zones, type Asset } from "@/types";
import { colors } from "@/lib/format";
import { severity } from "@/lib/data";
import {
  Heading,
  Panel,
  Options,
  Score,
  Empty,
  type ViewProps,
} from "../ui/Panel";
import { ExposureMap } from "../charts/ExposureMap";
const categories = ["OT", "Servers", "Cloud", "Laptops", "Laptops", "Servers"];
const icons = [Box, Server, Cloud, Laptop, Laptop, Server];
export function AssetsView({ state: s, limit, resetLimit }: ViewProps) {
  return (
    <Inventory
      devices={s.assets}
      running={s.running}
      limit={limit}
      resetLimit={resetLimit}
    />
  );
}
const Inventory = memo(function Inventory({
  devices,
  running,
  limit,
  resetLimit,
}: {
  devices: Asset[];
  running: boolean;
  limit: number;
  resetLimit: () => void;
}) {
  const [query, setQuery] = useState(""),
    [kind, setKind] = useState("All"),
    [patch, setPatch] = useState("Any patch"),
    [external, setExternal] = useState(false),
    [id, setId] = useState<number>(),
    [hover, setHover] = useState<number>(),
    [count, setCount] = useState(24);
  const [traced, trace] = useState<number>();
  const assets = useMemo(
    () =>
      devices
        .filter(
          (a) =>
            levels.indexOf(severity(a.risk)) <= limit &&
            (!external || a.external) &&
            (kind === "All" || categories[zones.indexOf(a.zone)] === kind) &&
            (patch === "Any patch" || a.patched === (patch === "Up to date")) &&
            [a.host, a.ip, a.zone, a.kind]
              .join(" ")
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
        )
        .sort((a, b) => b.risk - a.risk),
    [devices, query, limit, kind, external, patch],
  );
  function choose(value: number) {
    setId(value);
    setCount(Math.max(count, assets.findIndex((a) => a.id === value) + 1));
    requestAnimationFrame(() =>
      document
        .getElementById("asset-" + value)
        ?.scrollIntoView({ block: "nearest" }),
    );
  }
  function reset() {
    setCount(24);
    setId(undefined);
    setHover(undefined);
    setQuery("");
    setPatch("Any patch");
    setKind("All");
    setExternal(false);
    resetLimit();
  }
  return (
    <>
      <Heading
        label="Assets · Inventory"
        title="Every device, ranked by risk"
        description="Servers, laptops, cloud buckets and warehouse OT · synced live"
      >
        {[
          ["Assets", devices.length],
          ["At risk", devices.filter((a) => a.risk >= 65).length],
          ["Missing patches", devices.filter((a) => !a.patched).length],
          ["Internet-facing", devices.filter((a) => a.external).length],
        ].map(([name, value], i) => (
          <span className="pill" key={name}>
            <b className={"display " + ["", "red", "amber", "teal"][i]}>
              {value}
            </b>
            {name}
          </span>
        ))}
      </Heading>
      <div className="panel tools assetFilters">
        <label className="search">
          <Search />
          <input
            value={query}
            type="search"
            aria-label="Search devices"
            placeholder="Search host, IP or zone"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <Options
          items={["All", "Servers", "Laptops", "Cloud", "OT"]}
          value={kind}
          choose={setKind}
        />
        <Options
          items={["Any patch", "Missing", "Up to date"]}
          value={patch}
          choose={setPatch}
        />
        <button
          className="btn"
          aria-pressed={external}
          onClick={() => setExternal(!external)}
        >
          <i />
          <Globe />
          Internet-facing
        </button>
        <span className="ml-auto mono tiny">
          {Math.min(count, assets.length)} of {assets.length} shown
        </span>
      </div>
      <div className="grid12 assets">
        <ExposureMap
          trace={trace}
          assets={assets}
          selected={assets.find((a) => a.id === (hover ?? id))}
          choose={choose}
          running={running}
        />
        <Panel
          label="Device inventory"
          title="Sorted by risk score"
          className="span5"
          actions={
            <span className="mono tiny muted">risk · patch · exposure</span>
          }
        >
          <div className="scroll inventory">
            {assets.slice(0, count).map((a) => {
              const Icon = icons[zones.indexOf(a.zone)],
                color = colors[severity(a.risk)];
              return (
                <button
                  key={a.id}
                  id={"asset-" + a.id}
                  className={traced === a.id ? "tile traced" : "tile"}
                  aria-pressed={id === a.id}
                  onClick={() => setId(a.id)}
                  onMouseEnter={() => setHover(a.id)}
                  onMouseLeave={() => setHover(undefined)}
                  onFocus={() => setHover(a.id)}
                  onBlur={() => setHover(undefined)}
                >
                  <div className="row">
                    <span className="tag" style={{ color }}>
                      <Icon />
                    </span>
                    <div className="min-w-0 grow">
                      <strong className="mono">{a.host}</strong>
                      <div className="muted tiny truncate">
                        {a.kind} · {a.zone}
                      </div>
                    </div>
                    <span title={severity(a.risk) + " risk"}>
                      <span className="sr-only">{severity(a.risk)}</span>
                      <Score value={a.risk} color={color} />
                    </span>
                  </div>
                  <div className="row tiny">
                    <span
                      className={
                        "tag " +
                        (a.patched ? "teal" : a.risk >= 65 ? "red" : "amber")
                      }
                    >
                      <i className="dot" />
                      {a.patched
                        ? "Up to date"
                        : a.risk >= 65
                          ? "Critical patch"
                          : "Patch due"}
                    </span>
                    {a.external && <span>◎ Internet</span>}
                    <small className="mono muted">seen now</small>
                  </div>
                </button>
              );
            })}
            {assets.length > count && (
              <button className="btn" onClick={() => setCount(count + 24)}>
                Load more
              </button>
            )}
            {!assets.length && <Empty reset={reset} />}
          </div>
        </Panel>
      </div>
    </>
  );
});
