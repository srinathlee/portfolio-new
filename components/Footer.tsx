"use client";

import { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";
import { profile } from "@/lib/resume";
import { GitHubIcon, InstagramIcon, LinkedInIcon } from "./icons";

/*
 * Footer — a thin row of links over a very large outlined wordmark that fills with
 * blue as the end of the page comes into view (one CSS variable, set per frame).
 */

const LINKS = [
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Experience", href: "#experience" },
  { label: "Process", href: "#process" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  const mark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mark.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      // 0 when the wordmark's top meets the bottom of the screen, 1 when it is fully in view
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / Math.max(1, r.height)));
      el.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const top = () => {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="ft">
      <div className="ft-inner">
        <div className="ft-row">
          <p className="ft-copy">© {new Date().getFullYear()} {profile.name}</p>
          <nav className="ft-nav" aria-label="Footer">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href}>{l.label}</a>
            ))}
          </nav>
          <div className="ft-social">
            <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedInIcon /></a>
            <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><GitHubIcon /></a>
            {profile.instagram && (
              <a href={profile.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramIcon /></a>
            )}
          </div>
          <button type="button" className="ft-top" onClick={top}>
            Back to top <ArrowUp strokeWidth={2} />
          </button>
        </div>
      </div>
      <div ref={mark} className="ft-mark" aria-hidden>
        <span>B SRINATH</span>
        <span className="ft-fill">B SRINATH</span>
      </div>
    </footer>
  );
}
