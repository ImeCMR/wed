/* =====================================================================
   EDIT YOUR WEDDING DETAILS HERE
   ===================================================================== */
const CONFIG = {
  partner1: "Sewmini",
  partner2: "Imesh",
  initials: ["S", "I"],
  date: "2027-01-20T17:00:00",      // used for the calendar + countdown
  dateDisplay: "20.01.2027",
  envelopeTagline: "A Letter From Our Hearts",

  welcome: {
    title: "Dear Family & Friends",
    text: "We’re so excited to share this special moment of our lives with you. Here you’ll find all the details about our big day — from the ceremony and reception to travel information, accommodations, and more.",
    signoff: "With Love,",
  },

  story: {
    title: "Our Love Story",
    text: "Our story began with a simple meeting that quickly turned into something extraordinary. Through love, laughter, and countless memories, we found not only our forever partner, but also our best friend. Now, we are so excited to celebrate this beautiful new chapter surrounded by the people we love most.",
  },

  venue: {
    name: "The River Edge Hotel",
    address: "Kaduwela",
    dateLine: "Wednesday, JANUARY 20, 2027",
    timeLine: "at five in the afternoon",
    mapUrl: "https://maps.google.com/?q=The+River+Edge+Hotel+Kaduwela",
  },

  timeline: [
    { time: "09:00 AM ONWARDS", label: "Reception to follow", icon: "arrival" },
    { time: "09:30 AM", label: "Poruwa Ceremony", icon: "rings" },
  ],

  attire: {
    text: "We warmly invite our guests to dress in elegant garden-inspired attire in soft neutrals, muted hues, or timeless classic tones",
    colors: ["#181818", "#545454", "#f7f7f3", "#948470"],
  },

  accommodation: {
    intro: "To ensure a seamless and memorable stay for our cherished guests, we have thoughtfully reserved room blocks at a selection of elegant hotels in Italy:",
    hotels: [
      { name: "Villa d'Este", text: "A legendary lakeside sanctuary renowned for its timeless luxury and enchanting Lake Como views.", url: "#" },
      { name: "Hotel Miralago Cernobbio", text: "An elegant boutique stay nestled in the heart of Cernobbio, moments from Villa Erba.", url: "#" },
    ],
    note: "A limited number of rooms are available at exclusive preferred rates. Kindly mention SEWMINI&IMESH Wedding when making your reservation.",
  },

  rsvp: {
    deadline: "05 JANUARY, 2027",
    // RSVPs go to the Vercel function in api/rsvp.js, which adds the guest's password and writes to the Google Sheet
    endpoint: "/api/rsvp",
  },

  registry: {
    text: "Your presence is the greatest gift of all. While gifts are not expected, those who wish may visit our Amazon registry or contribute toward our home.",
    buttonLabel: "Amazon",
    url: "#",
  },

  // true = show every photo in black & white (like the original template); false = full colour
  blackAndWhite: false,

  // Drop your own files in assets/ with these names. Until then, placeholder photos are used.
  music: "assets/music.mp3?v=3",
  photos: {
    hero: "assets/photos/couple.jpg",
    sleeve: "assets/photos/sleeve.jpg",
    story: "assets/photos/hands.jpg?v=3",
    venue: "assets/photos/venue.jpg",
    accommodation: "assets/photos/accommodation.jpg",
    registry: "assets/photos/registry.jpg",
    footer: "assets/photos/footer.jpg?v=2",
  },
};
CONFIG.coupleSignature = `${CONFIG.partner1} & ${CONFIG.partner2}`;

/* ===================================================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = "http://www.w3.org/2000/svg";
const get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), CONFIG);
const f1 = (n) => (+n).toFixed(1);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// smooth 1-D value noise in [-1, 1]
function noise1D(seed) {
  const r = rng(seed), vals = [];
  for (let i = 0; i < 512; i++) vals.push(r() * 2 - 1);
  return (x) => {
    const i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t);
    const a = vals[((i % 512) + 512) % 512], b = vals[(((i + 1) % 512) + 512) % 512];
    return a + (b - a) * u;
  };
}

/* Shared gradients used by several inline SVGs */
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="heartMetal" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f5f1e7"/><stop offset=".3" stop-color="#b2a790"/><stop offset=".52" stop-color="#f1ebde"/>
    <stop offset=".78" stop-color="#998d76"/><stop offset="1" stop-color="#d9d0bf"/>
  </linearGradient>
  <filter id="greyscale"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.05" intercept="-.02"/><feFuncG type="linear" slope="1.05" intercept="-.02"/><feFuncB type="linear" slope="1.05" intercept="-.02"/></feComponentTransfer></filter>
