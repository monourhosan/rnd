"use client";

import { useEffect, useRef } from "react";
import { useVideoAllowed } from "@/lib/video-preference";

/**
 * "Research that reflects reality": mirrors the footage above it as a field of data points.
 * Each dot samples one small patch of the picture; its size follows the brightness of that patch.
 * It redraws while video plays, at a pace the device can afford, and otherwise draws once from the still, so it also works with motion off.
 * Must sit in a parent that contains the picture inside [data-reflect-source].
 */
export function Reflection({ className = "" }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const allowed = useVideoAllowed();

  useEffect(() => {
    const element = canvas.current;
    const source = element?.parentElement?.querySelector<HTMLElement>("[data-reflect-source]");
    const context = element?.getContext("2d");
    const small = document.createElement("canvas");
    const sampler = small.getContext("2d", { willReadFrequently: true });
    if (!element || !source || !context || !sampler) return;

    let width = 0, height = 0, cols = 0, rows = 0, gap = 12, frame = 0, last = 0, pause = 50, visible = true, settle = 0;

    function resize() {
      if (!element) return;
      width = element.clientWidth;
      height = element.clientHeight;
      gap = width < 700 ? 9 : 12;
      cols = Math.max(1, Math.ceil(width / gap));
      // The pattern fades with depth, so anything past this many rows would not be seen.
      rows = Math.min(34, Math.max(1, Math.ceil(height / gap)));
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      small.width = cols;
      small.height = rows;
      settle = 0;
    }

    /** The picture currently shown: the playing video when there is one, otherwise the poster. */
    function picture() {
      const scope = source!.querySelector<HTMLElement>("[data-active]") ?? source!;
      const video = scope.querySelector("video");
      if (video && video.readyState >= 2 && !video.paused) return { image: video, w: video.videoWidth, h: video.videoHeight, live: true };
      const image = scope.querySelector("img");
      return image?.complete && image.naturalWidth ? { image, w: image.naturalWidth, h: image.naturalHeight, live: false } : null;
    }

    function draw(time: number) {
      const shown = picture();
      if (!shown || !width || !height) return;
      // Undo object-fit: cover to find the strip that touches the waterline, then flip it.
      const boxHeight = source!.clientHeight;
      const scale = Math.max(width / shown.w, boxHeight / shown.h);
      // Water foreshortens what it mirrors, so squeeze a taller strip of the picture into the reflection.
      const depth = Math.min(rows * gap * 1.7, boxHeight * 0.92);
      const sx = (shown.w - width / scale) / 2;
      const sy = (shown.h - boxHeight / scale) / 2 + (boxHeight - depth) / scale;
      sampler!.save();
      // Blending with the previous frame smooths the water and cross-fades scene changes.
      sampler!.globalAlpha = settle < 1 ? 1 : 0.34;
      sampler!.translate(0, rows);
      sampler!.scale(1, -1);
      sampler!.drawImage(shown.image, Math.max(0, sx), Math.max(0, sy), width / scale, depth / scale, 0, 0, cols, rows);
      sampler!.restore();
      settle++;

      const pixels = sampler!.getImageData(0, 0, cols, rows).data;
      const seconds = shown.live ? time / 1000 : 0;
      // Stretch between the darkest and brightest patch, so a dim scene still gives a clear pattern.
      let low = 255, high = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const value = 0.3 * pixels[i] + 0.59 * pixels[i + 1] + 0.11 * pixels[i + 2];
        low = Math.min(low, value);
        high = Math.max(high, value);
      }
      const range = Math.max(60, high - low);
      context!.clearRect(0, 0, width, height);
      for (let row = 0; row < rows; row++) {
        const depthFade = 1 - (row / rows) * 0.86;
        const drift = Math.sin(seconds * 1.3 + row * 0.55) * (1 + row * 0.22);
        for (let col = 0; col < cols; col++) {
          const i = (row * cols + col) * 4;
          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
          // Colourful patches are usually people or goods, so they count as well as bright ones.
          const colour = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
          const light = Math.min(1, (0.3 * r + 0.59 * g + 0.11 * b - low) / range * 0.8 + colour * 0.9);
          const radius = gap * (0.09 + 0.43 * light) * (0.5 + 0.5 * depthFade);
          const lift = 1.1 + light * 0.45;
          context!.fillStyle = `rgba(${Math.min(255, r * lift + 30) | 0},${Math.min(255, g * lift + 38) | 0},${Math.min(255, b * lift + 42) | 0},${depthFade.toFixed(2)})`;
          context!.beginPath();
          context!.arc(col * gap + gap / 2 + drift, row * gap + gap / 2, radius, 0, 6.2832);
          context!.fill();
        }
      }
    }

    function loop(time: number) {
      frame = requestAnimationFrame(loop);
      if (time - last < pause) return;
      last = time;
      const start = performance.now();
      draw(time);
      // Slower devices redraw less often, so the page stays responsive: about 20 times a second at best, 4 at worst.
      pause = Math.min(250, Math.max(50, pause * 0.8 + (performance.now() - start) * 12 * 0.2));
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (allowed && visible) frame = requestAnimationFrame(loop);
      else { settle = 0; draw(0); }
    }

    resize();
    const sizes = new ResizeObserver(() => { resize(); draw(0); });
    sizes.observe(element);
    const views = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    views.observe(element);
    // Posters load after hydration on slow connections, and scenes change without video when paused.
    const redraw = () => { if (!allowed) { settle = 0; draw(0); } };
    source.addEventListener("load", redraw, true);
    const scenes = new MutationObserver(redraw);
    scenes.observe(source, { subtree: true, attributes: true, attributeFilter: ["data-active"] });
    sync();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect(); views.disconnect(); scenes.disconnect();
      source.removeEventListener("load", redraw, true);
    };
  }, [allowed]);

  return <canvas ref={canvas} className={`reflection ${className}`} aria-hidden="true" />;
}
