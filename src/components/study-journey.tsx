"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { photos } from "@/content/images";
import { peoplePoints } from "@/content/people-points";

/** One invented study, followed from question to decision. Nothing here is a real finding. */
const stages = [
  { title: "Start with the decision", text: "A digital payment provider sees new customers leave after a month. Before writing a single survey question, we agree what the team needs to decide, and what evidence would change its mind.", note: "Each circle is a person. Any of them might hold part of the answer." },
  { title: "Choose who to hear from", text: "Nobody can interview everyone. We plan a sample that includes people who stayed, people who left, and people who are usually missed because they are at work, on the move, or without a phone of their own.", note: "The gold dots are the people we plan to speak with." },
  { title: "Listen properly", text: "Interviews and group discussions happen in the words people use at home, at times that suit them, with consent and privacy. Field notes record what the recording cannot.", note: "Small groups and one-to-one conversations." },
  { title: "Look for the pattern", text: "Answers are checked, coded, and compared. We look for the cases that do not fit as hard as we look for the ones that do.", note: "The same people, now grouped by their main reason for leaving." },
  { title: "Say what to do next", text: "The report leads with the decision: what we found, how sure we are, and the next practical step. Here, that might be a confirmation message people trust, tested before anything larger is built.", note: "One clear finding, with its limits stated." },
];
const reasons = [
  { label: "Not sure the payment went through", count: 24 },
  { label: "Nobody nearby to ask for help", count: 16 },
  { label: "Fees were hard to understand", count: 12 },
  { label: "Cash was simply easier", count: 8 },
];

const W = 1200, H = 900, total = 230, sampled = 60;
type Dot = { x: number; y: number; r: number; a: number; gold: number };
const rowY = (row: number) => 232 + row * 178;