</defs></svg>`);

/* ---------- Text binding ---------- */
$$("[data-bind]").forEach((el) => {
  const v = get(el.dataset.bind);
  if (v != null) el.textContent = v;
});
$("#mapLink").href = CONFIG.venue.mapUrl;

/* ---------- Photos (local file → placeholder fallback) ---------- */
const fallbackPhoto = (key) => `https://picsum.photos/seed/ivorylace-${key}/1200/1500`;
document.body.classList.toggle("bw", !!CONFIG.blackAndWhite);
function resolvePhoto(key) {
  return new Promise((resolve) => {
    const src = CONFIG.photos[key];
    if (!src) return resolve(fallbackPhoto(key));
    const probe = new Image();
    probe.onload = () => resolve(src);
    probe.onerror = () => resolve(fallbackPhoto(key));
    probe.src = src;
  });
}
$$("img[data-photo]").forEach((img) => resolvePhoto(img.dataset.photo).then((src) => (img.src = src)));

/* ---------- Monogram: botanical wreath ---------- */
function monogramSVG() {
  const r = rng(21);
  const C = 100, R = 72;
  const leaf = (s) => `M0 0C${3 * s} ${-3.6 * s} ${9 * s} ${-4.3 * s} ${14 * s} 0C${9 * s} ${4.3 * s} ${3 * s} ${3.6 * s} 0 0Z`;
  let g = "";
  // the two vines (left and right), each growing from the bottom up to the top
  const vine = (dir) => {
    let d = "", pts = [];
    for (let k = 0; k <= 60; k++) {
      const a = (90 + dir * k * 2.95) * Math.PI / 180;
      const rr = R + Math.sin(k * 0.55) * 1.6;
      const p = [C + rr * Math.cos(a), C + rr * Math.sin(a)];
      pts.push([p, a]);
      d += (k ? "L" : "M") + f1(p[0]) + " " + f1(p[1]);
    }
    g += `<path d="${d}" fill="none" stroke-width=".9"/>`;
    // sprigs of leaves pointing in the growth direction
    pts.forEach(([p, a], k) => {
      if (k % 3 !== 1) return;
      const tangent = a * 180 / Math.PI + dir * 90; // growth direction
      for (const side of [-1, 1]) {
        const lean = tangent + side * (28 + r() * 22);
        const s = 0.85 + r() * 0.45;
        g += `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(lean)})">
          <path d="${leaf(s)}" fill="currentColor" fill-opacity=".14" stroke-width=".85"/>
          <path d="M1 0H${f1(12 * s)}" stroke-width=".5"/></g>`;
      }
      if (r() < 0.35) { // berry on a tiny stalk
        const o = tangent + (r() < 0.5 ? -60 : 60);
        const rad = o * Math.PI / 180, bx = p[0] + 7 * Math.cos(rad), by = p[1] + 7 * Math.sin(rad);
        g += `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(bx)} ${f1(by)}" stroke-width=".6"/><circle cx="${f1(bx)}" cy="${f1(by)}" r="1.6" fill="currentColor"/>`;
      }
    });
  };
  vine(1); vine(-1);
  // open five-petal flowers set into the wreath
  for (const deg of [282, 2, 58, 98, 176, 236]) {
    const a = deg * Math.PI / 180, x = C + R * Math.cos(a), y = C + R * Math.sin(a);
    const rot = r() * 72, s = deg === 98 || deg === 282 ? 1.15 : 0.9;
    let p = "";
    for (let k = 0; k < 5; k++) p += `<path transform="rotate(${f1(rot + k * 72)}) scale(${s})" d="M0 -1.5C-3.6 -3 -5.2 -7.5 -2.6 -9.6C-1.3 -10.6 0 -9.8 0 -8.8C0 -9.8 1.3 -10.6 2.6 -9.6C5.2 -7.5 3.6 -3 0 -1.5Z"/>`;
    g += `<g transform="translate(${f1(x)} ${f1(y)})"><g fill="#0000" stroke-width=".85" class="petals">${p}</g>
      <circle r="${f1(2.2 * s)}" fill="none" stroke-width=".8"/><circle r=".9" fill="currentColor"/></g>`;
  }
  return `<svg viewBox="0 0 200 200"><g stroke="currentColor" fill="none" stroke-linecap="round">${g}</g>
    <text x="90" y="104" text-anchor="middle" font-family="'Noto Serif Display', serif" font-weight="200" font-size="70" fill="currentColor">${CONFIG.initials[0]}</text>
    <text x="110" y="150" text-anchor="middle" font-family="'Pinyon Script', cursive" font-size="78" fill="currentColor">${CONFIG.initials[1]}</text>
  </svg>`;
}
$$(".monogram").forEach((m) => (m.innerHTML = monogramSVG()));

