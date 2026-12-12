// The professional one-page version. Everything comes from the same data file as the 3D site.
import { PROFILE, SKILLS, PAPERS, PROJECT_GROUPS, EXPERIENCE, HONORS, BEYOND, CERT_GROUPS } from "../js/data.js?v=202612121421";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const CERTS = Object.fromEntries(CERT_GROUPS.flatMap((g) => g.items).map((c) => [c.id, c]));
const certUrl = (id) => `../assets/certificates/${id}.webp`;
const ext = (url, text, cls = "") => `<a href="${esc(url)}" target="_blank" rel="noopener"${cls ? ` class="${cls}"` : ""}>${text}</a>`;
const certLink = (id) => {
  const c = CERTS[id]; if (!c) return "";
  const label = c.label ? c.label.replace(/^View /, "") : c.kind === "photo" ? "photo" : "certificate";
  return ext(certUrl(id), label[0].toUpperCase() + label.slice(1), "doc");
};

const SECTIONS = [
  ["about", "About"], ["experience", "Experience"], ["projects", "Projects"], ["research", "Research"],
  ["skills", "Skills"], ["education", "Education and honors"], ["certificates", "Certificates"], ["activities", "Activities"],
];

// a short stretch of EEG, drawn once under the name
function trace() {
  const pts = [];
  let y = 14;
  for (let x = 0; x <= 240; x += 3) {
    const spike = x > 132 && x < 150 ? Math.sin((x - 132) / 18 * Math.PI) * -11 : 0;
    y = 14 + Math.sin(x / 7) * 2.4 + Math.sin(x / 2.3 + 1) * 1.6 + spike;
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `<svg class="trace" viewBox="0 0 240 28" aria-hidden="true" preserveAspectRatio="none"><polyline points="${pts.join(" ")}"/></svg>`;
}

const icon = {
  mail: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="4.5" width="15" height="11" rx="1.5"/><path d="M3 5.5l7 5.5 7-5.5"/></svg>',
  in: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="2.5" width="15" height="15" rx="2"/><path d="M6.5 9v5M6.5 6.2v.1M9.5 14V9m0 2.4c0-1.5 1-2.4 2.2-2.4s2 .8 2 2.4V14"/></svg>',
  gh: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 16.5c-3 1-3-1.5-4.5-2m9 3.5v-2.6c0-.8.1-1.2-.4-1.7 2.3-.3 4.4-1.1 4.4-4.8a3.7 3.7 0 0 0-1-2.6 3.5 3.5 0 0 0-.1-2.6s-.8-.3-2.7 1a9 9 0 0 0-4.8 0c-1.9-1.3-2.7-1-2.7-1a3.5 3.5 0 0 0-.1 2.6 3.7 3.7 0 0 0-1 2.6c0 3.7 2.1 4.5 4.4 4.8-.5.5-.5 1-.4 1.7V18"/></svg>',
  doc: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h6.5L15 6v11.5H5z"/><path d="M11 2.5V6.5h4"/><path d="M7.5 10.5h5M7.5 13.5h5"/></svg>',
  cap: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1.5 8 10 4l8.5 4-8.5 4z"/><path d="M5 9.7V14c1.5 1.5 3.2 2 5 2s3.5-.5 5-2V9.7"/></svg>',
  dl: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v9.5M6 9l4 4 4-4M4 16.5h12"/></svg>',
};
const linkIcon = { LinkedIn: icon.in, GitHub: icon.gh, "Google Scholar": icon.cap, IEEE: icon.doc };

// printed pages show the address instead of the link name
const short = (url) => url.replace(/^https:\/\/(www\.)?/, "").replace(/&hl=en$/, "").replace(/\/$/, "");

function rail() {
  const p = PROFILE;
  return `
    <div class="id">
      <img class="photo" src="../assets/ziad.webp" alt="Ziad Mohamed" width="88" height="88">
      <h1>${esc(p.name)}</h1>
      ${trace()}
      <p class="role">${esc(p.role)}, ${esc(p.location)}</p>
      <p class="status"><span class="dot" aria-hidden="true"></span>${esc(p.status)}</p>
    </div>
    <a class="resume" href="../${esc(p.resume)}" download>${icon.dl}Download résumé (PDF)</a>
    <ul class="contact">
      <li><a href="mailto:${esc(p.email)}">${icon.mail}${esc(p.email)}</a></li>
      ${p.links.map((l) => `<li data-print="${esc(short(l.url))}">${ext(l.url, `${linkIcon[l.label] || icon.doc}${esc(l.label)}`)}</li>`).join("")}
    </ul>
    <nav class="toc" aria-label="Sections">
      <ul>${SECTIONS.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join("")}</ul>
    </nav>
    <p class="alt"><a href="../">Open the interactive 3D version</a></p>`;
}

const section = (id, title, body) => `<section id="${id}" aria-labelledby="${id}-h"><h2 id="${id}-h">${title}</h2>${body}</section>`;

function about() {
  return section("about", "About", `
    <p class="lede">${esc(PROFILE.tagline)}</p>
    ${PROFILE.bio.map((b) => `<p>${esc(b)}</p>`).join("")}
    <dl class="facts">${PROFILE.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`);
}

// IBM always first, then the rest newest first, by the month each role ended
const MONTHS = "JanFebMarAprMayJunJulAugSepOctNovDec";
const ended = (when) => { const m = [...when.matchAll(/([A-Z][a-z]{2}) (\d{4})/g)].pop(); return m ? +m[2] * 12 + MONTHS.indexOf(m[1]) / 3 : 0; };

function experience() {
  const jobs = [...EXPERIENCE].sort((a, b) => (b.org === "IBM") - (a.org === "IBM") || ended(b.when) - ended(a.when));
  return section("experience", "Experience", `<ol class="timeline">${jobs.map((e) => `
    <li>
      <p class="when">${esc(e.when)}</p>
      <div>
        <h3>${esc(e.role)}</h3>
        <p class="org">${esc(e.org)} <span class="where">${esc(e.where)}</span></p>
        <p>${esc(e.text)}</p>
        ${e.media?.length ? `<p class="docs">${e.media.map(certLink).join("")}</p>` : ""}
      </div>
    </li>`).join("")}</ol>`);
}

function projects() {
  return section("projects", "Projects", PROJECT_GROUPS.map((g) => `
    <h3 class="group">${esc(g.name)}</h3>
    <ul class="projects">${g.projects.map((p) => `
      <li>
        <details>
          <summary>
            <span class="p-name">${esc(p.name)}</span>
            <span class="p-line">${esc(p.line)}</span>
          </summary>
          <p>${esc(p.body)}</p>
        </details>
        <p class="p-meta"><span class="tags">${p.tags.map(esc).join(", ")}</span>
          <span class="p-links">${ext(p.code, "Code")}${p.mapUrl ? ext(p.mapUrl, "Code map") : ""}</span></p>
      </li>`).join("")}</ul>`).join(""));
}

function research() {
  const total = PAPERS.reduce((n, p) => n + p.cites, 0);
  return section("research", "Research", `
    <p class="sub">${PAPERS.length} papers, ${total} citations. Full list on ${ext(PROFILE.links.find((l) => l.label === "Google Scholar").url, "Google Scholar")}.</p>
    <ol class="papers">${PAPERS.map((p) => `
      <li>
        <p class="title">${esc(p.title)}</p>
        <p class="authors">${esc(p.authors).replace(/Z\. Mohamed/g, "<strong>Z. Mohamed</strong>")}</p>
        <p class="venue">${esc(p.venue)}${p.cites ? `<span class="cites">${p.cites} citations</span>` : ""}</p>
      </li>`).join("")}</ol>`);
}

function skills() {
  return section("skills", "Skills", `<dl class="skills">${SKILLS.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`);
}

function education() {
  const study = PROFILE.facts.find(([k]) => k === "Studying")[1];
  return section("education", "Education and honors", `
    <div class="school">
      <h3>Egypt-Japan University of Science and Technology (E-JUST)</h3>
      <p>${esc(study.replace(/, E-JUST/, ""))}</p>
    </div>
    <h3 class="group">Honors and awards</h3>
    <ul class="honors">${HONORS.map(([name, what, year, cert]) => `
      <li><span class="h-year">${esc(year)}</span><span><strong>${esc(name)}</strong>, ${esc(what)}</span>${cert ? certLink(cert) : ""}</li>`).join("")}</ul>`);
}

function certificates() {
  return section("certificates", "Certificates", `
    <p class="sub">Select one to see the certificate. Private details are hidden.</p>
    ${CERT_GROUPS.map((g) => `
      <h3 class="group">${esc(g.name)}</h3>
      <ul class="certs">${g.items.map((c) => `
        <li><a href="${certUrl(c.id)}" target="_blank" rel="noopener">
          <img src="../assets/certificates/${c.id}-thumb.webp" alt="" loading="lazy" width="96" height="72">
          <span><span class="c-title">${esc(c.title)}</span><span class="c-by">${esc(c.by)}, ${esc(c.when)}</span></span>
        </a></li>`).join("")}</ul>`).join("")}`);
}

function activities() {
  const groups = BEYOND.filter((g) => g.name !== "Courses and certificates");
  return section("activities", "Activities", `<div class="beyond">${groups.map((g) => `
    <div>
      <h3 class="group">${esc(g.name)}</h3>
      <ul>${g.items.map((it) => {
        const [text, cert] = Array.isArray(it) ? it : [it];
        return `<li>${esc(text)}${cert ? " " + certLink(cert) : ""}</li>`;
      }).join("")}</ul>
    </div>`).join("")}</div>`);
}

document.getElementById("rail").innerHTML = rail();
document.getElementById("main").innerHTML =
  [about, experience, projects, research, skills, education, certificates, activities].map((f) => f()).join("") +
  `<footer class="foot"><p>Last updated ${new Date(document.lastModified).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}.
    <a href="../">Interactive 3D version</a></p></footer>`;

// mark the section being read in the side menu
const links = new Map([...document.querySelectorAll(".toc a")].map((a) => [a.hash.slice(1), a]));
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) {
    links.forEach((a) => a.removeAttribute("aria-current"));
    links.get(e.target.id)?.setAttribute("aria-current", "true");
  }
}, { rootMargin: "-20% 0px -70% 0px" });
document.querySelectorAll("main section").forEach((s) => seen.observe(s));

// details expand when printed, so the PDF has every project description
addEventListener("beforeprint", () => document.querySelectorAll("details").forEach((d) => { d.dataset.was = d.open; d.open = true; }));
addEventListener("afterprint", () => document.querySelectorAll("details").forEach((d) => { d.open = d.dataset.was === "true"; }));
