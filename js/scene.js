// The 3D room: a night-time research desk with a working computer.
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

export function startScene({ stage, osEl, hud, leaveBtn }) {
  // ---------- renderers ----------
  const css = new CSS3DRenderer();
  css.domElement.className = "css3d";
  stage.appendChild(css.domElement);

  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  gl.domElement.className = "gl";
  gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.05;
  stage.appendChild(gl.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0f1f);
  scene.fog = new THREE.Fog(0x0b0f1f, 3200, 7000);

  const camera = new THREE.PerspectiveCamera(38, 1, 10, 20000);

  // ---------- materials ----------
  const mat = (color, rough = 0.7, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const shadowy = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const add = (m, parent = scene) => { parent.add(m); return m; };

  // ---------- room ----------
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), mat(0x161a26, 0.95)));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;

  const wall = add(new THREE.Mesh(new THREE.PlaneGeometry(9000, 4000), mat(0x262c45, 0.95)));
  wall.position.set(0, 2000, -720); wall.receiveShadow = true;

  const side = add(new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), mat(0x1f2439, 0.95)));
  side.rotation.y = Math.PI / 2; side.position.set(-1500, 2000, 1000); side.receiveShadow = true;

  // window on the side wall: a cool rectangle of night sky with a moon-lit glow
  const win = add(new THREE.Mesh(new THREE.PlaneGeometry(900, 1100), new THREE.MeshBasicMaterial({ map: skyTexture() })));
  win.rotation.y = Math.PI / 2; win.position.set(-1495, 1650, 200);
  const frameM = mat(0x0d1020, 0.6);
  [[0, 560, 960, 40], [0, -560, 960, 40], [0, 0, 960, 24]].forEach(([y, , w]) => {
    const b = add(new THREE.Mesh(new THREE.BoxGeometry(30, 40, w), frameM));
    b.position.set(-1490, 1650 + y, 200);
  });
  [[-470], [470], [0]].forEach(([z]) => {
    const b = add(new THREE.Mesh(new THREE.BoxGeometry(30, 1160, z ? 40 : 24), frameM));
    b.position.set(-1490, 1650, 200 + z);
  });

  // ---------- desk ----------
  const wood = mat(0x7a5236, 0.62); wood.map = woodTexture();
  const top = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(1900, 40, 820, 3, 8), wood)));
  top.position.set(0, DESK_Y - 20, -280);
  const legM = mat(0x22252e, 0.4, 0.6);
  [[-890, -650], [890, -650], [-890, 80], [890, 80]].forEach(([x, z]) => {
    const l = shadowy(add(new THREE.Mesh(new THREE.BoxGeometry(40, DESK_Y - 40, 40), legM)));
    l.position.set(x, (DESK_Y - 40) / 2, z);
  });

  // ---------- computer ----------
  const pc = new THREE.Group(); scene.add(pc);
  const shell = mat(0x2a2e38, 0.45, 0.2);
  const bezel = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(SCREEN.w + 44, SCREEN.h + 64, 36, 4, 10), shell), pc));
  bezel.position.set(0, SCREEN_C.y - 8, SCREEN_C.z - 19);
  const chin = add(new THREE.Mesh(new THREE.PlaneGeometry(60, 6), new THREE.MeshBasicMaterial({ color: 0x3a3f4d })), pc);
  chin.position.set(0, SCREEN_C.y - SCREEN.h / 2 - 22, SCREEN_C.z + 0.5);
  const led = add(new THREE.Mesh(new THREE.CircleGeometry(3.5, 16), new THREE.MeshBasicMaterial({ color: 0x3ddc84 })), pc);
  led.position.set(SCREEN.w / 2 - 6, SCREEN_C.y - SCREEN.h / 2 - 22, SCREEN_C.z + 0.6);
  const back = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(420, 260, 60, 3, 20), shell), pc));
  back.position.set(0, SCREEN_C.y, SCREEN_C.z - 60);
  const neck = shadowy(add(new THREE.Mesh(new THREE.BoxGeometry(70, 250, 34), mat(0x9aa0ad, 0.35, 0.8)), pc));
  neck.position.set(0, DESK_Y + 125, SCREEN_C.z - 90);
  const base = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(280, 12, 200, 2, 5), mat(0x9aa0ad, 0.35, 0.8)), pc));
  base.position.set(0, DESK_Y + 6, SCREEN_C.z - 70);

  // the cut-out: transparent hole in the WebGL canvas where the HTML screen shows through
  const hole = add(new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h),
    new THREE.MeshBasicMaterial({ color: 0x000000, blending: THREE.NoBlending, opacity: 0, transparent: false, premultipliedAlpha: true })), pc);
  hole.position.copy(SCREEN_C);

  // the HTML desktop itself
  const screenObj = new CSS3DObject(osEl);
  screenObj.position.copy(SCREEN_C);
  screenObj.scale.setScalar(SCREEN.w / SCREEN_PX.w);
  scene.add(screenObj);

  // light the screen gives off
  const glow = add(new THREE.PointLight(0x8a9bff, 2.2, 1600, 0));
  glow.position.set(0, SCREEN_C.y, SCREEN_C.z + 260);

  // keyboard with real keys
  const kb = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(450, 22, 150, 2, 6), mat(0x2d313c, 0.5))));
  kb.position.set(-10, DESK_Y + 11, -150); kb.rotation.y = 0.03;
  const keyGeo = new RoundedBoxGeometry(26, 10, 26, 2, 3);
  const keys = new THREE.InstancedMesh(keyGeo, mat(0xe9e5d6, 0.55), 15 * 5);
  const dummy = new THREE.Object3D(); let k = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) {
    const isSpace = r === 4 && c > 4 && c < 10;
    if (r === 4 && c > 5 && c < 10) { dummy.scale.set(0, 0, 0); }
    else dummy.scale.set(isSpace ? 5.6 : 1, 1, 1);
    dummy.position.set(-196 + c * 28 + (isSpace ? 70 : 0), 15, -56 + r * 28);
    dummy.updateMatrix(); keys.setMatrixAt(k++, dummy.matrix);
  }
  keys.castShadow = true; kb.add(keys);
  const accentKeys = new THREE.InstancedMesh(keyGeo, mat(0xffb238, 0.5), 3);
  [[0, 0], [14, 0], [14, 3]].forEach(([c, r], i) => { dummy.scale.set(1, 1.02, 1); dummy.position.set(-196 + c * 28, 15.2, -56 + r * 28); dummy.updateMatrix(); accentKeys.setMatrixAt(i, dummy.matrix); });
  kb.add(accentKeys);

  // mouse and pad
  const pad = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(300, 4, 240, 2, 2), mat(0x3b4cc0, 0.9))));
  pad.position.set(380, DESK_Y + 2, -150);
  const mouse = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(62, 32, 104, 4, 16), mat(0xe9e5d6, 0.45))));
  mouse.position.set(375, DESK_Y + 20, -140); mouse.rotation.y = -0.15;

  // desk lamp (the warm key light)
  const lampM = mat(0xe2483d, 0.35, 0.3);
  const lamp = new THREE.Group(); lamp.position.set(-760, DESK_Y, -460); scene.add(lamp);
  shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(80, 90, 18, 40), lampM), lamp)).position.y = 9;
  const arm1 = shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 420, 16), mat(0xb8bcc6, 0.3, 0.8)), lamp));
  arm1.position.set(40, 210, 0); arm1.rotation.z = -0.2;
  const arm2 = shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 360, 16), mat(0xb8bcc6, 0.3, 0.8)), lamp));
  arm2.position.set(200, 470, 40); arm2.rotation.z = -1.1; arm2.rotation.y = -0.3;
  const head = shadowy(add(new THREE.Mesh(new THREE.ConeGeometry(85, 140, 32, 1, true), lampM), lamp));
  head.material.side = THREE.DoubleSide;
  head.position.set(355, 520, 90); head.rotation.z = 0.75;
  const bulb = add(new THREE.Mesh(new THREE.SphereGeometry(30, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff1d6 })), lamp);
  bulb.position.set(330, 490, 90);

  const spot = new THREE.SpotLight(0xffc98f, 7, 0, 0.75, 0.55, 0);
  spot.position.set(-760 + 330, DESK_Y + 490, -460 + 90);
  spot.target.position.set(-150, DESK_Y, -230);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.camera.near = 50; spot.shadow.camera.far = 3000;
  spot.shadow.bias = -0.0004;
  scene.add(spot, spot.target);

  // coffee mug
  const mugM = mat(0xf4f1e6, 0.4);
  const mug = new THREE.Group(); mug.position.set(560, DESK_Y, -330); scene.add(mug);
  shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(42, 38, 100, 32, 1, true), mugM), mug)).position.y = 50;
  mug.children[0].material.side = THREE.DoubleSide;
  add(new THREE.Mesh(new THREE.CircleGeometry(38, 32), mugM), mug).rotation.x = -Math.PI / 2;
  const coffee = add(new THREE.Mesh(new THREE.CircleGeometry(39, 32), mat(0x2b1a10, 0.2)), mug);
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 85;
  const handle = shadowy(add(new THREE.Mesh(new THREE.TorusGeometry(24, 7, 12, 24, Math.PI), mugM), mug));
  handle.position.set(42, 52, 0); handle.rotation.z = -Math.PI / 2;
  const mugBand = add(new THREE.Mesh(new THREE.CylinderGeometry(42.6, 41.2, 18, 32, 1, true), mat(0x3b4cc0, 0.4)), mug);
  mugBand.position.y = 62;

  // stack of papers and books
  const bookColors = [0x3b4cc0, 0xffb238, 0x2f7d6d, 0xe2483d];
  [[260, 42, 190, 0.05], [240, 36, 175, -0.08], [270, 30, 200, 0.12]].reduce((y, [w, h, d, r], i) => {
    const b = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 3), mat(bookColors[i], 0.75))));
    b.position.set(-430, DESK_Y + y + h / 2, -470); b.rotation.y = r;
    return y + h;
  }, 0);
  const paperM = mat(0xf7f5ee, 0.9);
  [[-0.2, 0], [0.12, 2], [-0.05, 4]].forEach(([r, y], i) => {
    const p = shadowy(add(new THREE.Mesh(new THREE.BoxGeometry(210, 1.5, 297), paperM)));
    p.position.set(-470 + i * 14, DESK_Y + 1 + y, -160 + i * 8); p.rotation.y = r;
  });
  // a printed figure on the top sheet
  const fig = add(new THREE.Mesh(new THREE.PlaneGeometry(190, 270), new THREE.MeshStandardMaterial({ map: paperTexture(), roughness: 0.9 })));
  fig.rotation.x = -Math.PI / 2; fig.rotation.z = 0.05; fig.position.set(-442, DESK_Y + 6.2, -144); fig.receiveShadow = true;

  // plant
  const plant = new THREE.Group(); plant.position.set(820, DESK_Y, -560); scene.add(plant);
  shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(70, 55, 130, 24), mat(0xc96f4a, 0.8)), plant)).position.y = 65;
  const leafM = mat(0x3f8f5c, 0.6);
  for (let i = 0; i < 9; i++) {
    const leaf = shadowy(add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), leafM), plant));
    const a = (i / 9) * Math.PI * 2, tilt = 0.5 + (i % 3) * 0.2;
    leaf.scale.set(26, 120 + (i % 3) * 30, 9);
    leaf.position.set(Math.cos(a) * 40, 200 + (i % 3) * 25, Math.sin(a) * 40);
    leaf.rotation.set(Math.sin(a) * tilt, a, -Math.cos(a) * tilt);
  }

  // wall shelf with books + research poster
  const shelf = shadowy(add(new THREE.Mesh(new THREE.BoxGeometry(700, 24, 200), wood)));
  shelf.position.set(560, 1440, -615);
  let bx = 280;
  [[70, 260, 0x3b4cc0], [55, 230, 0xf4f1e6], [80, 280, 0xe2483d], [50, 220, 0x2f7d6d], [65, 250, 0xffb238], [48, 240, 0x2a2e38], [72, 270, 0x6d5bd0]].forEach(([w, h, c], i) => {
    const b = shadowy(add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 160), mat(c, 0.8))));
    b.position.set(bx + w / 2, 1452 + h / 2, -610); if (i === 6) { b.rotation.z = -0.25; b.position.x += 30; }
    bx += w + 4;
  });
  const poster = add(new THREE.Mesh(new THREE.PlaneGeometry(400, 557), new THREE.MeshStandardMaterial({ map: posterTexture(), roughness: 0.85 })));
  poster.position.set(-640, 1400, -716); poster.receiveShadow = true;

  // ---------- light ----------
  scene.add(new THREE.HemisphereLight(0x8c97ff, 0x120f14, 0.55));
  const moon = new THREE.DirectionalLight(0x9fb0ff, 0.9);
  moon.position.set(-2600, 2600, 600); moon.target.position.set(0, DESK_Y, -300);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -1500, right: 1500, top: 1500, bottom: -1500, near: 100, far: 7000 });
  moon.shadow.bias = -0.0006;
  scene.add(moon, moon.target);

  // ---------- camera choreography ----------
  const OVERVIEW = { pos: new THREE.Vector3(-560, 1470, 1420), look: new THREE.Vector3(30, 1080, -380) };
  const INTRO = { pos: new THREE.Vector3(-1100, 2300, 3600), look: OVERVIEW.look.clone() };
  const cur = { pos: INTRO.pos.clone(), look: INTRO.look.clone() };
  let tween = null, mode = "intro";
  const parallax = new THREE.Vector2(), parallaxT = new THREE.Vector2();

  function zoomPose() {
    const v = THREE.MathUtils.degToRad(camera.fov) / 2;
    const dH = (SCREEN.h / 2) / Math.tan(v) / 0.94;
    const dW = (SCREEN.w / 2) / (Math.tan(v) * camera.aspect) / 0.96;
    const d = Math.max(dH, dW);
    return { pos: new THREE.Vector3(SCREEN_C.x, SCREEN_C.y, SCREEN_C.z + d), look: SCREEN_C.clone() };
  }

  function go(to, ms, done) {
    tween = { from: { pos: cur.pos.clone(), look: cur.look.clone() }, to, t0: performance.now(), ms, done };
  }

  function setScreenInteractive(on) {
    osEl.style.pointerEvents = on ? "auto" : "none";
    leaveBtn.hidden = !on;
    hud.classList.toggle("hide", on);
  }

  function zoomIn() {
    if (mode === "zoom" || mode === "moving") return;
    mode = "moving"; hud.classList.add("hide");
    go(zoomPose(), 1300, () => { mode = "zoom"; setScreenInteractive(true); });
  }
  function zoomOut() {
    if (mode !== "zoom") return;
    mode = "moving"; setScreenInteractive(false);
    go(OVERVIEW, 1200, () => { mode = "overview"; hud.textContent = "Click the screen to use the computer"; hud.classList.remove("hide"); });
  }

  setScreenInteractive(false);
  hud.classList.add("hide");

  // ---------- pointer ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const hitTargets = [hole, bezel];
  const overScreen = (e) => {
    const r = stage.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(hitTargets, false).length > 0;
  };
  stage.addEventListener("pointermove", (e) => {
    if (mode !== "overview") return;
    parallaxT.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    stage.classList.toggle("pointer", overScreen(e));
  });
  stage.addEventListener("click", (e) => {
    if (mode === "overview" && overScreen(e)) { stage.classList.remove("pointer"); zoomIn(); }
  });
  leaveBtn.addEventListener("click", zoomOut);
  addEventListener("keydown", (e) => { if (e.key === "Escape") zoomOut(); });

  // ---------- size ----------
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    camera.aspect = w / h;
    camera.fov = camera.aspect < 1 ? 55 : 38;
    camera.updateProjectionMatrix();
    gl.setSize(w, h); css.setSize(w, h);
    if (mode === "zoom") { const z = zoomPose(); cur.pos.copy(z.pos); cur.look.copy(z.look); }
  }
  addEventListener("resize", resize);
  resize();

  // ---------- loop ----------
  const lookOffset = new THREE.Vector3();
  gl.setAnimationLoop((now) => {
    if (tween) {
      const t = Math.min(1, (now - tween.t0) / tween.ms), k = ease(t);
      cur.pos.lerpVectors(tween.from.pos, tween.to.pos, k);
      cur.look.lerpVectors(tween.from.look, tween.to.look, k);
      if (t === 1) { const d = tween.done; tween = null; d && d(); }
    }
    parallax.lerp(mode === "overview" ? parallaxT : parallax.set(0, 0), 0.05);
    camera.position.set(cur.pos.x + parallax.x * 120, cur.pos.y - parallax.y * 60, cur.pos.z);
    lookOffset.copy(cur.look);
    camera.lookAt(lookOffset);
    led.material.color.setHex(Math.sin(now / 600) > -0.6 ? 0x3ddc84 : 0x1d6b40);
    gl.render(scene, camera);
    css.render(scene, camera);
  });

  return {
    begin() {
      mode = "moving";
      go(OVERVIEW, 2600, () => {
        mode = "overview";
        hud.textContent = "Click the screen to use the computer";
        hud.classList.remove("hide");
      });
    },
    zoomIn, zoomOut,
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
    g.fillStyle = "#8a5f3f"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      const y = Math.random() * h;
      g.strokeStyle = `rgba(${40 + Math.random() * 30},${20 + Math.random() * 20},10,${0.08 + Math.random() * 0.14})`;
      g.lineWidth = 1 + Math.random() * 3;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 90 + i) * 4);
      g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function skyTexture() {
  return canvasTex(512, 640, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, "#0d1433"); grd.addColorStop(1, "#2a3570");
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`; g.fillRect(Math.random() * w, Math.random() * h * 0.8, 1.5, 1.5); }
    g.fillStyle = "#f3f0dc"; g.beginPath(); g.arc(w * 0.68, h * 0.22, 38, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#0d1433"; g.beginPath(); g.arc(w * 0.68 + 16, h * 0.22 - 8, 34, 0, Math.PI * 2); g.fill();
    // distant skyline
    g.fillStyle = "#070a1a";
    let x = 0; while (x < w) { const bw = 30 + Math.random() * 60, bh = 60 + Math.random() * 170; g.fillRect(x, h - bh, bw, bh); x += bw; }
    g.fillStyle = "rgba(255,200,120,.7)";
    for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, h - Math.random() * 150, 4, 6);
  });
}

function trace(g, x0, y0, w, amp, seed, color, lw = 3) {
  g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = "round"; g.beginPath();
  for (let x = 0; x <= w; x += 2) {
    const s = x + seed * 100;
    let v = Math.sin(s / 7) * 0.6 + Math.sin(s / 17) * 0.4 + Math.sin(s / 3.1) * 0.2;
    if ((Math.floor(s / 80) % 5 === 2) && (s % 80) < 10) v += ((s % 80) < 5 ? 1 : -1) * 2.2;
    x ? g.lineTo(x0 + x, y0 + v * amp) : g.moveTo(x0, y0 + v * amp);
  }
  g.stroke();
}

function posterTexture() {
  return canvasTex(560, 780, (g, w, h) => {
    g.fillStyle = "#f4f1e6"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#3b4cc0"; g.fillRect(0, 0, w, 150);
    g.fillStyle = "#fff"; g.font = "700 54px 'IBM Plex Sans', sans-serif"; g.fillText("Neurotext", 36, 82);
    g.font = "400 24px 'IBM Plex Sans', sans-serif"; g.fillText("Reading sentences back out of EEG", 38, 120);
    g.fillStyle = "#141a33"; g.font = "600 20px 'IBM Plex Mono', monospace";
    ["Fp1", "F7", "T7", "P7", "O1", "O2"].forEach((n, i) => {
      g.fillText(n, 30, 214 + i * 62);
      trace(g, 90, 208 + i * 62, 430, 9, i + 1, i === 2 ? "#e2483d" : "#141a33", 2.5);
    });
    g.fillStyle = "#ffb238"; g.fillRect(30, 590, 500, 4);
    g.fillStyle = "#141a33"; g.font = "600 22px 'IBM Plex Sans', sans-serif";
    g.fillText("ZuCo 1.0 / 2.0  ·  LaBraM  ·  contrastive", 30, 636);
    g.font = "400 20px 'IBM Plex Sans', sans-serif"; g.fillStyle = "#5d6385";
    g.fillText("Z. Mohamed, E-JUST", 30, 680);
    g.fillText("79 evaluation reports, honest baselines", 30, 712);
  });
}

function paperTexture() {
  return canvasTex(380, 540, (g, w, h) => {
    g.fillStyle = "#f7f5ee"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#141a33"; g.font = "700 22px 'IBM Plex Sans', sans-serif"; g.fillText("Seizure detection", 24, 44);
    g.fillStyle = "#9aa0b5";
    for (let i = 0; i < 6; i++) g.fillRect(24, 64 + i * 14, w - 48 - (i % 3) * 30, 6);
    g.strokeStyle = "#141a33"; g.lineWidth = 2; g.strokeRect(24, 170, w - 48, 180);
    trace(g, 30, 220, w - 60, 8, 3, "#3b4cc0", 2);
    trace(g, 30, 290, w - 60, 8, 7, "#e2483d", 2);
    g.fillStyle = "#9aa0b5";
    for (let i = 0; i < 9; i++) g.fillRect(24, 380 + i * 14, w - 48 - (i % 4) * 22, 6);
  });
}
