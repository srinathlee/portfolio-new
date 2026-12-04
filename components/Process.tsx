"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, CircleCheck, GitBranch, Lock, MousePointer2, Palette, Search } from "lucide-react";
import { steps } from "@/lib/resume";
import type { Boy } from "./boy3d";

/*
 * Process — a scroll-driven story.
 * The section pins while a walkway draws itself across the stage. A 3D character
 * walks it and stops at four places, each with quiet product-UI cards that build up
 * with the scroll: discover (a brief fills in), design (a wireframe draws itself),
 * build (code types out, the pipeline goes green; he walks in slowly here) and
 * launch (the site goes live; he claps, then sits down on a chair that appears).
 *
 * Smoothness rules: the scroll position maps straight to the story (Lenis already
 * smooths scrolling). The curve is sampled once into a lookup table, so a frame does
 * no layout reads; it only writes a few transforms, one dash offset and one --t.
 * Until the 3D model loads, a Fluent 3D emoji (MIT licence) walks in his place.
 */

const W = 1200, H = 420; // world units
/* a gentle walkway: soft rises and dips a person could actually walk */
const PATH =
  "M 0 318 C 70 318, 120 300, 190 300 C 290 300, 380 262, 480 262 C 590 262, 680 305, 790 305 C 900 305, 975 255, 1075 255 C 1130 255, 1170 248, 1200 244";
const STATIONS = [
  { x: 190, y: 300 },
  { x: 480, y: 262 },
  { x: 790, y: 305 },
  { x: 1075, y: 255 },
];

/* phones: where the camera centres at each station, relative to the boy (world units),
 * so his cards (scaled to 0.78 on phones) and he fit on screen together */
const FOCUS = [69, 14, -20, -93];

/* the story timeline: walk → stay at a station → walk … (fractions of the pinned scroll) */
type Seg = { p0: number; p1: number; stay?: number; from?: number; to?: number };
const TIMELINE: Seg[] = [
  { p0: 0, p1: 0.07, from: -1, to: 0 },
  { p0: 0.07, p1: 0.2, stay: 0 },
  { p0: 0.2, p1: 0.32, from: 0, to: 1 },
  { p0: 0.32, p1: 0.45, stay: 1 },
  { p0: 0.45, p1: 0.6, from: 1, to: 2 }, // the long, slow walk into Build
  { p0: 0.6, p1: 0.73, stay: 2 },
  { p0: 0.73, p1: 0.86, from: 2, to: 3 },
  { p0: 0.86, p1: 1, stay: 3 },
];

const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pad = (n: number) => String(n).padStart(2, "0");
const IMG = (n: string) => `/process/${n}.webp`;

function Emoji({ name, className, style }: { name: string; className?: string; style?: CSSProperties }) {
  // plain <img>: tiny, already-optimised WebP that must be decoded before the section pins
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={IMG(name)} alt="" className={className} style={style} draggable={false} decoding="async" loading="eager" />;
}

/* small shared pieces of the station cards */
const Dots = () => <span className="pc-dots"><i /><i /><i /></span>;
function Ticks({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`pc-list ${className}`}>
      {items.map((x, i) => (
        <li key={x} style={{ "--i": i } as CSSProperties}>
          <span className="pc-tick"><Check strokeWidth={3.2} /></span>
          {x}
        </li>
      ))}
    </ul>
  );
}

