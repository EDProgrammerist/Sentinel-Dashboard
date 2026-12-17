import { useState, type Dispatch } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Radar,
  ShieldAlert,
  Boxes,
  ClipboardCheck,
  Pause,
  Play,
  RotateCcw,
  Radio,
} from "lucide-react";
import { metrics, tabs, type State, type Action } from "@/lib/simulation";
import { controls } from "@/lib/data";
import { time } from "@/lib/format";
import logo from "@/app/icon.svg";
import { Avatar } from "../ui/Panel";
const icons = [Radar, ShieldAlert, Boxes, ClipboardCheck];
export function Playback({
  state: s,
  dispatch,
}: {
  state: State;
  dispatch: Dispatch<Action>;
}) {
  return (
    <button className="btn" onClick={() => dispatch({ type: "toggle" })}>
      {s.running ? <Pause /> : <Play />}
      {s.running
        ? "Pause stream"
        : s.demo && s.tick === 16
          ? "Restart"
          : "Resume"}
    </button>
  );
}
export function TopBar({
  state: s,
  dispatch,
  limit,
  onLimit,
}: {
  state: State;
  dispatch: Dispatch<Action>;
  limit: number;
  onLimit: (n: number) => void;
}) {
  const [menu, setMenu] = useState(false);
  const risk = metrics(s);
  const counts = [
    risk.alerts,
    s.incidents.filter(
      (item) => item.timeline[item.timeline.length - 1].at > s.now,
    ).length,
    risk.critical + risk.high,
    controls.filter((c) => c.status === "Missing").length,
  ];
  return (
    <header>
      <div className="wrap bar">
        <div className="brand">
          <Image src={logo} width={28} height={32} alt="" />
          <div>
            <b>SENTINEL</b>
            <p>Vantage Freight · EU-West SOC</p>
          </div>
        </div>
        <nav>
          {tabs.map((tab, i) => {
            const Icon = icons[i];
            return (
              <button
                key={tab}
                onClick={() => {
                  dispatch({ type: "tab", tab, now: Date.now() });
                  setMenu(false);
                }}
                aria-current={s.tab === tab ? "page" : undefined}
              >
                <Icon />
                {tab}
                <small className={i < 2 ? "red" : "amber"}>
                  {!i && <i className="dot" />}
                  {counts[i]}
                </small>
                {s.tab === tab && (
                  <motion.i
                    className="underline"
                    layoutId="line"
                    transition={{ duration: 0.25 }}
                  />
                )}
              </button>
            );
          })}
        </nav>
        <div className="tools severity">
          <span className="label">Severity</span>
          <div className="segment">
            {["All", "Mid+", "High+", "Crit"].map((v, i) => (
              <button
                key={v}
                aria-pressed={(s.demo ? 3 : limit) === 3 - i}
                onClick={() => {
                  if (s.demo)
                    dispatch({ type: "tab", tab: s.tab, now: Date.now() });
                  onLimit(3 - i);
                }}
              >
                <i
                  className="dot"
                  style={{
                    color: ["#cbd6e4", "#ffdf14", "#ff8a34", "#ff335e"][i],
                  }}
                />
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="clock">
          <time>
            {time(s.now)} <small>UTC</small>
          </time>
          <p>
            {s.demo ? "Simulated demo" : "Simulated"} ·{" "}
            {s.running ? "Live" : "Paused"}
          </p>
        </div>
        <div
          className="profile"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setMenu(false);
          }}
        >
          <button
            className="trigger"
            title="Simulation controls · Run demo"
            aria-label="Simulation controls"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Avatar index={0} />
            <i className="dot" />
          </button>
          {menu && (
            <div className="menu">
              <Playback state={s} dispatch={dispatch} />
              <button
                className="btn"
                onClick={() => {
                  dispatch({ type: "demo" });
                  setMenu(false);
                }}
              >
                <RotateCcw />
                {s.demo ? "Replay" : "Run demo"}
              </button>
              {s.demo && (
                <button
                  className="btn"
                  onClick={() => {
                    dispatch({ type: "live", now: Date.now() });
                    setMenu(false);
                  }}
                >
                  <Radio />
                  Live
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
