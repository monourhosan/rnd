"use client";

import Link from "next/link";
import { clamp, drawBubble, drawNotebook, drawPerson, drawQuestionMark, drawTextLines, ease, mix, number, TripMap, turns, type Trip } from "@/components/trip-map";
import { districts, otherDistricts } from "@/content/districts";
import { marketLegs, marketStops as stops, shoppersPerStop, type AnswerPicture } from "@/content/market-route";
import { rivers } from "@/content/rivers";
import { landAround, riversAround } from "@/content/surroundings";

const total = stops.length * shoppersPerStop;
const ranked = [...stops].sort((a, b) => b.wouldBuy - a.wouldBuy);
const [first, second] = ranked, [lowest] = ranked.slice(-1);

/** One teal, from dark (fewer would buy) to light (more would buy). Unvisited land is darker than the whole range. */
const plain = [26, 69, 87], low = [34, 128, 139], high = [80, 199, 202];
const rgb = (from: number[], to: number[], t: number) => from.map((v, i) => mix(v, to[i], t));
const css = (color: number[]) => `rgb(${color.map(Math.round).join(",")})`;
const shades = stops.map(s => rgb(low, high, (s.wouldBuy - lowest.wouldBuy) / (first.wouldBuy - lowest.wouldBuy)));

function drawWheels(c: CanvasRenderingContext2D) {
  for (const x of [-12, 12]) { c.fillStyle = "#0a2433"; c.beginPath(); c.arc(x, 8.5, 5, 0, 7); c.fill(); c.fillStyle = "#d3e2e6"; c.beginPath(); c.arc(x, 8.5, 2, 0, 7); c.fill(); }
}
/** The delivery van with a mango on its side. */
function drawVan(c: CanvasRenderingContext2D) {
  c.fillStyle = "#c33d2e"; c.beginPath(); c.moveTo(6, -8); c.lineTo(14, -8); c.quadraticCurveTo(17, -8, 18.5, -4); c.lineTo(22, 0); c.lineTo(22, 8); c.lineTo(6, 8); c.closePath(); c.fill();
  c.fillStyle = "#0a2433"; c.beginPath(); c.moveTo(9, -5); c.lineTo(14, -5); c.lineTo(17, 0); c.lineTo(9, 0); c.closePath(); c.fill();
  c.fillStyle = "#ffffff"; c.beginPath(); c.roundRect(-23, -17, 28, 25, 3); c.fill();
  c.fillStyle = "#f6b835"; c.beginPath(); c.ellipse(-9, -4, 7.5, 6, -.5, 0, 7); c.fill();
  c.fillStyle = "#08717a"; c.beginPath(); c.ellipse(-4, -11, 4, 1.8, -.5, 0, 7); c.fill();
  drawWheels(c);
}
/** The same van on a flat river ferry. */
function drawFerry(c: CanvasRenderingContext2D) {
  c.save(); c.translate(-3, -8); c.scale(.72, .72); drawVan(c); c.restore();
  c.fillStyle = "#d3e2e6"; c.beginPath(); c.roundRect(17, -15, 9, 15, 2); c.fill(); c.fillStyle = "#0a2433"; c.fillRect(19, -12, 5, 4);
  c.fillStyle = "#f6b835"; c.beginPath(); c.moveTo(-31, 0); c.lineTo(32, 0); c.quadraticCurveTo(29, 11, 21, 11); c.lineTo(-21, 11); c.quadraticCurveTo(-28, 10, -31, 0); c.fill();
  c.fillStyle = "#c33d2e"; c.fillRect(-28, 4, 57, 2.4);
}
function drawBottle(c: CanvasRenderingContext2D, x: number, base: number, color: string, scale = 1) {
  c.fillStyle = color; c.beginPath(); c.roundRect(x - 2 * scale, base - 7 * scale, 4 * scale, 7 * scale, 1); c.fill(); c.fillRect(x - .9 * scale, base - 9.5 * scale, 1.8 * scale, 3 * scale);
}
/** A small shop: striped awning, a shelf of bottles, and the shopkeeper behind the counter. */
function drawShop(c: CanvasRenderingContext2D) {
  c.strokeStyle = "#0a2433"; c.lineWidth = 2.5; c.fillStyle = "#08717a";
  c.beginPath(); c.rect(-5, -27, 48, 39); c.stroke(); c.fill();
  c.fillStyle = "#d3e2e6"; c.fillRect(-3, -9, 13, 1.4); c.fillRect(29, -9, 12, 1.4);
  [[-1, "#f6b835"], [4, "#ffffff"], [9, "#f6b835"], [31, "#ffffff"], [36, "#f6b835"], [40, "#ffffff"]].forEach(([x, color]) => drawBottle(c, x as number, -9, color as string));
  drawPerson(c, 19, "#ffffff");
  c.fillStyle = "#d3e2e6"; c.beginPath(); c.roundRect(-8, 3, 54, 10, 2); c.stroke(); c.fill();
  drawBottle(c, 35, 3, "#f6b835", 1.2);
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#c33d2e"; c.beginPath(); c.moveTo(-9 + i * 9.4, -36); c.lineTo(.4 + i * 9.4, -36); c.lineTo(.4 + i * 9.4, -28); c.arc(-4.3 + i * 9.4, -28, 4.7, 0, Math.PI); c.closePath(); c.fill(); }
}
const pictures: Record<AnswerPicture, (c: CanvasRenderingContext2D) => void> = {
  choice(c) { drawBottle(c, -7, -11, "#08717a", 1.4); c.strokeStyle = "#08717a"; c.lineWidth = 3; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(0, -17); c.lineTo(4, -13); c.lineTo(11, -22); c.stroke(); },
  shelf(c) { [5, 9, 7, 12].forEach((h, i) => c.fillRect(-12 + i * 6.5, -11 - h, 4.5, h)); },
  words: drawTextLines,
  stars(c) { [-10, 0, 10].forEach((x, i) => { c.fillStyle = i < 2 ? "#08717a" : "#b9c7cb"; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 2 : 4.6, a = k * Math.PI / 5 - Math.PI / 2; c.lineTo(x + Math.cos(a) * r, -17.2 + Math.sin(a) * r); } c.closePath(); c.fill(); }); },
  packs(c) { c.fillStyle = "#b9c7cb"; c.beginPath(); c.roundRect(-13, -24, 10, 13, 2); c.fill(); c.fillStyle = "#c33d2e"; c.beginPath(); c.roundRect(2, -25, 11, 15, 2); c.fill(); c.fillStyle = "#f6b835"; c.beginPath(); c.arc(7.5, -17.5, 3, 0, 7); c.fill(); },
  price(c) { c.font = "700 14px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("25/-", 0, -16.8); },
};

