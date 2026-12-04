import Image from "next/image";
import type { CSSProperties } from "react";
import { ArrowDown, ArrowRight, Globe, Mail, Plus } from "lucide-react";
import { SiReact, SiNextdotjs, SiNodedotjs } from "react-icons/si";
import { site } from "@/lib/site";
import Navbar from "./Navbar";
import PortraitReveal from "./PortraitReveal";
import LocalTime from "./LocalTime";
import { GitHubIcon, LinkedInIcon } from "./icons";

/* Geometry, in the visual box's own 770 × 680 coordinate space (see globals.css). */
const C = { x: 388, y: 355, r: 200 }; // portrait disc, centred on the chin like the reference
const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [C.x + r * Math.cos(a), C.y + r * Math.sin(a)] as const;
};
const ARC_R = 232; // concentric orbit; ends exactly on the card's left edge (x 613)
const [ax1, ay1] = polar(ARC_R, -50.9);
const [ax2, ay2] = polar(ARC_R, -14.1);
const [rdx, rdy] = polar(208, -27); // small node riding on the white rim

const y = (v: number) => ({ "--y": v }) as CSSProperties;

const stack = [
  { name: "React", Icon: SiReact },
  { name: "Next.js", Icon: SiNextdotjs },
  { name: "Node.js", Icon: SiNodedotjs },
];

export default function Hero() {
  return (
    <section id="home" className="hero">
      <div className="canvas">
        <Navbar />

        {/* left rail */}
        <svg className="rail" viewBox="0 0 100 680" preserveAspectRatio="none" aria-hidden>
          <path d="M52 70 V163 L82 200 V527 L50 560 V680" />
        </svg>
        <p className="rail-text" aria-hidden>
          {site.tagline}
          <i />
        </p>

        {/* copy */}
        <div className="copy">
          <p className="at hello" style={y(167)}>Hello, I&apos;m</p>
          <h1 className="at name" style={y(230)}>
            {site.firstName} <span>{site.lastName}</span>
          </h1>
          <p className="at role" style={y(292)}>{site.role}</p>
          <span className="at rule" style={y(330)} />
          <p className="at desc" style={y(390)}>{site.intro}</p>
          <div className="at ctas" style={y(473)}>
            <a href="#work" className="btn-primary">
              View my work <ArrowRight className="btn-arrow" strokeWidth={2} />
            </a>
            <a href={site.resumeUrl} className="btn-about" download="B-Srinath-Resume.pdf">
              Download résumé
              <span className="btn-about-ring btn-dl-ring">
                <ArrowDown strokeWidth={2} />
              </span>
            </a>
          </div>
          <p className="at avail" style={y(567)}>
            Available for projects <i />
          </p>
          <div className="at proof" style={y(607)}>
            <ul className="chips">
              {stack.map(({ name, Icon }) => (
                <li key={name} className="chip" title={name}>
                  <Icon />
                </li>
              ))}
              <li className="chip chip-plus" title="and more">
                <Plus strokeWidth={1.6} />
              </li>
            </ul>
            <p className="proof-text">
              Trusted by teams at Shure
              <br />
              and clients worldwide.
            </p>
          </div>
        </div>

        {/* portrait + decoration */}
        <div className="visual">
          <div className="android" aria-hidden>
            <Image src="/android-sketch.webp" alt="" fill sizes="320px" />
          </div>

          <svg className="deco deco-back" viewBox="0 0 770 680" aria-hidden>
            <defs>
              <radialGradient id="disc" cx="0.38" cy="0.32" r="0.8">
                <stop offset="0" className="disc-1" />
                <stop offset="1" className="disc-2" />
              </radialGradient>
            </defs>
            <circle cx={C.x} cy={C.y} r={C.r + 14} className="disc-glow" />
            <circle cx={C.x} cy={C.y} r={C.r} fill="url(#disc)" />
            <circle cx={C.x} cy={C.y} r={C.r + 4} className="disc-rim" />
          </svg>

          <PortraitReveal alt={`${site.firstName} ${site.lastName}`} />

          <svg className="deco deco-front" viewBox="0 0 770 680" aria-hidden>

            <defs>
              <linearGradient id="card-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="cf-top" />
                <stop offset="1" className="cf-bottom" />
              </linearGradient>
              <linearGradient id="card-stroke" x1="613" y1="271" x2="718" y2="500" gradientUnits="userSpaceOnUse">
                <stop offset="0" className="cs-hot" />
                <stop offset="0.45" className="cs-cool" />
                <stop offset="1" className="cs-cool" />
              </linearGradient>
              <linearGradient id="card-reach" x1="580" y1="0" x2="613" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" className="cs-fade" />
                <stop offset="1" className="cs-cool" />
              </linearGradient>
              <linearGradient id="card-divider" x1="613" y1="0" x2="718" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" className="cs-cool" />
                <stop offset="1" className="cs-fade" />
              </linearGradient>
            </defs>

            {/* blue orbit arc → info card, with a light pulse travelling into the card */}
            <path d={`M${ax1} ${ay1} A${ARC_R} ${ARC_R} 0 0 1 ${ax2} ${ay2}`} className="arc" />
            <path
              d={`M${ax1} ${ay1} A${ARC_R} ${ARC_R} 0 0 1 ${ax2} ${ay2}`}
              className="arc-flow"
              pathLength={100}
            />
            <circle cx={rdx} cy={rdy} r="3.2" className="arc-dot" />

            {/* dot clusters */}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <circle key={`t${i}`} cx={143 + i * 11} cy={125} r="1.7" className="dot" />
            ))}
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={`r${i}`} cx={665 + i * 7.5} cy={211} r="1.6" className="dot" />
            ))}

            {/* info card: glass panel with chamfered corners */}
            <path d="M613 271 H712 L718 277 V470 L688 500 H638 L613 475 Z" className="card-fill" />
            <path d="M613 271 H712 L718 277 V470 L688 500 H638 L613 475 Z" className="card-line" />
            <path d="M580 271 H613" className="card-reach" />
            <path d="M613 392 H718" className="card-divider" />
            {/* HUD corner accents */}
            <path d="M698 271 H712 L718 277 V291" className="card-accent" />
            <path d="M613 461 V475 L627 489" className="card-accent" />

            {/* connection node on the card edge */}
            <circle cx={ax2} cy={ay2} r="4" className="node-pulse" />
            <circle cx={ax2} cy={ay2} r="7" className="arc-halo" />
            <circle cx={ax2} cy={ay2} r="3.6" className="arc-dot" />
          </svg>

          <div className="card-text">
            <p className="ct-label" style={y(304)}>Based in</p>
            <p className="ct-value" style={y(336)}>
              {site.location.city},
              <br />
              {site.location.country} <i />
            </p>
            <p className="ct-time" style={y(371)}>
              <LocalTime />
            </p>
            <p className="ct-label ct-muted" style={y(426)}>
              Available
              <br />
              worldwide
            </p>
            <Globe className="ct-globe" strokeWidth={1.5} style={y(458)} />
          </div>
        </div>

        {/* socials */}
        <nav className="socials" aria-label="Social links">
          <a href={site.socials.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer" style={y(518)}>
            <LinkedInIcon />
          </a>
          <a href={site.socials.github} aria-label="GitHub" target="_blank" rel="noreferrer" style={y(565)}>
            <GitHubIcon />
          </a>
          <a href={site.email} aria-label="Email" style={y(611)}>
            <Mail strokeWidth={1.8} />
          </a>
        </nav>
      </div>
    </section>
  );
}
