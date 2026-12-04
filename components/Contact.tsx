"use client";

import { useState, type ReactNode } from "react";
import { ArrowUpRight, Check, Copy, FileDown, Mail } from "lucide-react";
import { profile } from "@/lib/resume";
import { site } from "@/lib/site";
import { GitHubIcon, InstagramIcon, LinkedInIcon } from "./icons";
import LocalTime from "./LocalTime";

/*
 * Contact — the page's closing moment.
 * One large statement, the email as the main action (opens a new email, with a copy
 * button), the local time in Hyderabad, and a compact list of the other ways to reach
 * him. Instagram appears only once its link is set in lib/resume.ts.
 */

/* the last part of a profile URL, shown as the handle */
const handle = (url: string) => url.replace(/\/+$/, "").split("/").pop() ?? url;

type Row = { label: string; value: string; note?: string; href: string; icon: ReactNode; external: boolean };

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      // older browsers / insecure origins: select-and-copy fallback
      const t = document.createElement("textarea");
      t.value = profile.email;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const rows: Row[] = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}`, icon: <Mail strokeWidth={1.8} />, external: false },
    { label: "LinkedIn", value: handle(profile.linkedin), href: profile.linkedin, icon: <LinkedInIcon />, external: true },
    { label: "GitHub", value: handle(profile.github), href: profile.github, icon: <GitHubIcon />, external: true },
  ];
  if (profile.instagram)
    rows.push({ label: "Instagram", value: `@${handle(profile.instagram)} · ${profile.instagramFollowers} followers`, note: profile.instagramNote, href: profile.instagram, icon: <InstagramIcon />, external: true });

  return (
    <section id="contact" className="cx">
      <div className="cx-inner">
        <p className="eyebrow" data-reveal>Contact</p>
        <h2 className="cx-title" data-reveal>
          <span>Have an idea?</span>
          <span>
            Let&apos;s <em>build it.</em>
          </span>
        </h2>

        <div className="cx-grid">
          <div className="cx-main" data-reveal>
            <p className="cx-status">
              <i aria-hidden /> {site.availability} · open to new projects
            </p>
            <a className="cx-email" href={`mailto:${profile.email}`}>
              {profile.email}
              <ArrowUpRight strokeWidth={1.8} />
            </a>
            <div className="cx-actions">
              <button type="button" className={`cx-copy ${copied ? "is-done" : ""}`} onClick={copy} aria-live="polite">
                {copied ? <Check strokeWidth={2.4} /> : <Copy strokeWidth={2} />}
                {copied ? "Copied" : "Copy email"}
              </button>
              <a className="cx-copy cx-cv" href={site.resumeUrl} download="B-Srinath-Resume.pdf">
                <FileDown strokeWidth={2} /> Résumé (PDF)
              </a>
              <p className="cx-local">
                <LocalTime /> in {site.location.city}, {site.location.country}
              </p>
            </div>
          </div>

          <ul className="cx-links" data-reveal>
            {rows.map((r) => (
              <li key={r.label}>
                <a href={r.href} {...(r.external ? { target: "_blank", rel: "noreferrer" } : {})}>
                  <span className="cx-ico">{r.icon}</span>
                  <span className="cx-label">{r.label}</span>
                  <span className="cx-value">
                    {r.value}
                    {r.note && <small>{r.note}</small>}
                  </span>
                  <ArrowUpRight className="cx-arrow" strokeWidth={2} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
