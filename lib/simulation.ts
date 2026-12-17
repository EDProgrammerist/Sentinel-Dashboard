import { makeAssets, makeEvent, makeIncidents, random } from "./data.ts";
import type { ThreatEvent } from "../types/index.ts";
export const tabs = ["Threats", "Incidents", "Assets", "Compliance"] as const;
export type Tab = (typeof tabs)[number];
export const demoStart = Date.UTC(2026, 11, 17, 14, 32, 0);
export function sample(events: ThreatEvent[]) {
  const flagged = events.filter((e) => e.action === "Flagged").length;
  return { flagged, blocked: events.length - flagged };
}
export function seed(start: number, demo: boolean) {
  const history = Array.from({ length: 360 }, (_, i) =>
    makeEvent(1000 + i, start - Math.floor((359 - i) / 2) * 1000),
  );
  const samples = Array.from({ length: 60 }, (_, i) =>
    sample(history.slice(i * 6, i * 6 + 6)),
  );
  return {
    replay: 0,
    assets: makeAssets(42),
    events: history.slice(-250).reverse(),
    incidents: makeIncidents(start),
    samples,
    totals: sample(history),
    running: true,
    demo,
    tick: 0,
    now: start,
    tab: tabs[0] as Tab,
  };
}
export type State = ReturnType<typeof seed>;
export interface Source {
  initial: (start: number, demo: boolean) => State;
  advance: (state: State) => State;
}
export function advance(s: State): State {
  if (!s.running) return s;
  const now = s.now + 1000,
    tick = s.tick + 1,
    id = s.events[0].id;
  const incoming = Array.from(
    { length: 1 + Math.floor(random(id) * 3) },
    (_, i) => makeEvent(id + i + 1, now),
  ).reverse();
  const events = [...incoming, ...s.events].slice(0, 250);
  const counts = sample(incoming);
  return {
    ...s,
    now,
    tick,
    events,
    tab: s.demo ? tabs[Math.min(3, Math.floor(tick / 4))] : s.tab,
    running: !(s.demo && tick === 16),
    assets:
      tick % 5
        ? s.assets
        : s.assets.map((a) => ({
            ...a,
            risk: Math.max(
              0,
              Math.min(100, a.risk + Math.round(random(a.id + tick) * 6 - 3)),
            ),
          })),
    samples:
      tick % 3
        ? s.samples
        : [
            ...s.samples.slice(1),
            sample(events.filter((e) => e.at > now - 3000)),
          ],
    totals: {
      blocked: s.totals.blocked + counts.blocked,
      flagged: s.totals.flagged + counts.flagged,
    },
  };
}
export const simulator: Source = { initial: seed, advance };
export type Action =
  | { type: "tick" | "toggle" | "demo" }
  | { type: "live"; now: number }
  | { type: "tab"; tab: Tab; now: number };
export function transition(s: State, a: Action): State {
  switch (a.type) {
    case "tick":
      return simulator.advance(s);
    case "toggle":
      return s.demo && s.tick === 16
        ? seed(demoStart, true)
        : { ...s, running: !s.running };
    case "demo":
      return { ...simulator.initial(demoStart, true), replay: s.replay + 1 };
    case "live":
      return simulator.initial(a.now, false);
    case "tab":
      return { ...(s.demo ? simulator.initial(a.now, false) : s), tab: a.tab };
  }
}
export function metrics(s: State) {
  const critical = s.assets.filter((a) => a.risk >= 85).length;
  const high = s.assets.filter((a) => a.risk >= 65 && a.risk < 85).length;
  const alerts = sample(s.events).flagged;
  return {
    critical,
    high,
    alerts,
    risk: Math.min(100, Math.round(critical * 3 + high * 1.6 + alerts * 0.9)),
  };
}
