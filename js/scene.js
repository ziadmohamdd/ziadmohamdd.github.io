// The 3D scene: a small desk diorama floating in a soft grey studio.
// World units are millimetres. The computer screen is a real HTML desktop (ZiadOS)
// placed with CSS3DRenderer and shown through a cut-out in the WebGL scene.
import * as THREE from "three";
import { CSS3DRenderer, CSS3DObject } from "three/addons/renderers/CSS3DRenderer.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const SCREEN_PX = { w: 1280, h: 800 };
const SCREEN = { w: 620, h: 387.5 };            // mm, 16:10
const DESK_Y = 750;                             // desk surface height
const SCREEN_C = new THREE.Vector3(0, DESK_Y + 345, -430);

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function startScene({ stage, osEl, hud, leaveBtn, phone = false, onEnterScreen = () => {} }) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  stage.classList.add("studio");

  // ---------- renderers ----------
  const css = new CSS3DRenderer();
  css.domElement.className = "css3d";
  stage.appendChild(css.domElement);

  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  gl.domElement.className = "gl";
  gl.setPixelRatio(Math.min(window.devicePixelRatio, phone ? 1.5 : 2));
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.0;
  stage.appendChild(gl.domElement);

  const scene = new THREE.Scene(); // transparent: the grey studio backdrop is CSS behind the canvas
  const camera = new THREE.PerspectiveCamera(38, 1, 10, 30000);

  // ---------- helpers ----------
  const mat = (color, rough = 0.7, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const shadowy = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const add = (m, parent = scene) => { parent.add(m); return m; };
  const box = (w, h, d, m, parent, r = 0) => shadowy(add(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), m), parent));

  // ---------- floor: only its shadows show, so the desk floats in the studio ----------
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), new THREE.ShadowMaterial({ opacity: 0.16 })));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;

  // ---------- desk ----------
  const wood = mat(0xc9a57a, 0.55); wood.map = woodTexture();
  box(1700, 40, 760, wood, scene, 8).position.set(0, DESK_Y - 20, -280);
  // drawer unit on the left
  const white = mat(0xe9e8e4, 0.6);
  const ped = new THREE.Group(); ped.position.set(-570, 0, -280); scene.add(ped);
  box(440, DESK_Y - 40, 700, white, ped).position.y = (DESK_Y - 40) / 2;
  const slot = mat(0x9c9a95, 0.8), handleM = mat(0x55575b, 0.35, 0.6);
  [DESK_Y - 210, DESK_Y - 440].forEach((y) => box(420, 4, 2, slot, ped).position.set(0, y, 351));
  [DESK_Y - 120, DESK_Y - 320, DESK_Y - 560].forEach((y) => box(120, 14, 16, handleM, ped, 4).position.set(0, y, 358));
  // metal legs on the right
  const legM = mat(0x2b2c30, 0.4, 0.6);
  [-620, 60].forEach((z) => box(40, DESK_Y - 40, 40, legM).position.set(800, (DESK_Y - 40) / 2, z));
  box(40, 40, 680, legM).position.set(800, 120, -280);

  // ---------- computer ----------
  const shellLight = mat(0xdedcd7, 0.5), bezelM = mat(0x232427, 0.45, 0.2);
  const bezel = add(shadowy(new THREE.Mesh(new RoundedBoxGeometry(SCREEN.w + 44, SCREEN.h + 64, 36, 4, 10), bezelM)));
  bezel.position.set(0, SCREEN_C.y - 8, SCREEN_C.z - 19);
  const led = add(new THREE.Mesh(new THREE.CircleGeometry(3.5, 16), new THREE.MeshBasicMaterial({ color: 0x3ddc84 })));
  led.position.set(SCREEN.w / 2 - 6, SCREEN_C.y - SCREEN.h / 2 - 22, SCREEN_C.z + 0.6);
  box(420, 260, 60, shellLight, scene, 20).position.set(0, SCREEN_C.y, SCREEN_C.z - 60);
  box(70, 250, 34, shellLight).position.set(0, DESK_Y + 125, SCREEN_C.z - 90);
  box(280, 12, 200, shellLight, scene, 5).position.set(0, DESK_Y + 6, SCREEN_C.z - 70);

  const hole = add(new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h),
    new THREE.MeshBasicMaterial({ color: 0x000000, blending: THREE.NoBlending, opacity: 0, premultipliedAlpha: true })));
  hole.position.copy(SCREEN_C);

  const screenObj = new CSS3DObject(osEl);
  screenObj.position.copy(SCREEN_C);
  screenObj.scale.setScalar(SCREEN.w / SCREEN_PX.w);
  scene.add(screenObj);

  // keyboard
  const kb = box(450, 22, 150, shellLight, scene, 6);
  kb.position.set(-10, DESK_Y + 11, -150); kb.rotation.y = 0.03;
  const keyGeo = new RoundedBoxGeometry(26, 10, 26, 2, 3);
  const keys = new THREE.InstancedMesh(keyGeo, mat(0xf6f5f1, 0.6), 75);
  const dummy = new THREE.Object3D(); let k = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) {
    const isSpace = r === 4 && c === 5;
    dummy.scale.set(r === 4 && c > 5 && c < 10 ? 0 : isSpace ? 5.6 : 1, 1, 1);
    dummy.position.set(-196 + c * 28 + (isSpace ? 70 : 0), 15, -56 + r * 28);
    dummy.updateMatrix(); keys.setMatrixAt(k++, dummy.matrix);
  }
  keys.castShadow = true; kb.add(keys);

  // mouse and pad
  box(300, 4, 240, mat(0x3a3c40, 0.95), scene, 2).position.set(380, DESK_Y + 2, -150);
  const mouse = box(62, 32, 104, mat(0xf2f1ed, 0.45), scene, 16);
  mouse.position.set(375, DESK_Y + 20, -140); mouse.rotation.y = -0.15;

  // desk lamp
  const lampM = mat(0xeeedea, 0.45);
  const lamp = new THREE.Group(); lamp.position.set(-780, DESK_Y, -560); scene.add(lamp);
  shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(75, 85, 18, 40), lampM), lamp)).position.y = 9;
  const chrome = mat(0x9ea2aa, 0.3, 0.8);
  const arm1 = shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 420, 16), chrome), lamp));
  arm1.position.set(40, 210, 0); arm1.rotation.z = -0.2;
  const arm2 = shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 330, 16), chrome), lamp));
  arm2.position.set(190, 460, 40); arm2.rotation.z = -1.1; arm2.rotation.y = -0.3;
  const head = shadowy(add(new THREE.Mesh(new THREE.ConeGeometry(80, 130, 32, 1, true), lampM.clone()), lamp));
  head.material.side = THREE.DoubleSide; head.position.set(330, 500, 90); head.rotation.z = 0.75;

  // mug
  const mugM = mat(0xf4f3ef, 0.4);
  const mug = new THREE.Group(); mug.position.set(600, DESK_Y, -230); scene.add(mug);
  const mugBody = shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(42, 38, 100, 32, 1, true), mugM.clone()), mug));
  mugBody.material.side = THREE.DoubleSide; mugBody.position.y = 50;
  add(new THREE.Mesh(new THREE.CircleGeometry(38, 32), mugM), mug).rotation.x = -Math.PI / 2;
  const coffee = add(new THREE.Mesh(new THREE.CircleGeometry(39, 32), mat(0x3b2416, 0.2)), mug);
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 85;
  const handle = shadowy(add(new THREE.Mesh(new THREE.TorusGeometry(24, 7, 12, 24, Math.PI), mugM), mug));
  handle.position.set(42, 52, 0); handle.rotation.z = -Math.PI / 2;
  add(new THREE.Mesh(new THREE.CylinderGeometry(42.6, 41.2, 18, 32, 1, true), mat(0x7d8f7a, 0.5)), mug).position.y = 62;

  // books and notes
  [[260, 42, 190, 0.05, 0x7d8f7a], [240, 36, 175, -0.08, 0xc8b28e], [270, 30, 200, 0.12, 0x4d5d6e]].reduce((y, [w, h, d, r, c]) => {
    const b = box(w, h, d, mat(c, 0.75), scene, 3);
    b.position.set(-420, DESK_Y + y + h / 2, -470); b.rotation.y = r;
    return y + h;
  }, 0);
  const paperM = mat(0xfbfaf6, 0.9);
  [[-0.2, 0], [0.12, 2], [-0.05, 4]].forEach(([r, y], i) => {
    const p = box(210, 1.5, 297, paperM);
    p.position.set(-470 + i * 14, DESK_Y + 1 + y, -160 + i * 8); p.rotation.y = r;
  });
  const notes = add(new THREE.Mesh(new THREE.PlaneGeometry(190, 270), new THREE.MeshStandardMaterial({ map: notesTexture(), roughness: 0.9 })));
  notes.rotation.x = -Math.PI / 2; notes.rotation.z = 0.05; notes.position.set(-442, DESK_Y + 6.2, -144); notes.receiveShadow = true;

  // plant
  const plant = new THREE.Group(); plant.position.set(690, DESK_Y, -540); scene.add(plant);
  shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(70, 55, 130, 24), mat(0xf1f0ec, 0.6)), plant)).position.y = 65;
  const leafM = mat(0x4f8a5b, 0.6);
  for (let i = 0; i < 11; i++) {
    const leaf = shadowy(add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), leafM), plant));
    const a = (i / 11) * Math.PI * 2, tilt = 0.45 + (i % 3) * 0.2;
    leaf.scale.set(28, 130 + (i % 3) * 35, 9);
    leaf.position.set(Math.cos(a) * 40, 210 + (i % 3) * 25, Math.sin(a) * 40);
    leaf.rotation.set(Math.sin(a) * tilt, a, -Math.cos(a) * tilt);
  }

  // office chair, pulled out and turned a little
  const chair = new THREE.Group(); chair.position.set(260, 0, 330); chair.rotation.y = -0.55; scene.add(chair);
  const fabric = mat(0x7d8f7a, 0.85), black = mat(0x25262a, 0.45, 0.3);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spoke = box(270, 18, 40, black, chair, 6);
    spoke.position.set(Math.cos(a) * 135, 40, Math.sin(a) * 135); spoke.rotation.y = -a;
    shadowy(add(new THREE.Mesh(new THREE.SphereGeometry(22, 14, 10), black), chair)).position.set(Math.cos(a) * 262, 22, Math.sin(a) * 262);
  }
  shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(20, 26, 380, 16), chrome), chair)).position.y = 240;
  box(480, 70, 460, fabric, chair, 26).position.set(0, 465, 0);
  box(70, 280, 34, black, chair, 8).position.set(0, 560, 235);
  const back = box(440, 500, 64, fabric, chair, 28);
  back.position.set(0, 820, 250); back.rotation.x = -0.12;
  [-250, 250].forEach((x) => {
    box(30, 150, 30, black, chair, 6).position.set(x, 560, 30);
    box(60, 22, 260, black, chair, 8).position.set(x, 645, 30);
  });

  // ---------- light: soft studio daylight ----------
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8b4ac, 1.6));
  const sun = new THREE.DirectionalLight(0xfffaf0, 2.4);
  sun.position.set(-1400, 3400, 2000); sun.target.position.set(0, 300, -200);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -1700, right: 1700, top: 1700, bottom: -1700, near: 100, far: 8000 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 1.5;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xe8eeff, 0.6); fill.position.set(2500, 1500, 1500); scene.add(fill);

  // ---------- camera choreography ----------
  const LOOK = new THREE.Vector3(60, 640, -160);
  const OVERVIEW = { pos: new THREE.Vector3(2300, 2450, 3400), look: LOOK.clone() };
  const INTRO = { pos: new THREE.Vector3(3900, 4300, 6200), look: LOOK.clone() };
  const cur = { pos: INTRO.pos.clone(), look: INTRO.look.clone() };
  let tween = null, mode = "intro";
  const parallax = new THREE.Vector2(), parallaxT = new THREE.Vector2();
  let openApp = () => {};

  function zoomPose() {
    const v = THREE.MathUtils.degToRad(camera.fov) / 2;
    const dH = (SCREEN.h / 2) / Math.tan(v) / 0.94;
    const dW = (SCREEN.w / 2) / (Math.tan(v) * camera.aspect) / 0.96;
    return { pos: new THREE.Vector3(SCREEN_C.x, SCREEN_C.y, SCREEN_C.z + Math.max(dH, dW)), look: SCREEN_C.clone() };
  }
  const go = (to, ms, done) => (tween = { from: { pos: cur.pos.clone(), look: cur.look.clone() }, to, t0: performance.now(), ms, done });

  function setScreenInteractive(on) {
    osEl.style.pointerEvents = on ? "auto" : "none";
    leaveBtn.hidden = !on;
    hud.classList.toggle("hide", on);
  }
  const idleHint = phone ? "Tap the computer" : "Click the computer";
  function zoomIn(app) {
    if (app) openApp(app);
    if (mode === "zoom" || mode === "moving") return;
    mode = "moving"; hud.classList.add("hide"); setHover(null);
    go(zoomPose(), 850, () => {
      mode = "zoom";
      if (phone) onEnterScreen(); // phones read the desktop full screen
      else setScreenInteractive(true);
    });
  }
  function zoomOut() {
    if (mode !== "zoom") return;
    mode = "moving"; setScreenInteractive(false);
    go(OVERVIEW, 800, () => { mode = "overview"; hud.textContent = idleHint; hud.classList.remove("hide"); });
  }
  setScreenInteractive(false);
  hud.classList.add("hide");

  // ---------- pointer ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const screenTargets = [hole, bezel];
  let hovered = false;
  function setHover(on) {
    if (hovered === on) return;
    hovered = on;
    stage.classList.toggle("pointer", on);
    if (mode === "overview") { hud.textContent = on ? "Use the computer" : idleHint; hud.classList.remove("hide"); }
  }
  function hitsScreen(e) {
    const r = stage.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(screenTargets, false).length > 0;
  }
  stage.addEventListener("pointermove", (e) => {
    if (mode !== "overview") return;
    parallaxT.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    setHover(hitsScreen(e));
  });
  stage.addEventListener("click", (e) => {
    if (mode !== "overview" || !hitsScreen(e)) return;
    stage.classList.remove("pointer");
    zoomIn(null);
  });
  stage.addEventListener("pointerleave", () => parallaxT.set(0, 0));
  leaveBtn.addEventListener("click", zoomOut);
  addEventListener("keydown", (e) => { if (e.key === "Escape") zoomOut(); });

  // ---------- size ----------
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.8 ? 58 : camera.aspect < 1.2 ? 48 : 38;
    camera.updateProjectionMatrix();
    gl.setSize(w, h); css.setSize(w, h);
    if (mode === "zoom") { const z = zoomPose(); cur.pos.copy(z.pos); cur.look.copy(z.look); }
  }
  addEventListener("resize", resize);
  resize();

  // ---------- loop ----------
  const zero = new THREE.Vector2(), UP = new THREE.Vector3(0, 1, 0), orbit = new THREE.Vector3();
  const loop = (now) => {
    if (tween) {
      const t = Math.min(1, (now - tween.t0) / tween.ms), k = ease(t);
      cur.pos.lerpVectors(tween.from.pos, tween.to.pos, k);
      cur.look.lerpVectors(tween.from.look, tween.to.look, k);
      if (t === 1) { const d = tween.done; tween = null; d && d(); }
    }
    parallax.lerp(mode === "overview" && !reduceMotion ? parallaxT : zero, 0.08);
    // the mouse swings the camera around the desk, like walking around it
    orbit.copy(cur.pos).sub(cur.look).applyAxisAngle(UP, -parallax.x * 0.32);
    camera.position.copy(cur.look).add(orbit);
    camera.position.y -= parallax.y * 420;
    camera.lookAt(cur.look);
    led.material.color.setHex(Math.sin(now / 600) > -0.6 ? 0x3ddc84 : 0x1d6b40);
    gl.render(scene, camera);
    css.render(scene, camera);
  };
  gl.setAnimationLoop(loop);

  return {
    begin() {
      mode = "moving";
      go(OVERVIEW, reduceMotion ? 1 : 1800, () => {
        mode = "overview";
        hud.textContent = idleHint;
        hud.classList.remove("hide");
      });
    },
    zoomIn, zoomOut,
    setOpenApp(fn) { openApp = fn; },
    // phones: stop drawing the room while the full-screen desktop covers it
    pause() { gl.setAnimationLoop(null); stage.classList.add("away"); },
    resume() { stage.classList.remove("away"); gl.setAnimationLoop(loop); },
    getScale: () => SCREEN_PX.w / osEl.getBoundingClientRect().width,
  };
}

