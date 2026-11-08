// Builds the item 22.10 proposal mockups (track C) into
// mockups/proposals-22-10/. Static HTML in the site's tokens (docs/DESIGN.md).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });

// The ECB rates of the test fixture (tests/fixtures/ecb-eurofxref-daily.xml).
const RATE_DATE = "2 Oct 2026";
const PER_EUR = { EUR: 1, USD: 1.1225, GBP: 0.85033, CNY: 7.5259, JPY: 176.99 };
const SYMBOL = { EUR: "€", USD: "$", GBP: "£", CNY: "CN¥", JPY: "¥" };
const money = (n, c) =>
  `${SYMBOL[c]}${Number.isInteger(n) ? n.toLocaleString("en") : n.toFixed(2)}`;
const convert = (n, from, to) => Math.round((n / PER_EUR[from]) * PER_EUR[to]);

// Figures last recorded in docs/HANDOFF.md and docs/STATUS.md (4 Nov 2026).
const N = { robots: 479, ready: 36, software: 808, models: 79 };

const IMG = {
  arm: "../assets/c_arm.jpg",
  drone: "../assets/c_drone.jpg",
  humanoid: "../assets/c_humanoid.jpg",
  mini: "../assets/c_mini.jpg",
  dog: "../assets/c_quadruped.jpg",
  rover: "../assets/c_rover.jpg",
};

