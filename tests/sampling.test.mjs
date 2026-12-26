import test from "node:test";
import assert from "node:assert/strict";
import { allocate, marginOfError, nationalMargin } from "../src/lib/sampling.ts";
import { divisions, totalPopulation } from "../src/content/divisions.ts";

const populations = divisions.map(d => d.population);
const sum = values => values.reduce((a, b) => a + b, 0);

test("division populations add up to the 2022 census total", () => {
  assert.equal(divisions.length, 8);
  assert.equal(totalPopulation, 165158616);
});
test("every allocation adds up exactly to the chosen sample", () => {
  for (let total = 400; total <= 3000; total += 100) for (const method of ["proportional", "equal"]) assert.equal(sum(allocate(total, populations, method)), total);
});
test("proportional allocation follows population and equal allocation does not", () => {
  const proportional = allocate(1200, populations, "proportional");
  assert.equal(Math.max(...proportional), proportional[divisions.findIndex(d => d.id === "dhaka")]);
  assert.deepEqual(allocate(1200, populations, "equal"), Array(8).fill(150));
});
test("margins match standard survey tables", () => {
  assert.equal(marginOfError(1067).toFixed(1), "3.0");
  assert.equal(marginOfError(400).toFixed(1), "4.9");
  assert.equal(marginOfError(0), Infinity);
});
test("proportional sampling matches a simple random sample; equal sampling costs national precision", () => {
  const proportional = nationalMargin(allocate(1200, populations, "proportional"), populations);
  const equal = nationalMargin(allocate(1200, populations, "equal"), populations);
  assert.ok(Math.abs(proportional - marginOfError(1200)) < 0.01);
  assert.ok(equal > proportional);
});
test("each division has enough distinct drawing positions for the largest sample", () => {
  for (const method of ["proportional", "equal"]) allocate(3000, populations, method).forEach((n, i) => assert.ok(Math.round(n / 10) <= divisions[i].points.length + 1, divisions[i].name));
});
