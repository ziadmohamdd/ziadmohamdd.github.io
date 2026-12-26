import { createOS } from "./os.js?v=202612260004";
import { createAmbience } from "./ambience.js?v=202612260004";

const params = new URLSearchParams(location.search);
const small = matchMedia("(max-width: 760px), (max-height: 480px)").matches;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const simple = params.has("simple");
const phone = small && !simple; // phones get the room too, then read the desktop full screen

const boot = document.getElementById("boot");
const log = document.getElementById("boot-log");
const startBox = document.getElementById("boot-start");
const startBtn = document.getElementById("start-btn");
const osEl = document.getElementById("os");
const soundBtn = document.getElementById("sound");
const sound = createAmbience();

function paintSound() {
  soundBtn.classList.toggle("muted", sound.muted);
  soundBtn.setAttribute("aria-label", sound.muted ? "Turn sound on" : "Turn sound off");
}
soundBtn.addEventListener("click", () => { sound.toggle(); paintSound(); });
paintSound();
// browsers only allow sound after a click or key press
const firstGesture = () => { if (!sound.muted) sound.start(); };
addEventListener("pointerdown", firstGesture, { once: true });
addEventListener("keydown", firstGesture, { once: true });
// soft key and mouse clicks while using the computer
const clicks = (el) => {
  el.addEventListener("pointerdown", () => sound.tick("mouse"));
  el.addEventListener("keydown", (e) => { if (!e.repeat) sound.tick("key"); });
};
clicks(osEl);

// browsers don't wheel-scroll reliably inside the 3D-transformed monitor, so scroll the part under the mouse here
function wheelScroll(root, getScale) {
  root.addEventListener("wheel", (e) => {
    if (e.ctrlKey) return; // pinch or ctrl+wheel is page zoom
    const sideways = e.shiftKey && !e.deltaX;
    const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : getScale();
    const dx = (sideways ? e.deltaY : e.deltaX) * unit, dy = (sideways ? 0 : e.deltaY) * unit;
    e.preventDefault();
    for (let el = e.target; el && el !== root; el = el.parentElement) {
      const cs = getComputedStyle(el), x = el.scrollLeft, y = el.scrollTop;
      if (/auto|scroll/.test(cs.overflowY)) el.scrollTop += dy;
      if (/auto|scroll/.test(cs.overflowX)) el.scrollLeft += dx;
      if (el.scrollTop !== y || el.scrollLeft !== x) return;
    }
  }, { passive: false });
}

// phone: a full-screen copy of the desktop that opens after the camera zooms in
let phoneEl = null, phoneOS = null, room = null;
function showPhoneOS() {
  phoneEl.hidden = false;
  requestAnimationFrame(() => phoneEl.classList.add("in"));
  setTimeout(() => { if (phoneEl.classList.contains("in")) room.pause(); }, 450);
}
function hidePhoneOS() {
  room.resume();
  phoneEl.classList.remove("in");
  setTimeout(() => { phoneEl.hidden = true; }, 450);
}

const LINES = [
  "ZM-BIOS v2.7  (c) 2026 Ziad Mohamed",
  "",
  "CPU   : curiosity, 1 core, overclocked",
  "MEM   : 6 papers · 17 projects · 47 citations ........ <ok>",
  "LANG  : English C2 (EF SET), C1 (IELTS) ............... <ok>",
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
  "",
  "Sound on. Headphones recommended.",
];

function render(lines) {
  log.innerHTML = "<div>" + lines.map((l) => l
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/&lt;ok&gt;/g, '<span class="ok">OK</span>')
    .replace(/&lt;hl&gt;(.*)&lt;\/hl&gt;/, '<span class="hl">$1</span>')).join("\n") + "</div>";
  // fade the top only when older lines are actually scrolled out of view
  log.classList.toggle("clipped", log.firstChild.offsetHeight > log.clientHeight);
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
  document.body.classList.add("simple");
  createOS(osEl, { onShutdown: () => location.reload() });
  boot.classList.add("gone");
  setTimeout(() => boot.remove(), 700);
  document.getElementById("stage").remove();
  soundBtn.hidden = false;
}

async function start3D() {
  let scene;
  try {
    const { startScene } = await import("./scene.js?v=202612260004");
    const os = { api: null };
    scene = startScene({
      stage: document.getElementById("stage"),
      osEl,
      hud: document.getElementById("hud"),
      leaveBtn: document.getElementById("leave"),
      phone,
      onEnterScreen: showPhoneOS,
    });
    room = scene;
    os.api = createOS(osEl, { getScale: scene.getScale, onShutdown: () => scene.zoomOut() });
    wheelScroll(osEl, scene.getScale);
    if (phone) {
      phoneEl = document.createElement("div");
      phoneEl.className = "os compact phone-os"; phoneEl.hidden = true;
      document.body.appendChild(phoneEl);
      phoneOS = createOS(phoneEl, { onShutdown: () => { hidePhoneOS(); scene.zoomOut(); } });
      clicks(phoneEl);
      scene.setOpenApp((id) => phoneOS.open(id));
    } else {
      scene.setOpenApp((id) => os.api.open(id));
    }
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
  // listen right away, so a click made while the room is still loading is not lost
  startBtn.addEventListener("click", async () => {
    if (!sound.muted) sound.start();
    const scene = await scenePromise;
    boot.classList.add("gone");
    setTimeout(() => boot.remove(), 700);
    soundBtn.hidden = false;
    scene && scene.begin && scene.begin();
  }, { once: true });
  await typing;
  startBox.classList.add("ready");
  startBtn.focus();
})();