/* ---------- Wax seal: lit relief in gold wax ---------- */
function sealSVG() {
  // smooth oval outline
  const d = "M2 75a59 73 0 1 0 118 0a59 73 0 1 0 -118 0Z";
  const petalD = "M0 -3C-8.5 -4 -12 -10.5 -9 -15.5C-6.5 -19.5 -2.2 -18.6 0 -16.6C2.2 -18.6 6.5 -19.5 9 -15.5C12 -10.5 8.5 -4 0 -3Z";
  const petals = (attrs = "") => [0, 72, 144, 216, 288].map((rot) => `<path transform="translate(49 61) rotate(${rot})" d="${petalD}"${attrs}/>`).join("");
  return `<svg viewBox="-6 -6 134 162" aria-hidden="true">
    <defs>
      <radialGradient id="waxBody" cx=".36" cy=".28" r=".85">
        <stop offset="0" stop-color="#f6e3a4"/><stop offset=".45" stop-color="#d8b25c"/><stop offset=".8" stop-color="#b48c3a"/><stop offset="1" stop-color="#8a6624"/>
      </radialGradient>
      <radialGradient id="waxRecess" cx=".42" cy=".36" r=".75">
        <stop offset="0" stop-color="#ecd088"/><stop offset=".7" stop-color="#cfa752"/><stop offset="1" stop-color="#ab8436"/>
      </radialGradient>
      <filter id="sealRelief" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="b"/>
        <feDiffuseLighting in="b" surfaceScale="3.4" diffuseConstant="1.2" lighting-color="#d8b462" result="d"><feDistantLight azimuth="225" elevation="48"/></feDiffuseLighting>
        <feSpecularLighting in="b" surfaceScale="3.4" specularConstant=".42" specularExponent="14" lighting-color="#fff3cc" result="s"><feDistantLight azimuth="225" elevation="48"/></feSpecularLighting>
        <feComposite in="s" in2="d" operator="arithmetic" k2="1" k3="1" result="ds"/>
        <feComposite in="ds" in2="SourceAlpha" operator="in"/>
      </filter>
      <filter id="sealSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
      <filter id="waxGrain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="9"/>
        <feColorMatrix values="0 0 0 0 .45 0 0 0 0 .34 0 0 0 0 .12 0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/>
      </filter>
      <clipPath id="recessClip"><ellipse cx="61" cy="75" rx="43" ry="57"/></clipPath>
    </defs>
    <path d="${d}" transform="translate(2 6)" fill="#3c2a0e" opacity=".38" filter="url(#sealSoft)"/>
    <path d="${d}" fill="url(#waxBody)"/>
    <path d="${d}" fill="#fff" filter="url(#waxGrain)"/>
    <g filter="url(#sealRelief)"><path fill-rule="evenodd" fill="#fff" d="${d} M61 18 a43 57 0 1 0 0.01 0Z"/></g>
    <ellipse cx="61" cy="75" rx="43" ry="57" fill="url(#waxRecess)"/>
    <g clip-path="url(#recessClip)"><ellipse cx="62.5" cy="77" rx="43" ry="57" fill="none" stroke="#5c4012" stroke-opacity=".22" stroke-width="4" filter="url(#sealSoft)"/></g>
    <g filter="url(#sealRelief)"><ellipse cx="61" cy="75" rx="38.5" ry="52.5" fill="none" stroke="#fff" stroke-width="1"/></g>
    <g transform="translate(61 75) scale(1.14) translate(-58 -80)">
    <g filter="url(#sealRelief)">
      <path d="M57 128C58 116 56 104 58 92C59 84 57 78 52 72" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M58 92C62 82 66 72 67 58" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M58.5 86C66 80 72 74 76 68" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M57 104C48 101 39 101 33 94C41 89 52 93 57 101Z" fill="#fff"/>
      <path d="M58.5 100C64 93 74 90 82 92C78 99 68 104 58.5 102Z" fill="#fff"/>
      <path d="M58 115C54 112 49 112 46 115C50 118 55 118 58 116Z" fill="#fff"/>
      <g fill="#fff">${petals()}</g>
      <circle cx="49" cy="61" r="6" fill="#fff"/>
      <path d="M67 58C62 55 61 46 66 37C71 45 72 53 67 58Z" fill="#fff"/>
      <path d="M67 58C63 58 60 54 61 50M67 58C71 58 73 54 72 50" fill="none" stroke="#fff" stroke-width="1.6"/>
      <path d="M76 68C71 65 70 57 74 49C80 56 81 63 76 68Z" fill="#fff"/>
      <path d="M76 68C72 68 70 64 71 61M76 68C80 67 82 64 81 60" fill="none" stroke="#fff" stroke-width="1.5"/>
    </g>
    <g fill="none" stroke="#6e4f1a" stroke-opacity=".5" stroke-width=".65" stroke-linecap="round">
      <path d="M38 96C45 97 51 99 56 102"/><path d="M60 100C66 97 72 95 78 94"/>
      <circle cx="49" cy="61" r="3"/><circle cx="49" cy="61" r="6"/>
      ${petals()}
      <path d="M67 56C65 51 65 45 66 40M76 66C74 61 74 56 75 51M36 95C44 98 50 100 56 102M60 100C66 96 73 94 80 93"/>
      <path d="M49 44V53M60 57L54 59M56 72L52 66M42 72L46 66M38 57L44 59M44.5 46.5L47 53M54 47L51 53M60 64L54.5 62M38 64L43.5 62"/>
    </g>
    <g fill="#7d5a22" fill-opacity=".5"><circle cx="48" cy="60" r=".8"/><circle cx="50.5" cy="61.5" r=".8"/><circle cx="48.6" cy="63" r=".8"/></g>
    </g>
  </svg>`;
}
$("#openBtn").innerHTML = sealSVG();