function buildDots() {
  let seed = 971;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  // Everyone in the photograph, then more people beyond its edges, spread evenly.
  const home: [number, number][] = [...peoplePoints];
  while (home.length < total) {
    let best: [number, number] = [0, 0], distance = -1;
    for (let c = 0; c < 10; c++) {
      const p: [number, number] = [24 + random() * (W - 48), 24 + random() * (H - 48)];
      const d = Math.min(...home.map(q => Math.hypot(p[0] - q[0], p[1] - q[1])));
      if (d > distance) { best = p; distance = d; }
    }
    home.push(best);
  }
  const order = home.map((_, i) => ({ i, k: random() })).sort((a, b) => a.k - b.k).map(o => o.i).slice(0, sampled);
  const place = new Map(order.map((dot, k) => [dot, k]));
  const starts = reasons.map((_, i) => reasons.slice(0, i).reduce((n, r) => n + r.count, 0));

  return home.map(([x, y], i) => {
    const k = place.get(i);
    const inPhoto = i < peoplePoints.length;
    if (k === undefined) return { delay: random(), states: [
      { x, y, r: inPhoto ? 15 : 9, a: inPhoto ? 1 : 0, gold: 0 }, { x, y, r: 8, a: .5, gold: 0 },
      { x, y, r: 5, a: .16, gold: 0 }, { x, y, r: 4, a: 0, gold: 0 }, { x, y, r: 4, a: 0, gold: 0 },
    ] as Dot[] };
    // Listening: six discussion groups of six, then twelve one-to-one interviews.
    let gx: number, gy: number;
    if (k < 36) {
      const group = Math.floor(k / 6), angle = (k % 6) / 6 * Math.PI * 2 + group;
      gx = 220 + (group % 3) * 380 + Math.cos(angle) * 62; gy = 190 + Math.floor(group / 3) * 300 + Math.sin(angle) * 62;
    } else { const pair = Math.floor((k - 36) / 2); gx = 100 + pair * 88 + (k % 2) * 36; gy = 780; }
    const row = starts.findLastIndex(start => k >= start), col = k - starts[row];
    const bar = { x: 78 + col * 45, y: rowY(row), r: 18, a: 1, gold: 1 };
    return { delay: random(), states: [
      { x, y, r: inPhoto ? 15 : 9, a: inPhoto ? 1 : 0, gold: 0 }, { x, y, r: 13, a: 1, gold: 1 },
      { x: gx, y: gy, r: 14, a: 1, gold: 1 }, bar, { ...bar, a: row === 0 ? 1 : .3, gold: row === 0 ? 1 : 0 },
    ] as Dot[] };
  });
}

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function StudyJourney() {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    const steps = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-stage]") ?? []);
    if (!context || !canvas.current || !panel.current || !steps.length) return;
    const element = canvas.current, box = panel.current;
    const dots = buildDots();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, shown = -1, target = 0;

    function draw(p: number) {
      const from = Math.min(Math.floor(p), stages.length - 1), to = Math.min(from + 1, stages.length - 1);
      const part = p - from;
      const photo = 1 - clamp(p * 1.7);
      box.style.setProperty("--photo", photo.toFixed(3));
      box.style.setProperty("--bars", clamp((p - 2.6) * 2.5).toFixed(3));
      box.style.setProperty("--finding", clamp((p - 3.5) * 2.2).toFixed(3));
      context!.clearRect(0, 0, W, H);
      for (const { delay, states } of dots) {
        const t = clamp(part * 1.45 - delay * .45), e = t * t * (3 - 2 * t);
        const a = states[from], b = states[to];
        const x = mix(a.x, b.x, e), y = mix(a.y, b.y, e), r = mix(a.r, b.r, e), alpha = mix(a.a, b.a, e), gold = mix(a.gold, b.gold, e);
        if (alpha < .01) continue;
        context!.beginPath();
        context!.arc(x, y, r, 0, 6.2832);
        // Over the photograph each dot is an open ring, so the person inside stays visible.
        context!.fillStyle = `rgba(${mix(143, 246, gold) | 0},${mix(190, 184, gold) | 0},${mix(198, 53, gold) | 0},${(alpha * (1 - photo)).toFixed(3)})`;
        context!.fill();
        if (photo > .01) { context!.lineWidth = 3; context!.strokeStyle = `rgba(255,255,255,${(alpha * photo).toFixed(3)})`; context!.stroke(); }
      }
    }

    /** Position in the story: 0 while the first step is at the reading line, 4 at the last. */
    function measure() {
      const line = window.innerHeight * (window.innerWidth < 900 ? .74 : .5);
      const centres = steps.map(step => { const b = step.getBoundingClientRect(); return b.top + b.height / 2; });
      let p = 0;
      if (line >= centres[centres.length - 1]) p = centres.length - 1;
      else for (let i = 0; i < centres.length - 1; i++) if (line >= centres[i]) p = i + clamp((line - centres[i]) / (centres[i + 1] - centres[i]));
      // Rest on each stage for a while before moving to the next.
      const whole = Math.floor(p);
      target = whole + clamp((p - whole - .22) / .56);
      const current = Math.round(p);
      steps.forEach((step, i) => { step.dataset.current = String(i === current); });
    }
    function tick() {
      const goal = motion.matches ? Math.round(target) : target;
      const next = shown < 0 || motion.matches ? goal : shown + (goal - shown) * .2;
      const done = Math.abs(goal - next) < .002;
      shown = done ? goal : next;
      draw(shown);
      frame = done ? 0 : requestAnimationFrame(tick);
    }
    function update() { measure(); if (!frame) frame = requestAnimationFrame(tick); }
    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2), width = element.clientWidth;
      element.width = Math.round(width * ratio);
      element.height = Math.round(width * ratio * H / W);
      context!.setTransform(element.width / W, 0, 0, element.height / H, 0, 0);
      shown = -1;
      update();
    }
    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(element);
    window.addEventListener("scroll", update, { passive: true });
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); window.removeEventListener("scroll", update); };
  }, []);

  return <section className="journey on-dark" aria-labelledby="journey-heading">
    <div className="container">
      <div className="journey-head">
        <h2 id="journey-heading">How a question becomes a decision</h2>
        <p>Follow one example study from start to finish. The study and its numbers are invented to show how we work. The photograph is a real fishing gathering, not our fieldwork.</p>
      </div>
      <div className="journey-grid" ref={root}>
        <div className="journey-visual"><div className="journey-sticky"><div className="journey-panel" ref={panel}>
          <Image src={photos.gathering.src} alt={photos.gathering.alt} fill sizes="(max-width: 899px) 100vw, 720px" />
          <canvas ref={canvas} aria-hidden="true" />
          <div className="journey-bars" aria-hidden="true">{reasons.map((r, i) => <span key={r.label} style={{ top: `${(rowY(i) - 62) / H * 100}%` }} data-top={i === 0 || undefined}>{r.label}</span>)}</div>
          <p className="journey-finding" aria-hidden="true">Fix the confirmation message first</p>
        </div></div></div>
        <ol className="journey-steps">{stages.map((s, i) => <li key={s.title} data-stage={i}><h3>{s.title}</h3><p>{s.text}</p><p className="journey-note">{s.note}</p>
          {i === 3 && <p className="visually-hidden">In this invented example, 60 people gave a main reason for leaving: {reasons.map(r => `${r.label.toLowerCase()}, ${r.count}`).join("; ")}.</p>}
        </li>)}</ol>
      </div>
    </div>
  </section>;
}