const CSS = `
@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(fonts/archivo-latin-standard-normal.woff2) format("woff2-variations");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(fonts/archivo-latin-ext-standard-normal.woff2) format("woff2-variations");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
:root{--bg:#FAF9F5;--card:#FFFFFF;--panel2:#F1F0EB;--chip:#EEEDE9;--line:#DAD8D1;--strong:#8F8C84;--ink:#0B0B0C;--ink2:#2B2D31;--muted:#55585F;--link:#1A5CC8;--accent:#1F6FEB;--band:#F3F2ED;--index:#D3DFF3;--stage:#EEEDE9;--sel:#E4ECFA}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{background:var(--bg);color:var(--ink);font-family:Archivo,system-ui,sans-serif;font-size:16px;line-height:1.55;font-variant-numeric:tabular-nums}
a{color:inherit;text-decoration:none}
ul,ol{list-style:none}
.wrap{max-width:1408px;margin:0 auto;padding:0 clamp(20px,4vw,56px)}
.proposal{background:#0B0B0C;color:#fff;font-size:13px;font-weight:600;padding:6px 0}
.proposal .wrap{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.proposal span{opacity:.75;font-weight:400}
header .row{display:flex;height:64px;align-items:center;gap:36px;border-bottom:2px solid var(--ink)}
.logo{display:flex;align-items:center;gap:6px;font-weight:800;font-stretch:125%;font-size:19px;letter-spacing:-.01em}
.beta{border:1px solid var(--strong);border-radius:2px;padding:2px 4px;font-size:12px;line-height:1;font-weight:700;color:var(--muted);font-stretch:100%}
nav.main{display:flex;gap:24px;font-size:15px;font-weight:600}
.right{margin-left:auto;display:flex;align-items:center;gap:12px;font-size:15px;font-weight:600}
.iconbtn{width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:2px}
.menubtn{display:none;min-height:44px;align-items:center;gap:6px;border:1px solid var(--strong);border-radius:2px;padding:0 12px;font-weight:700;font-size:15px}
@media (max-width:1099px){nav.main,.wide-only{display:none!important}.menubtn{display:inline-flex}.logo{font-size:16px;font-stretch:100%}header .row{gap:8px}.right{gap:4px}}
h1{font-size:clamp(32px,3.7vw,52px);line-height:1.05;font-weight:800;letter-spacing:-.03em;max-width:620px}
.lead{margin-top:16px;max-width:600px;font-size:clamp(17px,1.4vw,19px);color:var(--muted)}
.lead b{color:var(--ink);font-weight:600}
.hero{display:grid;gap:20px;padding-top:clamp(24px,3vw,44px);align-items:start}
@media(min-width:900px){.hero{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);column-gap:clamp(32px,4vw,64px)}}
.photos{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.photos figure{aspect-ratio:4/3;background:var(--stage);overflow:hidden}
.photos img,.ph img{width:100%;height:100%;object-fit:cover;display:block}
@media(max-width:899px){.photos{grid-template-columns:repeat(3,1fr);gap:8px}.photos figure:nth-child(n+4){display:none}}
.search{margin-top:20px;display:flex;max-width:600px;border:1px solid var(--strong);background:var(--card);border-radius:2px;min-height:52px;align-items:center}
.search input{flex:1;min-width:0;border:0;background:transparent;font:inherit;font-size:16px;padding:0 14px;min-height:50px;color:var(--ink)}
.search button{min-height:44px;margin:3px;padding:0 18px;background:var(--accent);color:#fff;border:0;border-radius:2px;font:inherit;font-weight:700}
.note{margin-top:12px;font-size:15px;max-width:600px}
.fig{font-weight:800;font-stretch:62%;font-variant-numeric:tabular-nums}
.sec{margin-top:clamp(40px,5vw,72px)}
.sechead{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:6px 24px;border-bottom:2px solid var(--ink);padding-bottom:10px}
.sechead h2{font-size:clamp(22px,2vw,26px);line-height:1.2;font-weight:800;letter-spacing:-.02em}
.aside{font-size:14px;font-weight:700;text-decoration:underline;text-underline-offset:4px;min-height:44px;display:inline-flex;align-items:center}
.steps{display:grid;border-top:2px solid var(--ink);margin-top:clamp(32px,3.4vw,48px)}
@media(min-width:640px){.steps{grid-template-columns:repeat(3,1fr);column-gap:32px}}
.steps li{display:grid;grid-template-columns:36px 1fr;gap:12px;border-bottom:1px solid var(--line);padding:16px 0}
.stepn{font-size:34px;line-height:.85;font-weight:800;color:var(--accent);font-stretch:62%}
.steps b{display:block;font-size:17px}
.steps p{font-size:15px;line-height:1.45;color:var(--muted);margin-top:3px}
.muted{color:var(--muted)}
.ul{text-decoration:underline;text-underline-offset:4px}
.pagehead{padding-top:clamp(20px,2.4vw,32px)}
.crumbs{font-size:14px;font-weight:500;color:var(--muted);min-height:44px;display:flex;align-items:center;gap:8px}
.crumbs b{color:var(--ink);font-weight:500}
.ph-title{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px 24px}
.ph-title h1{font-size:clamp(26px,2.4vw,32px);line-height:1.15;letter-spacing:-.025em}
.ph-title p{max-width:640px;font-size:15px;color:var(--muted)}
.h2{font-size:22px;font-weight:800}
.cards{margin-top:16px;display:grid;gap:12px}
@media(min-width:640px){.cards{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}}
.ccard{display:flex;flex-direction:column;gap:8px;border:1px solid var(--line);background:var(--card);padding:16px}
.ccard .t{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.ccard .t b{font-size:17px}
.ccard .t span{font-size:14px;color:var(--muted)}
.ccard p{font-size:14px;line-height:1.4;color:var(--muted)}
.ccard .go{margin-top:auto;padding-top:4px;font-size:14px;font-weight:600;color:var(--link)}
.ph{aspect-ratio:4/3;background:var(--stage);overflow:hidden}
.clamp2{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
footer{margin-top:56px;border-top:2px solid var(--ink);padding:20px 0 40px;font-size:14px;color:var(--muted)}
.robotcards{display:grid;gap:16px 20px;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:20px}
@media(min-width:900px){.robotcards{grid-template-columns:repeat(4,minmax(0,1fr))}}
.rc{border-top:2px solid var(--ink);display:flex;flex-direction:column;gap:6px}
.rc .ph{margin-top:0}
.rc .lic{font-size:12px;font-weight:600;color:var(--muted);margin-top:8px}
.rc b{font-size:16px;line-height:1.2}
.rc .ty{font-size:13px;color:var(--muted)}
.score{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600}
.bar{flex:1;height:4px;background:var(--line)}
.bar i{display:block;height:4px;background:var(--accent)}
.cost{display:flex;flex-direction:column;align-items:flex-start;border-top:1px solid var(--index);padding-top:6px;font-weight:700;font-size:16px}
.cost small{font-size:11px;font-weight:400;color:var(--muted);line-height:1.35}
select,.select{font:inherit;font-size:15px;font-weight:600;min-height:44px;border:1px solid var(--strong);border-radius:2px;background:var(--card);color:var(--ink);padding:0 32px 0 10px;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%230B0B0C' stroke-width='2'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center}
.field{display:flex;flex-direction:column;gap:6px;max-width:560px}
.field label{font-size:14px;font-weight:700}
.input{display:flex;align-items:center;gap:8px;border:1px solid var(--strong);background:var(--card);border-radius:2px;min-height:48px;padding:0 12px}
.input input{flex:1;border:0;background:transparent;font:inherit;font-size:16px;min-height:46px;color:var(--ink);outline:none}
.focus{outline:2px solid var(--accent);outline-offset:3px}
button,.select,select{white-space:nowrap}
mark{background:var(--sel);color:inherit;padding:0 1px}
`;

const searchIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/></svg>`;
const themeIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`;
const logoMark = `<svg width="32" height="32" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M14 40V12h12a7.5 7.5 0 0 1 0 15H14M23 27l10.5 13" stroke="#0B0B0C" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="39" width="15" height="4.5" rx="2.25" fill="#1F6FEB"/><circle cx="14" cy="12" r="3.8" fill="#FAF9F5" stroke="#1F6FEB" stroke-width="3"/><circle cx="23" cy="27" r="3.8" fill="#FAF9F5" stroke="#1F6FEB" stroke-width="3"/><circle cx="34.5" cy="41" r="2.8" fill="#1F6FEB"/></svg>`;

function header({ current = "", extra = "" } = {}) {
  const nav = ["Robots", "Software", "AI models", "Collections", "What can I build?"]
    .map((l) => `<a href="#"${l === current ? ' style="text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:8px"' : ""}>${l}</a>`)
    .join("");
  return `<header><div class="wrap"><div class="row">
<div class="logo">${logoMark}Robotheca <span class="beta">Beta</span></div>
<nav class="main">${nav}</nav>
<div class="right"><a class="wide-only" href="#">Import from GitHub</a><span class="iconbtn wide-only">${searchIcon}</span>${extra}<span class="iconbtn">${themeIcon}</span><span class="menubtn">Menu</span></div>
</div></div></header>`;
}