/* ---------- Calendar + countdown ---------- */
(function calendar() {
  const d = new Date(CONFIG.date);
  const months = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
  $("#calHead").textContent = `${months[d.getMonth()]} · ${d.getFullYear()}`;
  let html = ["S", "M", "T", "W", "T", "F", "S"].map((x) => `<span class="dow">${x}</span>`).join("");
  const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay();
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  html += "<span></span>".repeat(first);
  // hand-drawn heart: one stroke, start and end crossing at the top-left lobe
  const heart = `<svg viewBox="0 0 40 36"><path d="M23 10.5C20 3 9.5 1.8 6.2 8.2C3 14.5 9.5 21.5 20.5 32.5C30.5 22.5 37.5 14.5 34.5 7.5C31.5 1.2 22.5 2 19.6 9.4C19 11 18.8 12.6 19.4 14" fill="none" stroke="#c8202f" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  for (let i = 1; i <= days; i++) html += `<span class="day${i === d.getDate() ? " hit" : ""}">${i}${i === d.getDate() ? heart : ""}</span>`;
  $("#calGrid").innerHTML = html;

  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    let s = Math.max(0, Math.floor((d - Date.now()) / 1000));
    const D = Math.floor(s / 86400); s -= D * 86400;
    const H = Math.floor(s / 3600); s -= H * 3600;
    const M = Math.floor(s / 60); s -= M * 60;
    $("#cdD").textContent = D; $("#cdH").textContent = pad(H);
    $("#cdM").textContent = pad(M); $("#cdS").textContent = pad(s);
  };
  tick();
  setInterval(tick, 1000);
})();

/* ---------- Timeline: line-art icons + metallic hearts ---------- */
const ICONS = {
  arrival: `<rect x="11" y="3" width="15" height="27" rx="2.5"/><rect x="13" y="6.5" width="11" height="18" rx=".6"/>
    <path d="M15.5 23V13.5l3-2.5 3 2.5V23"/><path d="M14.7 16h1.6M20.7 16h1.6M14.7 19h1.6M20.7 19h1.6M17.5 23v-3h2v3"/><circle cx="18.5" cy="27.3" r=".8"/>
    <path d="M25.8 15.5c3.4.6 5.6 2.8 6.6 6l2.2 7.4c.9 3.2-.6 6.3-3.6 7.8L26.5 39"/>
    <path d="M26 20c-2.4 0-2.4 3 0 3M26 24c-2.4 0-2.4 3 0 3M26 28c-2.4 0-2.4 3 0 3"/>
    <path d="M19.5 38.5c-3-1.2-5-3.2-6-6.2l-1-3.6c-.4-1.5 1.4-2.4 2.3-1.1l2.2 3"/>`,
  rings: `<g transform="rotate(-20 14 23)"><ellipse cx="14" cy="23" rx="10.5" ry="7.6"/><ellipse cx="14" cy="23" rx="8.2" ry="5.4"/></g>
    <g transform="rotate(16 26 21)"><ellipse cx="26" cy="21" rx="10.5" ry="7.6"/><ellipse cx="26" cy="21" rx="8.2" ry="5.4"/></g>
    <path d="M26.6 26.2c-1-1.1-2.6-.2-1.8 1l1.8 1.6 1.8-1.6c.8-1.2-.8-2.1-1.8-1z" fill="currentColor"/>
    <path d="M7 15.5l1.6-1.4M4.6 19.4l-1.6-.5M33 12.5l1.7-1.2"/>`,
  camera: `<rect x="4.5" y="12" width="31" height="20.5" rx="3"/><path d="M13.5 12l2-4.2h9L26.5 12"/>
    <circle cx="20" cy="22.3" r="6.6"/><circle cx="20" cy="22.3" r="4"/><rect x="28.4" y="15" width="4.2" height="2.6" rx=".6"/><path d="M7.5 15.8h3"/>`,
  dinner: `<circle cx="20" cy="21" r="11.5"/><circle cx="20" cy="21" r="8"/>
    <path d="M6.2 5.5v5.7c0 2 1.4 3.2 3 3.2s3-1.2 3-3.2V5.5M9.2 5.5v6.2" fill="none"/>
    <path d="M10 14.3L31.5 36.2l1.6-1.6L11.8 12.6" fill="#fff"/>
    <path d="M34.2 4.6c-3.6 1.6-7.2 6.5-8.6 10.6l2.4 2.4L8.4 36.6l-1.6-1.6L26 15.8" fill="#fff"/>`,
  music: `<g fill="currentColor" stroke="none"><ellipse cx="9" cy="17.5" rx="3" ry="2.2" transform="rotate(-22 9 17.5)"/>
    <ellipse cx="22.5" cy="20.5" rx="3" ry="2.2" transform="rotate(-22 22.5 20.5)"/><ellipse cx="31.5" cy="17.5" rx="3" ry="2.2" transform="rotate(-22 31.5 17.5)"/>
    <ellipse cx="12" cy="34" rx="3" ry="2.2" transform="rotate(-22 12 34)"/></g>
    <path d="M11.6 16.6V6.5c2.2 1 4.4 2.3 4.2 5.6"/><path d="M25.1 19.6V10.4l9-3v9.2"/><path d="M25.1 10.4l9-3" stroke-width="2.4"/>
    <path d="M14.6 33.1V23c2.2 1 4.4 2.3 4.2 5.6"/>`,
  cake: `<path d="M6 35.5h28"/><path d="M8.5 35.5v-8.5h23v8.5"/><path d="M11.5 27v-7h17v7"/><path d="M14.5 20v-6h11v6"/>
    <path d="M8.5 29q2.9 2.2 5.75 0t5.75 0 5.75 0 5.75 0M11.5 22q2.8 2 5.65 0t5.65 0 5.7 0M14.5 15.8q2.75 1.8 5.5 0t5.5 0"/>
    <circle cx="20" cy="10.6" r="1.7"/><path d="M18.2 11.4c-1.6-.9-1.7-3.1-.1-3.6M21.8 11.4c1.6-.9 1.7-3.1.1-3.6"/>
    <g fill="currentColor" stroke="none"><circle cx="12" cy="32.5" r=".6"/><circle cx="16" cy="32.5" r=".6"/><circle cx="20" cy="32.5" r=".6"/><circle cx="24" cy="32.5" r=".6"/><circle cx="28" cy="32.5" r=".6"/></g>`,
  car: `<path d="M3.5 29v-4.2c0-2 1.6-3.2 3.6-3.6l3.2-.6c1.6-4.2 4.8-6.4 9.2-6.4s7.6 2.2 9.2 6.4l3.2.6c2 .4 3.6 1.6 3.6 3.6V29z"/>
    <path d="M13.3 21.1c1.1-2.8 3.3-4.3 6.2-4.3v4.3zM21 16.8c3 0 5.1 1.5 6.2 4.3H21z"/>
    <circle cx="10.5" cy="29.3" r="3.6" fill="#fff"/><circle cx="10.5" cy="29.3" r="1.2"/><circle cx="29.5" cy="29.3" r="3.6" fill="#fff"/><circle cx="29.5" cy="29.3" r="1.2"/>
    <path d="M20.3 25c-.8-.9-2.1-.2-1.5.8l1.5 1.3 1.5-1.3c.6-1-.7-1.7-1.5-.8z" fill="currentColor"/>
    <g fill="#fff"><circle cx="15.5" cy="13.4" r="1.7"/><circle cx="18.5" cy="12" r="1.9"/><circle cx="21.7" cy="12.2" r="1.7"/><circle cx="24.6" cy="13.3" r="1.6"/><circle cx="20.2" cy="14.4" r="1.4"/></g>
    <path d="M36.6 25.5c2 .8 2.8 2.6 2.4 4.4M36.4 27.2c1.4 1.4 1.4 3.2.6 4.6"/>`,
};
const HEART = `<svg class="heart" viewBox="0 0 24 22" aria-hidden="true">
  <path d="M12 19.6C5 14.6 2.4 11.2 2.4 7.8 2.4 5 4.5 3 7 3c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 2.5 0 4.6 2 4.6 4.8 0 3.4-2.6 6.8-9.6 11.8z" fill="#fbfaf6" stroke="url(#heartMetal)" stroke-width="2.7" stroke-linejoin="round"/>
  <path d="M5.4 6.6C6 5.3 7.4 4.7 8.7 5" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round"/></svg>`;
$("#timeline").innerHTML = CONFIG.timeline
  .map((t) => `<li data-reveal>${HEART}<svg class="icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round">${ICONS[t.icon] || ""}</svg><div><span class="time">${t.time}</span><span class="what">${t.label}</span></div></li>`)
  .join("");


/* ---------- Letter animations ----------
   data-letters          random-order blur-in (script lines, hero)
   data-letters="ltr"    left-to-right type-in (headings, as in the reference)
   data-letters="drop"   left-to-right drop-in (PLEASE RSVP) */
let seedCounter = 1;
function splitLetters(el) {
  const mode = el.dataset.letters || "blur";
  el.classList.add(`fx-${mode}`);
  const r = rng(seedCounter++ * 97);
  const total = el.textContent.replace(/\s/g, "").length;
  const spread = Math.min(2.6, 0.5 + total * 0.012);
  const step = mode === "drop" ? 0.085 : 0.065;
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((word) => {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(word)); return; }
          const w = document.createElement("span");
          w.className = "ltr-w";
          for (const ch of word) {
            const s = document.createElement("span");
            s.className = "ltr";
            s.textContent = ch;
            const delay = mode === "blur" ? r() * spread : i * step;
            s.style.setProperty("--d", `${delay.toFixed(3)}s`);
            i++;
            w.appendChild(s);
          }
          frag.appendChild(w);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1 && child.tagName !== "BR") {
        walk(child);
      }
    });
  };
  walk(el);
}
$$("[data-letters]").forEach(splitLetters);

