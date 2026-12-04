/*
 * POST /api/contact: the "Let's talk" form, emailed through Gmail.
 * Needs GMAIL_APP_PASSWORD (a Google App Password, set in Vercel's environment
 * variables, never in code). GMAIL_USER defaults to the profile email.
 * Without the password it answers 501, and the form falls back to its other methods.
 */
import nodemailer from "nodemailer";
import { profile } from "@/lib/resume";

export const runtime = "nodejs";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// a light per-instance limit against floods (serverless instances are short-lived, so it is best-effort)
const hits = new Map<string, number[]>();
const limited = (ip: string) => {
  const now = Date.now(), recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
};

export async function POST(req: Request) {
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!pass) return Response.json({ ok: false, error: "not-configured" }, { status: 501 });

  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  }
  if (data.botcheck) return Response.json({ ok: true }); // bots get a quiet "ok"

  const name = String(data.name ?? "").trim().slice(0, 80);
  const email = String(data.email ?? "").trim().slice(0, 120);
  const idea = String(data.idea ?? "").trim().slice(0, 2000);
  if (!name || !EMAIL.test(email) || idea.length < 10) return Response.json({ ok: false, error: "invalid" }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (limited(ip)) return Response.json({ ok: false, error: "rate-limited" }, { status: 429 });

  const user = process.env.GMAIL_USER || profile.email;
  const transport = nodemailer.createTransport({ service: "gmail", auth: { user, pass: pass.replace(/\s+/g, "") } });
  try {
    await transport.sendMail({
      from: `"Portfolio contact form" <${user}>`,
      to: profile.email,
      replyTo: `"${name.replace(/"/g, "")}" <${email}>`, // press Reply to answer the visitor
      subject: `Portfolio: ${name} wants to connect`,
      text: `${idea}\n\n— ${name}\n${email}`,
      html: `<p style="white-space:pre-wrap;font:15px/1.6 sans-serif">${esc(idea)}</p><p style="font:14px/1.5 sans-serif;color:#555">— ${esc(name)}<br><a href="mailto:${esc(email)}">${esc(email)}</a></p>`,
    });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("contact: send failed", e instanceof Error ? e.message : e);
    return Response.json({ ok: false, error: "send-failed" }, { status: 502 });
  }
}
