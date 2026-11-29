"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Where the page must stop so `el` sits under the fixed header (scroll-padding + its scroll-margin). */
function topOf(el: HTMLElement) {
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  return Math.max(0, el.getBoundingClientRect().top + window.scrollY - pad - margin);
}

/**
 * Scroll to a section of the page. A far section is reached with a jump to one screen before it,
 * then a smooth glide over that last screen: the home page opens on a 1000vh scroll tour, and a
 * smooth scroll across all of it reads as being stuck in the tour.
 */
export function scrollToSection(el: HTMLElement, smooth = true) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = topOf(el);
  const gap = top - window.scrollY;
  if (!smooth || reduce) {
    window.scrollTo({ top, behavior: "instant" });
    return;
  }
  const near = window.innerHeight * 0.9;
  if (Math.abs(gap) > near * 1.5) window.scrollTo({ top: top - Math.sign(gap) * near, behavior: "instant" });
  requestAnimationFrame(() => window.scrollTo({ top: topOf(el), behavior: "smooth" }));
}

function focusSection(el: HTMLElement) {
  // keyboard users carry on from the section they asked for
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/**
 * Handles the in-page anchors of the whole site (navigation, hero actions, "skip the tour", footer):
 * same page, it scrolls with `scrollToSection`; arriving on "/#section" from another page, it places
 * the page on the section at once instead of gliding through the intro.
 */
export function HashLinks() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.hash || (a.target && a.target !== "_self")) return;
      if (a.origin !== window.location.origin || a.pathname !== window.location.pathname) return;
      const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      if (window.location.hash !== a.hash) history.pushState(history.state, "", a.hash);
      scrollToSection(el);
      focusSection(el);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // arriving from another page on "/#work": straight to the section, once the page has laid out
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const raf = requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) scrollToSection(el, false);
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return null;
}
