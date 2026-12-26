"use client";

import Link from "next/link";
import { useState } from "react";
import { divisions, mapSize, totalPopulation } from "@/content/divisions";
import { allocate, marginOfError, nationalMargin, type Allocation } from "@/lib/sampling";

const populations = divisions.map(d => d.population);
const number = new Intl.NumberFormat("en-GB");
const perDot = 10;
const methods: { id: Allocation; label: string; why: string }[] = [
  { id: "proportional", label: "Match the population", why: "Best when you need one national figure. Larger divisions get more interviews, so small ones are harder to read on their own." },
  { id: "equal", label: "Same in every division", why: "Best when you need to compare divisions. Each one is equally clear, but the national figure becomes less precise." },
];

/** A working sample planner built on census figures: shows, rather than claims, how a national survey is designed. */
export function SamplingMap() {
  const [total, setTotal] = useState(1200);
  const [method, setMethod] = useState<Allocation>("proportional");
  const [selected, setSelected] = useState("dhaka");
  const sample = allocate(total, populations, method);
  const largest = Math.max(...sample);
  const index = divisions.findIndex(d => d.id === selected);
  const division = divisions[index];

  return <section className="sampling" aria-labelledby="sampling-heading">
    <div className="container sampling-grid">
      <div className="sampling-copy">
        <h2 id="sampling-heading">How do you hear from {Math.round(totalPopulation / 1e6)} million people?</h2>
        <p className="lead">You choose carefully who to ask. Plan a national survey below and see what each choice buys you.</p>

        <div className="sampling-controls">
          <label htmlFor="sample-size">Interviews <output htmlFor="sample-size">{number.format(total)}</output></label>
          <input id="sample-size" type="range" min={400} max={3000} step={100} value={total} onChange={e => setTotal(Number(e.target.value))} style={{ "--fill": `${(total - 400) / 26}%` } as React.CSSProperties} />
          <fieldset><legend>How to share them out</legend><div className="segmented">
            {methods.map(m => <label key={m.id}><input type="radio" name="allocation" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} /><span>{m.label}</span></label>)}
          </div></fieldset>
          <p className="sampling-why">{methods.find(m => m.id === method)?.why}</p>
        </div>

        <dl className="sampling-results" aria-live="polite">
          <div><dt>National result accurate to</dt><dd>±{nationalMargin(sample, populations).toFixed(1)}<small>points</small></dd></div>
          <div><dt>{division.name} on its own</dt><dd>±{marginOfError(sample[index]).toFixed(1)}<small>points</small></dd></div>
        </dl>
      </div>

      <figure className="sampling-figure">
        <svg viewBox={`0 0 ${mapSize.width} ${mapSize.height}`} role="img" aria-label={`Map of Bangladesh showing ${number.format(total)} interviews spread across eight divisions`}>
          {divisions.map(d => <path key={d.id} d={d.path} className="map-division" data-selected={d.id === selected || undefined} onClick={() => setSelected(d.id)} />)}
          {divisions.map((d, i) => <g key={d.id} className="map-dots" data-selected={d.id === selected || undefined}>
            {d.points.map(([x, y], n) => <circle key={n} cx={x} cy={y} r="2.5" data-on={n < Math.round(sample[i] / perDot) || undefined} style={{ transitionDelay: `${n % 12 * 14}ms` }} />)}
          </g>)}
        </svg>
        <figcaption>One dot is {perDot} interviews</figcaption>
      </figure>

      <div className="sampling-list" role="group" aria-label="Interviews in each division">
        {divisions.map((d, i) => <button key={d.id} type="button" aria-pressed={d.id === selected} onClick={() => setSelected(d.id)}>
          <span className="sampling-name">{d.name} <span lang="bn">{d.bn}</span></span>
          <span className="sampling-count">{number.format(sample[i])}<span className="visually-hidden"> interviews</span></span>
          <span className="sampling-bar" style={{ "--size": sample[i] / largest } as React.CSSProperties} aria-hidden="true" />
          <span className="sampling-people">{(d.population / 1e6).toFixed(1)} million people</span>
        </button>)}
      </div>

      <p className="sampling-note">Margins are for a 50% result at 95% confidence with simple random sampling. Field surveys usually interview in clusters, which widens them, and a real plan allows for that. Population: Bangladesh Bureau of Statistics, 2022 census, preliminary report. Dots show the number of interviews, not real locations. <Link href="/services#surveys-fieldwork">See how we plan fieldwork</Link></p>
    </div>
  </section>;
}
