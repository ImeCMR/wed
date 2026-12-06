// Vercel Function: hands the couple's WhatsApp numbers to unlocked guests only.
// The numbers are kept in the Vercel Environment Variable CONTACTS (never in the code on GitHub),
// one per line as "Name: +country number", e.g.
//   Imesh: +1 555 010 0000
//   Sewmini: +94 70 000 0000

import { parseCodes, readCookie } from "../lib/guests.js";

export function GET(request) {
  const codes = parseCodes(process.env.GUEST_CODES);
  if (!codes.has(readCookie(request, "guest").toLowerCase())) return new Response("Locked", { status: 401 });

  const contacts = String(process.env.CONTACTS || "")
    .split(/[\n,]+/)
    .map((line) => line.split(":"))
    .filter((parts) => parts.length >= 2)
    .map(([name, ...rest]) => {
      const display = rest.join(":").trim();
      return { name: name.trim(), display, wa: display.replace(/\D/g, "") };
    })
    .filter((c) => c.name && c.wa);

  return new Response(JSON.stringify(contacts), {
    headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
  });
}
