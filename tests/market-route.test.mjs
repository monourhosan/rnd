import assert from "node:assert/strict";
import test from "node:test";
import { mapSize } from "../src/content/divisions.ts";
import { districts, otherDistricts } from "../src/content/districts.ts";
import { marketLegs, marketStops } from "../src/content/market-route.ts";
import { along, buildLeg, project } from "../src/lib/route.ts";

/** District paths use relative steps ("l1.2-.4") to stay small. */
const rings = path => path.split("M").filter(Boolean).map(ring => {
  const [start, ...steps] = ring.replace("z", "").split("l").map(p => p.match(/-?\d*\.?\d+/g).map(Number));
  return steps.reduce((all, [x, y]) => [...all, [all.at(-1)[0] + x, all.at(-1)[1] + y]], [start]);
});
const inside = ([x, y], ring) => ring.reduce((hit, [xi, yi], i) => { const [xj, yj] = ring[(i || ring.length) - 1]; return (yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi ? !hit : hit; }, false);

test("every stop falls inside its own district, and so do the dots", () => {
  assert.deepEqual(marketStops.map(s => s.district).sort(), Object.keys(districts).sort());
  for (const stop of marketStops) {
    const outline = rings(districts[stop.district].path), within = p => outline.some(r => inside(p, r));
    assert.ok(within(project(stop.lat, stop.lon)), `${stop.city} must fall inside its district`);
    assert.equal(districts[stop.district].points.length, 15);
    assert.ok(districts[stop.district].points.every(within), `dots of ${stop.city} must stay inside the district`);
  }
});

test("all outlines share the drawing space of the other maps", () => {
  for (const [x, y] of [otherDistricts, ...Object.values(districts).map(d => d.path)].flatMap(rings).flat()) assert.ok(x > 0 && x < mapSize.width && y > 0 && y < mapSize.height, `${x}, ${y}`);
});

test("the market trip joins up, comes home and crosses the Meghna once", () => {
  assert.equal(marketLegs.length, marketStops.length);
  marketLegs.forEach((leg, i) => {
    const from = marketStops[i], to = marketStops[(i + 1) % marketStops.length];
    assert.deepEqual([leg[0].lat, leg[0].lon, leg.at(-1).lat, leg.at(-1).lon], [from.lat, from.lon, to.lat, to.lon]);
    assert.equal(along(buildLeg(leg), 1).by, "road");
  });
  assert.equal(marketLegs.flat().filter(w => w.by === "water").length, 1);
});

test("results are percentages with one clear leader", () => {
  const shares = marketStops.map(s => s.wouldBuy);
  assert.ok(shares.every(v => Number.isInteger(v) && v > 0 && v < 100));
  assert.equal(new Set(shares).size, shares.length);
});