export default function Process() {
  const sec = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const walked = useRef<SVGPathElement>(null);
  const glow = useRef<SVGPathElement>(null);
  const boy = useRef<HTMLDivElement>(null);
  const walker = useRef<HTMLDivElement>(null);
  const canvas3d = useRef<HTMLCanvasElement>(null);
  const [station, setStation] = useState(0); // the step shown in the info card
  const [here, setHere] = useState(-1); // the station the boy is standing at (-1 while walking)

  useEffect(() => {
    const S = sec.current, P = pin.current, G = stage.current, Wd = world.current, Pa = path.current, Tr = trail.current, Wa = walked.current, Gl = glow.current;
    const B = boy.current, Wk = walker.current, C = canvas3d.current;
    if (!S || !P || !G || !Wd || !Pa || !Tr || !Wa || !Gl || !B || !Wk) return;
    const scenes = Array.from(Wd.querySelectorAll<HTMLElement>(".ps-scene"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    // sample the curve once: N points with their distance along it
    const L = Pa.getTotalLength();
    const N = 720;
    const xs = new Float32Array(N + 1), ys = new Float32Array(N + 1);
    for (let i = 0; i <= N; i++) {
      const pt = Pa.getPointAtLength((L * i) / N);
      xs[i] = pt.x; ys[i] = pt.y;
    }
    const at = (d: number) => {
      const f = (clamp(d / L) * N), i = Math.floor(f), r = f - i, j = Math.min(N, i + 1);
      return { x: xs[i] + (xs[j] - xs[i]) * r, y: ys[i] + (ys[j] - ys[i]) * r };
    };
    // distance of each station along the curve
    const sd = STATIONS.map((s) => {
      let best = 0, bd = Infinity;
      for (let i = 0; i <= N; i++) {
        const dd = (xs[i] - s.x) ** 2 + (ys[i] - s.y) ** 2;
        if (dd < bd) { bd = dd; best = i; }
      }
      return (best / N) * L;
    });
    Tr.style.strokeDasharray = `${L}`;
    Wa.style.strokeDasharray = `${L}`;
    Gl.style.strokeDasharray = `${L}`;

    let pinned = false, D = 1, k = 1, camMax = 0, sw = 1;
    let raf = 0, lastD = 0, dir = 1, lastStation = -1, lastHere = -2;
    // the 3D walker loads in the background once the section is near
    let boy3d: Boy | null = null, gone = false;
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || !C) return;
      near.disconnect();
      import("./boy3d")
        .then(({ createBoy }) => createBoy(C, "/process/boy.glb"))
        .then((b) => {
          if (gone) return b.dispose();
          boy3d = b;
          Wk.classList.add("has-3d");
          Wd.classList.add("has-3d");
          Wk.style.transform = "";
          lastD = -1;
          render();
        })
        .catch(() => { /* keep the emoji walker */ });
    }, { rootMargin: "150% 0px" });
    near.observe(S);

    // the story is tied 1:1 to the scroll position: no easing of its own, no catching up
    // (Lenis already smooths the scroll itself). The long pinned distance makes it unhurried.
    const render = () => {
      if (raf) cancelAnimationFrame(raf); // a direct call replaces any queued frame
      raf = 0;
      // read the section's live position (not a cached offset), so content above changing
      // height (tabs, images, fonts) can never put the story out of step with the pin
      const p = pinned ? clamp(-S.getBoundingClientRect().top / D) : 1;
      const seg = TIMELINE.find((s) => p <= s.p1) ?? TIMELINE[TIMELINE.length - 1];
      const local = clamp((p - seg.p0) / (seg.p1 - seg.p0));

      // where the boy is along the curve
      let d: number, focus: number, standing = -1;
      if (seg.stay !== undefined) {
        d = sd[seg.stay];
        focus = FOCUS[seg.stay];
        standing = seg.stay;
      } else {
        const a = seg.from! < 0 ? 0 : sd[seg.from!], fa = seg.from! < 0 ? 0 : FOCUS[seg.from!];
        d = a + (sd[seg.to!] - a) * ease(local);
        focus = fa + (FOCUS[seg.to!] - fa) * ease(local);
      }
      if (lastD >= 0 && Math.abs(d - lastD) > 0.01) dir = d > lastD ? 1 : -1;
      const pt = at(d);

      // trail draws up to the boy
      Tr.style.strokeDashoffset = `${(L - d).toFixed(1)}`;
      Wa.style.strokeDashoffset = `${(L - d).toFixed(1)}`;
      Gl.style.strokeDashoffset = `${(L - d).toFixed(1)}`;

      // boy: move, and a walk cycle tied to distance (so he stops when scrolling stops)
      B.style.transform = `translate3d(${(pt.x * k).toFixed(1)}px,${(pt.y * k).toFixed(1)}px,0)`;
      if (boy3d) {
        // real walk cycle, driven by the distance walked
        boy3d.update(d, dir, standing);
      } else {
        // fallback until the 3D model has loaded: the emoji bobs along
        const ph = d / 13;
        Wk.style.transform = `translateY(${(-Math.abs(Math.sin(ph)) * 6 * k).toFixed(2)}px) rotate(${(Math.sin(ph) * 4).toFixed(2)}deg) scaleX(${-dir})`;
      }

      // camera: on narrow screens the world is wider than the stage and follows the boy
      if (camMax > 0) {
        const cx = clamp((pt.x + focus) * k - sw * 0.5, 0, camMax);
        Wd.style.transform = `translate3d(${(-cx).toFixed(1)}px,0,0)`;
      }

      // scene progress: stations behind are finished, the current one plays with scroll
      for (let i = 0; i < scenes.length; i++) {
        let t = 0;
        if (standing === i) t = local;
        else if (d > sd[i] + 1) t = 1;
        scenes[i].style.setProperty("--t", t.toFixed(4));
      }

      const reached = sd.reduce((n, s, i) => (d >= s - 1 ? i : n), 0);
      if (reached !== lastStation) { lastStation = reached; setStation(reached); }
      if (standing !== lastHere) { lastHere = standing; setHere(standing); }
      lastD = d;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(render); };

    const measure = () => {
      pinned = !reduce.matches;
      S.dataset.mode = pinned ? "pinned" : "static";
      // size the world to the stage; narrow screens get a taller world and a moving camera
      sw = G.clientWidth;
      const sh = G.clientHeight;
      let ww = Math.min(sw * 0.9, 1320, (sh * W) / H);
      if (sw < 900) ww = Math.min(1100, Math.max(sw, (sh * 0.92 * W) / H));
      k = ww / W;
      Wd.style.width = `${ww}px`;
      Wd.style.height = `${ww * (H / W)}px`;
      Wd.style.setProperty("--k", `${k}px`);
      camMax = Math.max(0, ww - sw);
      if (!camMax) Wd.style.transform = "";
      if (pinned) {
        D = Math.max(3600, window.innerHeight * 6.5); // scroll distance for the whole story: longer = slower
        S.style.height = `${P.clientHeight + D}px`;
      } else {
        S.style.height = "";
      }
      window.__lenis?.resize();
      boy3d?.resize();
      render();
    };

    measure();
    S.dataset.ready = "true";
    const late = window.setTimeout(measure, 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    reduce.addEventListener("change", measure);
    return () => {
      window.clearTimeout(late);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      reduce.removeEventListener("change", measure);
      cancelAnimationFrame(raf);
      near.disconnect();
      gone = true;
      boy3d?.dispose();
    };
  }, []);

  const s = steps[station];
  const at = (i: number) => ({ "--sx": STATIONS[i].x, "--sy": STATIONS[i].y } as CSSProperties);

  return (
    <section ref={sec} id="process" className="ps" data-mode="pinned">
      <div ref={pin} className="ps-pin">
        <header className="ps-head">
          <div>
            <p className="eyebrow">Process</p>
            <h2 className="work-title">
              How I <span>work</span>
            </h2>
          </div>
          <div className="ps-info" aria-live="polite">
            <div className="ps-bars" aria-hidden>
              {steps.map((x, i) => (
                <i key={x.title} className={i <= station ? "is-on" : ""} />
              ))}
            </div>
            <div key={station} className="ps-card">
              <p className="ps-step">
                <b>{pad(station + 1)}</b> / {pad(steps.length)}
              </p>
              <h3 className="ps-title">{s.title}</h3>
              <p className="ps-text">{s.text}</p>
              <p className="ps-gets">
                <span>You get</span> {s.gets}
              </p>
            </div>
          </div>
        </header>

        <div ref={stage} className="ps-stage">
          <div ref={world} className="ps-world">
            <svg className="ps-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden>
              <defs>
                <linearGradient id="ps-grad" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="var(--blue-soft)" />
                  <stop offset="1" stopColor="var(--blue)" />
                </linearGradient>
              </defs>
              {/* the walkway: a soft shadow, its side (thickness), a fine edge, the surface, the
                  walked tint, a dotted guide ahead, and the glowing progress line behind him */}
              <path className="ps-road-shadow ps-rs1" d={PATH} transform="translate(0 18)" />
              <path className="ps-road-shadow ps-rs2" d={PATH} transform="translate(0 14)" />
              <path className="ps-road-side" d={PATH} transform="translate(0 7)" />
              <path className="ps-road-edge" d={PATH} />
              <path ref={path} className="ps-road" d={PATH} />
              <path ref={walked} className="ps-road-walked" d={PATH} />
              <path className="ps-road-line" d={PATH} />
              <path ref={glow} className="ps-trail-glow" d={PATH} />
              <path ref={trail} className="ps-trail" d={PATH} />
            </svg>

            {/* station markers */}
            {steps.map((x, i) => (
              <div key={x.title} className={`ps-mark ${i <= station ? "is-on" : ""} ${here === i ? "is-here" : ""}`} style={at(i)}>
                <span className="ps-dot" />
                <span className="ps-label">
                  {pad(i + 1)} <b>{x.title}</b>
                </span>
              </div>
            ))}

            {/* 01 — Discover: the brief fills in, ending in a clear scope */}
            <div className={`ps-scene sc-discover ${here === 0 ? "is-here" : ""}`} style={at(0)}>
              <div className="ps-props">
                <div className="pc sd-brief">
                  <p className="pc-head"><Search /> Discovery notes</p>
                  <Ticks items={["Goals & audience", "User needs", "Must-have features"]} />
                </div>
                <p className="pc pc-chip sd-ok"><CircleCheck /> Scope &amp; timeline set</p>
              </div>
            </div>

            {/* 02 — Design: a wireframe draws itself while a style card comes together */}
            <div className={`ps-scene sc-design ${here === 1 ? "is-here" : ""}`} style={at(1)}>
              <div className="ps-props">
                <div className="pc sg-style">
                  <p className="pc-head"><Palette /> Styles</p>
                  <div className="sg-swatches"><i /><i /><i /><i /></div>
                  <p className="sg-type"><b>Aa</b><span>Display<br />Body</span></p>
                </div>
                <div className="pc sg-board">
                  <p className="pc-head"><Dots /> Wireframe</p>
                  <svg viewBox="0 0 160 100" className="sg-sketch" aria-hidden>
                    <path pathLength={1} d="M10 12 H150" />
                    <path pathLength={1} d="M10 28 H70 V70 H10 Z" />
                    <path pathLength={1} d="M84 30 H148 M84 42 H140 M84 54 H130" />
                    <path pathLength={1} d="M84 66 H120 V80 H84 Z" />
                    <path pathLength={1} d="M10 86 H150" />
                  </svg>
                  <MousePointer2 className="sg-cursor" />
                </div>
                <p className="pc pc-chip sg-ok"><CircleCheck /> Design approved</p>
              </div>
            </div>

            {/* 03 — Build: code types out and the pipeline goes green */}
            <div className={`ps-scene sc-build ${here === 2 ? "is-here" : ""}`} style={at(2)}>
              <div className="ps-props">
                <div className="pc pc-dark sb-code">
                  <p className="pc-head"><Dots /> app.tsx</p>
                  <div className="sb-lines">
                    {[62, 84, 46, 72, 54, 30].map((w, i) => (
                      <i key={i} style={{ "--w": w, "--i": i } as CSSProperties} />
                    ))}
                  </div>
                </div>
                <div className="pc sb-ci">
                  <p className="pc-head"><GitBranch /> Pipeline</p>
                  <Ticks items={["Lint", "Tests", "Build"]} />
                  <span className="pc-progress"><i /></span>
                </div>
                <p className="pc pc-chip sb-ok"><CircleCheck /> Staging link ready</p>
              </div>
            </div>

            {/* 04 — Launch: the site goes live; he claps, then takes a seat */}
            <div className={`ps-scene sc-launch ${here === 3 ? "is-here" : ""}`} style={at(3)}>
              <div className="ps-props">
                <div className="pc sl-browser">
                  <p className="sl-bar">
                    <Dots />
                    <span className="sl-url"><Lock /> your-product.com</span>
                  </p>
                  <div className="sl-page">
                    <i className="sl-hero" />
                    <i style={{ "--w": 78 } as CSSProperties} />
                    <i style={{ "--w": 56 } as CSSProperties} />
                    <span className="sl-tiles"><i /><i /><i /></span>
                  </div>
                  <Ticks items={["SEO", "Performance", "Docs"]} className="sl-checks" />
                </div>
                <p className="pc pc-chip sl-live"><span className="sl-dot" /> Live</p>
              </div>
            </div>

            {/* the walking boy */}
            <div ref={boy} className="ps-boy" aria-hidden>
              <span className="ps-shadow" />
              <div ref={walker} className="ps-walker">
                <Emoji name="walk" />
                <canvas ref={canvas3d} className="ps-3d" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