function page(id, title, body) {
  const [num, ...rest] = title.split(" · ");
  writeFileSync(
    path.join(OUT, `${id}.html`),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${CSS}</style></head><body>
<div class="proposal"><div class="wrap"><b>Proposal ${num}</b><span>${rest.join(" · ")} — mockup: images and counts are examples</span></div></div>
${body}</body></html>`,
  );
}

// ---------- 1. The numbers band on the home page ----------

function hero() {
  const pics = [IMG.arm, IMG.humanoid, IMG.dog, IMG.rover, IMG.mini, IMG.drone];
  return `<section class="hero">
<div><h1>Build your own robot. The plans are free.</h1>
<p class="lead"><b>${N.robots} open-source robots</b> you can actually build, shared by their creators: 3D files, code and parts lists, free to download. You print the parts, buy the rest and build it.</p>
<div class="search"><input value="" placeholder="Search robots, software and AI models" aria-label="Search"><button>Search</button></div>
<p class="note">Open source means the creator shares the plans for free. Robotheca doesn't sell robots.</p></div>
<div class="photos">${pics.map((p) => `<figure><img src="${p}" alt=""></figure>`).join("")}</div>
</section>`;
}
const steps = `<ol class="steps">
<li><span class="stepn">1</span><div><b>Pick a robot</b><p>Arms, rovers, robot dogs, drones and humanoids.</p></div></li>
<li><span class="stepn">2</span><div><b>Get the free files</b><p>3D files, code and the parts list, from the creator's own repository.</p></div></li>
<li><span class="stepn">3</span><div><b>Build it</b><p>Print the parts, order the rest from the list, follow the creator's guide.</p></div></li></ol>`;
const homeEnd = `<section class="sec"><div class="sechead"><h2>Ready to build</h2><a class="aside" href="#">See all ${N.ready}</a></div></section>`;

// 1A: one line on a band, right under the hero.
page(
  "1A-numbers-line",
  "1A · Numbers band: one line under the headline",
  `${header()}<main class="wrap">${hero()}
<div style="margin-top:28px;background:var(--band);border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:10px 16px">
<p style="display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 18px;font-size:15px">
<span class="muted" style="font-weight:600">In the library today</span>
<a href="#"><span class="fig" style="font-size:22px">${N.robots}</span> robots</a>
<a href="#"><span class="fig" style="font-size:22px">${N.ready}</span> ready to build</a>
<a href="#"><span class="fig" style="font-size:22px">${N.software}</span> software projects</a>
<a href="#"><span class="fig" style="font-size:22px">${N.models}</span> AI models</a>
<a href="#" class="ul" style="font-weight:700;margin-left:auto;min-height:44px;display:inline-flex;align-items:center">How we count</a></p></div>
${steps}${homeEnd}</main>`,
);

// 1B: ruled rows like the robot page's spec sheet, after the three steps.
const specRow = (label, value, sub, pct) => `<li style="display:grid;grid-template-columns:1fr auto;gap:4px 16px;align-items:baseline;border-bottom:1px solid var(--line);padding:12px 0">
<a href="#" style="font-size:16px;font-weight:700">${label}</a><span class="fig" style="font-size:30px;line-height:1">${value}</span>
<span class="muted" style="font-size:14px;grid-column:1/-1">${sub}</span>
${pct !== undefined ? `<span class="bar" style="grid-column:1/-1;margin-top:2px"><i style="width:${pct}%"></i></span>` : ""}</li>`;
page(
  "1B-numbers-rows",
  "1B · Numbers band: ruled rows, like the spec sheet",
  `${header()}<main class="wrap">${hero()}${steps}
<section class="sec"><div class="sechead"><h2>Robotheca in numbers</h2><a class="aside" href="#">How we count</a></div>
<ul style="display:grid;column-gap:40px" class="nrows">
${specRow("Robots", N.robots, "Every one with its files, licenses and parts list.")}
${specRow("Ready to build", N.ready, `${Math.round((N.ready / N.robots) * 100)}% of the robots: scored 80 or more, a license, a known cost and a photo of one built.`, (N.ready / N.robots) * 100)}
${specRow("Software projects", N.software, "The open software robots run on.")}
${specRow("AI models", N.models, "Models you can run on a robot you build.")}
</ul>
<p class="muted" style="font-size:14px;margin-top:10px">Measured today with the rules the site uses everywhere. Published every week, good or not.</p>
<style>@media(min-width:900px){.nrows{grid-template-columns:1fr 1fr}}</style></section>
${homeEnd}</main>`,
);

// 1C: a ruled table of four figures, across the page, above the steps.
const cell = (label, value, link) => `<li style="border-bottom:1px solid var(--line);padding:12px 16px 12px 0;display:flex;flex-direction:column;gap:2px">
<span class="muted" style="font-size:13px;font-weight:600">${label}</span><span class="fig" style="font-size:34px;line-height:1">${value}</span>
<a href="#" class="ul" style="font-size:14px;font-weight:600;min-height:32px;display:inline-flex;align-items:center">${link}</a></li>`;
page(
  "1C-numbers-table",
  "1C · Numbers band: a ruled table of four figures",
  `${header()}<main class="wrap">${hero()}
<ul class="ntable" style="margin-top:clamp(32px,3.4vw,48px);border-top:2px solid var(--ink);display:grid">
${cell("Robots", N.robots, "Explore them")}${cell("Ready to build", N.ready, "See which")}${cell("Software projects", N.software, "Software")}${cell("AI models", N.models, "AI models")}</ul>
<p class="muted" style="font-size:14px;margin-top:8px">Counted today with the site's own rules. <a class="ul" href="#">How we count</a></p>
<style>.ntable{grid-template-columns:repeat(2,1fr)}@media(min-width:900px){.ntable{grid-template-columns:repeat(4,1fr)}}</style>
${steps}${homeEnd}</main>`,
);

// ---------- 2. Photos on the collection cards (/collections) ----------

const COLLECTIONS = [
  ["Ready to build", N.ready, "Robots with a buildability of 80 or more, a license, a finished design, a known cost and a real photo of one built.", [IMG.arm, IMG.dog, IMG.rover]],
  ["Robots for beginners", 61, "Robots marked as suitable for a first build.", [IMG.mini, IMG.rover, IMG.arm]],
  ["Robots under €200", 54, "Robots whose stated cost is €200 or less. Other currencies are compared at the ECB reference rate.", [IMG.rover, IMG.mini, IMG.drone]],
  ["3D-printable robots", 212, "Robots whose build needs a 3D printer for their parts.", [IMG.humanoid, IMG.dog, IMG.arm]],
  ["Robots with a 3D model", 140, "Robots whose repository includes a URDF model of the robot.", [IMG.dog, IMG.humanoid, IMG.mini]],
  ["Robots that work with AI", 73, "Robots whose repository shows they work with AI: LeRobot, a trained model, vision, voice or a language model.", [IMG.drone, IMG.arm, IMG.humanoid]],
  ["Robots you may use commercially", 188, "Robots whose licenses allow commercial use.", [IMG.arm, IMG.mini, IMG.rover]],
  ["Competition robots", 22, "Robots built for a robotics competition.", [IMG.mini, IMG.drone, IMG.dog]],
];
const collectionsHead = (extra = "") => `${header({ current: "Collections" })}
<div class="wrap pagehead"><nav class="crumbs"><a href="#" class="ul" style="text-decoration:none">Explore</a> / <b>Collections</b></nav>
<div class="ph-title"><h1>Collections</h1><p>${N.robots} open-source robots, grouped by type and by what matters for a build.</p></div>${extra}</div>`;
const pictured = (n) => `Pictured: an example robot${n > 1 ? ` and ${n - 1} others` : ""}`;

// 2A: one photo on top of each card, like the home page's tiles.
page(
  "2A-photo-top",
  "2A · Collection cards: one photo on top",
  `${collectionsHead()}<main class="wrap" style="padding-top:32px">
<h2 class="h2">Collections</h2>
<ul style="margin-top:16px;display:grid;gap:28px 20px" class="g2a">
${COLLECTIONS.map(([t, n, d, imgs]) => `<li style="display:flex;flex-direction:column;border:1px solid var(--line);background:var(--card)">
<div class="ph"><img src="${imgs[0]}" alt=""></div>
<div style="padding:12px 14px 14px;display:flex;flex-direction:column;gap:6px;flex:1">
<span style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><b style="font-size:17px;line-height:1.2">${t}</b><span class="muted" style="font-size:14px">${n}</span></span>
<p class="muted clamp2" style="font-size:14px;line-height:1.4">${d}</p>
<span class="muted" style="font-size:12px;margin-top:auto">${pictured(n)}</span></div></li>`).join("")}
</ul><style>.g2a{grid-template-columns:repeat(2,minmax(0,1fr))}@media(min-width:900px){.g2a{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(max-width:480px){.g2a{gap:20px 12px}.g2a p{display:none}}</style></main>`,
);

// 2B: a small photo at the side of each card, text beside it.
page(
  "2B-photo-side",
  "2B · Collection cards: a small photo at the side",
  `${collectionsHead()}<main class="wrap" style="padding-top:32px">
<h2 class="h2">Collections</h2>
<ul style="margin-top:16px;display:grid;gap:12px" class="g2b">
${COLLECTIONS.map(([t, n, d, imgs]) => `<li style="display:grid;grid-template-columns:clamp(112px,28vw,160px) 1fr;gap:14px;border:1px solid var(--line);background:var(--card);padding:10px">
<div class="ph"><img src="${imgs[0]}" alt=""></div>
<div style="display:flex;flex-direction:column;gap:4px;min-width:0">
<span style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><b style="font-size:17px;line-height:1.2">${t}</b><span class="muted" style="font-size:14px">${n}</span></span>
<p class="muted clamp2" style="font-size:14px;line-height:1.4">${d}</p>
<span style="margin-top:auto;font-size:14px;font-weight:600;color:var(--link)">See the robots →</span></div></li>`).join("")}
</ul><style>@media(min-width:900px){.g2b{grid-template-columns:1fr 1fr}}</style></main>`,
);

// 2C: three small photos across the top of each card.
page(
  "2C-three-photos",
  "2C · Collection cards: three photos per card",
  `${collectionsHead()}<main class="wrap" style="padding-top:32px">
<h2 class="h2">Collections</h2>
<ul class="cards" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">
${COLLECTIONS.map(([t, n, d, imgs]) => `<li class="ccard" style="padding:0;gap:0">
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px;background:var(--line)">${imgs.map((i) => `<div class="ph"><img src="${i}" alt=""></div>`).join("")}</div>
<div style="padding:14px 16px 16px;display:flex;flex-direction:column;gap:8px;flex:1">
<span class="t" style="display:flex;justify-content:space-between;align-items:baseline;gap:12px"><b style="font-size:17px">${t}</b><span class="muted" style="font-size:14px">${n}</span></span>
<p>${d}</p><span class="go">See the robots →</span></div></li>`).join("")}
</ul></main>`,
);

// ---------- 3. A search box on Collections ----------

const textCards = (list, mark) => `<ul class="cards">${list
  .map(([t, n, d]) => {
    const title = mark ? t.replace(new RegExp(`(${mark})`, "i"), "<mark>$1</mark>") : t;
    return `<li class="ccard"><span class="t"><b>${title}</b><span>${n}</span></span><p>${d}</p><span class="go">See the robots →</span></li>`;
  })
  .join("")}</ul>`;
const TYPES = [
  ["Robot arms", 96, "Arms that pick, place and draw, from desk-sized to lab-grade."],
  ["Wheeled robots", 88, "Rovers, cars and robots on wheels or tracks."],
  ["Humanoids", 57, "Robots with a human shape: legs, arms, a head, or all three."],
];

// 3A: narrows the cards as you type (the page's own collections only).
page(
  "3A-filter-cards",
  "3A · Collections search: narrows the cards as you type",
  `${collectionsHead(`<div class="field" style="margin-top:20px"><label for="q">Find a collection</label>
<div class="input focus">${searchIcon}<input id="q" value="print"></div></div>`)}
<main class="wrap" style="padding-top:20px">
<p style="font-size:15px" role="status"><b>1 of 14</b> collections and types match “print”. <a href="#" class="ul" style="font-weight:600">Show all</a></p>
<section style="margin-top:20px"><h2 class="h2">Collections</h2>${textCards([COLLECTIONS[3]], "print")}</section>
<p class="muted" style="font-size:15px;margin-top:28px;border-top:1px solid var(--line);padding-top:12px">Looking for a robot rather than a collection? <a href="#" class="ul" style="color:var(--ink);font-weight:600">Search all robots for “print”</a></p>
</main>`,
);

// 3B: a search of every robot, sent to Explore (no script needed).
page(
  "3B-search-robots",
  "3B · Collections search: searches all robots, results in Explore",
  `${collectionsHead(`<form class="search" style="margin-top:20px;max-width:640px"><input value="" placeholder="Search ${N.robots} robots: “robot dog”, “under €100”, “SO-101”" aria-label="Search all robots"><button>Search</button></form>
<p class="muted" style="font-size:14px;margin-top:8px">Opens the results in Explore, with its filters.</p>`)}
<main class="wrap" style="padding-top:28px">
<section><h2 class="h2">Collections</h2>${textCards(COLLECTIONS.slice(0, 4))}</section></main>`,
);

// 3C: one box: narrows the cards as you type, Enter searches every robot.
page(
  "3C-both",
  "3C · Collections search: one box for both",
  `${collectionsHead(`<div class="field" style="margin-top:20px;max-width:640px"><label for="q">Search collections and robots</label>
<div class="search focus" style="margin-top:0;max-width:none"><input id="q" value="arm"><button>Search robots</button></div>
<p class="muted" style="font-size:14px">The cards below narrow as you type; Search robots opens Explore.</p></div>`)}
<main class="wrap" style="padding-top:20px">
<p style="font-size:15px;border:1px solid var(--line);background:var(--card);padding:10px 14px;display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center" role="status"><span><b>Robots</b> matching “arm”</span><a href="#" class="ul" style="font-weight:700;min-height:44px;display:inline-flex;align-items:center">See them in Explore →</a></p>
<section style="margin-top:24px"><h2 class="h2">Robot types</h2>${textCards([TYPES[0]], "arm")}</section>
<p class="muted" style="font-size:14px;margin-top:16px">No collection matches “arm”. <a href="#" class="ul" style="color:var(--ink);font-weight:600">Show all collections</a></p>
</main>`,
);

// ---------- 4. The currency picker ----------

const ROBOTS = [
  ["Six-axis desk arm", "Robot arm", 86, 972, "USD", IMG.arm],
  ["Small robot dog", "Quadruped", 82, 545.8, "EUR", IMG.dog],
  ["Tracked rover", "Wheeled", 91, 3200, "CNY", IMG.rover],
  ["Mini humanoid", "Humanoid", 80, 180, "GBP", IMG.mini],
];
function robotCards(to) {
  return `<ul class="robotcards">${ROBOTS.map(([name, type, score, amount, cur, img]) => {
    const approx = cur !== to ? `<small>≈ ${money(convert(amount, cur, to), to)} (ECB rate, ${RATE_DATE})</small>` : "";
    return `<li class="rc"><div class="ph"><img src="${img}" alt=""></div><span class="lic">Open source · free files</span>
<b>${name}</b><span class="ty">${type}</span>
<span class="score"><span class="bar"><i style="width:${score}%"></i></span>${score}</span>
<span class="cost">${money(amount, cur)}${approx}</span></li>`;
  }).join("")}</ul>`;
}
const exploreHead = (extra = "") => `<div class="wrap pagehead"><nav class="crumbs"><b>Explore</b></nav>
<div class="ph-title"><h1>Open-source robots</h1><p>${N.robots} robots you can build, with their files, licenses and parts lists.</p></div>${extra}</div>`;
const rateNote = (cur) => `≈ ${SYMBOL[cur]} values are approximate, converted at the ECB euro reference rate of ${RATE_DATE}. The creator's original price always comes first.`;

// 4A: in the rate note at the bottom of priced pages.
page(
  "4A-footer-note",
  "4A · Currency: in the rate note at the bottom of the page",
  `${header({ current: "Robots" })}${exploreHead()}<main class="wrap" style="padding-top:24px">
<p style="font-size:15px;border-bottom:2px solid var(--ink);padding-bottom:10px"><b>${N.robots}</b> robots · Sorted by buildability</p>
${robotCards("USD")}
<div style="margin-top:36px;border-top:1px solid var(--line);padding-top:14px;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;font-size:14px" class="muted">
<label for="cur" style="font-weight:700;color:var(--ink)">Show ≈ prices in</label>
<select id="cur" class="focus"><option>US dollar ($)</option></select>
<span style="flex-basis:100%">${rateNote("USD")} Your choice is kept in this browser only.</span></div>
</main><footer><div class="wrap">Legal notice · Contact · Built by Klajdi</div></footer>`,
);

// 4B: a button in the header, beside the theme switch (open here).
const MENU = [["EUR", "Euro"], ["USD", "US dollar"], ["GBP", "British pound"], ["CHF", "Swiss franc"], ["CNY", "Chinese yuan"], ["JPY", "Japanese yen"], ["KRW", "South Korean won"], ["INR", "Indian rupee"], ["CAD", "Canadian dollar"], ["AUD", "Australian dollar"]];
const menuList = (sel) => `<ul role="menu" style="display:flex;flex-direction:column">${MENU.map(([c, l]) => `<li><a href="#" role="menuitemradio" aria-checked="${c === sel}" style="display:flex;justify-content:space-between;gap:16px;min-height:44px;align-items:center;padding:0 12px;font-size:15px;${c === sel ? "background:var(--sel);font-weight:700" : "font-weight:500"}"><span>${l}</span><span class="muted">${c}</span></a></li>`).join("")}</ul>`;
page(
  "4B-header",
  "4B · Currency: a button in the header",
  `<div style="position:relative">${header({ current: "Robots", extra: `<span class="select focus wide-only" style="display:inline-flex;align-items:center;background-color:var(--card)">$ USD</span>` })}
<div class="curmenu" style="position:absolute;z-index:5;top:64px;right:max(clamp(20px,4vw,56px),calc((100vw - 1408px)/2 + 56px));width:280px;background:var(--card);border:1px solid var(--ink)">
<p class="phone-only" style="font-size:13px;padding:10px 12px 0" >Phones: inside the Menu</p><p style="font-size:13px;font-weight:700;padding:10px 12px 4px">Show ≈ prices in</p>${menuList("USD")}
<p class="muted" style="font-size:12px;padding:8px 12px 10px;border-top:1px solid var(--line)">ECB reference rates of ${RATE_DATE}. Prices stay as each creator states them; the ≈ figure is approximate. Kept in this browser only.</p></div></div>
${exploreHead()}<main class="wrap" style="padding-top:24px">
<p style="font-size:15px;border-bottom:2px solid var(--ink);padding-bottom:10px"><b>${N.robots}</b> robots · Sorted by buildability</p>
${robotCards("USD")}<p class="muted" style="font-size:13px;margin-top:28px">${rateNote("USD")}</p></main>
<style>@media(max-width:1099px){.right .select{padding:0 26px 0 8px;font-size:14px}.curmenu{right:20px!important;top:64px}}.phone-only{display:none}@media(max-width:1099px){.phone-only{display:block;color:var(--muted)}}</style>`,
);

// 4C: beside Sort in the catalogue toolbar (and the robot page's cost line).
page(
  "4C-toolbar",
  "4C · Currency: in the toolbar, beside Sort",
  `${header({ current: "Robots" })}${exploreHead()}<main class="wrap" style="padding-top:24px">
<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;border-bottom:2px solid var(--ink);padding-bottom:10px;font-size:15px">
<span><b>${N.robots}</b> robots</span>
<span style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
<label class="muted" for="sort" style="font-size:14px">Sort</label><select id="sort"><option>Buildability</option></select>
<label class="muted" for="cur" style="font-size:14px">≈ prices in</label><select id="cur" class="focus"><option>$ USD</option></select></span></div>
${robotCards("USD")}<p class="muted" style="font-size:13px;margin-top:28px">${rateNote("USD")}</p>
<div style="margin-top:36px;border-top:2px solid var(--ink);padding-top:12px;max-width:560px">
<p class="muted" style="font-size:13px;font-weight:600">And on a robot page, in the spec sheet:</p>
<p style="display:grid;grid-template-columns:150px 1fr;gap:12px;border-bottom:1px solid var(--line);padding:10px 0;font-size:15px"><span class="muted">Estimated cost</span><span><b>€545.80</b> <span class="muted" style="font-size:13px">approx. $613 (ECB rate, ${RATE_DATE}) · <a href="#" class="ul" style="color:var(--ink)">Change currency</a></span></span></p></div>
</main>`,
);
console.log("written");
