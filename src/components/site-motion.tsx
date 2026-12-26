"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Scroll-linked motion. Every value comes from the current scroll position, so effects play forward
 * on the way down and reverse on the way up. Nothing is hidden before this script runs, and nothing
 * moves for visitors who prefer reduced motion.
 *
 * [data-reveal]    rises gently into place the first time it is seen
 * [data-progress]  receives --p: 0 as it enters at the bottom of the screen, 1 once it nears the top
 * .over-video      receives --hero: 0 while it fills the screen, 1 once it has scrolled away
 */
export function SiteMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let teardown = () => {};

    function setup() {
      teardown();
      teardown = () => {};
      if (preference.matches) return;
      const root = document.documentElement;
      const animations = new Set<Animation>();
      const seen = new WeakSet<Element>();

      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          const index = Array.from(entry.target.parentElement?.children ?? []).indexOf(entry.target);
          const animation = entry.target.animate(
            [{ opacity: 0, translate: "0 28px" }, { opacity: 1, translate: "0 0" }],
            { duration: 700, delay: Math.max(0, Math.min(index, 4)) * 70, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" });
          animations.add(animation);
          animation.onfinish = animation.oncancel = () => animations.delete(animation);
        }
      }, { rootMargin: "0px 0px -6% 0px" });
      const register = (scope: ParentNode) => scope.querySelectorAll("[data-reveal]").forEach(element => {
        if (!seen.has(element)) { seen.add(element); observer.observe(element); }
      });
      register(document);
      // Cover content that arrives later, such as the news list.
      const mutations = new MutationObserver(records => { if (records.some(r => r.addedNodes.length)) register(document); });
      const main = document.querySelector("main");
      if (main) mutations.observe(main, { childList: true, subtree: true });

      const clamp = (value: number) => Math.min(1, Math.max(0, value));
      let frame = 0;
      function measure() {
        frame = 0;
        const height = window.innerHeight;
        document.querySelectorAll<HTMLElement>(".over-video").forEach(hero => {
          const box = hero.getBoundingClientRect();
          hero.style.setProperty("--hero", clamp(-box.top / box.height).toFixed(4));
        });
        document.querySelectorAll<HTMLElement>("[data-progress]").forEach(element => {
          const box = element.getBoundingClientRect();
          if (box.bottom < -height || box.top > height * 2) return;
          element.style.setProperty("--p", clamp((height * .92 - box.top) / (height * .5 + box.height * .35)).toFixed(4));
        });
      }
      const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
      root.dataset.scrollFx = "";
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule, { passive: true });
      schedule();

      teardown = () => {
        observer.disconnect();
        mutations.disconnect();
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
        delete root.dataset.scrollFx;
        document.querySelectorAll<HTMLElement>("[data-progress], .over-video").forEach(element => { element.style.removeProperty("--p"); element.style.removeProperty("--hero"); });
        animations.forEach(animation => animation.cancel());
      };
    }

    setup();
    preference.addEventListener("change", setup);
    return () => { teardown(); preference.removeEventListener("change", setup); };
  }, [pathname]);

  return null;
}
