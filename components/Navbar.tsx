"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Moon, Sun, Menu, X } from "lucide-react";
import { site } from "@/lib/site";

function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 46 32" fill="none" aria-hidden>
      <g stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round">
        {/* B */}
        <path d="M4 4 V28" />
        <path d="M9 4 H13 C19.5 4 19.5 15 13 15 H9" />
        <path d="M9 16.5 H14 C21.5 16.5 21.5 28 14 28 H9" />
        {/* S */}
        <path d="M42 6.5 C40.5 4.8 38.5 4 35.5 4 H33 C28.5 4 26.5 6.5 26.5 9.6 C26.5 12.8 28.8 14.6 32.5 15.4 L36.5 16.4 C40.2 17.3 42.5 19.2 42.5 22.4 C42.5 25.6 40.4 28 36 28 H33 C29.8 28 27.5 27.1 26 25.3" />
      </g>
    </svg>
  );
}

export default function Navbar() {
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  const toggle = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setDark(!dark);
  };

  return (
    <header className="nav">
      <a href="#home" className="brand" aria-label={`${site.firstName} ${site.lastName} — home`}>
        <LogoMark className="brand-mark" />
        <span className="brand-name">
          <b>{site.firstName}</b> {site.lastName}
        </span>
      </a>

      <nav className={`nav-links ${open ? "is-open" : ""}`}>
        {site.nav.map((l, i) => (
          <a key={l.href} href={l.href} className={i === 0 ? "active" : ""} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
      </nav>

      <a href={site.email} className="talk">
        Let&apos;s talk <ArrowRight className="talk-arrow" strokeWidth={2} />
      </a>
      <button className="theme" onClick={toggle} aria-label="Toggle theme">
        {dark ? <Sun strokeWidth={1.7} /> : <Moon strokeWidth={1.7} />}
      </button>
      <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
    </header>
  );
}
