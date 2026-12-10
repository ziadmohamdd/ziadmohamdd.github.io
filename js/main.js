import { createOS } from "./os.js";

const params = new URLSearchParams(location.search);
const small = matchMedia("(max-width: 760px), (max-height: 480px)").matches;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const simple = params.has("simple") || small;

const boot = document.getElementById("boot");
const log = document.getElementById("boot-log");
const startBox = document.getElementById("boot-start");
const startBtn = document.getElementById("start-btn");
const osEl = document.getElementById("os");

const LINES = [
  "ZM-BIOS v2.7  (c) 2026 Ziad Mohamed",
  "",
  "CPU   : curiosity, 1 core, overclocked",
  "MEM   : 6 papers · 17 projects · 47 citations ........ <ok>",
  "LANG  : English C1 (IELTS) ............................ <ok>",
  "",
  "Detecting devices...",
  "  E-JUST  Computer Science & IT, minor AI/DS ......... <ok>",
  "  IBM     data engineering, team lead ................ <ok>",
  "  UTokyo  Matsuo-Iwasawa Lab, data science ........... <ok>",
  "  ITI     applied AI engineering ..................... <ok>",
  "",
  "Loading drivers: pytorch  tensorflow  langgraph  rag  eeg",
  "Mounting /home/ziad/projects ......................... <ok>",
  "",
  "<hl>Starting ZiadOS</hl>",
];

function render(lines) {
  log.innerHTML = lines.map((l) => l
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/&lt;ok&gt;/g, '<span class="ok">OK</span>')
    .replace(/&lt;hl&gt;(.*)&lt;\/hl&gt;/, '<span class="hl">$1</span>')).join("\n");
}

async function typeBoot() {
  if (reduce) { render(LINES); return; }
  const shown = [];
  for (const l of LINES) {
    shown.push(l); render(shown);
    await new Promise((r) => setTimeout(r, l ? 70 + Math.random() * 90 : 40));
  }
}

function startSimple() {
  osEl.classList.add("compact");
  createOS(osEl, { onShutdown: () => location.reload() });
  boot.classList.add("gone");
  setTimeout(() => boot.remove(), 700);
  document.getElementById("stage").remove();
}

async function start3D() {
  let scene;
  try {
    const { startScene } = await import("./scene.js");
    const os = { api: null };
    scene = startScene({
      stage: document.getElementById("stage"),
      osEl,
      hud: document.getElementById("hud"),
      leaveBtn: document.getElementById("leave"),
    });
    os.api = createOS(osEl, { getScale: scene.getScale, onShutdown: () => scene.zoomOut() });
    scene.setOpenApp((id) => os.api.open(id));
    os.api.open("about");
  } catch (err) {
    console.error("3D failed, falling back to the simple version", err);
    return startSimple();
  }
  return scene;
}

(async () => {
  if (simple) {
    // phones and the "simple version" skip the room and go straight to the desktop
    startSimple();
    return;
  }
  const typing = typeBoot();
  const scenePromise = start3D();
  await typing;
  startBox.classList.add("ready");
  startBtn.focus();
  const scene = await scenePromise;
  startBtn.addEventListener("click", () => {
    boot.classList.add("gone");
    setTimeout(() => boot.remove(), 700);
    scene && scene.begin && scene.begin();
  }, { once: true });
})();
