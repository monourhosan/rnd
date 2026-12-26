"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clips } from "@/content/clips";
import { useVideoAllowed } from "@/lib/video-preference";
import { LoopVideo, VideoToggle } from "./loop-video";
import { Reflection } from "./reflection";

const scenes = [
  { clip: clips.market, label: "Markets", question: "Who decides the price a fruit grower is paid?", href: "/sectors#retail" },
  { clip: clips.fishers, label: "Communities", question: "What does a changing season ask of a fishing community?", href: "/sectors#climate" },
  { clip: clips.river, label: "Daily life", question: "How does the journey to work shape a family’s income?", href: "/sectors#cities" },
  { clip: clips.paddy, label: "Livelihoods", question: "What makes a farmer try something new on one field?", href: "/sectors#agriculture" },
];
const sceneLength = 8000;

export function HomeHero() {
  const [current, setCurrent] = useState(0);
  const [ready, setReady] = useState(1);
  const [held, setHeld] = useState(false);
  const allowed = useVideoAllowed();
  const root = useRef<HTMLElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const running = allowed && onScreen && !held;

  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: .25 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  // Scenes move on by themselves until someone picks one. The next scene is mounted ahead of time.
  useEffect(() => {
    if (!running) return;
    const prepare = window.setTimeout(() => setReady(n => Math.max(n, Math.min(scenes.length, current + 2))), 2500);
    const next = window.setTimeout(() => setCurrent(n => (n + 1) % scenes.length), sceneLength);
    return () => { window.clearTimeout(prepare); window.clearTimeout(next); };
  }, [running, current]);

  function choose(index: number) { setReady(scenes.length); setHeld(true); setCurrent(index); }
  const scene = scenes[current];

  return <section className="home-hero over-video" ref={root}>
    <div className="hero-media" data-reflect-source>
      {scenes.map((s, i) => i < ready || i === current ? <LoopVideo key={s.clip.id} clip={s.clip} sizes="100vw" preload={i === 0} active={i === current} hd /> : null)}
    </div>
    <Reflection />
    <div className="hero-shade" aria-hidden="true" />
    <div className="container hero-title"><h1>Research that reflects&nbsp;reality.</h1></div>
    <div className="container hero-lower">
      <div className="hero-intro">
        <p>Mirror Metrics is a social and market research organization in Bangladesh. We listen to people, study how they live and choose, and turn that into evidence you can act on.</p>
        <div className="hero-actions"><Link href="/contact" className="button button-gold">Discuss your project</Link><Link href="/work" className="button button-ghost">See how we work</Link></div>
      </div>
      <div className="hero-scenes">
        <p className="hero-question" key={current}><Link href={scene.href}>{scene.question}</Link></p>
        <div className="scene-tabs" role="group" aria-label="Choose a scene">
          {scenes.map((s, i) => <button key={s.label} type="button" aria-pressed={i === current} onClick={() => choose(i)} data-running={(i === current && running) || undefined}>{s.label}</button>)}
        </div>
        <p className="hero-credit"><VideoToggle /><span>{scene.clip.place}. Filmed by {scene.clip.by}, <Link href="/credits">{scene.clip.license}</Link></span></p>
      </div>
    </div>
  </section>;
}
