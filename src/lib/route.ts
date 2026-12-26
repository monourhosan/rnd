/** Geometry for the scroll-driven field route. Coordinates share the drawing space of src/content/divisions.ts. */
export type Point = [number, number];
export type Travel = "road" | "water";
export type Waypoint = { lat: number; lon: number; by?: Travel };
export type Leg = { points: Point[]; lengths: number[]; total: number; by: Travel[] };

/** The same projection that produced the division outlines. */
export function project(lat: number, lon: number): Point {
  return [(lon - 88) * Math.cos(23.7 * Math.PI / 180) * 100 + 6, (26.64 - lat) * 100 + 6];
}

/** Turns waypoints into a smooth line (Catmull-Rom). "by" on a waypoint says how the stretch leading to it is travelled. */
export function buildLeg(waypoints: Waypoint[], steps = 14): Leg {
  const p = waypoints.map(w => project(w.lat, w.lon));
  const points: Point[] = [p[0]], by: Travel[] = [waypoints[1]?.by ?? "road"];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      const at = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
      points.push([at(0), at(1)]);
      by.push(waypoints[i + 1].by ?? "road");
    }
  }
  const lengths = [0];
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return { points, lengths, total: lengths[lengths.length - 1], by };
}

/** Where the traveller is after a share (0 to 1) of a leg, and how they are travelling. */
export function along(leg: Leg, share: number): { point: Point; index: number; by: Travel; heading: number } {
  const distance = Math.min(1, Math.max(0, share)) * leg.total;
  let i = 1;
  while (i < leg.lengths.length - 1 && leg.lengths[i] < distance) i++;
  const [a, b] = [leg.points[i - 1], leg.points[i]];
  const t = (distance - leg.lengths[i - 1]) / (leg.lengths[i] - leg.lengths[i - 1] || 1);
  return { point: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], index: i, by: leg.by[i], heading: b[0] - a[0] };
}
