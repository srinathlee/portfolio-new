"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, Loader2, X } from "lucide-react";
import { profile } from "@/lib/resume";
import { site } from "@/lib/site";

/*
 * "Let's talk" popup: name, email and idea, sent with the "Let's connect" button.
 * Delivery, in order: our own /api/contact (Gmail, once GMAIL_APP_PASSWORD is set on the
 * server), then Web3Forms (public key in lib/site.ts), then the visitor's email app with the
 * message already written. If sending fails, the error offers that email-app link.
 * Built on the native <dialog>: focus stays inside, Esc and the backdrop close it.
 */

const KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || site.formKey;
type State = "idle" | "sending" | "sent" | "error";

export default function ContactDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<State>("idle");
  const [name, setName] = useState("");
  const [mailto, setMailto] = useState(""); // the same message for the email app, if sending fails

  // open/close the native dialog and pause smooth scrolling behind it
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setState("idle");
      d.showModal();
      window.__lenis?.stop();
    } else if (!open && d.open) d.close();
    return () => { window.__lenis?.start(); };
  }, [open]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("botcheck")) return; // a hidden field only bots fill in
    const who = String(f.get("name")).trim(), email = String(f.get("email")).trim(), idea = String(f.get("idea")).trim();
    setName(who.split(" ")[0]);

    const text = `Hi Srinath,\n\n${idea}\n\n— ${who}\n${email}`;
    const link = `mailto:${profile.email}?subject=${encodeURIComponent(`Let's connect — ${who}`)}&body=${encodeURIComponent(text)}`;
    setMailto(link);
    setState("sending");

    // 1. our own /api/contact (emails through Gmail). 501 means it isn't set up yet.
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: who, email, idea }),
      });
      if (r.ok) return setState("sent");
      if (r.status !== 501) return setState("error");
    } catch {
      return setState("error");
    }

    if (!KEY) {
      // 3. no form service at all: open the visitor's email app with everything filled in
      window.location.href = link;
      setState("sent");
      return;
    }
    // 2. Web3Forms, straight from the browser
    try {
      // plain form data (Web3Forms' documented browser method): a "simple" request, so the
      // browser sends it straight away without a CORS preflight
      const body = new FormData();
      body.append("access_key", KEY);
      body.append("subject", `Portfolio: ${who} wants to connect`);
      body.append("from_name", "Portfolio contact form");
      body.append("name", who);
      body.append("email", email);
      body.append("message", idea);
      const r = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { Accept: "application/json" }, body });
      const j = await r.json().catch(() => ({}));
      setState(r.ok && j.success !== false ? "sent" : "error");
    } catch {
      setState("error");
    }
  };

  return (
    <dialog
      ref={ref}
      className="cd"
      aria-labelledby="cd-title"
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} // click on the backdrop
    >
      <div className="cd-card">
        <button type="button" className="cd-x" onClick={onClose} aria-label="Close">
          <X strokeWidth={2} />
        </button>

        {state === "sent" ? (
          <div className="cd-done" role="status">
            <span className="cd-tick"><Check strokeWidth={2.6} /></span>
            <h2 id="cd-title" className="cd-title">Thanks{name ? `, ${name}` : ""}!</h2>
            <p className="cd-sub">
              {KEY ? "Your message is on its way. I'll get back to you by email." : "Your email app should open with the message ready. Just press send."}
            </p>
            <button type="button" className="cd-btn" onClick={onClose}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate={false}>
            <p className="eyebrow">Let&apos;s talk</p>
            <h2 id="cd-title" className="cd-title">Tell me about your idea</h2>
            <p className="cd-sub">A few lines is enough. I&apos;ll reply to the email you leave here.</p>

            <label className="cd-field">
              <span>Name</span>
              <input name="name" type="text" required autoComplete="name" placeholder="Your name" maxLength={80} autoFocus />
            </label>
            <label className="cd-field">
              <span>Email</span>
              <input name="email" type="email" required autoComplete="email" placeholder="you@company.com" maxLength={120} />
            </label>
            <label className="cd-field">
              <span>Your idea</span>
              <textarea name="idea" required rows={4} minLength={10} maxLength={2000} placeholder="What would you like to build?" />
            </label>
            <input type="checkbox" name="botcheck" className="cd-hp" tabIndex={-1} autoComplete="off" aria-hidden />

            {state === "error" && (
              <p className="cd-error" role="alert">
                Couldn&apos;t send right now. Please try again, or{" "}
                <a href={mailto || `mailto:${profile.email}`}>send it from your email app</a> (your message is already filled in).
              </p>
            )}

            <button type="submit" className="cd-btn" disabled={state === "sending"}>
              {state === "sending" ? <><Loader2 className="cd-spin" strokeWidth={2.2} /> Sending…</> : <>Let&apos;s connect <ArrowRight strokeWidth={2} /></>}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
