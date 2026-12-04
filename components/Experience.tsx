"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowUpRight, Code2 } from "lucide-react";
import { experience } from "@/lib/resume";

/*
 * Experience — an interactive split showcase.
 * Left: the roles as a tab list with a sliding indicator. Right: a dark "stage" that
 * cross-fades to the selected role. Shure opens first, with its own photo, a pointer
 * parallax and spotlight, and the brand's lime as the accent. Stats count up the
 * first time the stage is on screen and each time a role is picked.
 */

const SHURE = experience.findIndex((x) => x.mark === "shure");

function Counter({ value, suffix, run }: { value: number; suffix: string; run: boolean }) {
  const [n, setN] = useState(value);
  useEffect(() => {
    if (!run || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1100);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, value]);
  return (
    <>
      {n}
      {suffix}
    </>
  );
}

/* the stage's picture: Shure's photo, or a typographic mark for the others */
function Visual({ x }: { x: (typeof experience)[number] }) {
  if (x.image)
    return (
      <div className="xs-photo">
        <Image src={x.image} alt={`${x.company}`} fill sizes="(max-width: 900px) 100vw, 820px" />
      </div>
    );
  return (
    <div className="xs-type" aria-hidden>
      {x.mark === "freelance" && <Code2 strokeWidth={1.6} />}
      <span style={{ "--len": (x.mark === "freelance" ? "Freelance" : x.company).length + (x.mark === "freelance" ? 3 : 0) } as CSSProperties}>
        {x.mark === "freelance" ? "Freelance" : x.company}
      </span>
    </div>
  );
}

export default function Experience() {
  const [active, setActive] = useState(SHURE < 0 ? 0 : SHURE);
  const [seen, setSeen] = useState(false);
  const ind = useRef<HTMLSpanElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const x = experience[active];

  // slide the indicator to the active tab (vertical on desktop, horizontal on phones)
  const place = useCallback(() => {
    const t = tabs.current[active], i = ind.current;
    if (!t || !i) return;
    i.style.setProperty("--y", `${t.offsetTop}px`);
    i.style.setProperty("--h", `${t.offsetHeight}px`);
    i.style.setProperty("--x", `${t.offsetLeft}px`);
    i.style.setProperty("--w", `${t.offsetWidth}px`);
  }, [active]);
  useLayoutEffect(place, [place]);
  useEffect(() => {
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [place]);

  // stats count up once the stage is actually on screen
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pick = (i: number) => {
    setActive(i);
    tabs.current[i]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const i = (active + d + experience.length) % experience.length;
    pick(i);
    tabs.current[i]?.focus();
  };

  // pointer parallax + spotlight, written straight to CSS variables (no re-render)
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget, b = el.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--px", ((px - 0.5) * 2).toFixed(3));
    el.style.setProperty("--py", ((py - 0.5) * 2).toFixed(3));
  };
  const leave = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--px", "0");
    e.currentTarget.style.setProperty("--py", "0");
  };

  return (
    <section id="experience" className="xp2" style={{ "--accent": x.accent } as CSSProperties}>
      <div className="xp2-inner">
        <header className="wid-head" data-reveal>
          <div>
            <p className="eyebrow">Experience</p>
            <h2 className="work-title">
              Where I&apos;ve <span>worked</span>
            </h2>
          </div>
          <p className="wid-intro">
            From Shure&apos;s desktop software to client sites in production: real products, real users.
          </p>
        </header>

        <div className="xp2-grid" data-reveal>
          <div className="xp2-list" role="tablist" aria-label="Roles" aria-orientation="vertical" onKeyDown={onKey}>
            <span ref={ind} className="xp2-ind" aria-hidden />
            {experience.map((r, i) => (
              <button
                key={r.company + r.period}
                ref={(el) => { tabs.current[i] = el; }}
                role="tab"
                id={`xp-tab-${i}`}
                aria-selected={i === active}
                aria-controls="xp-stage"
                tabIndex={i === active ? 0 : -1}
                className={`xp2-tab ${i === active ? "is-on" : ""}`}
                style={{ "--tab": r.accent } as CSSProperties}
                onClick={() => pick(i)}
              >
                <span className="xp2-period">{r.period}</span>
                <span className="xp2-company">{r.mark === "freelance" ? "Freelance" : r.company}</span>
                <span className="xp2-role">{r.role}</span>
                <ArrowUpRight className="xp2-arrow" strokeWidth={2} />
              </button>
            ))}
            <p className="xp2-foot" aria-hidden>
              <kbd>↑</kbd><kbd>↓</kbd> or click to switch
            </p>
          </div>

          <div
            ref={stage}
            id="xp-stage"
            role="tabpanel"
            aria-labelledby={`xp-tab-${active}`}
            className="xs"
            onPointerMove={move}
            onPointerLeave={leave}
          >
            <span className="xs-spot" aria-hidden />
            <div key={active} className="xs-scene">
              <div className="xs-visual">
                <Visual x={x} />
              </div>

              <div className="xs-body">
                <div className="xs-titles">
                  <p className="xs-meta">
                    {x.company}
                    {x.product && <b> · {x.product}</b>}
                  </p>
                  <h3 className="xs-role">{x.role}</h3>
                </div>

                <dl className="xs-stats">
                  {x.stats?.map((s) => (
                    <div key={s.label}>
                      <dt>{s.label}</dt>
                      <dd>
                        <Counter value={s.value} suffix={s.suffix} run={seen} />
                      </dd>
                    </div>
                  ))}
                </dl>

                <ul className="xs-results">
                  {x.results?.map((r, i) => (
                    <li key={r} style={{ "--k": i } as CSSProperties}>
                      {r}
                    </li>
                  ))}
                </ul>

                <ul className="xs-skills" aria-label="Skills">
                  {x.skills?.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
