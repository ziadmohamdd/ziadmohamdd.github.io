// ZiadOS: the desktop that runs on the computer in the 3D room.
// Works inside the 3D monitor (CSS3D) and on its own, full screen, on phones.
import { PROFILE, PAPERS, PROJECT_GROUPS, EXPERIENCE, HONORS, BEYOND, SKILLS, CERT_GROUPS } from "./data.js?v=202612251600";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- GitHub / LinkedIn buttons with hover glow ----------
const GH_SVG = `<svg viewBox="0 0 24 24"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`;
const LI_SVG = `<svg viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>`;
const urlOf = (label) => PROFILE.links.find((l) => l.label === label).url;
const SOCIALS_HTML = `<div class="socials os-socials">
  <a class="social gh" href="${urlOf("GitHub")}" target="_blank" rel="noopener" aria-label="GitHub" data-tip="GitHub">${GH_SVG}</a>
  <a class="social li" href="${urlOf("LinkedIn")}" target="_blank" rel="noopener" aria-label="LinkedIn" data-tip="LinkedIn">${LI_SVG}</a>
</div>`;

// ---------- icons (drawn, not borrowed) ----------
const I = {
  about: `<img class="ico-photo" src="assets/ziad.webp" alt="">`,
  research: `<svg viewBox="0 0 40 40"><path d="M8 6h18l6 6v22H8z" fill="#f4f1e6" stroke="#141a33" stroke-width="2"/><path d="M26 6v6h6" fill="none" stroke="#141a33" stroke-width="2"/><path d="M12 18h16M12 23h16M12 28h10" stroke="#141a33" stroke-width="2"/><circle cx="29" cy="29" r="5" fill="#ffb238" stroke="#141a33" stroke-width="2"/></svg>`,
  projects: `<svg viewBox="0 0 40 40"><path d="M4 10h12l3 4h17v20H4z" fill="#ffb238" stroke="#141a33" stroke-width="2"/><path d="M4 16h32" stroke="#141a33" stroke-width="2"/><path d="M14 24l-3 3 3 3M26 24l3 3-3 3M22 22l-4 10" fill="none" stroke="#141a33" stroke-width="2"/></svg>`,
  experience: `<svg viewBox="0 0 40 40"><rect x="5" y="12" width="30" height="22" rx="2" fill="#3b4cc0" stroke="#141a33" stroke-width="2"/><path d="M15 12V8h10v4" fill="none" stroke="#141a33" stroke-width="2"/><path d="M5 21h30" stroke="#141a33" stroke-width="2"/><rect x="17" y="18" width="6" height="6" fill="#ffb238" stroke="#141a33" stroke-width="2"/></svg>`,
  honors: `<svg viewBox="0 0 40 40"><path d="M12 6h16v10a8 8 0 0 1-16 0z" fill="#ffb238" stroke="#141a33" stroke-width="2"/><path d="M12 9H6v3a6 6 0 0 0 6 6M28 9h6v3a6 6 0 0 1-6 6" fill="none" stroke="#141a33" stroke-width="2"/><path d="M20 24v6M13 34h14v-4H13z" fill="#f4f1e6" stroke="#141a33" stroke-width="2"/></svg>`,
  beyond: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#f4f1e6" stroke="#141a33" stroke-width="2"/><path d="M20 6c-5 5-5 23 0 28M20 6c5 5 5 23 0 28M7 15h26M7 25h26" fill="none" stroke="#141a33" stroke-width="2"/><circle cx="29" cy="11" r="4" fill="#e2483d" stroke="#141a33" stroke-width="2"/></svg>`,
  certs: `<svg viewBox="0 0 40 40"><rect x="4" y="7" width="32" height="23" rx="1.5" fill="#f4f1e6" stroke="#141a33" stroke-width="2"/><path d="M9 13h14M9 18h10M9 23h8" stroke="#141a33" stroke-width="2"/><path d="M26 27l-2 9 4-2 4 2-2-9" fill="#e2483d" stroke="#141a33" stroke-width="2" stroke-linejoin="round"/><circle cx="28" cy="22" r="6" fill="#ffb238" stroke="#141a33" stroke-width="2"/></svg>`,
  contact: `<svg viewBox="0 0 40 40"><rect x="5" y="9" width="30" height="22" rx="2" fill="#f4f1e6" stroke="#141a33" stroke-width="2"/><path d="M5 11l15 11 15-11" fill="none" stroke="#141a33" stroke-width="2"/><circle cx="32" cy="10" r="5" fill="#e2483d" stroke="#141a33" stroke-width="2"/></svg>`,
  resume: `<svg viewBox="0 0 40 40"><path d="M9 4h16l7 7v25H9z" fill="#fff" stroke="#141a33" stroke-width="2"/><path d="M25 4v7h7" fill="none" stroke="#141a33" stroke-width="2"/><rect x="7" y="22" width="20" height="9" fill="#e2483d" stroke="#141a33" stroke-width="2"/><text x="17" y="29.5" font-size="7" font-family="monospace" font-weight="700" fill="#fff" text-anchor="middle">PDF</text></svg>`,
  terminal: `<svg viewBox="0 0 40 40"><rect x="4" y="7" width="32" height="26" rx="2" fill="#141a33" stroke="#141a33" stroke-width="2"/><path d="M10 16l5 4-5 4" fill="none" stroke="#7CFFB2" stroke-width="2.5"/><path d="M18 25h10" stroke="#7CFFB2" stroke-width="2.5"/></svg>`,
  eeg: `<svg viewBox="0 0 40 40"><rect x="4" y="7" width="32" height="26" rx="2" fill="#f4f1e6" stroke="#141a33" stroke-width="2"/><path d="M7 20h6l2-6 3 12 3-15 3 13 2-4h7" fill="none" stroke="#e2483d" stroke-width="2"/></svg>`,
};

