// Shared by middleware.js (lock screen) and api/rsvp.js

export function parseCodes(raw) {
  const map = new Map();
  String(raw || "")
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((entry) => {
      const code = entry.split(":")[0].trim();
      if (code) map.set(code.toLowerCase(), code);
    });
  return map;
}

export function readCookie(request, name) {
  const m = (request.headers.get("cookie") || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}
