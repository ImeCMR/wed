// Vercel Routing Middleware: every request is checked here, on Vercel's servers, before any
// page, photo or script is sent. Guests enter their personal password every time they open
// or refresh the site.
//
// Passwords live in the Vercel project's Environment Variable GUEST_CODES, separated by commas
// or new lines. Each entry is either just the password, or "password: note" (the note is only
// for you, e.g.  sunflower-42: Ruwan family,  blue-lotus-7: Nimali).

import { parseCodes, readCookie } from "./lib/guests.js";

export const config = { matcher: "/:path*" };

const COOKIE = "guest";
const OPEN_PATHS = ["/assets/paper/", "/favicon.ico", "/share/"]; // lock-screen textures + link-preview image

// The password is asked on every visit and every refresh:
//  - "guest" (ends when the browser closes) lets photos, scripts and the RSVP through
//  - "pass" is a one-time ticket for opening the page right after unlocking: it is cleared
//    as soon as the page is served, and expires by itself after a few seconds anyway
const PASS = "pass";
const cookieOpts = "Path=/; HttpOnly; Secure; SameSite=Lax";

function unlockedResponse(code, to = "/") {
  const headers = new Headers({ Location: to, "Cache-Control": "no-store" });
  headers.append("Set-Cookie", `${COOKIE}=${encodeURIComponent(code)}; ${cookieOpts}`);
  headers.append("Set-Cookie", `${PASS}=1; Max-Age=15; ${cookieOpts}`);
  return new Response(null, { status: 303, headers });
}

// Continue to the site, but use up the one-time ticket
function continueAndClearPass() {
  const headers = new Headers({ "x-middleware-next": "1", "Cache-Control": "no-store" });
  headers.append("Set-Cookie", `${PASS}=; Max-Age=0; ${cookieOpts}`);
  return new Response(null, { headers });
}

export default async function middleware(request) {
  const url = new URL(request.url);
  const codes = parseCodes(process.env.GUEST_CODES);

  if (OPEN_PATHS.some((p) => url.pathname.startsWith(p))) return;

  // Password form submitted
  if (url.pathname === "/unlock" && request.method === "POST") {
    const form = await request.formData();
    const code = codes.get(String(form.get("code") || "").trim().toLowerCase());
    if (code) return unlockedResponse(code);
    return lockPage(true, url.origin);
  }

  // Personal link, e.g. https://site/?code=sunflower-42  → unlock and tidy the address
  const fromLink = codes.get((url.searchParams.get("code") || "").trim().toLowerCase());
  if (fromLink) return unlockedResponse(fromLink, url.pathname);

  const unlocked = codes.has(readCookie(request, COOKIE).toLowerCase());
  // Pages (not files): browsers send Accept: text/html; link-preview bots (WhatsApp etc.) may not
  const wantsPage = request.method === "GET" && ((request.headers.get("accept") || "").includes("text/html") || (!/\.[a-z0-9]+$/i.test(url.pathname) && !url.pathname.startsWith("/api/")));

  // Opening/refreshing the page: only straight after entering the password
  if (wantsPage) return unlocked && readCookie(request, PASS) ? continueAndClearPass() : lockPage(false, url.origin);

  // Photos, scripts, RSVP: fine once unlocked in this browser session
  if (unlocked) return;
  return new Response("Locked", { status: 401, headers: { "Cache-Control": "no-store" } });
}

function lockPage(wrong, origin) {
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Sewmini &amp; Imesh</title>
<meta name="description" content="You're invited to our wedding · 20.01.2027">
<meta property="og:type" content="website">
<meta property="og:url" content="${origin}/">
<meta property="og:title" content="Sewmini &amp; Imesh">
<meta property="og:description" content="You're invited to our wedding · 20.01.2027">
<meta property="og:image" content="${origin}/share/preview.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Display:wght@300&family=Pinyon+Script&family=Poppins:wght@400;500&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box}
  html,body{margin:0;height:100%}
  body{display:grid;place-items:center;padding:24px;background:#efede8 url("/assets/paper/paper.png");color:#1d1b19;font-family:Poppins,system-ui,sans-serif;text-align:center}
  .card{width:min(360px,100%)}
  .script{font-family:"Pinyon Script",cursive;font-size:30px;margin:0}
  h1{font-family:"Noto Serif Display",serif;font-weight:300;font-size:clamp(40px,12vw,54px);line-height:1.05;margin:14px 0 36px;letter-spacing:.01em}
  h1 span{display:block}
  h1 .amp{font-size:.8em;line-height:1.1}
  label{display:block;font-size:12px;letter-spacing:.14em;margin-bottom:10px;color:#55504a}
  input{width:100%;height:46px;border:1px solid #cfc9bf;border-radius:23px;background:#fbfaf7;padding:0 18px;font:inherit;font-size:16px;text-align:center;outline:none}
  input:focus{border-color:#a08c6c}
  button{margin-top:12px;width:100%;height:46px;border:0;border-radius:23px;background:#2b2825;color:#fff;font:inherit;font-weight:500;letter-spacing:.12em;cursor:pointer}
  .err{color:#b3261e;font-size:13px;min-height:1.4em;margin:12px 0 0}
</style></head>
<body><main class="card">
  <p class="script">The Wedding of</p>
  <h1><span>Sewmini</span><span class="amp">&amp;</span><span>Imesh</span></h1>
  <form method="post" action="/unlock">
    <label for="code">PLEASE ENTER YOUR PASSWORD</label>
    <input id="code" name="code" autocomplete="off" autocapitalize="off" spellcheck="false" required autofocus>
    <button type="submit">OPEN INVITATION</button>
    <p class="err" role="alert">${wrong ? "That password doesn't match. Please check and try again." : ""}</p>
  </form>
</main></body></html>`;
  return new Response(html, {
    status: wrong ? 401 : 200, // 200 so link-preview bots read the tags above
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
