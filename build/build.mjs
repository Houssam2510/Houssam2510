// Génère les images animées du profil : node build/build.mjs
// Polices et captures sont intégrées aux SVG, car GitHub n'y charge rien d'externe.
import fs from "node:fs";
const dir = new URL(".", import.meta.url).pathname;
const out = dir + "../assets/";
const b64 = (f) => fs.readFileSync(dir + f).toString("base64");
const img = (f) => `data:image/webp;base64,${b64("img/" + f)}`;
const pages = JSON.parse(fs.readFileSync(dir + "img/pages.json"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const projects = [
  { id: "tatami", name: "Tatami", band: "#a5211a", ink: "#ffffff", tags: "Next.js 16 · tRPC · PostgreSQL · Stripe",
    fr: ["le logiciel des clubs", "d'arts martiaux."], en: "software for martial arts clubs." },
  { id: "job-radar", name: "Job Radar", band: "#16171a", ink: "#ffffff", tags: "Node.js · Playwright · Telegram · Docker",
    fr: ["un radar à offres", "d'emploi."], en: "a radar for job postings." },
  { id: "rempart", name: "Rempart", band: "#4a34c0", ink: "#ffffff", tags: "Python · SAST · Terraform · MCP",
    fr: ["un scanner qui pense", "comme un attaquant."], en: "a scanner that thinks like an attacker." },
  { id: "carriv", name: "Carriv", band: "#f0d9c4", ink: "#2b1508", tags: "SvelteKit · MongoDB · OpenAI · Stripe",
    fr: ["des CV qu'on peut", "défendre."], en: "résumés you can defend." },
  { id: "sanade", name: "Sanade", band: "#1f5a40", ink: "#ffffff", tags: "Next.js 16 · Expo · tRPC · Prisma",
    fr: ["un outil qui compte", "le vrai temps."], en: "a tool that counts real time." },
];
const N = projects.length;
const STEP = 4; // secondes par projet
const T = N * STEP;

const face = (n, f) => `@font-face{font-family:${n};src:url(data:font/woff2;base64,${b64(f)}) format("woff2")}`;
const base = face("d", "d.woff2") + face("b", "b.woff2") + `.d{font-family:d,system-ui,sans-serif;letter-spacing:-.02em}.b{font-family:b,system-ui,sans-serif}`;
const still = `@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

/** La couleur du cadre et celle du texte passent ensemble d'un projet au suivant. */
const colours = (() => {
  let band = "", ink = "";
  projects.forEach((p, k) => {
    const prev = projects[(k + N - 1) % N], a = (k * 100) / N;
    band += `${a}%{fill:${prev.band}}${a + 3}%{fill:${p.band}}`;
    ink += `${a}%{color:${prev.ink}}${a + 3}%{color:${p.ink}}`;
  });
  return `@keyframes band{${band}100%{fill:${projects[N - 1].band}}}@keyframes ink{${ink}100%{color:${projects[N - 1].ink}}}`
    + `.band{fill:${projects[0].band};animation:band ${T}s linear infinite}.ink{color:${projects[0].ink};fill:currentColor;animation:ink ${T}s linear infinite}`;
})();
const delays = projects.map((_, k) => `.p${k}{animation-delay:${k ? (k - N) * STEP : 0}s}`).join("");
const cycle = `@keyframes say{0%{opacity:0;transform:translateY(12px)}3.5%,18%{opacity:1;transform:none}20%,100%{opacity:0;transform:translateY(-10px)}}`
  + `@keyframes come{0%{opacity:0;transform:translateX(46px)}4.5%,17.5%{opacity:1;transform:none}20%,100%{opacity:0;transform:translateX(-26px)}}`
  + `.say,.come{opacity:0;animation:say ${T}s cubic-bezier(.2,.75,.2,1) infinite}.come{animation-name:come}.say.p0,.come.p0{opacity:1}${delays}`;

/** Le nom : chaque lettre est un prisme (pleine, contour, pleine) qui fait un demi-tour. */
const adv = [0, 0.8641, 1.5541, 2.2781, 2.9, 3.5391, 4.275, 5.3811, 5.587, 6.4631, 7.187, 7.9111, 8.2081, 8.647];
function roll(size) {
  const r = size * 0.42;
  const frames = [0, 90, 180].map((offset, i) => {
    let s = "";
    for (let j = 0; j <= 16; j++) {
      const t = j / 16, e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      const a = ((e * 180 - offset) * Math.PI) / 180, c = Math.max(0, Math.cos(a));
      s += `${(t * 32).toFixed(1)}%{transform:translateY(${(-r * Math.sin(a)).toFixed(2)}px) scaleY(${c.toFixed(3)})}`;
    }
    const end = i === 2 ? "none" : "scaleY(0)";
    return `@keyframes f${i}{${s}100%{transform:${end}}}`;
  }).join("");
  const css = face("n", "n.woff2") + frames
    + `.n{font:${size}px n,system-ui,sans-serif}.n text{transform:scaleY(0)}.n .f0{transform:none;animation:f0 ${STEP}s linear infinite}.n .f1{animation:f1 ${STEP}s linear infinite;fill:none;stroke:currentColor;stroke-width:${(size * 0.026).toFixed(2)}}.n .f2{animation:f2 ${STEP}s linear infinite}`;
  const svg = [..."Houssam Nadir"].map((l, i) => l === " " ? "" :
    `<g transform="translate(${(adv[i] * size).toFixed(1)} 0)">${[0, 1, 2].map((f) => `<text class="f${f}" y="${(size * 0.36).toFixed(1)}" style="animation-delay:${i * 45}ms">${l}</text>`).join("")}</g>`).join("");
  return { css, svg };
}

function hero(narrow) {
  const [w, h] = narrow ? [400, 520] : [880, 400];
  const size = narrow ? 35 : 46, x = narrow ? 24 : 44;
  const n = roll(size);
  const fs1 = narrow ? 25 : 31, lh = narrow ? 32 : 39, y0 = narrow ? 118 : 158;
  const say = projects.map((p, k) => `<g class="say p${k}" fill="${p.ink}"><text class="d" font-size="${fs1}" x="${x}">`
    + [`construit ${p.name},`, ...p.fr].map((l, i) => `<tspan x="${x}" y="${y0 + i * lh}">${esc(l)}</tspan>`).join("")
    + `</text><text class="b" font-size="${narrow ? 13.5 : 16}" x="${x}" y="${y0 + 2 * lh + 32}" opacity=".86">builds ${p.name}, ${esc(p.en)}</text></g>`).join("");
  const shots = projects.map((p, k) => `<image class="come p${k}" href="${img(p.id + "-tilt.webp")}" ${narrow ? 'x="14" y="222" width="372" height="263"' : 'x="426" y="38" width="462" height="327"'}/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Houssam Nadir construit Tatami, Job Radar, Rempart, Carriv et Sanade."><style>${base}${n.css}${colours}${cycle}${still}</style>`
    + `<clipPath id="c"><rect width="${w}" height="${h}" rx="16"/></clipPath><g clip-path="url(#c)"><rect class="band" width="${w}" height="${h}"/>${shots}`
    + `<g class="ink"><g class="n" transform="translate(${x} ${narrow ? 54 : 78})">${n.svg}</g>`
    + `<text class="b" font-size="${narrow ? 13 : 14.5}" x="${x}" y="${h - (narrow ? 20 : 40)}" opacity=".86">Polytechnique Montréal · houssam-nadir.me</text></g>${say}</g></svg>`;
}

/** Une bande par projet : sa couleur, son nom, sa vraie page qui défile de section en section. */
function band(p, narrow) {
  const [w, h] = narrow ? [400, 372] : [880, 312];
  const s = narrow ? { x: 24, y: 112, w: 352, h: 260 } : { x: 370, y: 36, w: 470, h: 276 };
  const { views, h: len } = pages[p.id];
  const V = views.length, H = len * s.w, max = H - s.h;
  const D = V * STEP, g = 22 / V;
  let k = "";
  views.forEach((v, i) => {
    const y = `transform:translateY(${-Math.min(max, v * s.w).toFixed(2)}px)`;
    k += `${((i * 100) / V + (i ? g : 0)).toFixed(2)}%{${y}}${(((i + 1) * 100) / V).toFixed(2)}%{${y}}`;
  });
  // Retour au début : un fondu, plutôt qu'une remontée de toute la page.
  const css = `${base}@keyframes tour{${k}}@keyframes fade{0%{opacity:0}2%,98%{opacity:1}100%{opacity:0}}.tour{animation:tour ${D}s cubic-bezier(.65,0,.2,1) infinite}.fade{animation:fade ${D}s linear infinite}${still}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${p.name}"><style>${css}</style>`
    + `<clipPath id="c"><rect width="${w}" height="${h}" rx="16"/></clipPath><clipPath id="s"><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h + 20}" rx="10"/></clipPath>`
    + `<g clip-path="url(#c)"><rect width="${w}" height="${h}" fill="${p.band}"/>`
    + `<g fill="${p.ink}"><text class="d" x="${narrow ? 24 : 40}" y="${narrow ? 58 : 82}" font-size="${narrow ? 34 : 42}">${p.name}</text>`
    + (narrow ? `<text class="b" x="24" y="86" font-size="14" opacity=".88">${p.tags}</text>`
      : p.tags.split(" · ").map((t, i) => `<text class="b" x="40" y="${194 + i * 25}" font-size="16" opacity=".88">${t}</text>`).join(""))
    + `</g><g clip-path="url(#s)"><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="${p.band}"/><g class="fade"><image class="tour" href="${img(p.id + "-page.webp")}" x="${s.x}" y="${s.y}" width="${s.w}" height="${H.toFixed(1)}" preserveAspectRatio="none"/></g></g></g></svg>`;
}

/** Les outils : ceux du projet en cours s'allument. */
const tools = {
  fr: { used: "Dans", groups: [
    ["Produit et backend", [["TypeScript strict", "Tatami Carriv Sanade"], ["Next.js, React", "Tatami Sanade"], ["SvelteKit", "Carriv"], ["Node.js, tRPC", "Tatami Job-Radar"], ["Python", "Rempart"], ["Expo, React Native", "Sanade"]]],
    ["Données et infrastructure", [["PostgreSQL, Prisma, RLS", "Tatami Sanade"], ["Docker, Caddy, Linux", "Tatami Job-Radar"], ["GitHub Actions", "Tatami Rempart"], ["Vercel, serverless", "Carriv"], ["MongoDB", "Carriv"]]],
    ["Sécurité", [["Analyse statique", "Rempart"], ["Posture cloud, Terraform", "Rempart"], ["Cryptographie appliquée", ""], ["Vie privée, Loi 25", "Tatami"], ["Webhooks signés", "Carriv Tatami"]]]] },
  en: { used: "In", groups: [
    ["Product and backend", [["Strict TypeScript", "Tatami Carriv Sanade"], ["Next.js, React", "Tatami Sanade"], ["SvelteKit", "Carriv"], ["Node.js, tRPC", "Tatami Job-Radar"], ["Python", "Rempart"], ["Expo, React Native", "Sanade"]]],
    ["Data and infrastructure", [["PostgreSQL, Prisma, RLS", "Tatami Sanade"], ["Docker, Caddy, Linux", "Tatami Job-Radar"], ["GitHub Actions", "Tatami Rempart"], ["Vercel, serverless", "Carriv"], ["MongoDB", "Carriv"]]],
    ["Security", [["Static analysis", "Rempart"], ["Cloud posture, Terraform", "Rempart"], ["Applied cryptography", ""], ["Privacy, Québec Law 25", "Tatami"], ["Signed webhooks", "Carriv Tatami"]]]] },
};
function toolSheet(lang, narrow) {
  const { used, groups } = tools[lang];
  const w = narrow ? 400 : 880, pad = narrow ? 24 : 40, lh = narrow ? 31 : 34, fs1 = narrow ? 18 : 19;
  let body = "", y = narrow ? 88 : 104;
  const top = y;
  let bottom = 0;
  const masks = new Set();
  groups.forEach(([title, items], g) => {
    const x = narrow ? pad : pad + [0, 252, 530][g];
    if (!narrow) y = top;
    body += `<text class="b" x="${x}" y="${y}" font-size="14" opacity=".86">${title}</text>`;
    items.forEach(([name, by], i) => {
      const yy = y + 34 + i * lh;
      const mask = projects.map((p) => (by.split(" ").includes(p.name.replace(" ", "-")) ? 1 : 0)).join("");
      masks.add(mask);
      body += `<text class="b o${mask}" x="${x}" y="${yy}" font-size="${fs1}">${name}</text>`;
      projects.forEach((p, k) => {
        if (by.split(" ").includes(p.name.replace(" ", "-"))) body += `<text class="d on p${k}" x="${x}" y="${yy}" font-size="${fs1}">${name}</text>`;
      });
    });
    y += 34 + items.length * lh + 26;
    bottom = Math.max(bottom, y);
  });
  const h = bottom - (narrow ? 24 : 18);
  // Le mot normal s'efface pendant que sa version en gras est allumée.
  const off = [...masks].map((m) => {
    const lit = [...m].map(Number);
    let k = "";
    lit.forEach((on, i) => {
      const a = (i * 100) / N, before = lit[(i + N - 1) % N];
      k += `${a}%{opacity:${before ? 0 : 0.72}}${a + 2}%{opacity:${on ? 0 : 0.72}}`;
    });
    return `@keyframes o${m}{${k}100%{opacity:${lit[N - 1] ? 0 : 0.72}}}.o${m}{opacity:${lit[0] ? 0 : 0.72};animation:o${m} ${T}s linear infinite}`;
  }).join("");
  const css = `${base}${colours}@keyframes on{0%,1%{opacity:0}3%,19.5%{opacity:1}20.5%,100%{opacity:0}}.on{opacity:0;animation:on ${T}s linear infinite}.on.p0{opacity:1}${delays}${off}${still}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${groups.map(([t, i]) => `${t} : ${i.map((x) => x[0]).join(", ")}`).join(". ")}"><style>${css}</style><rect class="band" width="${w}" height="${h}" rx="16"/><g class="ink">`
    + projects.map((p, k) => `<text class="d on p${k}" x="${pad}" y="${narrow ? 46 : 56}" font-size="${narrow ? 23 : 26}">${used} ${p.name}</text>`).join("") + body + `</g></svg>`;
}

for (const narrow of [false, true]) {
  const m = narrow ? "-m" : "";
  fs.writeFileSync(`${out}hero${m}.svg`, hero(narrow));
  for (const p of projects) fs.writeFileSync(`${out}${p.id}${m}.svg`, band(p, narrow));
  for (const l of ["fr", "en"]) fs.writeFileSync(`${out}tools-${l}${m}.svg`, toolSheet(l, narrow));
}
