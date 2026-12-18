"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const revealSelector = [
  ".page-intro", ".purpose-banner", ".home-section",
  ".reference-project-grid > article", ".reference-services > article",
  ".insight-grid > article", ".people-grid > article", ".news-list > li",
  ".values-grid > article", ".process > li", ".service-detail", ".sector-detail",
  ".application-detail", ".article-body > section", ".closing", ".section-heading",
  ".bn-point-card", ".bn-intro-card", ".bn-closing-nav", ".bn-article-hero",
].join(",");

/** Elements that receive --view (their position in the viewport) for scroll depth. */
const depthSelector = [
  ".reference-project-grid .photo", ".insight-card .photo", ".context-feature .photo",
  ".sector-detail .photo", ".application-detail .photo", ".featured-insight .photo",
  ".closing-background", ".home-highlights",
].join(",");

export function SiteMotion() {
  const pathname = usePathname();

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

      // Numbers marked with data-count count up from zero the first time they are seen.
      const countFrames = new Set<number>();
      const counters = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          counters.unobserve(entry.target);
          const element = entry.target as HTMLElement;
          const target = Number(element.dataset.count);
          const start = performance.now();
          const step = (now: number) => {
            const t = Math.min(1, (now - start) / 1400);
            element.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
            if (t < 1) countFrames.add(requestAnimationFrame(step));
          };
          element.textContent = "0";
          countFrames.add(requestAnimationFrame(step));
        }
      }, { threshold: .6 });
      document.querySelectorAll("[data-count]").forEach(element => counters.observe(element));

      // Scroll-linked effects. Every value is derived from the current scroll position,
      // so each effect plays forward when scrolling down and reverses when scrolling up.
      const root = document.documentElement;
      root.dataset.scrollFx = "";
      const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
      let scrollFrame = 0;
      function updateScroll() {
        cancelAnimationFrame(scrollFrame);
        scrollFrame = requestAnimationFrame(() => {
          const vh = window.innerHeight;
          const scrollable = root.scrollHeight - vh;
          root.style.setProperty("--scroll-progress", scrollable > 0 ? (window.scrollY / scrollable).toFixed(4) : "0");

          // Hero: 0 while the hero fills the screen, 1 once it has scrolled away.
          document.querySelectorAll<HTMLElement>(".image-hero").forEach(hero => {
            const bounds = hero.getBoundingClientRect();
            hero.style.setProperty("--hero-scroll", clamp(-bounds.top / bounds.height, 0, 1).toFixed(4));
          });

          // Depth: -1 as an element enters at the bottom, 0 at the centre, 1 as it leaves at the top.
          document.querySelectorAll<HTMLElement>(depthSelector).forEach(element => {
            const bounds = element.getBoundingClientRect();
            if (bounds.bottom < -100 || bounds.top > vh + 100) return;
            const progress = (vh / 2 - bounds.top - bounds.height / 2) / ((vh + bounds.height) / 2);
            element.style.setProperty("--view", clamp(progress, -1, 1).toFixed(4));
          });

          // Process timeline: the line draws in and each step lights up in turn.
          document.querySelectorAll<HTMLElement>(".home-steps").forEach(steps => {
            const bounds = steps.getBoundingClientRect();
            const fill = clamp((vh * 0.85 - bounds.top) / (bounds.height + vh * 0.35), 0, 1);
            steps.style.setProperty("--steps-fill", fill.toFixed(4));
            const items = Array.from(steps.children);
            items.forEach((item, index) => item.classList.toggle("is-active", fill > 0 && fill >= index / items.length));
          });
        });
      }
      window.addEventListener("scroll", updateScroll, { passive: true });
      window.addEventListener("resize", updateScroll, { passive: true });
      updateScroll();

      teardown = () => {
        observer.disconnect();
        mutations.disconnect();
        counters.disconnect();
        countFrames.forEach(frame => cancelAnimationFrame(frame));
        document.querySelectorAll<HTMLElement>("[data-count]").forEach(element => { element.textContent = element.dataset.count ?? element.textContent; });
        window.removeEventListener("scroll", updateScroll);
        window.removeEventListener("resize", updateScroll);
        cancelAnimationFrame(scrollFrame);
        delete root.dataset.scrollFx;
        root.style.removeProperty("--scroll-progress");
        document.querySelectorAll<HTMLElement>(`.image-hero, .home-steps, ${depthSelector}`).forEach(element => {
          element.style.removeProperty("--hero-scroll");
          element.style.removeProperty("--steps-fill");
          element.style.removeProperty("--view");
        });
        document.querySelectorAll(".home-steps > .is-active").forEach(item => item.classList.remove("is-active"));
        animations.forEach(animation => animation.cancel());
        animations.clear();
      };
    }

    setup();
    preference.addEventListener("change", setup);
    return () => { teardown(); preference.removeEventListener("change", setup); };
  }, [pathname]);

  return <div className="scroll-progress" aria-hidden="true" />;
}
