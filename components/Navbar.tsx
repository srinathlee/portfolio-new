"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Moon, Sun, Menu, X } from "lucide-react";
import { site } from "@/lib/site";
import ContactDialog from "./ContactDialog";

/* the BS monogram: the same mark as the favicon (app/icon.png) */
function LogoMark() {
  return (
    <span className="brand-mark" aria-hidden>
      <span>
        B<i>S</i>
      </span>
    </span>
  );
}

export default function Navbar() {
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const [talk, setTalk] = useState(false); // the "Let's talk" popup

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
        <LogoMark />
      </a>

      <nav className={`nav-links ${open ? "is-open" : ""}`}>
        {site.nav.map((l, i) => (
          <a key={l.href} href={l.href} className={i === 0 ? "active" : ""} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <button type="button" className="nav-talk" onClick={() => { setOpen(false); setTalk(true); }} aria-haspopup="dialog">
          Let&apos;s talk <ArrowRight strokeWidth={2} />
        </button>
      </nav>

      <button type="button" className="talk" onClick={() => setTalk(true)} aria-haspopup="dialog">
        Let&apos;s talk <ArrowRight className="talk-arrow" strokeWidth={2} />
      </button>
      <button className="theme" onClick={toggle} aria-label="Toggle theme">
        {dark ? <Sun strokeWidth={1.7} /> : <Moon strokeWidth={1.7} />}
      </button>
      <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      <ContactDialog open={talk} onClose={() => setTalk(false)} />
    </header>
  );
}
