import assert from "node:assert/strict";
import test from "node:test";
import { along, buildLeg, project } from "../src/lib/route.ts";
import { divisions } from "../src/content/divisions.ts";
import { legs, stops } from "../src/content/route.ts";

const rings = path => path.split("M").filter(Boolean).map(r => r.replace("Z", "").split("L").map(p => p.split(" ").map(Number)));
const inside = ([x, y], ring) => ring.reduce((hit, [xi, yi], i) => { const [xj, yj] = ring[(i || ring.length) - 1]; return (yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi ? !hit : hit; }, false);

test("the route visits every division once, and each city falls inside its own division", () => {
  assert.deepEqual([...stops.map(s => s.division)].sort(), divisions.map(d => d.id).sort());
  for (const stop of stops) {
    const division = divisions.find(d => d.id === stop.division);
    assert.ok(rings(division.path).some(r => inside(project(stop.lat, stop.lon), r)), `${stop.city} must fall inside ${division.name}`);
  }
});

test("each leg starts at one stop and ends at the next, returning to the start", () => {
  assert.equal(legs.length, stops.length);
  legs.forEach((leg, i) => {
    const from = stops[i], to = stops[(i + 1) % stops.length];
    assert.deepEqual([leg[0].lat, leg[0].lon], [from.lat, from.lon]);
    assert.deepEqual([leg.at(-1).lat, leg.at(-1).lon], [to.lat, to.lon]);
  });
});

test("travel along a leg is even and stays within its ends", () => {
  const leg = buildLeg(legs[0]);
  const start = along(leg, -1).point, end = along(leg, 2).point;
  assert.deepEqual(start, leg.points[0]);
  assert.ok(Math.hypot(end[0] - leg.points.at(-1)[0], end[1] - leg.points.at(-1)[1]) < 1e-9);
  const hops = Array.from({ length: 20 }, (_, i) => { const a = along(leg, i / 20).point, b = along(leg, (i + 1) / 20).point; return Math.hypot(b[0] - a[0], b[1] - a[1]); });
  assert.ok(Math.max(...hops) / Math.min(...hops) < 1.25, "equal scrolling should cover about equal distance");
});

test("river stretches are marked as water", () => {
  assert.equal(legs.flat().some(w => w.by === "water"), true);
  assert.equal(along(buildLeg(legs[0]), .5).by, "road");
});
