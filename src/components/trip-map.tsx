"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { mapSize } from "@/content/divisions";
import { along, buildLeg, project, type Leg, type Travel, type Waypoint } from "@/lib/route";

export const number = new Intl.NumberFormat("en-GB");
export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => t * t * (3 - 2 * t);
/** Share of the scroll either side of a stop during which the team stays put and works. */
const dwell = .2;

/** "labelLeft" puts the name to the left of the city, where a neighbour on the right would collide with it. */
export type TripStop = { city: string; bn: string; lat: number; lon: number; questionBn: string; question: string; method: string; labelLeft?: boolean };
/** "filled" says how far the work at each stop has come (0 to 1). "active" is the stop being visited, or -1. */
export type TripFrame = { filled: number[]; active: number; zoom: number };
export type TripPainter = {
  /** The land and everything on it, in map coordinates. */
  land(c: CanvasRenderingContext2D, frame: TripFrame): void;
  /** Drawn around 0,0 and facing right. */
  vehicle(c: CanvasRenderingContext2D, by: Travel): void;
  /** People at work, drawn around 0,0. "talk" runs from 0 to 1 during a visit. */
  scene(c: CanvasRenderingContext2D, stop: number, talk: number): void;
};
export type Trip = {
  /** Prefix for element ids. The heading in the introduction needs the id "<id>-heading". */
  id: string;
  stops: TripStop[];
  legs: Waypoint[][];
  total: number;
  unit: string;
  /** How much closer than the whole country the map is at a stop, on wide and on small screens. Leave it out
   * for a map that fills the screen: the whole country stays in view and each stop has one card floating over the map. */
  zoom?: [number, number];
  /** Names on the land and sea around the country, shown on wide screens. */
  around?: { name: string; lat: number; lon: number }[];
  /** "Interviewing in", followed by the city. */
  visiting: string;
  collected(filled: number[]): number;
  /** The highlighted line on each card. */
  detail(stop: number): string;
  /** A result that stays beside the city name on the map after the visit. */
  tag?(stop: number): string;
  /** Called once in the browser. */
  painter(): TripPainter;
};

export function drawPerson(c: CanvasRenderingContext2D, x: number, color: string) {
  c.fillStyle = color; c.strokeStyle = "#0a2433"; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(x - 11, 12); c.quadraticCurveTo(x - 11, -3, x, -3); c.quadraticCurveTo(x + 11, -3, x + 11, 12); c.closePath(); c.stroke(); c.fill();
  c.beginPath(); c.arc(x, -11, 7, 0, 7); c.stroke(); c.fill();
}
/** The notebook in the hands of the person standing at x. */
export function drawNotebook(c: CanvasRenderingContext2D, x: number) {
  c.fillStyle = "#0a2433"; c.beginPath(); c.roundRect(x + 6, 1, 9, 11, 1.5); c.fill(); c.fillStyle = "#d3e2e6"; c.fillRect(x + 8, 4, 5, 1.4); c.fillRect(x + 8, 7, 5, 1.4);
}
/** A speech bubble with its tip at x,y. "content" draws around 0,-17.5 in a space of about 30 by 17. */
export function drawBubble(c: CanvasRenderingContext2D, x: number, y: number, grow: number, color: string, content: () => void) {
  if (grow < .02) return;
  c.save(); c.translate(x, y); c.scale(grow, grow);
  c.fillStyle = color;
  c.beginPath(); c.roundRect(-19, -29, 38, 23, 9); c.fill(); c.beginPath(); c.moveTo(-5, -8); c.lineTo(0, 1); c.lineTo(6, -8); c.fill();
  c.fillStyle = "#0a2433"; content();
  c.restore();
}
export function drawQuestionMark(c: CanvasRenderingContext2D) {
  c.font = "700 17px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 0, -16.5);
}
export function drawTextLines(c: CanvasRenderingContext2D) {
  for (const [y, w] of [[-23, 24], [-18, 18], [-13, 21]]) c.fillRect(-12, y, w, 2);
}
/** The asker talks first, then the person answering. Returns how far each bubble has grown. */
export function turns(talk: number): [number, number] {
  return talk < .5 ? [ease(clamp(talk * 6)), 0] : [0, ease(clamp((talk - .5) * 6))];
}

/**
 * A trip that follows the scroll: a team leaves the first stop, works at every stop and comes home. The map stays put while
 * the cards scroll past it. Every value comes from the scroll position, so scrolling up drives the trip backwards.
 * "trip" must be a constant outside the component, because the map is set up once for it.
 */
