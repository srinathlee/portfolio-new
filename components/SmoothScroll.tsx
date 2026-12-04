"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Site-wide smooth scrolling. Mouse-wheel notches (which jump ~100px at a time on
 * Windows) become one steady, eased glide, so scroll-linked effects such as the
 * Featured Work track move at an even pace. Touch scrolling stays native.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: 0.085,          // lower = silkier glide
      wheelMultiplier: 0.9,
      smoothWheel: true,
      anchors: { offset: 0 }, // nav links (#work, #about…) glide too
      autoRaf: true,
    });
    window.__lenis = lenis;
    return () => {
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);
  return null;
}