/** An example market study: a team visits shops and markets in six districts, and each district is shaded by its result. The map fills the screen. */
const trip: Trip = {
  id: "market", stops, legs: marketLegs, total, unit: "shoppers", visiting: "Asking in",
  collected: filled => filled.reduce((sum, f) => sum + f * shoppersPerStop, 0),
  detail: i => `${stops[i].wouldBuy}% of ${shoppersPerStop} shoppers would buy it`,
  tag: i => `${stops[i].wouldBuy}%`,
  around: [{ name: "Bay of Bengal", lat: 21.15, lon: 90.4 }, { name: "India", lat: 25.2, lon: 86.4 }, { name: "Myanmar", lat: 22.2, lon: 94.9 }],
  painter() {
    const land = new Path2D(landAround), streams = new Path2D(riversAround);
    const others = new Path2D(otherDistricts), visited = stops.map(s => new Path2D(districts[s.district].path)), water = rivers.map(d => new Path2D(d));
    const country = new Path2D(); [others, ...visited].forEach(path => country.addPath(path));
    return {
      land(c, { filled, active, zoom }) {
        c.fillStyle = "#061722"; c.fillRect(-4000, -4000, 9000, 9000);
        c.fillStyle = "#0c2735"; c.fill(land); c.strokeStyle = "#061722"; c.lineWidth = 1.7; c.stroke(streams);
        // An outline around the whole country: the districts cover the inner half of this line.
        c.strokeStyle = "rgba(140,196,205,.6)"; c.lineWidth = 3 / zoom; c.stroke(country);
        const line = () => { c.strokeStyle = "#0a2433"; c.lineWidth = 1.1 / zoom; };
        c.fillStyle = css(plain); c.fill(others); line(); c.stroke(others);
        visited.forEach((path, i) => { c.fillStyle = css(rgb(plain, shades[i], ease(filled[i]))); c.fill(path); line(); c.stroke(path); });
        c.save(); c.clip(country);
        c.strokeStyle = "rgba(10,36,51,.75)"; c.lineWidth = 1.7; water.forEach(path => c.stroke(path));
        c.restore();
        if (active >= 0 && active < stops.length) { c.strokeStyle = "#ffffff"; c.lineWidth = 1.8 / zoom; c.stroke(visited[active]); }
        // Each dot is ten shoppers.
        stops.forEach((stop, i) => {
          const { points } = districts[stop.district];
          points.forEach(([x, y], n) => {
            const on = clamp(points.length * filled[i] - n);
            c.fillStyle = on > 0 ? `rgba(246,184,53,${.35 + on * .65})` : "rgba(211,226,230,.28)";
            c.beginPath(); c.arc(x, y, on > 0 ? mix(1, 1.9, on) : 1, 0, 7); c.fill();
          });
        });
      },
      vehicle: (c, by) => (by === "water" ? drawFerry : drawVan)(c),
      // The researcher (gold) asks and the person in the shop answers.
      scene(c, stop, talk) {
        drawShop(c); drawPerson(c, -26, "#f6b835"); drawNotebook(c, -26);
        const [asking, answering] = turns(talk);
        drawBubble(c, -26, -21, asking, "#f6b835", () => drawQuestionMark(c));
        drawBubble(c, 19, -38, answering, "#ffffff", () => pictures[stops[stop].answer](c));
      },
    };
  },
};

export function MarketRoute() {
  return <TripMap trip={trip} note="Invented figures: shoppers who would buy the juice" intro={<>
    <h2 id="market-heading">Would people buy it?</h2>
    <p>Follow a team testing a new mango juice, from the shops of Dhaka to Cumilla, Chattogram and beyond. At every stop they also ask {shoppersPerStop} shoppers if they would buy it. Keep scrolling to drive.</p>
    <p className="fine-print">An example study. The juice, the trip and all the numbers are invented. <a href="#closing-heading">Skip the trip</a></p>
  </>} end={<>
    <h3>{number.format(total)} shoppers later, a clear place to start</h3>
    <p>In this example, {first.city} ({first.wouldBuy}%) and {second.city} ({second.wouldBuy}%) are ready for the new juice. {lowest.city} ({lowest.wouldBuy}%) still needs a reason to switch.</p>
    <Link href="/contact?interest=market-consumer-research" className="button button-gold">Ask about your product</Link>
  </>} />;
}