const CERT_LIST = CERT_GROUPS.flatMap((g) => g.items);
const CERT_BY_ID = Object.fromEntries(CERT_LIST.map((c) => [c.id, c]));
// a small "View" button that opens a certificate in the Certificates app
const certBtn = (id) => (id && CERT_BY_ID[id] ? `<button class="view-cert" data-open="certs" data-item="${id}" aria-label="View certificate: ${esc(CERT_BY_ID[id].title)}">View</button>` : "");

// ---------- apps ----------
const APPS = {
  about: { title: "About me", icon: I.about, size: [640, 520], render: (el) => {
    el.innerHTML = `
      <div class="about">
        <div class="about-head">
          <img class="avatar" src="assets/ziad.webp" alt="Ziad Mohamed" width="104" height="104">
          <div>
            <h1>${esc(PROFILE.name)}</h1>
            <p class="about-role">${esc(PROFILE.role)} · ${esc(PROFILE.location)}</p>
            <p class="about-status"><span class="led"></span>${esc(PROFILE.status)}</p>
          </div>
        </div>
        <p class="about-tag">${esc(PROFILE.tagline)}</p>
        ${PROFILE.bio.map((p) => `<p>${esc(p)}</p>`).join("")}
        <dl class="facts">${PROFILE.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        <h2>Skills</h2>
        <dl class="facts">${SKILLS.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        ${SOCIALS_HTML}
        <div class="row-actions">
          <button class="btn primary" data-open="projects">See my projects</button>
          <button class="btn" data-open="resume">Open resume</button>
          <button class="btn" data-open="contact">Contact me</button>
        </div>
      </div>`;
  }},

  research: { title: "Research", icon: I.research, size: [700, 520], render: (el) => {
    const max = Math.max(...PAPERS.map((p) => p.cites));
    el.innerHTML = `
      <div class="pad">
        <p class="muted">Six papers in AI and computing. Citation counts from <a href="${PROFILE.links[2].url}" target="_blank" rel="noopener">Google Scholar</a>.</p>
        <ol class="papers">
          ${PAPERS.map((p) => `
            <li>
              <p class="paper-title">${esc(p.title)}</p>
              <p class="paper-meta">${esc(p.authors).replace(/Z\. Mohamed/g, "<b>Z. Mohamed</b>")}</p>
              <p class="paper-venue">${esc(p.venue)}</p>
              <p class="paper-cites">${p.note ? `<span class="chip">${esc(p.note)}</span>` : p.cites ? `<span class="meter"><span style="width:${(p.cites / max) * 100}%"></span></span>${p.cites} citations` : `<span class="chip">new</span>`}</p>
            </li>`).join("")}
        </ol>
      </div>`;
  }},

  projects: { title: "Projects", icon: I.projects, size: [820, 560], render: (el) => {
    el.innerHTML = `
      <div class="explorer">
        <nav class="ex-side" aria-label="Project folders">
          ${PROJECT_GROUPS.map((g, i) => `<button class="ex-folder${i ? "" : " on"}" data-g="${i}">${I.projects}<span>${esc(g.name)}</span><small>${g.projects.length}</small></button>`).join("")}
        </nav>
        <div class="ex-main">
          <ul class="ex-list"></ul>
          <article class="ex-detail" hidden></article>
        </div>
      </div>`;
    const list = el.querySelector(".ex-list");
    const detail = el.querySelector(".ex-detail");
    const showGroup = (gi) => {
      el.querySelectorAll(".ex-folder").forEach((b) => b.classList.toggle("on", +b.dataset.g === gi));
      detail.hidden = true; list.hidden = false;
      list.innerHTML = PROJECT_GROUPS[gi].projects.map((p, pi) => `
        <li><button class="ex-item" data-g="${gi}" data-p="${pi}">
          <span class="ex-name">${esc(p.name)}</span><span class="ex-line">${esc(p.line)}</span>
        </button></li>`).join("");
    };
    const showProject = (gi, pi) => {
      const p = PROJECT_GROUPS[gi].projects[pi];
      list.hidden = true; detail.hidden = false;
      detail.innerHTML = `
        <button class="btn small back" data-back="${gi}">Back to ${esc(PROJECT_GROUPS[gi].name)}</button>
        <h2>${esc(p.name)}</h2>
        <p class="ex-sub">${esc(p.line)}</p>
        <p>${esc(p.body)}</p>
        <p class="tags">${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</p>
        <p class="row-actions">
          <a class="btn primary" href="${p.code}" target="_blank" rel="noopener">View code on GitHub</a>
          ${p.mapUrl ? `<a class="btn" href="${p.mapUrl}" target="_blank" rel="noopener">Open code map</a>` : ""}
        </p>`;
      detail.querySelector(".back").focus();
    };
    el.addEventListener("click", (e) => {
      const f = e.target.closest(".ex-folder"); if (f) return showGroup(+f.dataset.g);
      const it = e.target.closest(".ex-item"); if (it) return showProject(+it.dataset.g, +it.dataset.p);
      const b = e.target.closest(".back"); if (b) return showGroup(+b.dataset.back);
    });
    showGroup(0);
  }},

  experience: { title: "Experience", icon: I.experience, size: [660, 520], render: (el) => {
    el.innerHTML = `
      <div class="pad">
        <ol class="jobs">
          ${EXPERIENCE.map((x) => `
            <li>
              <div class="job-head"><h2>${esc(x.org)}</h2><span class="muted">${esc(x.when)}</span></div>
              <p class="job-role">${esc(x.role)} · ${esc(x.where)}</p>
              <p>${esc(x.text)}</p>
              ${x.media?.length ? `<div class="job-media">${x.media.map((m) => { const c = CERT_BY_ID[m]; return `<button class="btn small" data-open="certs" data-item="${m}">${c.label || (c.kind === "photo" ? "View photo" : "View certificate")}</button>`; }).join("")}</div>` : ""}
            </li>`).join("")}
        </ol>
      </div>`;
  }},

  honors: { title: "Honors", icon: I.honors, size: [560, 470], render: (el) => {
    el.innerHTML = `
      <div class="pad">
        <ul class="honors">
          ${HONORS.map(([n, w, y, c]) => `<li><span class="medal" aria-hidden="true"></span><div><b>${esc(n)}</b><span>${esc(w)}, ${esc(y)}</span></div>${certBtn(c)}</li>`).join("")}
        </ul>
      </div>`;
  }},

  beyond: { title: "Beyond the lab", icon: I.beyond, size: [700, 540], render: (el) => {
    el.innerHTML = `
      <div class="pad">
        <p class="muted">Leadership, volunteering, ventures, writing, and the courses along the way.</p>
        <div class="beyond">
          ${BEYOND.map((g) => `<section><h2>${esc(g.name)}</h2><ul>${g.items.map((i) => { const [t, c] = Array.isArray(i) ? i : [i]; return `<li>${esc(t)}${certBtn(c)}</li>`; }).join("")}</ul></section>`).join("")}
        </div>
      </div>`;
  }},

  certs: { title: "Certificates", icon: I.certs, size: [780, 580], render: (el, api, win, first) => {
    el.innerHTML = `
      <div class="pad certs">
        <p class="muted">Certificates and photos from internships, courses and competitions. Click one to see it full size.</p>
        ${CERT_GROUPS.map((g) => `
          <section>
            <h2>${esc(g.name)}</h2>
            <ul class="cert-grid">
              ${g.items.map((c) => `
                <li><button class="cert${c.kind === "photo" ? " photo" : ""}" data-cert="${c.id}">
                  <img src="assets/certificates/${c.id}-thumb.webp" alt="" loading="lazy">
                  <b>${esc(c.title)}</b><span>${esc(c.by)}, ${esc(c.when)}</span>
                </button></li>`).join("")}
            </ul>
          </section>`).join("")}
      </div>
      <div class="viewer" hidden>
        <figure>
          <img alt="">
          <figcaption><b></b><span></span></figcaption>
        </figure>
        <button class="v-btn v-prev" aria-label="Previous"><svg viewBox="0 0 12 12"><path d="M8 2L4 6l4 4" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
        <button class="v-btn v-next" aria-label="Next"><svg viewBox="0 0 12 12"><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
        <button class="v-btn v-close" aria-label="Back to all certificates"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2"/></svg></button>
        <span class="v-count"></span>
      </div>`;
    const viewer = el.querySelector(".viewer");
    const img = viewer.querySelector("img");
    let at = -1;
    const show = (id) => {
      at = CERT_LIST.findIndex((c) => c.id === id); if (at < 0) return;
      const c = CERT_LIST[at];
      img.src = `assets/certificates/${c.id}.webp`;
      img.alt = c.title;
      viewer.querySelector("figcaption b").textContent = c.title;
      viewer.querySelector("figcaption span").textContent = `${c.by}, ${c.when}`;
      viewer.querySelector(".v-count").textContent = `${at + 1} / ${CERT_LIST.length}`;
      viewer.hidden = false;
      el.scrollTop = 0; el.classList.add("viewing");
      viewer.querySelector(".v-close").focus({ preventScroll: true });
    };
    const step = (d) => show(CERT_LIST[(at + d + CERT_LIST.length) % CERT_LIST.length].id);
    const hide = () => {
      viewer.hidden = true; el.classList.remove("viewing");
      el.querySelector(`[data-cert="${CERT_LIST[at]?.id}"]`)?.focus({ preventScroll: false });
    };
    el.addEventListener("click", (e) => {
      const card = e.target.closest(".cert"); if (card) return show(card.dataset.cert);
      if (e.target.closest(".v-prev")) return step(-1);
      if (e.target.closest(".v-next")) return step(1);
      if (e.target.closest(".v-close") || e.target === viewer) return hide();
    });
    win.addEventListener("keydown", (e) => {
      if (viewer.hidden) return;
      if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "Escape") hide();
      else return;
      e.preventDefault();
    });
    if (first) show(first);
    return { show };
  }},

  contact: { title: "Contact", icon: I.contact, size: [520, 420], render: (el) => {
    el.innerHTML = `
      <div class="pad contact">
        <div class="contact-head">
          <img class="avatar sm" src="assets/ziad.webp" alt="" width="64" height="64">
          <p>Working on something with signals, models or agents? I'd like to hear about it.</p>
        </div>
        <a class="mail" href="mailto:${PROFILE.email}">${esc(PROFILE.email)}</a>
        <div class="row-actions">
          <a class="btn primary" href="mailto:${PROFILE.email}">Write an email</a>
          <button class="btn copy">Copy address</button>
        </div>
        ${SOCIALS_HTML}
        <ul class="links">${PROFILE.links.filter((l) => !["GitHub", "LinkedIn"].includes(l.label)).map((l) => `<li><a href="${l.url}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join("")}</ul>
      </div>`;
    el.querySelector(".copy").addEventListener("click", async (e) => {
      try { await navigator.clipboard.writeText(PROFILE.email); e.target.textContent = "Copied"; }
      catch { e.target.textContent = "Select the address to copy"; }
    });
  }},

  resume: { title: "Resume.pdf", icon: I.resume, size: [720, 600], render: (el) => {
    el.innerHTML = `
      <div class="resume">
        <div class="resume-bar">
          <a class="btn primary" href="${PROFILE.resume}" download>Download PDF</a>
          <a class="btn" href="${PROFILE.resume}" target="_blank" rel="noopener">Open in a new tab</a>
        </div>
        <iframe src="${PROFILE.resume}#view=FitH" title="Ziad Mohamed's resume"></iframe>
      </div>`;
  }},

  terminal: { title: "Terminal", icon: I.terminal, size: [600, 400], render: (el, os) => {
    el.innerHTML = `<div class="term" role="log" aria-live="polite"><div class="term-out"></div><label class="term-line"><span class="ps">ziad@zm-os:~$</span><input aria-label="Terminal command" autocomplete="off" spellcheck="false"></label></div>`;
    const out = el.querySelector(".term-out");
    const input = el.querySelector("input");
    const print = (t, cls = "") => { const d = document.createElement("div"); d.className = cls; d.textContent = t; out.appendChild(d); el.querySelector(".term").scrollTop = 1e6; };
    const all = PROJECT_GROUPS.flatMap((g) => g.projects);
    const cmds = {
      help: () => print("whoami   about   projects   papers   skills   experience   contact\nopen <app>   resume   clear   date\n(there may be one more command for recruiters)"),
      whoami: () => print(`${PROFILE.name}: ${PROFILE.role}. ${PROFILE.tagline}`),
      about: () => os.open("about"),
      projects: () => print(all.map((p) => `  ${p.name.padEnd(36)} ${p.line}`).join("\n")),
      papers: () => print(PAPERS.map((p, i) => `  [${i + 1}] ${p.title}`).join("\n")),
      skills: () => print(SKILLS.map(([k, v]) => `  ${k}: ${v}`).join("\n")),
      experience: () => print(EXPERIENCE.map((x) => `  ${x.when.padEnd(22)} ${x.role}, ${x.org}`).join("\n")),
      contact: () => print(`  ${PROFILE.email}\n` + PROFILE.links.map((l) => `  ${l.label}: ${l.url}`).join("\n")),
      resume: () => os.open("resume"),
      date: () => print(new Date().toString()),
      clear: () => (out.innerHTML = ""),
      open: (a) => (APPS[a] ? os.open(a) : print(`open: no app called "${a || ""}". Try: ${Object.keys(APPS).join(", ")}`, "err")),
      sudo: (...a) => {
        if (a.join(" ") === "hire ziad") { print("Permission granted. Opening contact..."); os.open("contact"); }
        else print("sudo: only one command is allowed here, and it starts with \"hire\".", "err");
      },
      ls: () => print(Object.keys(APPS).map((k) => APPS[k].title).join("    ")),
    };
    print("ZiadOS terminal. Type help to see what you can do.", "dim");
    const hist = []; let hi = 0;
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const line = input.value.trim(); input.value = "";
        print(`ziad@zm-os:~$ ${line}`, "echo");
        if (!line) return;
        hist.push(line); hi = hist.length;
        const [c, ...args] = line.split(/\s+/);
        (cmds[c.toLowerCase()] || (() => print(`${c}: command not found. Type help.`, "err")))(...args);
      } else if (e.key === "ArrowUp") { hi = Math.max(0, hi - 1); input.value = hist[hi] || ""; e.preventDefault(); }
      else if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; e.preventDefault(); }
    });
    el.addEventListener("pointerdown", () => setTimeout(() => input.focus({ preventScroll: true })));
    setTimeout(() => input.focus({ preventScroll: true }), 50);
  }},

  eeg: { title: "EEG Monitor", icon: I.eeg, size: [620, 400], render: (el, os, win) => {
    el.innerHTML = `<div class="eeg"><canvas></canvas><p class="eeg-cap">Synthetic 8-channel EEG. Alpha rhythm on the back channels, a spike now and then on the temporal ones. This is the kind of signal my models read.</p></div>`;
    const cv = el.querySelector("canvas"), ctx = cv.getContext("2d");
    const names = ["Fp1-F7", "F7-T7", "T7-P7", "P7-O1", "Fp2-F8", "F8-T8", "T8-P8", "P8-O2"];
    const st = names.map((_, i) => ({ ph: Math.random() * 6, n: 0, ev: 0, alpha: i % 4 === 3, temporal: i % 4 === 1 }));
    const buf = names.map(() => []);
    const sample = (s) => {
      s.ph += 0.0;
      s.n += (Math.random() * 2 - 1 - s.n) * 0.3;
      const t = (s.t = (s.t || 0) + 1);
      let v = Math.sin(t * (s.alpha ? 0.49 : 0.2) + s.ph) * (s.alpha ? 1 : 0.45) + Math.sin(t * 0.07) * 0.3 + s.n * 0.8;
      if (s.temporal && !s.ev && Math.random() < 0.004) s.ev = 24;
      if (s.ev) { const k = 24 - s.ev; v += k < 3 ? (k + 1) * 1.1 : k < 6 ? 3.3 - (k - 2) * 1.6 : -0.8 * Math.sin(((k - 6) / 18) * Math.PI); s.ev--; }
      return v;
    };
    let raf;
    const loop = () => {
      if (!win.isConnected) return cancelAnimationFrame(raf);
      const w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const lab = 64, W = w - lab, rh = h / names.length;
      buf.forEach((b, i) => { for (let k = 0; k < 2; k++) b.push(sample(st[i])); while (b.length > W) b.shift(); });
      ctx.fillStyle = "#121314"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,255,255,.05)"; ctx.lineWidth = 1;
      for (let x = lab; x < w; x += 25) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      ctx.font = "11px 'IBM Plex Mono', monospace";
      names.forEach((n, i) => {
        const y = rh * i + rh / 2;
        ctx.fillStyle = "#77756f"; ctx.fillText(n, 8, y + 4);
        ctx.strokeStyle = st[i].ev ? "#c9958c" : "#a9a7a1"; ctx.lineWidth = 1.3; ctx.beginPath();
        buf[i].forEach((v, x) => { const yy = y - v * rh * 0.18; x ? ctx.lineTo(lab + x, yy) : ctx.moveTo(lab, yy); });
        ctx.stroke();
      });
      raf = requestAnimationFrame(loop);
    };
    loop();
  }},
};

const DESKTOP_ORDER = ["about", "research", "projects", "experience", "certs", "honors", "beyond", "contact", "resume", "terminal", "eeg"];

// ---------- the OS ----------
export function createOS(root, { getScale = () => 1, onShutdown = () => {} } = {}) {
  root.classList.add("os");
  root.innerHTML = `
    <div class="desk">
      <ul class="icons" aria-label="Desktop">
        ${DESKTOP_ORDER.map((id) => `<li><button class="icon" data-app="${id}">${APPS[id].icon}<span>${esc(APPS[id].title)}</span></button></li>`).join("")}
      </ul>
      <div class="wallmark" aria-hidden="true"><b>ZiadOS</b><span>${esc(PROFILE.role)}</span></div>
      <div class="wins"></div>
    </div>
    <div class="taskbar">
      <button class="start" aria-haspopup="menu" aria-expanded="false"><img class="start-photo" src="assets/ziad.webp" alt="">Start</button>
      <div class="tasks"></div>
      <div class="tray-socials">
        <a class="social gh up" href="${urlOf("GitHub")}" target="_blank" rel="noopener" aria-label="GitHub" data-tip="GitHub">${GH_SVG}</a>
        <a class="social li up" href="${urlOf("LinkedIn")}" target="_blank" rel="noopener" aria-label="LinkedIn" data-tip="LinkedIn">${LI_SVG}</a>
      </div>
      <div class="tray"><span class="led"></span><span class="clock"></span></div>
    </div>
    <div class="startmenu" role="menu" hidden>
      <div class="sm-side">ZiadOS</div>
      <div class="sm-items">
        <div class="sm-me"><img src="assets/ziad.webp" alt=""><div><b>${esc(PROFILE.name)}</b><span>${esc(PROFILE.role)}</span></div></div>
        <hr>
        ${DESKTOP_ORDER.map((id) => `<button role="menuitem" data-app="${id}">${APPS[id].icon}<span>${esc(APPS[id].title)}</span></button>`).join("")}
        <hr>
        <button role="menuitem" class="sm-off"><svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="11" fill="none" stroke="#1c1d1f" stroke-width="3"/><path d="M20 6v14" stroke="#8c5a50" stroke-width="3"/></svg><span>Step away from the desk</span></button>
      </div>
    </div>`;

  // a soft light follows the cursor across the wallpaper, the logo drifts the other way
  let raf = 0;
  root.addEventListener("pointermove", (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = root.getBoundingClientRect();
      root.style.setProperty("--mx", ((e.clientX - r.left) / r.width).toFixed(3));
      root.style.setProperty("--my", ((e.clientY - r.top) / r.height).toFixed(3));
    });
  });
  const desk = root.querySelector(".desk");
  const wins = root.querySelector(".wins");
  const tasks = root.querySelector(".tasks");
  const startBtn = root.querySelector(".start");
  const menu = root.querySelector(".startmenu");
  const open = new Map(); // id -> { win, task }
  let z = 10, cascade = 0;

  const compact = () => root.classList.contains("compact");

  // a full-screen window hides the icons, so phone browsers can't paint them over it while scrolling
  const syncCovered = () => root.classList.toggle("covered", [...open.values()].some((v) => !v.win.hidden));
  function focus(id) {
    const o = open.get(id); if (!o) return;
    o.win.style.zIndex = ++z;
    open.forEach((v, k) => { v.win.classList.toggle("active", k === id); v.task.classList.toggle("on", k === id && !v.win.hidden); });
    syncCovered();
  }

  function close(id) {
    const o = open.get(id); if (!o) return;
    o.win.remove(); o.task.remove(); open.delete(id); syncCovered();
  }

  function openApp(id, arg) {
    const app = APPS[id]; if (!app) return;
    hideMenu();
    if (open.has(id)) { const o = open.get(id); o.win.hidden = false; focus(id); if (arg) o.handle?.show?.(arg); return; }

    const win = document.createElement("section");
    win.className = "win";
    win.setAttribute("aria-label", app.title);
    win.innerHTML = `
      <header class="win-bar">
        <span class="win-ico">${app.icon}</span>
        <h2 class="win-title">${esc(app.title)}</h2>
        <button class="win-btn min" aria-label="Minimize ${esc(app.title)}"><svg viewBox="0 0 12 12"><path d="M2 9h8" stroke="currentColor" stroke-width="2"/></svg></button>
        <button class="win-btn max" aria-label="Maximize ${esc(app.title)}"><svg viewBox="0 0 12 12"><rect x="2" y="2" width="8" height="8" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
        <button class="win-btn x" aria-label="Close ${esc(app.title)}"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2"/></svg></button>
      </header>
      <div class="win-body"></div>`;
    wins.appendChild(win);

    // place it
    const dw = desk.clientWidth, dh = desk.clientHeight;
    if (!compact()) {
      const [w, h] = app.size;
      const W = Math.min(w, dw - 140), H = Math.min(h, dh - 40);
      const x = Math.max(120, Math.min(dw - W - 16, (dw - W) / 2 + 40 + cascade * 28));
      const y = Math.max(12, Math.min(dh - H - 12, (dh - H) / 2 - 10 + cascade * 24));
      cascade = (cascade + 1) % 5;
      Object.assign(win.style, { left: x + "px", top: y + "px", width: W + "px", height: H + "px" });
    }

    const task = document.createElement("button");
    task.className = "task";
    task.innerHTML = `${app.icon}<span>${esc(app.title)}</span>`;
    task.addEventListener("click", () => {
      if (win.hidden) { win.hidden = false; focus(id); }
      else if (win.classList.contains("active")) { win.hidden = true; task.classList.remove("on"); syncCovered(); }
      else focus(id);
    });
    tasks.appendChild(task);
    const entry = { win, task };
    open.set(id, entry);

    win.addEventListener("pointerdown", () => focus(id));
    win.querySelector(".x").addEventListener("click", (e) => { e.stopPropagation(); close(id); });
    win.querySelector(".min").addEventListener("click", (e) => { e.stopPropagation(); win.hidden = true; task.classList.remove("on"); syncCovered(); });
    win.querySelector(".max").addEventListener("click", (e) => { e.stopPropagation(); win.classList.toggle("maxed"); });
    win.querySelector(".win-bar").addEventListener("dblclick", () => win.classList.toggle("maxed"));
    dragify(win);

    win.addEventListener("click", (e) => {
      const b = e.target.closest("[data-open]"); if (b) openApp(b.dataset.open, b.dataset.item);
    });

    entry.handle = app.render(win.querySelector(".win-body"), api, win, arg);
    focus(id);
  }

  function dragify(win) {
    const bar = win.querySelector(".win-bar");
    let sx, sy, ox, oy, s;
    bar.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".win-btn") || compact() || win.classList.contains("maxed")) return;
      s = getScale(); sx = e.clientX; sy = e.clientY; ox = win.offsetLeft; oy = win.offsetTop;
      bar.setPointerCapture(e.pointerId); win.classList.add("dragging");
    });
    bar.addEventListener("pointermove", (e) => {
      if (!bar.hasPointerCapture(e.pointerId)) return;
      const dw = desk.clientWidth, dh = desk.clientHeight;
      const x = Math.max(-win.offsetWidth + 80, Math.min(dw - 80, ox + (e.clientX - sx) * s));
      const y = Math.max(0, Math.min(dh - 32, oy + (e.clientY - sy) * s));
      win.style.left = x + "px"; win.style.top = y + "px";
    });
    const end = (e) => { if (bar.hasPointerCapture?.(e.pointerId)) bar.releasePointerCapture(e.pointerId); win.classList.remove("dragging"); };
    bar.addEventListener("pointerup", end);
    bar.addEventListener("pointercancel", end);
  }

  // icons: one click selects, double click (or Enter) opens; on touch, one tap opens
  root.querySelectorAll(".icon").forEach((b) => {
    b.addEventListener("click", (e) => {
      if (compact() || e.detail === 0) return openApp(b.dataset.app);
      root.querySelectorAll(".icon").forEach((x) => x.classList.toggle("sel", x === b));
    });
    b.addEventListener("dblclick", () => openApp(b.dataset.app));
  });
  desk.addEventListener("pointerdown", (e) => { if (e.target === desk || e.target.classList.contains("wins")) root.querySelectorAll(".icon").forEach((x) => x.classList.remove("sel")); });

  // start menu
  function hideMenu() { menu.hidden = true; startBtn.setAttribute("aria-expanded", "false"); startBtn.classList.remove("on"); }
  startBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const show = menu.hidden;
    menu.hidden = !show; startBtn.setAttribute("aria-expanded", String(show)); startBtn.classList.toggle("on", show);
  });
  menu.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("sm-off")) { hideMenu(); return onShutdown(); }
    openApp(b.dataset.app);
  });
  root.addEventListener("pointerdown", (e) => { if (!menu.hidden && !e.target.closest(".startmenu, .start")) hideMenu(); });

  // clock
  const clock = root.querySelector(".clock");
  const tick = () => (clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  tick(); setInterval(tick, 15000);

  const api = { open: openApp, close };
  return api;
}
