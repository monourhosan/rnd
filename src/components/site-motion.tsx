"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const revealSelector = [
  ".page-intro", ".purpose-banner", ".home-section",
  ".reference-project-grid > article", ".reference-services > article",
  ".insight-grid > article", ".people-grid > article", ".news-list > li",
  ".values-grid > article", ".process > li", ".service-detail", ".sector-detail",
  ".application-detail", ".article-body > section", ".closing", ".section-heading",
  ".home-steps > li", ".bn-point-card", ".bn-intro-card", ".bn-closing-nav", ".bn-article-hero",
].join(",");

/** Cards that show a soft highlight under the cursor (see .spotlight-card styles). */
const spotlightSelector = [
  ".reference-services article > a", ".bn-point-card", ".sector-next",
  ".contact-steps", ".field-motion-display",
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

      // Soft highlight that follows the cursor inside a card, for precise pointers only.
      let spotFrame = 0;
      function onSpotMove(event: PointerEvent) {
        if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
        const card = event.target.closest<HTMLElement>(spotlightSelector);
        if (!card) return;
        cancelAnimationFrame(spotFrame);
        spotFrame = requestAnimationFrame(() => {
          const bounds = card.getBoundingClientRect();
          card.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
          card.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
        });
      }
      const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      if (finePointer) document.addEventListener("pointermove", onSpotMove, { passive: true });

      // The closing photo drifts a few pixels with scroll for depth.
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
        document.removeEventListener("pointermove", onSpotMove);
        cancelAnimationFrame(spotFrame);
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

  return null;
}