/* ---------- Torn-paper photos ---------- */
let tornId = 0;
function tornEdge(n, x, base, amp, sign) {
  // big soft waves + mid ripples + small jags
  const v = n.big(x / 230) * 0.62 + n.mid(x / 55) * 0.26 + n.jag(x / 9) * 0.12;
  return base + sign * amp * (0.5 + 0.5 * v);
}
async function buildTorn(el) {
  const key = el.dataset.photoTorn;
  const seed = +el.dataset.seed || 1;
  // Full-width photos: keep the designed shape on phones, but never taller than ~70% of the screen.
  const ratio = Math.max(0.3, Math.min(+el.dataset.ratio || 0.6, (window.innerHeight * (+el.dataset.maxVh || 0.7)) / Math.max(1, window.innerWidth)));
  const W = 1000, H = Math.round(W * ratio);
  const amp = Math.max(28, H * 0.09);
  const nTop = { big: noise1D(seed), mid: noise1D(seed + 1), jag: noise1D(seed + 2) };
  const nBot = { big: noise1D(seed + 3), mid: noise1D(seed + 4), jag: noise1D(seed + 5) };
  const r = rng(seed * 7);
  // torn outline as a percentage polygon (plain CSS clip-path renders the same in every browser)
  const pts = [];
  const pct = (x, y) => `${f1((x / W) * 100)}% ${f1((y / H) * 100)}%`;
  const overlap = "overlapTop" in el.dataset;
  for (let x = 0; x <= W; x += 3) pts.push(pct(x, tornEdge(nTop, x, 2, amp, 1) + (r() - 0.5) * 3));
  for (let x = W; x >= 0; x -= 3) pts.push(pct(x, tornEdge(nBot, x, H - 2, amp, -1) + (r() - 0.5) * 3));
  // Tuck the torn top edge up into the section above, so no gap shows between them
  if (overlap) {
    // Tuck the torn top into the section above, and give that section room so its text stays clear
    const px = ((amp + 4) / W) * el.offsetWidth;
    el.style.marginTop = `-${px.toFixed(1)}px`;
    const prev = el.closest("section, footer")?.previousElementSibling;
    if (prev) prev.style.paddingBottom = `${Math.round(60 + px)}px`;
  }
  const src = await resolvePhoto(key);
  el.innerHTML = `<div class="torn-clip" style="aspect-ratio:${W} / ${H};clip-path:polygon(${pts.join(",")})"><img src="${src}" alt=""></div>`;
}
$$("[data-photo-torn]").forEach(buildTorn);
let tornW = window.innerWidth, tornT;
window.addEventListener("resize", () => {
  clearTimeout(tornT);
  tornT = setTimeout(() => {
    if (Math.abs(window.innerWidth - tornW) < 40) return;
    tornW = window.innerWidth;
    $$("[data-photo-torn]").forEach(buildTorn);
  }, 200);
});

