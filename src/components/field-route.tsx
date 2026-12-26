"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { divisions, mapSize } from "@/content/divisions";
import { rivers } from "@/content/rivers";
import { legs as waypoints, stops } from "@/content/route";
import { along, buildLeg, project, type Leg, type Travel } from "@/lib/route";
import { allocate } from "@/lib/sampling";

const total = 1200, perDot = 10;
const number = new Intl.NumberFormat("en-GB");
const shares = allocate(total, divisions.map(d => d.population), "proportional");
const interviews = stops.map(stop => shares[divisions.findIndex(d => d.id === stop.division)]);

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
/** Share of the scroll either side of a stop during which the team stays put and interviews. */
const dwell = .2;

/** A small country bus, drawn around 0,0 and facing right. */
function drawBus(c: CanvasRenderingContext2D) {
  c.fillStyle = "#f6b835"; c.beginPath(); c.roundRect(-21, -13, 42, 21, [5, 7, 3, 3]); c.fill();
  c.fillStyle = "#0a2433"; for (const x of [-17, -8, 1]) { c.beginPath(); c.roundRect(x, -9, 7, 7, 1.5); c.fill(); }
  c.beginPath(); c.roundRect(11, -9, 8, 9, 1.5); c.fill();
  c.fillStyle = "#c33d2e"; c.fillRect(-21, 1.5, 42, 2.5);
  for (const x of [-11, 11]) { c.fillStyle = "#0a2433"; c.beginPath(); c.arc(x, 8.5, 5, 0, 7); c.fill(); c.fillStyle = "#d3e2e6"; c.beginPath(); c.arc(x, 8.5, 2, 0, 7); c.fill(); }
}
/** A wooden boat with a bamboo hood. */
function drawBoat(c: CanvasRenderingContext2D) {
  c.fillStyle = "#d3e2e6"; c.beginPath(); c.moveTo(-10, 1); c.quadraticCurveTo(-9, -13, 1, -13); c.quadraticCurveTo(10, -13, 11, 1); c.fill();
  c.strokeStyle = "#0a2433"; c.lineWidth = 1.2; for (const x of [-4, 1, 6]) { c.beginPath(); c.moveTo(x, -12); c.lineTo(x, 0); c.stroke(); }
  c.fillStyle = "#f6b835"; c.beginPath(); c.moveTo(-26, -5); c.quadraticCurveTo(-15, 2, 0, 2); c.quadraticCurveTo(15, 2, 28, -8); c.quadraticCurveTo(19, 11, 4, 11); c.lineTo(-8, 11); c.quadraticCurveTo(-20, 10, -26, -5); c.fill();
}
/** Interviewer (gold) and respondent (white) with a speech bubble over whoever is talking. */
function drawInterview(c: CanvasRenderingContext2D, talk: number) {
  const person = (x: number, color: string) => {
    c.fillStyle = color; c.strokeStyle = "#0a2433"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x - 11, 12); c.quadraticCurveTo(x - 11, -3, x, -3); c.quadraticCurveTo(x + 11, -3, x + 11, 12); c.closePath(); c.stroke(); c.fill();
    c.beginPath(); c.arc(x, -11, 7, 0, 7); c.stroke(); c.fill();
  };
  person(-15, "#f6b835"); person(15, "#ffffff");
  // The notebook in the interviewer's hands.
  c.fillStyle = "#0a2433"; c.beginPath(); c.roundRect(-9, 1, 9, 11, 1.5); c.fill(); c.fillStyle = "#d3e2e6"; c.fillRect(-7, 4, 5, 1.4); c.fillRect(-7, 7, 5, 1.4);
  const asking = talk < .5, x = asking ? -15 : 15, grow = ease(clamp((asking ? talk : talk - .5) * 6));
  if (grow < .02) return;
  c.save(); c.translate(x, -21); c.scale(grow, grow);
  c.fillStyle = asking ? "#f6b835" : "#ffffff";
  c.beginPath(); c.roundRect(-19, -29, 38, 23, 9); c.fill(); c.beginPath(); c.moveTo(-5, -8); c.lineTo(0, 1); c.lineTo(6, -8); c.fill();
  c.fillStyle = "#0a2433";
  if (asking) { c.font = "700 17px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 0, -16.5); }
  else for (const [y, w] of [[-23, 24], [-18, 18], [-13, 21]]) c.fillRect(-12, y, w, 2);
  c.restore();
}

