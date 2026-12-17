import test from "node:test";
import assert from "node:assert/strict";
import {
  seed,
  transition,
  advance,
  metrics,
  sample,
  demoStart,
} from "../lib/simulation.ts";
test("replay restores the seed and scripted sequence", () => {
  const initial = seed(demoStart, true);
  let state = initial;
  for (const tab of ["Incidents", "Assets", "Compliance"]) {
    for (let i = 0; i < 4; i++) state = advance(state);
    assert.equal(state.tab, tab);
  }
  for (let i = 0; i < 4; i++) state = advance(state);
  assert.equal(state.running, false);
  assert.equal(state.tab, "Compliance");
  assert.deepEqual(transition(state, { type: "demo" }), {
    ...initial,
    replay: 1,
  });
});
test("pause and resume", () => {
  const paused = transition(seed(0, false), { type: "toggle" });
  assert.equal(advance(paused), paused);
  assert.equal(advance(transition(paused, { type: "toggle" })).now, 1000);
});
test("bounded history, references, totals and risk", () => {
  let s = seed(0, false);
  for (let i = 0; i < 2000; i++) s = advance(s);
  assert.equal(s.events.length, 250);
  assert.equal(s.samples.length, 60);
  assert.ok(s.assets.every((a) => a.risk >= 0 && a.risk <= 100));
  assert.ok(s.events.every((e) => s.assets[e.target]));
  assert.ok(s.incidents.every((c) => c.targets.every((t) => s.assets[t])));
  assert.equal(metrics(s).alerts, sample(s.events).flagged);
  assert.ok(metrics(s).risk <= 100);
  assert.equal(s.totals.blocked + s.totals.flagged, s.events[0].id - 999);
});