/* ---------- Notched double frames ---------- */
function notchPath(w, h, o, r) {
  return `M${o + r} ${o}H${w - o - r}A${r} ${r} 0 0 0 ${w - o} ${o + r}V${h - o - r}A${r} ${r} 0 0 0 ${w - o - r} ${h - o}H${o + r}A${r} ${r} 0 0 0 ${o} ${h - o - r}V${o + r}A${r} ${r} 0 0 0 ${o + r} ${o}Z`;
}
function drawFrame(el) {
  const w = el.offsetWidth, h = el.offsetHeight;
  if (!w || !h) return;
  let svg = el.querySelector(":scope > .frame-svg");
  if (!svg) {
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "frame-svg");
    svg.setAttribute("aria-hidden", "true");
    el.prepend(svg);
  }
  const big = h > 120;
  const light = el.classList.contains("light");
  const col = light ? "#ffffff" : big ? "#d9d4ca" : "#3a3835";
  const r = big ? 24 : 5;
  const gap = big ? 7 : 2.5;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.innerHTML = `<path d="${notchPath(w, h, 1, r)}" fill="none" stroke="${col}" stroke-width="${big ? 2.4 : 1}"/>
    <path d="${notchPath(w, h, 1 + gap, r - gap / 2)}" fill="none" stroke="${col}" stroke-width="${big ? 1.3 : 0.7}"/>`;
}
const frameRO = new ResizeObserver((entries) => entries.forEach((e) => drawFrame(e.target)));
$$("[data-frame]").forEach((el) => frameRO.observe(el));

