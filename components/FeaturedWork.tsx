"use client";

import Image from "next/image";
import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { projects, profile } from "@/lib/resume";
import { GitHubIcon } from "./icons";

/*
 * Featured Work — pinned horizontal showcase.
 * The section sticks while vertical scroll moves the track sideways. The track
 * position is mapped 1:1 from the scroll position (no extra easing here: Lenis
 * already smooths the page scroll, a second easing layer is what made it feel
 * fast-then-slow). Every per-frame change is transform/opacity only, on elements
 * promoted to their own layers, so the browser never has to repaint while scrolling.
 * Narrow screens, short screens and reduced motion get a simple vertical stack.
 */

type Shot = { src: string; w: number; h: number };
type Media = { main: Shot; side: Shot; accent: string; sideLeft?: boolean; cta: string };

const media: Record<string, Media> = {
  JobCount: {
    main: { src: "/work/jobcount-tracker.webp", w: 1100, h: 907 },
    side: { src: "/work/jobcount-popup.webp", w: 540, h: 856 },
    accent: "#14b8a6",
    sideLeft: true,
    cta: "Install",
  },
  Hyre: {
    main: { src: "/work/hyre-dashboard.webp", w: 1200, h: 658 },
    side: { src: "/work/hyre-candidates.webp", w: 440, h: 570 },
    accent: "#e3a234",
    cta: "View code",
  },
  Zenvego: {
    main: { src: "/work/zenvego-hero.webp", w: 1100, h: 529 },
    side: { src: "/work/zenvego-planner.webp", w: 440, h: 564 },
    accent: "#e8891e",
    cta: "View code",
  },
};

const pad = (n: number) => String(n).padStart(2, "0");

function Accents() {
  return (
    <>
      <svg className="wc-accent wc-accent-tr" viewBox="0 0 32 32" aria-hidden>
        <path d="M2 1 H14 L31 18 V30" />
      </svg>
      <svg className="wc-accent wc-accent-bl" viewBox="0 0 32 32" aria-hidden>
        <path d="M1 2 V14 L18 31 H30" />
      </svg>
    </>
  );
}

function tilt(e: React.PointerEvent<HTMLAnchorElement>) {
  const el = e.currentTarget;
  const b = el.getBoundingClientRect();
  const px = (e.clientX - b.left) / b.width;
  const py = (e.clientY - b.top) / b.height;
  el.style.setProperty("--ry", `${((px - 0.5) * 10).toFixed(2)}deg`);
  el.style.setProperty("--rx", `${((0.5 - py) * 8).toFixed(2)}deg`);
  el.style.setProperty("--cx", `${(e.clientX - b.left).toFixed(0)}px`);
  el.style.setProperty("--cy", `${(e.clientY - b.top).toFixed(0)}px`);
}
function untilt(e: React.PointerEvent<HTMLAnchorElement>) {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
}

/** The cards never change after mount, so they are memoised: the counter updating
 *  mid-scroll re-renders only the header, never the heavy track. */
