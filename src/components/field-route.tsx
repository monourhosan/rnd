"use client";

import Link from "next/link";
import { drawBubble, drawNotebook, drawPerson, drawQuestionMark, drawTextLines, ease, mix, clamp, number, TripMap, turns, type Trip } from "@/components/trip-map";
import { divisions } from "@/content/divisions";
import { rivers } from "@/content/rivers";
import { legs, stops } from "@/content/route";
import { allocate } from "@/lib/sampling";

const total = 1200, perDot = 10;
const shares = allocate(total, divisions.map(d => d.population), "proportional");
const interviews = stops.map(stop => shares[divisions.findIndex(d => d.id === stop.division)]);

/** A small country bus. */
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

/** An example field trip: a team leaves Dhaka, stops in every division to interview people, and comes home. */
const trip: Trip = {
  id: "route", stops, legs, total, unit: "interviews", visiting: "Interviewing in",
  collected: filled => interviews.reduce((sum, n, i) => sum + n * filled[i], 0),
  detail: i => `${number.format(interviews[i])} of ${number.format(total)} interviews`,
  painter() {
    const land = divisions.map(d => new Path2D(d.path)), water = rivers.map(d => new Path2D(d));
    const country = new Path2D(); land.forEach(path => country.addPath(path));
    const order = divisions.map(d => stops.findIndex(s => s.division === d.id));
    return {
      country,
      land(c, { filled, active, zoom }) {
        // A division turns lighter while the team works there, and stays so.
        land.forEach((path, i) => {
          c.fillStyle = "#1a4557"; c.fill(path);
          c.globalAlpha = ease(filled[order[i]]); c.fillStyle = "#23677a"; c.fill(path); c.globalAlpha = 1;
          c.strokeStyle = "#0a2433"; c.lineWidth = 1.6 / zoom; c.stroke(path);
        });
        c.save(); c.clip(country);
        c.strokeStyle = "rgba(33,173,179,.55)"; c.lineWidth = 1.7; water.forEach(path => c.stroke(path));
        c.restore();
        if (active >= 0 && active < stops.length) { c.strokeStyle = "#ffffff"; c.lineWidth = 1.8 / zoom; c.stroke(land[order.indexOf(active)]); }
        // Each dot is ten interviews. They light up while the team is in that division.
        divisions.forEach((d, i) => {
          const dots = Math.round(shares[i] / perDot), lit = dots * filled[order[i]];
          for (let n = 0; n < dots; n++) {
            const on = clamp(lit - n), [x, y] = d.points[n];
            c.fillStyle = on > 0 ? `rgba(246,184,53,${.35 + on * .65})` : "rgba(211,226,230,.28)";
            c.beginPath(); c.arc(x, y, on > 0 ? mix(1.3, 2.4, on) : 1.3, 0, 7); c.fill();
          }
        });
      },
      vehicle: (c, by) => (by === "water" ? drawBoat : drawBus)(c),
      // Interviewer (gold) and respondent (white), with a speech bubble over whoever is talking.
      scene(c, _, talk) {
        drawPerson(c, -15, "#f6b835"); drawPerson(c, 15, "#ffffff"); drawNotebook(c, -15);
        const [asking, answering] = turns(talk);
        drawBubble(c, -15, -21, asking, "#f6b835", () => drawQuestionMark(c));
        drawBubble(c, 15, -21, answering, "#ffffff", () => drawTextLines(c));
      },
    };
  },
};

export function FieldRoute() {
  return <TripMap trip={trip} note="Example trip, not completed fieldwork" intro={<>
    <h2 id="route-heading">Then we go and ask</h2>
    <p>Follow a field team from Dhaka to Sylhet, Chattogram and every other division. Keep scrolling to drive.</p>
    <p className="fine-print">An example trip with simplified roads, not a record of completed fieldwork. <a href="#services-heading">Skip the trip</a></p>
  </>} end={<>
    <h3>Back in Dhaka, with {number.format(total)} answers</h3>
    <p>Now they are checked, compared, and turned into something you can act on.</p>
    <Link href="/approach" className="button button-gold">Our approach</Link>
  </>} />;
}