/* ---------- Scroll reveals ---------- */
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }),
  { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
);
function armReveals() {
  $$("[data-reveal], [data-letters]").filter((el) => !el.closest(".hero")).forEach((el) => io.observe(el));
}

/* ---------- Envelope: the couple's lace flap, lace pocket and wax seal ---------- */
const env = $("#envelope");
const flapImg = $(".flap-img");
// Flap artwork is 1672 x 941; the lace V-tip sits at (837, 770).
const FLAP = { w: 1672, tipX: 837, tipY: 770, lift: 16 };

function layoutEnvelope() {
  // Use the envelope's own size: on PCs the scrollbar takes ~15px, so window.innerWidth is wider
  // than the envelope and the seal sat off the lace tip
  const W = env.clientWidth || window.innerWidth, H = env.clientHeight || window.innerHeight;
  // Tip target: ~59% down on tall screens, up to ~68% on wide ones (continuous, no breakpoint jump).
  const aspect = W / H;
  const tipFrac = Math.min(0.68, Math.max(0.59, 0.59 + (aspect - 0.6) * 0.09));
  // Natural scale fills the width; if that would push the tip too low (short, wide windows),
  // keep the tip height and stretch the lace sideways instead.
  let sy = Math.max(W / FLAP.w, (H * 0.59) / FLAP.tipY);
  sy = Math.min(sy, (H * tipFrac) / FLAP.tipY);
  const sx = Math.max(W / FLAP.w, sy);
  const tipY = FLAP.tipY * sy;
  flapImg.style.width = `${FLAP.w * sx}px`;
  flapImg.style.height = `${941 * sy}px`;
  flapImg.style.left = `${W / 2 - FLAP.tipX * sx}px`;
  flapImg.style.top = "0px";

  // Pocket: its top edge is cut in the same V as the flap's lace edge, so the two pieces fit together.
  // Edge lines measured from the flap artwork (image px), raised slightly so the cut tucks under the scallops.
  const left = W / 2 - FLAP.tipX * sx;
  const lineL = (ix) => 0.8701 * ix + 13.2 - FLAP.lift;
  const lineR = (ix) => -0.9008 * ix + 1506 - FLAP.lift;
  const ixTip = (1506 - 13.2) / (0.8701 + 0.9008);
  const toX = (ix) => left + ix * sx, toY = (iy) => iy * sy;
  const yL = toY(lineL((0 - left) / sx)), yR = toY(lineR((W - left) / sx));
  env.style.setProperty("--pocket-clip",
    `polygon(0 ${yL}px, ${toX(ixTip)}px ${toY(lineL(ixTip))}px, ${W}px ${yR}px, 100% 100%, 0 100%)`);

  // Seal scales with the tip height and width.
  const sealW = Math.round(Math.max(84, Math.min(165, tipY * 0.27, W * 0.34)));
  env.style.setProperty("--tip-y", `${tipY}px`);
  env.style.setProperty("--seal-w", `${sealW}px`);
  $(".open-hint").style.top = `${tipY + (sealW * 162 / 134) / 2 + Math.max(14, tipY * 0.05)}px`;

  // Text: size from the space inside the flap, then shrink until it fits above the lace edge.
  const ft = $(".flap-text"), names = $(".env-names"), tag = $(".tagline");
  ft.style.top = `${tipY * 0.13}px`;
  let k = Math.min(1.25, W / 360, tipY / 480);
  for (let i = 0; i < 12; i++) {
    tag.style.fontSize = `${Math.max(16, 31 * k)}px`;
    names.style.fontSize = `${Math.max(26, 62 * k)}px`;
    names.style.marginTop = `${tipY * 0.07}px`;
    const r = ft.getBoundingClientRect();
    const widest = Math.max(names.scrollWidth, tag.scrollWidth);
    if (r.bottom <= tipY * 0.8 && widest <= W - 24) break;
    k *= 0.92;
  }
}
// "TAP" on touch screens, "CLICK" with a mouse
$(".open-hint").textContent = matchMedia("(hover: none) and (pointer: coarse)").matches ? "TAP TO OPEN" : "CLICK TO OPEN";
layoutEnvelope();
// Reveal once fonts are in (so the names don't re-size after showing), but never wait more than 0.8s
Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 800))])
  .then(() => { if (!env.classList.contains("open")) layoutEnvelope(); requestAnimationFrame(() => env.classList.add("ready")); });
let resizeT;
window.addEventListener("resize", () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => { if (!env.classList.contains("open")) layoutEnvelope(); }, 60);
});
document.fonts && document.fonts.ready.then(() => { if (!env.classList.contains("open")) layoutEnvelope(); });