// ---------- procedural textures ----------
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function woodTexture() {
  const t = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = "#c9a57a"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      const y = Math.random() * h;
      g.strokeStyle = `rgba(${110 + Math.random() * 30},${70 + Math.random() * 20},35,${0.06 + Math.random() * 0.1})`;
      g.lineWidth = 1 + Math.random() * 3;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 90 + i) * 4);
      g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function notesTexture() {
  return canvasTex(380, 540, (g, w) => {
    g.fillStyle = "#fbfaf6"; g.fillRect(0, 0, w, 540);
    g.strokeStyle = "#c9d3ef"; g.lineWidth = 1;
    for (let y = 60; y < 540; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = "#1c1d1f"; g.font = "700 24px 'IBM Plex Sans', sans-serif"; g.fillText("Ideas", 24, 44);
    const L = [[70, [140, 200, 260]], [170, [120, 180, 240, 300]], [270, [170, 250]]];
    g.strokeStyle = "#4d5d6e"; g.lineWidth = 1.5;
    for (let i = 0; i < L.length - 1; i++) L[i][1].forEach((ya) => L[i + 1][1].forEach((yb) => { g.beginPath(); g.moveTo(L[i][0], ya); g.lineTo(L[i + 1][0], yb); g.stroke(); }));
    L.forEach(([x, ys]) => ys.forEach((y) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.strokeStyle = "#1c1d1f"; g.lineWidth = 2; g.stroke(); }));
    g.fillStyle = "#55524d"; g.font = "600 18px 'IBM Plex Sans', sans-serif"; g.fillText("verify before you trust", 40, 380);
    g.fillStyle = "#9aa0b5";
    for (let i = 0; i < 6; i++) g.fillRect(24, 410 + i * 22, w - 48 - (i % 3) * 40, 5);
  });
}