export function TripMap({ trip, intro, end, note }: { trip: Trip; intro: ReactNode; end: ReactNode; note?: string }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const place = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const { stops } = trip;

  useEffect(() => {
    const { stops } = trip;
    const element = canvas.current, c = element?.getContext("2d");
    const steps = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-step]") ?? []);
    if (!root.current || !element || !c || !steps.length) return;
    const legs: Leg[] = trip.legs.map(w => buildLeg(w));
    const painter = trip.painter();
    const cities = stops.map(s => project(s.lat, s.lon));
    const last = steps.length - 1;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const family = getComputedStyle(root.current).getPropertyValue("--display") || "sans-serif";
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-display") || family;
    let W = 0, H = 0, sheet = 0, edge = 0, ratio = 1, frame = 0, shown = -1, target = 0, side = 1, near = false;

    const whole = !trip.zoom;

    /** Measures the floating cards, so that the country stays clear of them: beside a narrow card, above one as wide as the screen. */
    function clearCards() {
      const cards = whole ? steps.slice(1).map(step => step.firstElementChild!.getBoundingClientRect()) : [];
      if (!cards.length) return;
      const beside = cards[0].width < W * .6;
      // On phones the stage also covers the strip that the address bar gives back while scrolling.
      const hidden = Math.max(0, H + parseFloat(getComputedStyle(element!.parentElement!).top) - document.documentElement.clientHeight);
      sheet = hidden + (beside ? 0 : Math.max(...cards.map(card => card.height)) + 22);
      edge = beside ? cards[0].right + 28 : 0;
    }
    /** p counts steps: 0 is the introduction, then one step for each stop, and the last is the return home. */
    function draw(p: number) {
      const step = Math.min(Math.floor(p), last - 1);
      const share = ease(clamp((p - step - dwell) / (1 - dwell * 2)));
      const wide = window.innerWidth >= 900;
      // The whole country has to clear the header, and on small screens the count above it and the card below it.
      const top = wide ? 84 : whole ? (edge ? 40 : 62) : 0, room = H - top - sheet;
      const fits = Math.min((whole ? W - edge : wide ? W * .56 : W) / mapSize.width, room / mapSize.height) * (whole ? .97 : wide ? .87 : .92);
      // Below .56 the names collide, so on the smallest screens the far south slips under the card or the lower edge instead.
      const fit = whole ? Math.max(fits, .56) : fits;
      const centre = whole
        ? { x: edge && !wide ? (edge + W) / 2 : Math.max(W / 2, edge && edge + mapSize.width * fit / 2), y: top + Math.max(room, mapSize.height * fit) / 2 }
        : { x: wide ? W * .7 : W / 2, y: top + room * (wide ? .5 : .57) };
      const close = fit * (trip.zoom?.[wide ? 0 : 1] ?? 1), middle: [number, number] = [mapSize.width / 2, mapSize.height / 2];

      // Where the team is, and what the camera does.
      let at = cities[0], by: Travel = "road", heading = 1, travelled = 0;
      if (step >= 1) { const spot = along(legs[step - 1], share); at = spot.point; by = spot.by; heading = spot.heading; travelled = spot.index; }
      const home = step === last - 1;
      let zoom = step === 0 ? mix(fit, close, share) : home ? mix(close, fit, share) : close - (close - fit * 1.35) * Math.sin(Math.PI * share);
      let focus: [number, number] = step === 0 ? [mix(middle[0], at[0], share), mix(middle[1], at[1], share)] : home ? [mix(at[0], middle[0], share), mix(at[1], middle[1], share)] : [at[0], at[1]];
      if (motion.matches || whole) { zoom = fit; focus = middle; }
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
      painter.land(c!, { filled, active: nearest - 1, zoom });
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
      const [mx, my] = screen(at), size = whole ? clamp(fit * .88, .55, 1.6) : wide ? 1.25 : 1.05;
      // How near the vehicle comes before a name makes way, and over what distance it does so.
      const reach = whole ? clamp(fit * 57, 32, 90) : wide ? 100 : 64, over = whole ? reach / 2 : wide ? 50 : 30;
      c!.textBaseline = "middle"; c!.textAlign = "left";
      if (wide) trip.around?.forEach(({ name, lat, lon }) => {
        const [x, y] = screen(project(lat, lon));
        c!.font = `500 17px ${font}, sans-serif`; c!.fillStyle = "rgba(211,226,230,.5)"; c!.fillText(name, x - c!.measureText(name).width / 2, y);
      });
      stops.forEach((_, i) => {
        const [x, y] = screen(cities[i]);
        c!.fillStyle = filled[i] > 0 ? "#f6b835" : "#ffffff"; c!.strokeStyle = "#0a2433"; c!.lineWidth = 3;
        c!.beginPath(); c!.arc(x, y, 5, 0, 7); c!.stroke(); c!.fill();
      });
      if (Math.abs(heading) > .01) side = heading > 0 ? 1 : -1;
      if (parked < 1) { c!.save(); c!.translate(mx, my - 8); c!.scale(size * (1 - parked) * side, size * (1 - parked)); painter.vehicle(c!, by); c!.restore(); }
      stops.forEach((stop, i) => {
        const [x, y] = screen(cities[i]);
        // A result fades in beside the name during the second half of the visit.
        const tag = trip.tag?.(i) ?? "", tagged = tag ? ease(clamp(filled[i] * 2 - 1)) : 0;
        const measure = (px: number) => {
          c!.font = `650 ${px.toFixed(1)}px ${font}, sans-serif`;
          const name = c!.measureText(stop.city).width;
          return { name, width: name + (tagged ? (c!.measureText(tag).width + px * .4) * tagged : 0) };
        };
        const resting = measure(wide ? 16 : 14), left = stop.labelLeft ? x - 12 - resting.width > 6 : x + 12 + resting.width > W - 6, beside = left ? x - 12 - resting.width : x + 12;
        // A name moves below its city, and grows, before the vehicle reaches the city or the name beside it.
        const current = i === Math.max(0, step - 1) || i === step % stops.length;
        const gap = Math.hypot(mx - clamp(mx, left ? beside : x, left ? x : beside + resting.width), my - y);
        // The city left behind lets go of the team, so two close cities do not both keep a large name.
        const release = i === step - 1 ? 1 - ease(clamp((share - .6) / .4)) : 1;
        const here = current ? ease(clamp(reach - gap, 0, over) / over) * release : 0;
        const px = mix(wide ? 16 : 14, wide ? 22 : whole && fit < .7 ? 17 : 19, here), label = here > 0 ? measure(px) : resting;
        const tx = mix(beside, x - label.width / 2, here), ty = y + 31 * here;
        // A name that the people at work, or the large name below them, would half cover steps aside until they leave.
        const meets = (x0: number, x1: number, y0: number, y1: number) => tx < x1 && tx + label.width > x0 && ty + 9 > y0 && ty - 9 < y1;
        const covered = whole && i !== nearest - 1 && (meets(mx - 40 * size, mx + 50 * size, my - 92 * size, my - 8 * size) || meets(mx - 58, mx + 58, my + 20, my + 42));
        const shows = covered ? 1 - parked : 1;
        c!.globalAlpha = shows;
        c!.lineWidth = whole ? 6 : 4; c!.strokeStyle = "rgba(10,36,51,.85)"; c!.strokeText(stop.city, tx, ty); c!.fillStyle = here > .5 || filled[i] > 0 ? "#ffffff" : "#d3e2e6"; c!.fillText(stop.city, tx, ty);
        if (tagged) { c!.globalAlpha = tagged * shows; c!.strokeText(tag, tx + label.name + px * .4, ty); c!.fillStyle = "#f6b835"; c!.fillText(tag, tx + label.name + px * .4, ty); }
        c!.globalAlpha = 1;
      });
      if (parked > 0) { c!.save(); c!.translate(mx, my - 22 * size); c!.scale(size * parked, size * parked); painter.scene(c!, nearest - 1, filled[nearest - 1]); c!.restore(); }

      if (count.current) count.current.textContent = number.format(Math.round(trip.collected(filled)));
      const base = stops[0].city;
      if (place.current) place.current.textContent = parked > 0 ? `${trip.visiting} ${stops[nearest - 1].city}` : step === 0 ? `Ready to leave ${base}` : share >= 1 && home ? `Home in ${base}` : `${stops[step - 1].city} to ${stops[step % stops.length].city}${wide ? `, by ${by === "water" ? "river" : "road"}` : ""}`;
    }

    function measure() {
      // Floating cards overlap by 320px (see .route-whole), so one takes over from the other half of that above the bottom edge.
      const line = whole ? window.innerHeight - 160 : window.innerHeight * (window.innerWidth < 900 ? .78 : .54);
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
      clearCards(); shown = -1; near = true; update();
    }
    resize();
    const sizes = new ResizeObserver(resize); sizes.observe(element);
    const views = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; update(); }, { rootMargin: "200px" }); views.observe(root.current);
    window.addEventListener("scroll", update, { passive: true });
    document.fonts?.ready.then(() => { clearCards(); if (!frame && near) draw(Math.max(0, shown)); });
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); views.disconnect(); window.removeEventListener("scroll", update); };
  }, [trip]);

  const card = (content: ReactNode) => trip.zoom ? content : <div className="route-panel">{content}</div>;
  return <section className={`route on-dark${trip.zoom ? "" : " route-whole"}`} id={trip.id} aria-labelledby={`${trip.id}-heading`} ref={root}>
    <div className="route-stage" aria-hidden="true">
      <canvas ref={canvas} />
      {note && <p className="route-note">{note}</p>}
      <p className="route-status"><span ref={place}>Ready to leave {stops[0].city}</span><strong><span ref={count}>0</span> of {number.format(trip.total)} {trip.unit}</strong></p>
    </div>
    <div className="route-track container">
      <div className="route-step route-intro" data-step>{card(intro)}</div>
      <ol>{stops.map((stop, i) => <li key={stop.city} className="route-step" data-step>{card(<>
        <h3>{stop.city} <span lang="bn">{stop.bn}</span></h3>
        <blockquote className="route-question"><p lang="bn">{stop.questionBn}</p><p>{stop.question}</p></blockquote>
        <p className="route-method">{stop.method}<span>{trip.detail(i)}</span></p>
      </>)}</li>)}</ol>
      <div className="route-step route-end" data-step>{card(end)}</div>
    </div>
  </section>;
}
