// Vercel Function: receives an RSVP from the site and adds it to the Google Sheet.
// The guest's password comes from their unlock cookie (they never type it again), and the
// Google Apps Script link + shared secret stay on the server, out of the public site code.
//
// Environment Variables (Vercel → Project → Settings → Environment Variables):
//   GUEST_CODES      the guest passwords (same list the lock screen uses)
//   RSVP_SCRIPT_URL  the Google Apps Script web-app URL ending in /exec
//   RSVP_SECRET      the same secret text that is pasted into the Apps Script

import { parseCodes, readCookie } from "../lib/guests.js";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function POST(request) {
  const codes = parseCodes(process.env.GUEST_CODES);
  const code = codes.get(readCookie(request, "guest").toLowerCase());
  if (!code) return json({ ok: false, error: "locked" }, 401);

  const form = await request.formData();
  const name = String(form.get("name") || "").trim().slice(0, 200);
  const response = form.get("response") === "Accept" ? "Accept" : "Decline";
  if (!name) return json({ ok: false, error: "missing name" }, 400);

  if (!process.env.RSVP_SCRIPT_URL || !process.env.RSVP_SECRET) return json({ ok: false, error: "not configured" }, 500);

  try {
    // Apps Script answers a POST with a redirect; fetch follows it (as a GET) to read the result
    const r = await fetch(process.env.RSVP_SCRIPT_URL, {
      method: "POST",
      body: new URLSearchParams({ name, response, code, secret: process.env.RSVP_SECRET }),
      redirect: "follow",
    });
    const result = await r.json().catch(() => ({}));
    return result.ok ? json({ ok: true }) : json({ ok: false, error: result.error || "sheet error" }, 502);
  } catch {
    return json({ ok: false, error: "sheet unreachable" }, 502);
  }
}