/* ---------- Music ---------- */
const audio = $("#audio");
const fab = $("#musicFab");
let audioMissing = false;
audio.src = CONFIG.music;
audio.addEventListener("error", () => {
  audioMissing = true;
  console.warn(`Music file not found: ${CONFIG.music} — add your song there.`);
  setPlaying(false);
});
function setPlaying(on) {
  fab.classList.toggle("paused", !on);
  fab.setAttribute("aria-label", on ? "Pause music" : "Play music");
}
function playMusic() {
  if (audioMissing) return setPlaying(false);
  audio.play().then(() => { setPlaying(true); fab.classList.add("show"); }).catch(() => setPlaying(false));
}
function toggleMusic() {
  if (audio.paused) playMusic();
  else { audio.pause(); setPlaying(false); }
}
fab.addEventListener("click", toggleMusic);
// Pause when the guest switches app/tab or locks the phone; resume when they come back
let resumeOnReturn = false;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    resumeOnReturn = !audio.paused;
    if (resumeOnReturn) { audio.pause(); setPlaying(false); }
  } else if (resumeOnReturn) {
    resumeOnReturn = false;
    playMusic();
  }
});

/* ---------- WhatsApp contacts (numbers come from the server, not from this file) ---------- */
fetch("/api/contacts")
  .then((r) => (r.ok ? r.json() : []))
  .then((list) => {
    const box = $("#contacts");
    list.forEach((c) => {
      const line = document.createElement("p");
      line.textContent = `${c.name} ${c.display}`;
      box.appendChild(line);
    });
  })
  .catch(() => {});

/* ---------- RSVP ---------- */
$("#rsvpForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const msg = $("#formMsg");
  const btn = $(".submit", form);
  btn.disabled = true;
  try {
    if (CONFIG.rsvp.endpoint) {
      const data = new FormData(form);
      const response = data.get("attending") === "Joyfully accepts" ? "Accept" : "Decline";
      const res = await fetch(CONFIG.rsvp.endpoint, {
        method: "POST",
        body: new URLSearchParams({ name: String(data.get("name") || "").trim(), response }),
      });
      if (!res.ok) throw new Error(`RSVP failed: ${res.status}`);
    }
    msg.textContent = "Thank you! Your response has been received.";
    form.reset();
  } catch {
    msg.textContent = "Something went wrong — please message us on WhatsApp instead.";
  } finally {
    btn.disabled = false;
  }
});

/* ---------- Open the envelope ---------- */
function openEnvelope() {
  if (env.classList.contains("open")) return;
  window.scrollTo(0, 0);
  env.classList.add("open");
  playMusic();
  setTimeout(() => $$(".hero [data-letters]").forEach((el) => el.classList.add("in")), 750);
  setTimeout(() => {
    env.classList.add("gone");
    document.body.classList.remove("locked");
    armReveals();
  }, 1100);
}
$("#openBtn").addEventListener("click", openEnvelope);
env.addEventListener("click", (e) => { if (e.target.closest(".flap, .pocket")) openEnvelope(); });

/* ---------- Falling gold dust over the first photo ---------- */
(() => {
  const canvas = $(".gold-dust");
  if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  const hues = ["255,215,120", "255,228,160", "240,190,90", "255,240,200"];
  let W = 0, H = 0, dpr = 1, motes = [], running = false, visible = true, last = 0;
  const rand = (a, b) => a + Math.random() * (b - a);
  function mote(top) {
    const r = Math.random() < 0.12 ? rand(1.6, 2.6) : rand(0.5, 1.5);
    return { x: rand(0, W), y: top ? rand(-H, 0) : rand(0, H), r, vy: rand(10, 26) * (0.6 + r / 3), sway: rand(6, 18),
      ph: rand(0, 6.28), sp: rand(0.4, 1.1), tw: rand(1.5, 4), c: hues[(Math.random() * hues.length) | 0] };
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(360, Math.max(130, (W * H) / 3200)));
    while (motes.length < n) motes.push(mote(false));
    motes.length = n;
  }
  function frame(t) {
    if (!running) return;
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (const m of motes) {
      m.y += m.vy * dt; m.ph += m.sp * dt;
      if (m.y > H + 6) Object.assign(m, mote(true), { y: -6 });
      const x = m.x + Math.sin(m.ph) * m.sway;
      const a = 0.45 + 0.55 * Math.abs(Math.sin(t / 1000 * m.tw + m.ph));
      const g = ctx.createRadialGradient(x, m.y, 0, x, m.y, m.r * 3.2);
      g.addColorStop(0, `rgba(${m.c},${a})`); g.addColorStop(0.35, `rgba(${m.c},${a * 0.45})`); g.addColorStop(1, `rgba(${m.c},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, m.y, m.r * 3.2, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  function update() {
    const want = visible && !document.hidden;
    if (want && !running) { running = true; last = 0; requestAnimationFrame(frame); }
    else if (!want) running = false;
  }
  size();
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(canvas);
  document.addEventListener("visibilitychange", update);
  update();
})();
