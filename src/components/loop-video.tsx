"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Clip } from "@/content/clips";
import { toggleVideo, useVideoAllowed } from "@/lib/video-preference";

/**
 * Silent looping footage over a still poster. The file is only requested once the clip is on screen
 * and video is allowed, so visitors on slow connections see the poster straight away.
 */
export function LoopVideo({ clip, sizes, preload = false, active = true, hd = false, className = "" }: { clip: Clip; sizes: string; preload?: boolean; active?: boolean; hd?: boolean; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const allowed = useVideoAllowed();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (!allowed || !active) { element.pause(); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) { element.pause(); return; }
      if (!element.src) element.src = hd && clip.hd && window.innerWidth > 900 ? clip.hd : clip.src;
      // Browsers may refuse autoplay (for example in low power mode); the poster then stays in place.
      element.play().catch(() => {});
    }, { rootMargin: "80px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [allowed, active, clip, hd]);

  return <div className={`loop ${className}`} data-active={active || undefined} data-playing={playing || undefined}>
    <Image src={clip.poster} alt={active ? clip.alt : ""} fill sizes={sizes} preload={preload} />
    <video ref={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlaying={() => setPlaying(true)} />
  </div>;
}

export function VideoToggle({ className = "", bn = false }: { className?: string; bn?: boolean }) {
  const allowed = useVideoAllowed();
  const label = bn ? (allowed ? "ভিডিও থামান" : "ভিডিও চালান") : (allowed ? "Pause video" : "Play video");
  return <button type="button" className={`video-toggle ${className}`} onClick={toggleVideo}>
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">{allowed ? <path d="M3 2h3.5v12H3zM9.500 2H13v12H9.500z" /> : <path d="M3 1.500 14 8 3 14.500z" />}</svg>
    {label}
  </button>;
}
