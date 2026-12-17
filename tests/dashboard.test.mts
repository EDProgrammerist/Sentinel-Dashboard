import test from "node:test";
import assert from "node:assert/strict";
import {
  controls,
  coverage,
  domains,
  health,
  makeAssets,
} from "../lib/data.ts";
import { frameworks, zones } from "../types/index.ts";

test("each zone has a representative hub and every device has a unique host and IP", () => {
  const assets = makeAssets(42);
  assert.equal(assets.length, 418);
  assert.deepEqual(
    assets.slice(0, zones.length).map((a) => a.zone),
    zones,
  );
  assert.equal(new Set(assets.map((a) => a.host)).size, assets.length);
  assert.equal(new Set(assets.map((a) => a.ip)).size, assets.length);
});

test("latest heatmap column matches framework evidence by domain", () => {
  frameworks.forEach((framework, i) => {
    domains.forEach((domain, d) => {
      const rows = controls.filter(
        (c) => c.framework === framework && c.domain === domain,
      );
      assert.ok(rows.length);
      assert.equal(health[i][d].length, 12);
      assert.equal(health[i][d].at(-1), coverage(rows));
    });
  });
});