/**
 * An example field trip that follows the scroll: a team leaves Dhaka, stops in every division to interview people,
 * and comes home. Every value comes from the scroll position, so scrolling up drives the trip backwards.
 */
export function FieldRoute() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const place = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = canvas.current, c = element?.getContext("2d");
    const steps = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-step]") ?? []);
    if (!root.current || !element || !c || !steps.length) return;
    const legs: Leg[] = waypoints.map(w => buildLeg(w));
    const land = divisions.map(d => new Path2D(d.path)), water = rivers.map(d => new Path2D(d));
    const country = new Path2D(); land.forEach(path => country.addPath(path));
    const cities = stops.map(s => project(s.lat, s.lon));
    const order = divisions.map(d => stops.findIndex(s => s.division === d.id));
    const last = steps.length - 1;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const family = getComputedStyle(root.current).getPropertyValue("--display") || "sans-serif";
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-display") || family;
    let W = 0, H = 0, ratio = 1, frame = 0, shown = -1, target = 0, side = 1, near = false;

    /** p counts steps: 0 is the introduction, 1 to 8 are the stops, 9 is the return to Dhaka. */
    function draw(p: number) {
      const step = Math.min(Math.floor(p), last - 1);
      const share = ease(clamp((p - step - dwell) / (1 - dwell * 2)));
      const wide = window.innerWidth >= 900;
      const top = wide ? 84 : 0;
      const centre = { x: wide ? W * .7 : W / 2, y: top + (H - top) * (wide ? .5 : .57) };
      const fit = Math.min((wide ? W * .56 : W) / mapSize.width, (H - top) / mapSize.height) * (wide ? .87 : .92);
      const close = fit * (wide ? 1.9 : 2.3), middle: [number, number] = [mapSize.width / 2, mapSize.height / 2];

      // Where the team is, and what the camera does.
      let at = cities[0], by: Travel = "road", heading = 1, travelled = 0;
      if (step >= 1) { const spot = along(legs[step - 1], share); at = spot.point; by = spot.by; heading = spot.heading; travelled = spot.index; }
      const home = step === last - 1;
      let zoom = step === 0 ? mix(fit, close, share) : home ? mix(close, fit, share) : close - (close - fit * 1.35) * Math.sin(Math.PI * share);
      let focus: [number, number] = step === 0 ? [mix(middle[0], at[0], share), mix(middle[1], at[1], share)] : home ? [mix(at[0], middle[0], share), mix(at[1], middle[1], share)] : [at[0], at[1]];
      if (motion.matches) { zoom = fit; focus = middle; }
      const screen = ([x, y]: [number, number]): [number, number] => [centre.x + (x - focus[0]) * zoom, centre.y + (y - focus[1]) * zoom];
      // Without motion the map jumps from stop to stop, so each stop shows its finished count.
      const filled = stops.map((_, i) => motion.matches ? Number(p >= i + 1) : clamp((p - (i + 1) + dwell) / (dwell * 2)));
      const nearest = Math.round(p), parked = nearest >= 1 && nearest <= stops.length ? clamp((dwell + .05 - Math.abs(p - nearest)) / .05) : 0;

      c!.setTransform(ratio, 0, 0, ratio, 0, 0);
      c!.clearRect(0, 0, W, H);
      c!.save();
      c!.translate(centre.x - focus[0] * zoom, centre.y - focus[1] * zoom);
      c!.scale(zoom, zoom);
      c!.lineJoin = c!.lineCap = "round";
      land.forEach((path, i) => {
        const done = filled[order[i]], here = order[i] === nearest - 1;
        c!.fillStyle = here ? "#1f586c" : done > 0 ? "#1a4a5d" : "#153c4e";
        c!.fill(path); c!.strokeStyle = "#0a2433"; c!.lineWidth = 1.6 / zoom; c!.stroke(path);
      });
      c!.save(); c!.clip(country);
      c!.strokeStyle = "rgba(33,173,179,.55)"; c!.lineWidth = 1.7; water.forEach(path => c!.stroke(path));
      c!.restore();
      // Each dot is ten interviews. They light up while the team is in that division.
      divisions.forEach((d, i) => {
        const dots = Math.round(shares[i] / perDot), lit = dots * filled[order[i]];
        for (let n = 0; n < dots; n++) {
          const on = clamp(lit - n), [x, y] = d.points[n];
          c!.fillStyle = on > 0 ? `rgba(246,184,53,${.35 + on * .65})` : "rgba(211,226,230,.28)";
          c!.beginPath(); c!.arc(x, y, on > 0 ? mix(1.3, 2.4, on) : 1.3, 0, 7); c!.fill();
        }
      });
      // The road ahead is dotted; the road behind is solid. River stretches stay dotted.
      const trace = (leg: Leg, from: number, to: number, end?: [number, number]) => {
        for (let i = from + 1; i <= to;) {
          const by = leg.by[i];
          c!.setLineDash(by === "water" ? [.1, 5 / zoom] : []);
          c!.beginPath(); c!.moveTo(...leg.points[i - 1]);
          for (; i <= to && leg.by[i] === by; i++) c!.lineTo(...(i === to && end ? end : leg.points[i]));
          c!.stroke();
        }
      };
      c!.strokeStyle = "rgba(255,255,255,.3)"; c!.lineWidth = 1.6 / zoom; c!.setLineDash([1 / zoom, 6 / zoom]);
      legs.forEach(leg => { c!.beginPath(); leg.points.forEach(([x, y], i) => i ? c!.lineTo(x, y) : c!.moveTo(x, y)); c!.stroke(); });
      c!.strokeStyle = "#f6b835"; c!.lineWidth = 3 / zoom;
      legs.forEach((leg, i) => { if (i < step - 1) trace(leg, 0, leg.points.length - 1); else if (i === step - 1 && share > 0) trace(leg, 0, travelled, at); });
      c!.setLineDash([]);
      c!.restore();

      // Names and people keep one size on screen, whatever the zoom.
      const [mx, my] = screen(at), size = wide ? 1.25 : 1.05;
      c!.textBaseline = "middle"; c!.textAlign = "left";
      stops.forEach((_, i) => {
        const [x, y] = screen(cities[i]);
        c!.fillStyle = filled[i] > 0 ? "#f6b835" : "#ffffff"; c!.strokeStyle = "#0a2433"; c!.lineWidth = 3;
        c!.beginPath(); c!.arc(x, y, 5, 0, 7); c!.stroke(); c!.fill();
      });
      if (Math.abs(heading) > .01) side = heading > 0 ? 1 : -1;
      if (parked < 1) { c!.save(); c!.translate(mx, my - 8); c!.scale(size * (1 - parked) * side, size * (1 - parked)); (by === "water" ? drawBoat : drawBus)(c!); c!.restore(); }
      stops.forEach((stop, i) => {
        const [x, y] = screen(cities[i]);
        const setFont = (px: number) => { c!.font = `650 ${px.toFixed(1)}px ${font}, sans-serif`; return c!.measureText(stop.city).width; };
        const resting = setFont(wide ? 16 : 14), left = x + 12 + resting > W - 6, beside = left ? x - 12 - resting : x + 12;
        // A name moves below its city, and grows, before the vehicle reaches the city or the name beside it.
        const current = i === Math.max(0, step - 1) || i === step % stops.length;
        const gap = Math.hypot(mx - clamp(mx, left ? beside : x, left ? x : beside + resting), my - y);
        const here = current ? ease(clamp((wide ? 100 : 64) - gap, 0, wide ? 50 : 30) / (wide ? 50 : 30)) : 0;
        const width = here > 0 ? setFont(mix(wide ? 16 : 14, wide ? 22 : 19, here)) : resting;
        const tx = mix(beside, x - width / 2, here), ty = y + 31 * here;
        c!.lineWidth = 4; c!.strokeStyle = "rgba(10,36,51,.85)"; c!.strokeText(stop.city, tx, ty); c!.fillStyle = here > .5 || filled[i] > 0 ? "#ffffff" : "#d3e2e6"; c!.fillText(stop.city, tx, ty);
      });
      if (parked > 0) { c!.save(); c!.translate(mx, my - 22 * size); c!.scale(size * parked, size * parked); drawInterview(c!, filled[nearest - 1]); c!.restore(); }

      if (count.current) count.current.textContent = number.format(Math.round(interviews.reduce((sum, n, i) => sum + n * filled[i], 0)));
      if (place.current) place.current.textContent = parked > 0 ? `Interviewing in ${stops[nearest - 1].city}` : step === 0 ? "Ready to leave Dhaka" : share >= 1 && home ? "Home in Dhaka" : `${stops[step - 1].city} to ${stops[step % stops.length].city}${wide ? `, by ${by === "water" ? "river" : "road"}` : ""}`;
    }

    function measure() {
      const line = window.innerHeight * (window.innerWidth < 900 ? .78 : .54);
      const centres = steps.map(step => { const b = step.getBoundingClientRect(); return b.top + b.height / 2; });
      let p = line >= centres[last] ? last : 0;
      if (!p) for (let i = 0; i < last; i++) if (line >= centres[i]) p = i + clamp((line - centres[i]) / (centres[i + 1] - centres[i]));
      target = p;
      steps.forEach((step, i) => { step.dataset.current = String(i === Math.round(p)); });
    }
    function tick() {
      const goal = motion.matches ? Math.round(target) : target;
      const next = shown < 0 || motion.matches ? goal : shown + (goal - shown) * .18;
      const done = Math.abs(goal - next) < .0015;
      shown = done ? goal : next;
      draw(shown);
      frame = done ? 0 : requestAnimationFrame(tick);
    }
    function update() { if (!near) return; measure(); if (!frame) frame = requestAnimationFrame(tick); }
    function resize() {
      ratio = Math.min(window.devicePixelRatio || 1, 2); W = element!.clientWidth; H = element!.clientHeight;
      element!.width = Math.round(W * ratio); element!.height = Math.round(H * ratio);
      shown = -1; near = true; update();
    }
    resize();
    const sizes = new ResizeObserver(resize); sizes.observe(element);
    const views = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; update(); }, { rootMargin: "200px" }); views.observe(root.current);
    window.addEventListener("scroll", update, { passive: true });
    document.fonts?.ready.then(() => { if (!frame && near) draw(Math.max(0, shown)); });
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); views.disconnect(); window.removeEventListener("scroll", update); };
  }, []);

  return <section className="route on-dark" aria-labelledby="route-heading" ref={root}>
    <div className="route-stage" aria-hidden="true">
      <canvas ref={canvas} />
      <p className="route-status"><span ref={place}>Ready to leave Dhaka</span><strong><span ref={count}>0</span> of {number.format(total)} interviews</strong></p>
    </div>
    <div className="route-track container">
      <div className="route-step route-intro" data-step>
        <h2 id="route-heading">Then we go and ask</h2>
        <p>Follow a field team from Dhaka to Sylhet, Chattogram and every other division. Keep scrolling to drive.</p>
        <p className="fine-print">An example trip with simplified roads, not a record of completed fieldwork. <a href="#services-heading">Skip the trip</a></p>
      </div>
      <ol>{stops.map((stop, i) => <li key={stop.city} className="route-step" data-step>
        <h3>{stop.city} <span lang="bn">{stop.bn}</span></h3>
        <blockquote className="route-question"><p lang="bn">{stop.questionBn}</p><p>{stop.question}</p></blockquote>
        <p className="route-method">{stop.method}<span>{number.format(interviews[i])} of {number.format(total)} interviews</span></p>
      </li>)}</ol>
      <div className="route-step route-end" data-step>
        <h3>Back in Dhaka, with {number.format(total)} answers</h3>
        <p>Now they are checked, compared, and turned into something you can act on.</p>
        <Link href="/approach" className="button button-gold">Our approach</Link>
      </div>
    </div>
  </section>;
}
