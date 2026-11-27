"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const revealSelector = [
  ".image-hero-content", ".page-intro", ".purpose-banner", ".home-section",
  ".reference-project-grid > article", ".reference-services > article",
  ".insight-grid > article", ".people-grid > article", ".news-list > li",
  ".values-grid > article", ".process > li", ".service-detail", ".sector-detail",
  ".application-detail", ".article-body > section", ".closing", ".section-heading",
  ".bn-point-card", ".bn-intro-card", ".bn-closing-nav", ".bn-article-hero",
].join(",");

export function SiteMotion() {
  const pathname = usePathname();
  const feedback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let teardown = () => {};

    function setup() {
      teardown();
      if (preference.matches) return;

      const animations = new Set<Animation>();
      const seen = new WeakSet<Element>();
      function animate(element: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
        const animation = element.animate(keyframes, options);
        animations.add(animation);
        animation.onfinish = animation.oncancel = () => animations.delete(animation);
        return animation;
      }

      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          const siblings = entry.target.parentElement?.children;
          const index = siblings ? Array.from(siblings).indexOf(entry.target) : 0;
          animate(entry.target, [
            { opacity: 0, translate: "0 16px" },
            { opacity: 1, translate: "0 0" },
          ], { duration: 550, delay: Math.min(index, 3) * 45, easing: "cubic-bezier(.2,.65,.3,1)" });
        }
      }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });

      function register(root: Element) {
        const elements = [...(root.matches(revealSelector) ? [root] : []), ...root.querySelectorAll(revealSelector)];
        for (const element of elements) {
          if (seen.has(element)) continue;
          seen.add(element);
          observer.observe(element);
        }
      }
      const main = document.querySelector("main");
      if (main) register(main);
      // Include asynchronously loaded news cards and streamed page content.
      const mutations = new MutationObserver(records => {
        for (const record of records) for (const node of record.addedNodes) {
          if (node instanceof Element) register(node);
        }
      });
      if (main) mutations.observe(main, { childList: true, subtree: true });

      let clickAnimation: Animation | undefined;
      function onPress(event: PointerEvent) {
        if (event.button !== 0 || !(event.target instanceof Element)) return;
        const control = event.target.closest("a[href],button,input,select,textarea");
        if (!control || control.matches(":disabled,[aria-disabled=true]") || !feedback.current) return;
        clickAnimation?.cancel();
        feedback.current.style.left = `${event.clientX}px`;
        feedback.current.style.top = `${event.clientY}px`;
        clickAnimation = animate(feedback.current, [
          { opacity: .45, transform: "translate(-50%,-50%) scale(.25)" },
          { opacity: 0, transform: "translate(-50%,-50%) scale(1.15)" },
        ], { duration: 420, easing: "ease-out" });
      }
      document.addEventListener("pointerdown", onPress, { passive: true });

      // A few pixels of image movement, without changing text or hit targets.
      const heroCleanups: (() => void)[] = [];
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        document.querySelectorAll<HTMLElement>(".image-hero, .closing-background").forEach(hero => {
          const closing = hero.matches(".closing-background");
          const prefix = closing ? "--closing" : "--hero";
          let frame = 0;
          function move(event: PointerEvent) {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
              const bounds = hero.getBoundingClientRect();
              hero.style.setProperty(`${prefix}-x`, `${(event.clientX - bounds.left - bounds.width / 2) / bounds.width * (closing ? 28 : 16)}px`);
              hero.style.setProperty(`${prefix}-y`, `${(event.clientY - bounds.top - bounds.height / 2) / bounds.height * (closing ? 20 : 12)}px`);
            });
          }
          function reset() {
            cancelAnimationFrame(frame);
            hero.style.removeProperty(`${prefix}-x`);
            hero.style.removeProperty(`${prefix}-y`);
          }
          hero.addEventListener("pointermove", move, { passive: true });
          hero.addEventListener("pointerleave", reset);
          heroCleanups.push(() => {
            hero.removeEventListener("pointermove", move);
            hero.removeEventListener("pointerleave", reset);
            reset();
          });
        });
      }

      const closings = Array.from(document.querySelectorAll<HTMLElement>(".closing-background"));
      let scrollFrame = 0;
      function updateClosingScroll() {
        cancelAnimationFrame(scrollFrame);
        scrollFrame = requestAnimationFrame(() => {
          for (const closing of closings) {
            const bounds = closing.getBoundingClientRect();
            if (bounds.bottom < 0 || bounds.top > window.innerHeight) continue;
            const progress = (window.innerHeight / 2 - bounds.top - bounds.height / 2) / ((window.innerHeight + bounds.height) / 2);
            closing.style.setProperty("--closing-scroll", `${Math.max(-1, Math.min(1, progress)) * 20}px`);
          }
        });
      }
      window.addEventListener("scroll", updateClosingScroll, { passive: true });
      window.addEventListener("resize", updateClosingScroll, { passive: true });
      updateClosingScroll();

      teardown = () => {
        observer.disconnect();
        mutations.disconnect();
        document.removeEventListener("pointerdown", onPress);
        heroCleanups.forEach(cleanup => cleanup());
        window.removeEventListener("scroll", updateClosingScroll);
        window.removeEventListener("resize", updateClosingScroll);
        cancelAnimationFrame(scrollFrame);
        closings.forEach(closing => closing.style.removeProperty("--closing-scroll"));
        animations.forEach(animation => animation.cancel());
        animations.clear();
      };
    }

    setup();
    preference.addEventListener("change", setup);
    return () => { teardown(); preference.removeEventListener("change", setup); };
  }, [pathname]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let teardown = () => {};

    function setupBgPointer() {
      teardown();
      if (preference.matches) return;

      const bgFlow = document.querySelector<HTMLElement>(".site-bg-flow");
      if (!bgFlow) return;

      let targetX = window.innerWidth / 2;
      let targetY = window.innerHeight / 2;
      let currX = targetX;
      let currY = targetY;
      let trailX = targetX;
      let trailY = targetY;
      let targetPx = 0;
      let targetPy = 0;
      let currPx = 0;
      let currPy = 0;
      let targetLive = 0;
      let currLive = 0;
      let bgFrame = 0;

      function stepBg() {
        bgFrame = 0;
        currX += (targetX - currX) * 0.09;
        currY += (targetY - currY) * 0.09;
        trailX += (targetX - trailX) * 0.038;
        trailY += (targetY - trailY) * 0.038;
        currPx += (targetPx - currPx) * 0.065;
        currPy += (targetPy - currPy) * 0.065;
        currLive += (targetLive - currLive) * 0.07;

        bgFlow!.style.setProperty("--bg-mx", `${currX.toFixed(1)}px`);
        bgFlow!.style.setProperty("--bg-my", `${currY.toFixed(1)}px`);
        bgFlow!.style.setProperty("--bg-tx", `${trailX.toFixed(1)}px`);
        bgFlow!.style.setProperty("--bg-ty", `${trailY.toFixed(1)}px`);
        bgFlow!.style.setProperty("--bg-px", currPx.toFixed(4));
        bgFlow!.style.setProperty("--bg-py", currPy.toFixed(4));
        bgFlow!.style.setProperty("--bg-live", currLive.toFixed(3));

        if (
          Math.abs(targetX - currX) > 0.15 ||
          Math.abs(targetY - currY) > 0.15 ||
          Math.abs(targetX - trailX) > 0.15 ||
          Math.abs(targetY - trailY) > 0.15 ||
          Math.abs(targetPx - currPx) > 0.001 ||
          Math.abs(targetPy - currPy) > 0.001 ||
          Math.abs(targetLive - currLive) > 0.001
        ) {
          bgFrame = requestAnimationFrame(stepBg);
        }
      }

      function scheduleStep() {
        if (bgFrame === 0) bgFrame = requestAnimationFrame(stepBg);
      }

      function onBgMove(event: PointerEvent) {
        targetX = event.clientX;
        targetY = event.clientY;
        targetPx = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
        targetPy = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
        targetLive = 1;
        scheduleStep();
      }

      function onBgLeave() {
        targetPx = 0;
        targetPy = 0;
        targetLive = 0.25;
        scheduleStep();
      }

      window.addEventListener("pointermove", onBgMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onBgLeave, { passive: true });

      teardown = () => {
        cancelAnimationFrame(bgFrame);
        bgFrame = 0;
        window.removeEventListener("pointermove", onBgMove);
        document.documentElement.removeEventListener("pointerleave", onBgLeave);
        ["--bg-mx", "--bg-my", "--bg-tx", "--bg-ty", "--bg-px", "--bg-py", "--bg-live"].forEach(prop =>
          bgFlow.style.removeProperty(prop),
        );
      };
    }

    setupBgPointer();
    preference.addEventListener("change", setupBgPointer);
    return () => { teardown(); preference.removeEventListener("change", setupBgPointer); };
  }, []);

  return <div ref={feedback} className="click-feedback" aria-hidden="true" />;
}