const Panels = memo(function Panels() {
  return (
    <>
        {projects.map((p, i) => {
          const m = media[p.name];
          const live = p.name === "JobCount";
          const href = p.url || profile.github;
          return (
            <article key={p.name} className="wp" style={{ "--accent": m.accent } as CSSProperties}>
              <span className="wp-shadow" aria-hidden />
              <div className="wc-edge">
                <div className="wc-body wp-body">
                  <div className="wp-text">
                    <div className="wc-top">
                      <span className="wc-kind">{live ? "Chrome Extension" : p.kind}</span>
                      {live && (
                        <span className="wc-live">
                          <i /> Live on Chrome Web Store
                        </span>
                      )}
                    </div>
                    <h3 className="wp-name">{p.name}</h3>
                    <p className="wc-tagline">{p.tagline}</p>
                    <ul className="wc-points">
                      {p.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                    <ul className="wc-stack" aria-label="Tech stack">
                      {p.stack.map((s) => (
                        <li key={s}>{s.replace(" (Manifest V3)", " · MV3")}</li>
                      ))}
                    </ul>
                    <a className={live ? "wc-link wc-link-primary" : "wc-link"} href={href} target="_blank" rel="noreferrer">
                      {live ? "Get it on Chrome Web Store" : "View code on GitHub"}
                      <ArrowUpRight strokeWidth={2} />
                    </a>
                    <span className="wp-num" aria-hidden>{pad(i + 1)}</span>
                  </div>

                  <a
                    className={`wp-stage ${m.sideLeft ? "side-left" : ""}`}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={-1}
                    aria-hidden
                    onPointerMove={tilt}
                    onPointerLeave={untilt}
                  >
                    <span className="wp-grid" />
                    <span className="wp-glow" />
                    <div className="wp-tilt">
                      <div className="pvs pvs-main" style={{ aspectRatio: m.main.w / m.main.h }}>
                        <Image src={m.main.src} alt="" fill loading="eager" sizes="(max-width: 900px) 90vw, 620px" />
                      </div>
                      <div className="pvs pvs-side" style={{ aspectRatio: m.side.w / m.side.h }}>
                        <Image src={m.side.src} alt="" fill loading="eager" sizes="(max-width: 900px) 40vw, 260px" />
                      </div>
                    </div>
                    <span className="wp-cursor">
                      {m.cta} <ArrowUpRight strokeWidth={2.2} />
                    </span>
                  </a>
                </div>
              </div>
              {/* dims off-centre cards without making them see-through */}
              <span className="wp-dim" aria-hidden />
              <Accents />
            </article>
          );
        })}

        {/* closing card */}
        <article className="wp wp-end">
          <p className="eyebrow">What&apos;s next</p>
          <h3 className="wp-end-title">
            More on <span>GitHub</span>
          </h3>
          <p className="wp-end-text">Experiments, client builds and everything in between.</p>
          <a className="wc-link wc-link-primary" href={profile.github} target="_blank" rel="noreferrer">
            <GitHubIcon className="wp-gh" /> Browse repositories <ArrowUpRight strokeWidth={2} />
          </a>
          <a className="work-gh" href={`mailto:${profile.email}`}>
            <Mail strokeWidth={1.8} /> Or start a project with me
          </a>
        </article>
    </>
  );
});

export default function FeaturedWork() {
  const sec = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const jump = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const s = sec.current, p = pin.current, t = track.current;
    if (!s || !p || !t) return;
    const S: HTMLElement = s, P: HTMLDivElement = p, T: HTMLDivElement = t;
    const panels = Array.from(T.querySelectorAll<HTMLElement>(".wp"));
    const dims = panels.map((el) => el.querySelector<HTMLElement>(".wp-dim"));
    const q = (sel: string) => S.querySelector<HTMLElement>(sel);
    const fill = q(".wk-rail-fill"), bar = q(".wk-bar i"), hint = q(".wk-hint");
    const mq = window.matchMedia("(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)");

    // layout, cached on measure so the scroll handler does no layout reads except one rect
    let pinned = false, D = 0, top0 = 0, focus = 0, step = 1, vw = 1;
    let centers: number[] = [];
    let raf = 0, last = -1;

    const render = () => {
      raf = 0;
      if (!pinned) return;
      const y = window.scrollY - top0;
      const prog = Math.min(1, Math.max(0, y / D));
      const x = -prog * D;
      T.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      // only transform/opacity on a few known elements: no section-wide style recalc
      if (fill) fill.style.transform = `scaleY(${Math.min(1, 0.3 + ((prog * D) / step) * 0.2).toFixed(4)})`;
      if (bar) bar.style.transform = `scaleX(${prog.toFixed(4)})`;
      if (hint) hint.style.opacity = Math.max(0, 1 - prog * 12).toFixed(3);

      let best = 0, bd = Infinity;
      for (let i = 0; i < panels.length; i++) {
        const d = (centers[i] + x - focus) / vw;
        const a = Math.min(1, Math.abs(d) * 1.5);
        const el = panels[i];
        el.style.transform = `scale(${(1 - a * 0.08).toFixed(4)})`;
        // opaque cards are dimmed by an overlay, so nothing behind them shows
        // through. Only the glassy closing card fades.
        const dim = dims[i];
        if (dim) dim.style.opacity = (a * 0.55).toFixed(3);
        else el.style.opacity = (1 - a * 0.5).toFixed(3);
        el.style.setProperty("--d", d.toFixed(4));
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
      }
      const idx = Math.min(best, projects.length - 1);
      if (idx !== last) { last = idx; setActive(idx); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(render); };

    const measure = () => {
      pinned = mq.matches;
      S.dataset.mode = pinned ? "pinned" : "stacked";
      if (!pinned) {
        S.style.height = "";
        T.style.transform = "";
        T.style.paddingRight = "";
        panels.forEach((el, i) => {
          el.style.transform = ""; el.style.opacity = ""; el.style.removeProperty("--d");
          if (dims[i]) dims[i]!.style.opacity = "";
        });
        return;
      }
      T.style.transform = "translate3d(0,0,0)";
      const first = panels[0], end = panels[panels.length - 1];
      vw = P.clientWidth;
      centers = panels.map((el) => el.offsetLeft + el.offsetWidth / 2);
      focus = centers[0];
      step = panels[1].offsetLeft - first.offsetLeft;
      T.style.paddingRight = `${Math.max(0, vw - focus - end.offsetWidth / 2)}px`;
      D = Math.max(1, T.scrollWidth - vw);
      S.style.height = `${P.clientHeight + D}px`;
      top0 = S.getBoundingClientRect().top + window.scrollY;
      window.__lenis?.resize();
      render();
    };

    jump.current = (i: number) => {
      if (!pinned) {
        panels[i]?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      const target = top0 + Math.min(D, panels[i].offsetLeft - panels[0].offsetLeft);
      if (window.__lenis) window.__lenis.scrollTo(target, { duration: 1.2 });
      else window.scrollTo({ top: target, behavior: "smooth" });
    };

    // stacked mode: fade panels up the first time they arrive
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("is-in")),
      { rootMargin: "0px 0px -8% 0px" },
    );
    panels.forEach((el) => io.observe(el));

    measure();
    S.dataset.ready = "true";
    // re-measure once images/fonts have settled
    const late = window.setTimeout(measure, 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    return () => {
      window.clearTimeout(late);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="work" ref={sec} className="work" data-mode="stacked">
      <div ref={pin} className="wk-pin">
        {/* the hero's left rail continues here and becomes the progress indicator */}
        <div className="wk-rail" aria-hidden>
          <span className="wk-rail-fill" />
        </div>
        <nav className="wk-nodes" aria-label="Projects">
          {projects.map((p, i) => (
            <button
              key={p.name}
              className={`wk-node ${i === active ? "is-on" : ""}`}
              style={{ top: `${30 + i * 20}%` }}
              onClick={() => jump.current(i)}
              aria-label={`Go to ${p.name}`}
            >
              <i />
              <span>
                {pad(i + 1)} <b>{p.name}</b>
              </span>
            </button>
          ))}
        </nav>

        <header className="wk-head">
          <div>
            <p className="eyebrow">Featured work</p>
            <h2 className="work-title">
              Things I&apos;ve <span>built</span>
            </h2>
          </div>
          <div className="wk-meta">
            <div className="wk-count" aria-live="polite">
              <span key={active} className="wk-cur">{pad(active + 1)}</span>
              <span className="wk-tot">/ {pad(projects.length)}</span>
            </div>
            <span className="wk-bar">
              <i />
            </span>
            <p className="wk-hint">
              Scroll to explore <ArrowRight strokeWidth={2} />
            </p>
          </div>
        </header>

        <div className="wk-view">
          <span className="wk-fade" aria-hidden />
          <div ref={track} className="wk-track">
            <Panels />
          </div>
        </div>
      </div>
    </section>
  );
}
