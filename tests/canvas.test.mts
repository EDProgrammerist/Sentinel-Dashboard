import test from "node:test";
import assert from "node:assert/strict";
import { diamondHit, project } from "../lib/canvas.ts";
test("isometric axes, scale and tower hit area", () => {
  assert.deepEqual(project(1, 1, 40), { x: 0, y: 40 });
  assert.deepEqual(project(1, -1, 20), { x: 40, y: 0 });
  assert.ok(diamondHit(0, -34, 10, 30));
  assert.ok(!diamondHit(8, -34, 10, 30));
  assert.ok(!diamondHit(0, 6, 10, 30));
});
