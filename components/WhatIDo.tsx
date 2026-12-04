import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/resume";

/*
 * What I Do — a quiet index of four services, separated by thin rules.
 * Each row names the service, says what it covers in one line, lists a few skills
 * and points at real work as proof. The only motion is the hover state and a soft
 * fade-in as rows arrive.
 */

const pad = (n: number) => String(n).padStart(2, "0");

export default function WhatIDo() {
  return (
    <section id="services" className="wid">
      <div className="wid-inner">
        <header className="wid-head" data-reveal>
          <div>
            <p className="eyebrow">What I do</p>
            <h2 className="work-title">
              How I can <span>help</span>
            </h2>
          </div>
          <p className="wid-intro">
            Full-stack developer building fast, reliable web apps, from the interface down to the API.
          </p>
        </header>

        <ol className="wid-list">
          {services.map((s, i) => (
            <li key={s.name} className="wid-row" data-reveal>
              <span className="wid-num">{pad(i + 1)}</span>
              <h3 className="wid-name">{s.name}</h3>
              <div className="wid-detail">
                <p className="wid-text">{s.text}</p>
                <ul className="wc-stack wid-skills" aria-label="Skills">
                  {s.skills.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
                <p className="wid-proof">
                  Seen in{" "}
                  {s.href ? (
                    <a href={s.href} target="_blank" rel="noreferrer">
                      {s.proof} <ArrowUpRight strokeWidth={2} />
                    </a>
                  ) : (
                    <b>{s.proof}</b>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
