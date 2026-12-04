"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Portrait with an "x-ray scanner": a lens follows the pointer and reveals the
 * cyborg version of the portrait (portrait-cyborg.webp, pixel-aligned with the photo).
 * Position and radius are eased in a rAF loop and written to CSS variables,
 * so React never re-renders while scanning.
 */
export default function PortraitReveal({ alt }: { alt: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const el: HTMLDivElement = node;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let tx = 0, ty = 0, x = 0, y = 0; // target / current lens centre (px)
    let tr = 0, r = 0;                 // target / current lens radius (px)
    let inside = false;
    let raf = 0;

    // Hit-test against the cut-out's alpha so only the person (not the empty
    // transparent box around them) activates the scanner.
    const MASK_W = 220;
    let mask: Uint8ClampedArray | null = null;
    let maskH = 0;
    const img = new window.Image();
    img.src = "/portrait.webp";
    img.onload = () => {
      maskH = Math.round((MASK_W * img.naturalHeight) / img.naturalWidth);
      const c = document.createElement("canvas");
      c.width = MASK_W;
      c.height = maskH;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, MASK_W, maskH);
      mask = ctx.getImageData(0, 0, MASK_W, maskH).data;
    };
    const overPerson = (px: number, py: number, w: number, h: number) => {
      if (!mask) return false;
      const mx = Math.min(MASK_W - 1, Math.max(0, Math.floor((px / w) * MASK_W)));
      const my = Math.min(maskH - 1, Math.max(0, Math.floor((py / h) * maskH)));
      return mask[(my * MASK_W + mx) * 4 + 3] > 60;
    };

    const tick = () => {
      const follow = reduce ? 1 : 0.2;
      const grow = reduce ? 1 : 0.14;
      x += (tx - x) * follow;
      y += (ty - y) * follow;
      r += (tr - r) * grow;
      el.style.setProperty("--mx", `${x.toFixed(1)}px`);
      el.style.setProperty("--my", `${y.toFixed(1)}px`);
      el.style.setProperty("--r", `${Math.max(0, r).toFixed(1)}px`);
      const moving = Math.abs(tx - x) > 0.2 || Math.abs(ty - y) > 0.2 || Math.abs(tr - r) > 0.2;
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const px = e.clientX - b.left;
      const py = e.clientY - b.top;
      if (!overPerson(px, py, b.width, b.height)) {
        el.style.cursor = "";
        if (inside) leave();
        return;
      }
      el.style.cursor = "crosshair";
      tx = px;
      ty = py;
      if (!inside) {
        inside = true;
        x = tx; // open the lens where the pointer enters, rather than sliding in
        y = ty;
      }
      tr = b.width * 0.15;
      el.dataset.scanning = "true";
      kick();
    };
    function leave() {
      inside = false;
      tr = 0;
      el.dataset.scanning = "false";
      el.style.cursor = "";
      kick();
    }

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointercancel", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={box} className="person" data-scanning="false">
      <Image src="/portrait.webp" alt={alt} fill priority sizes="(max-width: 900px) 90vw, 720px" />
      <Image
        src="/portrait-cyborg.webp"
        alt=""
        aria-hidden
        fill
        sizes="(max-width: 900px) 90vw, 720px"
        className="person-xray"
      />
      <span className="scan-lens" aria-hidden />
    </div>
  );
}
