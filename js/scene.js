// The 3D room: a night-time desk with a working computer, a holographic brain,
// a neon sign, a portrait and glowing social links.
// World units are millimetres. The computer screen is a real HTML desktop (ZiadOS)
// placed with CSS3DRenderer and shown through a cut-out in the WebGL scene.
import * as THREE from "three";
import { CSS3DRenderer, CSS3DObject } from "three/addons/renderers/CSS3DRenderer.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { PROFILE } from "./data.js";

const SCREEN_PX = { w: 1280, h: 800 };
const SCREEN = { w: 620, h: 387.5 };            // mm, 16:10
const DESK_Y = 750;                             // desk surface height
const WALL_Z = -716;
const TILE_Y = 1265;
const SCREEN_C = new THREE.Vector3(0, DESK_Y + 345, -430);

const GITHUB_PATH = "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";
const LINKEDIN_PATH = "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const link = (label) => PROFILE.links.find((l) => l.label === label)?.url;

export function startScene({ stage, osEl, hud, leaveBtn }) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  scene.background = new THREE.Color(0x080b18);
  scene.fog = new THREE.Fog(0x080b18, 3200, 7000);

  const camera = new THREE.PerspectiveCamera(38, 1, 10, 20000);

  // ---------- helpers ----------
  const mat = (color, rough = 0.7, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const glow = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const shadowy = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const add = (m, parent = scene) => { parent.add(m); return m; };
  const interactive = []; // meshes the pointer can hover/click

  // ---------- room ----------
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), mat(0x141826, 0.95)));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;

  const wall = add(new THREE.Mesh(new THREE.PlaneGeometry(9000, 4000), mat(0x232842, 0.95)));
  wall.position.set(0, 2000, WALL_Z - 4); wall.receiveShadow = true;

  const side = add(new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), mat(0x1c2036, 0.95)));
  side.rotation.y = Math.PI / 2; side.position.set(-1500, 2000, 1000); side.receiveShadow = true;

  // window with a night skyline
  const sky = add(new THREE.Mesh(new THREE.PlaneGeometry(900, 1100), new THREE.MeshBasicMaterial({ map: skyTexture() })));
  sky.rotation.y = Math.PI / 2; sky.position.set(-1495, 1650, 200);
  const frameM = mat(0x0d1020, 0.6);
  [-560, 560, 0].forEach((y) => { const b = add(new THREE.Mesh(new THREE.BoxGeometry(30, 40, y ? 960 : 24), frameM)); b.position.set(-1490, 1650 + y, 200); });
  [-470, 470, 0].forEach((z) => { const b = add(new THREE.Mesh(new THREE.BoxGeometry(30, 1160, z ? 40 : 24), frameM)); b.position.set(-1490, 1650, 200 + z); });

  // ---------- desk ----------
  const wood = mat(0x7a5236, 0.62); wood.map = woodTexture();
  const top = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(1900, 40, 820, 3, 8), wood)));
  top.position.set(0, DESK_Y - 20, -280);
  const legM = mat(0x22252e, 0.4, 0.6);
  [[-890, -650], [890, -650], [-890, 80], [890, 80]].forEach(([x, z]) => {
    const l = shadowy(add(new THREE.Mesh(new THREE.BoxGeometry(40, DESK_Y - 40, 40), legM)));
    l.position.set(x, (DESK_Y - 40) / 2, z);
  });
  // LED strip under the desk edge
  const strip = add(new THREE.Mesh(new THREE.BoxGeometry(1860, 6, 6), glow(0x5ff3ff, 0.9)));
  strip.position.set(0, DESK_Y - 44, 128);
  const stripLight = add(new THREE.PointLight(0x5ff3ff, 1.2, 1400, 0));
  stripLight.position.set(0, 300, 300);

  // ---------- computer ----------
  const shell = mat(0x2a2e38, 0.45, 0.2);
  const bezel = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(SCREEN.w + 44, SCREEN.h + 64, 36, 4, 10), shell)));
  bezel.position.set(0, SCREEN_C.y - 8, SCREEN_C.z - 19);
  const led = add(new THREE.Mesh(new THREE.CircleGeometry(3.5, 16), new THREE.MeshBasicMaterial({ color: 0x3ddc84 })));
  led.position.set(SCREEN.w / 2 - 6, SCREEN_C.y - SCREEN.h / 2 - 22, SCREEN_C.z + 0.6);
  const back = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(420, 260, 60, 3, 20), shell)));
  back.position.set(0, SCREEN_C.y, SCREEN_C.z - 60);
  const metal = mat(0x9aa0ad, 0.35, 0.8);
  shadowy(add(new THREE.Mesh(new THREE.BoxGeometry(70, 250, 34), metal))).position.set(0, DESK_Y + 125, SCREEN_C.z - 90);
  shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(280, 12, 200, 2, 5), metal))).position.set(0, DESK_Y + 6, SCREEN_C.z - 70);

  const hole = add(new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h),
    new THREE.MeshBasicMaterial({ color: 0x000000, blending: THREE.NoBlending, opacity: 0, premultipliedAlpha: true })));
  hole.position.copy(SCREEN_C);

  const screenObj = new CSS3DObject(osEl);
  screenObj.position.copy(SCREEN_C);
  screenObj.scale.setScalar(SCREEN.w / SCREEN_PX.w);
  scene.add(screenObj);

  const screenGlow = add(new THREE.PointLight(0x8a9bff, 2.2, 1600, 0));
  screenGlow.position.set(0, SCREEN_C.y, SCREEN_C.z + 260);

  // keyboard
  const kb = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(450, 22, 150, 2, 6), mat(0x2d313c, 0.5))));
  kb.position.set(-10, DESK_Y + 11, -150); kb.rotation.y = 0.03;
  const keyGeo = new RoundedBoxGeometry(26, 10, 26, 2, 3);
  const keys = new THREE.InstancedMesh(keyGeo, mat(0xe9e5d6, 0.55), 75);
  const dummy = new THREE.Object3D(); let k = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) {
    const isSpace = r === 4 && c === 5;
    dummy.scale.set(r === 4 && c > 5 && c < 10 ? 0 : isSpace ? 5.6 : 1, 1, 1);
    dummy.position.set(-196 + c * 28 + (isSpace ? 70 : 0), 15, -56 + r * 28);
    dummy.updateMatrix(); keys.setMatrixAt(k++, dummy.matrix);
  }
  keys.castShadow = true; kb.add(keys);
  const accent = new THREE.InstancedMesh(keyGeo, glow(0xffb238, 0.95), 3);
  [[0, 0], [14, 0], [14, 3]].forEach(([c, r], i) => { dummy.scale.set(1, 1.02, 1); dummy.position.set(-196 + c * 28, 15.2, -56 + r * 28); dummy.updateMatrix(); accent.setMatrixAt(i, dummy.matrix); });
  kb.add(accent);

  // mouse and pad
  shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(300, 4, 240, 2, 2), mat(0x3b4cc0, 0.9)))).position.set(380, DESK_Y + 2, -150);
  const mouse = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(62, 32, 104, 4, 16), mat(0xe9e5d6, 0.45))));
  mouse.position.set(375, DESK_Y + 20, -140); mouse.rotation.y = -0.15;

  // desk lamp
  const lampM = mat(0xe2483d, 0.35, 0.3);
  const lamp = new THREE.Group(); lamp.position.set(-760, DESK_Y, -460); scene.add(lamp);
  shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(80, 90, 18, 40), lampM), lamp)).position.y = 9;
  const chrome = mat(0xb8bcc6, 0.3, 0.8);
  const arm1 = shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 420, 16), chrome), lamp));
  arm1.position.set(40, 210, 0); arm1.rotation.z = -0.2;
  const arm2 = shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 360, 16), chrome), lamp));
  arm2.position.set(200, 470, 40); arm2.rotation.z = -1.1; arm2.rotation.y = -0.3;
  const head = shadowy(add(new THREE.Mesh(new THREE.ConeGeometry(85, 140, 32, 1, true), lampM), lamp));
  head.material = lampM.clone(); head.material.side = THREE.DoubleSide;
  head.position.set(355, 520, 90); head.rotation.z = 0.75;
  add(new THREE.Mesh(new THREE.SphereGeometry(30, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false })), lamp).position.set(330, 490, 90);

  const spot = new THREE.SpotLight(0xffc98f, 7, 0, 0.75, 0.55, 0);
  spot.position.set(-430, DESK_Y + 490, -370);
  spot.target.position.set(-150, DESK_Y, -230);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.camera.near = 50; spot.shadow.camera.far = 3000;
  spot.shadow.bias = -0.0004;
  scene.add(spot, spot.target);

  // dust floating in the lamp light
  const DUST = 260;
  const dustPos = new Float32Array(DUST * 3), dustSeed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    dustPos.set([-650 + Math.random() * 700, DESK_Y + Math.random() * 560, -620 + Math.random() * 620], i * 3);
    dustSeed[i] = Math.random() * 100;
  }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffd9a8, size: 4, map: dotTexture(), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })));

  // coffee mug with steam
  const mugM = mat(0xf4f1e6, 0.4);
  const mug = new THREE.Group(); mug.position.set(690, DESK_Y, -250); scene.add(mug);
  const mugBody = shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(42, 38, 100, 32, 1, true), mugM.clone()), mug));
  mugBody.material.side = THREE.DoubleSide; mugBody.position.y = 50;
  add(new THREE.Mesh(new THREE.CircleGeometry(38, 32), mugM), mug).rotation.x = -Math.PI / 2;
  const coffee = add(new THREE.Mesh(new THREE.CircleGeometry(39, 32), mat(0x2b1a10, 0.2)), mug);
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 85;
  const handle = shadowy(add(new THREE.Mesh(new THREE.TorusGeometry(24, 7, 12, 24, Math.PI), mugM), mug));
  handle.position.set(42, 52, 0); handle.rotation.z = -Math.PI / 2;
  add(new THREE.Mesh(new THREE.CylinderGeometry(42.6, 41.2, 18, 32, 1, true), mat(0x3b4cc0, 0.4)), mug).position.y = 62;
  const steam = [];
  for (let i = 0; i < 3; i++) {
    const s = add(new THREE.Mesh(new THREE.PlaneGeometry(40, 120), new THREE.MeshBasicMaterial({ map: steamTexture(), transparent: true, opacity: 0, depthWrite: false })), mug);
    s.position.set((i - 1) * 12, 150, 0); s.userData.phase = i / 3; steam.push(s);
  }

  // books and notes
  const bookColors = [0x3b4cc0, 0xffb238, 0x2f7d6d];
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
  const notes = add(new THREE.Mesh(new THREE.PlaneGeometry(190, 270), new THREE.MeshStandardMaterial({ map: notesTexture(), roughness: 0.9 })));
  notes.rotation.x = -Math.PI / 2; notes.rotation.z = 0.05; notes.position.set(-442, DESK_Y + 6.2, -144); notes.receiveShadow = true;

  // plant
  const plant = new THREE.Group(); plant.position.set(840, DESK_Y, -580); scene.add(plant);
  shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(70, 55, 130, 24), mat(0xc96f4a, 0.8)), plant)).position.y = 65;
  const leafM = mat(0x3f8f5c, 0.6);
  for (let i = 0; i < 9; i++) {
    const leaf = shadowy(add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), leafM), plant));
    const a = (i / 9) * Math.PI * 2, tilt = 0.5 + (i % 3) * 0.2;
    leaf.scale.set(26, 120 + (i % 3) * 30, 9);
    leaf.position.set(Math.cos(a) * 40, 200 + (i % 3) * 25, Math.sin(a) * 40);
    leaf.rotation.set(Math.sin(a) * tilt, a, -Math.cos(a) * tilt);
  }

  // ---------- hologram brain (the centrepiece) ----------
  const holo = new THREE.Group(); holo.position.set(520, DESK_Y, -470); scene.add(holo);
  shadowy(add(new THREE.Mesh(new THREE.CylinderGeometry(78, 90, 26, 48), mat(0x1b1f2c, 0.35, 0.7)), holo)).position.y = 13;
  const ring = add(new THREE.Mesh(new THREE.TorusGeometry(64, 4, 12, 64), glow(0x5ff3ff, 1)), holo);
  ring.rotation.x = -Math.PI / 2; ring.position.y = 27;
  const beam = add(new THREE.Mesh(new THREE.CylinderGeometry(175, 60, 230, 48, 1, true), glow(0x5ff3ff, 0.07)), holo);
  beam.material.side = THREE.DoubleSide; beam.position.y = 140;
  const holoLight = add(new THREE.PointLight(0x5ff3ff, 1.6, 900, 0), holo); holoLight.position.y = 260;

  const brain = new THREE.Group(); brain.position.y = 330; holo.add(brain);
  const { nodes, edges } = makeBrain();
  const nodeGeo = new THREE.BufferGeometry(); nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodes, 3));
  const nodeMat = new THREE.PointsMaterial({ color: 0x9ff8ff, size: 9, map: dotTexture(), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  add(new THREE.Points(nodeGeo, nodeMat), brain);
  const edgePos = new Float32Array(edges.length * 6);
  edges.forEach(([a, b], i) => { edgePos.set(nodes.subarray(a * 3, a * 3 + 3), i * 6); edgePos.set(nodes.subarray(b * 3, b * 3 + 3), i * 6 + 3); });
  const edgeGeo = new THREE.BufferGeometry(); edgeGeo.setAttribute("position", new THREE.BufferAttribute(edgePos, 3));
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x3fb8ff, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  add(new THREE.LineSegments(edgeGeo, edgeMat), brain);
  // signals travelling along the connections
  const PULSES = 70;
  const pulsePos = new Float32Array(PULSES * 3);
  const pulses = Array.from({ length: PULSES }, () => ({ e: (Math.random() * edges.length) | 0, t: Math.random(), v: 0.6 + Math.random() * 1.2 }));
  const pulseGeo = new THREE.BufferGeometry(); pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePos, 3));
  const pulseMat = new THREE.PointsMaterial({ color: 0xffe08a, size: 16, map: dotTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  add(new THREE.Points(pulseGeo, pulseMat), brain);
  // invisible hit volume for the brain
  const brainHit = add(new THREE.Mesh(new THREE.SphereGeometry(170, 12, 10), new THREE.MeshBasicMaterial({ visible: false })), holo);
  brainHit.position.y = 330;
  brainHit.userData = { label: "Explore my projects", action: "projects", hoverTarget: brain };
  interactive.push(brainHit);

  // ---------- wall: neon name, portrait, shelf, social tiles ----------
  // neon sign
  const neonTex = new THREE.CanvasTexture(document.createElement("canvas"));
  const neon = add(new THREE.Mesh(new THREE.PlaneGeometry(1100, 330), new THREE.MeshBasicMaterial({ map: neonTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })));
  neon.position.set(-230, 1620, WALL_Z + 6);
  const neonLight = add(new THREE.PointLight(0xff5fd2, 0, 1500, 0));
  neonLight.position.set(-230, 1600, WALL_Z + 220);
  document.fonts.load('120px "Tilt Neon"').catch(() => {}).finally(() => {
    neon.material.map = neonTexture(); neon.material.needsUpdate = true;
  });

  // portrait
  const portrait = new THREE.Group(); portrait.position.set(-640, 1210, WALL_Z + 14); scene.add(portrait);
  shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(360, 360, 24, 3, 6), mat(0x15192a, 0.35, 0.4)), portrait));
  const photoTex = new THREE.TextureLoader().load("assets/ziad.webp", (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
  const photo = add(new THREE.Mesh(new THREE.PlaneGeometry(316, 316), new THREE.MeshStandardMaterial({ map: photoTex, roughness: 0.55 })), portrait);
  photo.position.z = 12.5;
  const frameGlow = add(new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshBasicMaterial({ map: haloTexture("#5ff3ff"), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })), portrait);
  frameGlow.position.z = -2;
  photo.userData = { label: "About me", action: "about", hoverTarget: portrait, halo: frameGlow };
  interactive.push(photo);

  // shelf with books
  const shelf = shadowy(add(new THREE.Mesh(new THREE.BoxGeometry(700, 24, 200), wood)));
  shelf.position.set(560, 1440, -615);
  let bx = 280;
  [[70, 260, 0x3b4cc0], [55, 230, 0xf4f1e6], [80, 280, 0xe2483d], [50, 220, 0x2f7d6d], [65, 250, 0xffb238], [48, 240, 0x2a2e38], [72, 270, 0x6d5bd0]].forEach(([w, h, c], i) => {
    const b = shadowy(add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 160), mat(c, 0.8))));
    b.position.set(bx + w / 2, 1452 + h / 2, -610); if (i === 6) { b.rotation.z = -0.25; b.position.x += 30; }
    bx += w + 4;
  });

  // floating social tiles
  const socials = [
    { label: "Open my GitHub", url: link("GitHub"), x: 640, color: "#181c2b", fg: "#ffffff", ring: "#c7d0ff", path: GITHUB_PATH, glowHex: 0xc7d0ff },
    { label: "Open my LinkedIn", url: link("LinkedIn"), x: 840, color: "#0a66c2", fg: "#ffffff", ring: "#7cc4ff", path: LINKEDIN_PATH, glowHex: 0x5fb4ff },
  ].map((s, i) => {
    const g = new THREE.Group(); g.position.set(s.x, TILE_Y, WALL_Z + 90); scene.add(g);
    const tile = shadowy(add(new THREE.Mesh(new RoundedBoxGeometry(150, 150, 26, 4, 22), [
      mat(s.color, 0.4), mat(s.color, 0.4), mat(s.color, 0.4), mat(s.color, 0.4),
      new THREE.MeshStandardMaterial({ map: logoTexture(s), roughness: 0.35, emissive: 0xffffff, emissiveMap: logoTexture(s), emissiveIntensity: 0.25 }),
      mat(s.color, 0.4),
    ]), g));
    const halo = add(new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshBasicMaterial({ map: haloTexture(s.ring), transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })), g);
    halo.position.z = -16;
    tile.userData = { label: s.label, url: s.url, hoverTarget: g, halo, phase: i * 1.7 };
    interactive.push(tile);
    return { g, tile, halo, phase: i * 1.7 };
  });

  // ---------- light ----------
  scene.add(new THREE.HemisphereLight(0x8c97ff, 0x120f14, 0.5));
  const moon = new THREE.DirectionalLight(0x9fb0ff, 0.85);
  moon.position.set(-2600, 2600, 600); moon.target.position.set(0, DESK_Y, -300);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -1500, right: 1500, top: 1500, bottom: -1500, near: 100, far: 7000 });
  moon.shadow.bias = -0.0006;
  scene.add(moon, moon.target);

  // ---------- camera choreography ----------
  const OVERVIEW = { pos: new THREE.Vector3(-540, 1560, 1880), look: new THREE.Vector3(70, 1150, -400) };
  const INTRO = { pos: new THREE.Vector3(-1250, 1650, 420), look: new THREE.Vector3(-1500, 1650, 200) }; // looking at the window
  const cur = { pos: INTRO.pos.clone(), look: INTRO.look.clone() };
  let tween = null, mode = "intro", neonOnAt = Infinity;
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
  const idleHint = "Click the screen, the brain, the portrait or the icons";
  function zoomIn(app) {
    if (app) openApp(app);
    if (mode === "zoom" || mode === "moving") return;
    mode = "moving"; hud.classList.add("hide"); setHover(null);
    go(zoomPose(), 1300, () => { mode = "zoom"; setScreenInteractive(true); });
  }
  function zoomOut() {
    if (mode !== "zoom") return;
    mode = "moving"; setScreenInteractive(false);
    go(OVERVIEW, 1200, () => { mode = "overview"; hud.textContent = idleHint; hud.classList.remove("hide"); });
  }
  setScreenInteractive(false);
  hud.classList.add("hide");

  // ---------- pointer ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const screenTargets = [hole, bezel];
  let hovered = null;
  function setHover(obj) {
    if (hovered === obj) return;
    hovered = obj;
    stage.classList.toggle("pointer", !!obj);
    if (mode === "overview") { hud.textContent = obj ? obj.userData.label : idleHint; hud.classList.remove("hide"); }
  }
  function pick(e) {
    const r = stage.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects([...interactive, ...screenTargets], false)[0];
    if (!hit) return null;
    if (screenTargets.includes(hit.object)) return { userData: { label: "Use the computer", action: "screen" } };
    return hit.object;
  }
  const screenStub = { userData: {} };
  stage.addEventListener("pointermove", (e) => {
    if (mode !== "overview") return;
    parallaxT.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    const p = pick(e);
    if (p && p.userData.action === "screen") { screenStub.userData = p.userData; setHover(screenStub); }
    else setHover(p);
  });
  stage.addEventListener("click", (e) => {
    if (mode !== "overview") return;
    const p = pick(e); if (!p) return;
    const d = p.userData;
    if (d.url) { window.open(d.url, "_blank", "noopener"); return; }
    stage.classList.remove("pointer");
    zoomIn(d.action === "screen" ? null : d.action);
  });
  leaveBtn.addEventListener("click", zoomOut);
  addEventListener("keydown", (e) => { if (e.key === "Escape") zoomOut(); });

  // ---------- size ----------
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    camera.aspect = w / h;
    camera.fov = camera.aspect < 1.2 ? 50 : 40;
    camera.updateProjectionMatrix();
    gl.setSize(w, h); css.setSize(w, h);
    if (mode === "zoom") { const z = zoomPose(); cur.pos.copy(z.pos); cur.look.copy(z.look); }
  }
  addEventListener("resize", resize);
  resize();

  // ---------- loop ----------
  const clock = new THREE.Clock();
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  gl.setAnimationLoop((now) => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const T = now / 1000;
    if (tween) {
      const t = Math.min(1, (now - tween.t0) / tween.ms), k = ease(t);
      cur.pos.lerpVectors(tween.from.pos, tween.to.pos, k);
      cur.look.lerpVectors(tween.from.look, tween.to.look, k);
      if (t === 1) { const d = tween.done; tween = null; d && d(); }
    }
    parallax.lerp(mode === "overview" ? parallaxT : tmpA.set(0, 0, 0), 0.05);
    camera.position.set(cur.pos.x + parallax.x * 140, cur.pos.y - parallax.y * 70, cur.pos.z);
    camera.lookAt(cur.look);

    // neon turns on with a flicker, then hums
    const since = now - neonOnAt;
    let neonLevel = 0;
    if (since > 0) {
      const flick = [[0, 1], [80, 0], [160, 1], [260, 0], [420, 1], [470, 0.2], [560, 1]];
      neonLevel = since > 700 ? 0.94 + Math.sin(T * 50) * 0.02 + (Math.random() < 0.004 ? -0.5 : 0) : flick.reduce((v, [t, l]) => (since >= t ? l : v), 0);
    }
    neon.material.opacity = neonLevel;
    neonLight.intensity = neonLevel * 1.4;

    // hologram
    const brainHover = hovered?.userData?.hoverTarget === brain;
    if (!reduceMotion) brain.rotation.y += dt * (brainHover ? 1.1 : 0.28);
    brain.position.y = 330 + Math.sin(T * 1.3) * 8;
    nodeMat.opacity = brainHover ? 1 : 0.85;
    edgeMat.opacity = (brainHover ? 0.55 : 0.3) + Math.sin(T * 3) * 0.04;
    beam.material.opacity = 0.06 + Math.sin(T * 2.2) * 0.015 + (brainHover ? 0.04 : 0);
    ring.material.opacity = 0.75 + Math.sin(T * 4) * 0.2;
    pulses.forEach((p, i) => {
      p.t += dt * p.v * (brainHover ? 2.2 : 1);
      if (p.t >= 1) {
        const [, b] = edges[p.e];
        const next = edges.findIndex((e, j) => j !== p.e && e[0] === b && Math.random() < 0.6);
        p.e = next >= 0 ? next : (Math.random() * edges.length) | 0; p.t = 0;
      }
      const [a, b] = edges[p.e];
      tmpA.fromArray(nodes, a * 3); tmpB.fromArray(nodes, b * 3);
      tmpA.lerp(tmpB, p.t);
      pulsePos[i * 3] = tmpA.x; pulsePos[i * 3 + 1] = tmpA.y; pulsePos[i * 3 + 2] = tmpA.z;
    });
    pulseGeo.attributes.position.needsUpdate = true;

    // social tiles bob and glow on hover
    socials.forEach((s) => {
      const on = hovered === s.tile;
      const target = on ? 1.18 : 1;
      s.g.scale.setScalar(THREE.MathUtils.lerp(s.g.scale.x, target, 0.15));
      s.g.position.y = TILE_Y + Math.sin(T * 1.4 + s.phase) * 10;
      s.g.rotation.y = THREE.MathUtils.lerp(s.g.rotation.y, on ? 0 : Math.sin(T * 0.8 + s.phase) * 0.18, 0.1);
      s.halo.material.opacity = THREE.MathUtils.lerp(s.halo.material.opacity, on ? 0.9 : 0.18, 0.12);
      s.tile.material[4].emissiveIntensity = on ? 0.55 : 0.25;
    });

    // portrait glow on hover
    const pOn = hovered === photo;
    portrait.scale.setScalar(THREE.MathUtils.lerp(portrait.scale.x, pOn ? 1.06 : 1, 0.15));
    frameGlow.material.opacity = THREE.MathUtils.lerp(frameGlow.material.opacity, pOn ? 0.8 : 0.12, 0.12);

    // dust drift
    if (!reduceMotion) {
      for (let i = 0; i < DUST; i++) {
        dustPos[i * 3] += Math.sin(T * 0.3 + dustSeed[i]) * 0.15;
        dustPos[i * 3 + 1] += 0.12 + Math.sin(T + dustSeed[i]) * 0.1;
        if (dustPos[i * 3 + 1] > DESK_Y + 600) dustPos[i * 3 + 1] = DESK_Y;
      }
      dustGeo.attributes.position.needsUpdate = true;
    }

    // steam
    steam.forEach((s) => {
      const p = (T * 0.25 + s.userData.phase) % 1;
      s.position.y = 110 + p * 120; s.material.opacity = Math.sin(p * Math.PI) * 0.35;
      s.rotation.y = camera.rotation.y;
    });

    led.material.color.setHex(Math.sin(now / 600) > -0.6 ? 0x3ddc84 : 0x1d6b40);
    gl.render(scene, camera);
    css.render(scene, camera);
  });

  return {
    begin() {
      mode = "moving";
      neonOnAt = performance.now() + 1500;
      go(OVERVIEW, 3400, () => {
        mode = "overview";
        hud.textContent = idleHint;
        hud.classList.remove("hide");
      });
    },
    zoomIn, zoomOut,
    setOpenApp(fn) { openApp = fn; },
    getScale: () => SCREEN_PX.w / osEl.getBoundingClientRect().width,
  };
}

// ---------- brain geometry: two hemispheres of neurons with nearby connections ----------
function makeBrain() {
  const N = 340, pts = [];
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) {
    const s = i % 2 ? 1 : -1;
    const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    let x = r * Math.cos(th), y = u, z = r * Math.sin(th);
    const shell = 0.82 + rnd() * 0.22;
    x = s * 12 + Math.abs(x) * s * 70 * shell; // keep each hemisphere on its side
    y = y * 85 * shell; z = z * 120 * shell;
    if (y < -50) y *= 0.7;                    // flatter base
    pts.push(x, y, z);
  }
  // brainstem
  for (let i = 0; i < 16; i++) pts.push((rnd() - 0.5) * 14, -60 - i * 7, 20 + (rnd() - 0.5) * 14);
  const nodes = new Float32Array(pts), n = nodes.length / 3, edges = [];
  for (let a = 0; a < n; a++) {
    const near = [];
    for (let b = 0; b < n; b++) if (a !== b) {
      const d = Math.hypot(nodes[a * 3] - nodes[b * 3], nodes[a * 3 + 1] - nodes[b * 3 + 1], nodes[a * 3 + 2] - nodes[b * 3 + 2]);
      if (d < 48) near.push([d, b]);
    }
    near.sort((p, q) => p[0] - q[0]).slice(0, 3).forEach(([, b]) => edges.push([a, b]));
  }
  return { nodes, edges };
}

// ---------- procedural textures ----------
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

let _dot;
function dotTexture() {
  return _dot || (_dot = canvasTex(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,.6)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  }));
}

function haloTexture(color) {
  return canvasTex(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 40, 128, 128, 128);
    r.addColorStop(0, color); r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  });
}

function steamTexture() {
  return canvasTex(64, 192, (g) => {
    g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 7; g.lineCap = "round"; g.filter = "blur(4px)";
    g.beginPath(); for (let y = 180; y > 10; y -= 4) g.lineTo(32 + Math.sin(y / 22) * 12, y); g.stroke();
  });
}

function logoTexture(s) {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = s.color; g.fillRect(0, 0, 256, 256);
    g.save(); g.translate(56, 56); g.scale(6, 6); g.fillStyle = s.fg; g.fill(new Path2D(s.path)); g.restore();
  });
}

function neonTexture() {
  return canvasTex(2048, 616, (g, w) => {
    const tube = (text, y, size, color, font) => {
      g.font = `${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineJoin = "round";
      for (const [blur, alpha, lw] of [[60, 0.55, 10], [24, 0.85, 7], [6, 1, 4]]) {
        g.shadowColor = color; g.shadowBlur = blur; g.globalAlpha = alpha;
        g.strokeStyle = color; g.lineWidth = lw; g.strokeText(text, w / 2, y);
      }
      g.shadowBlur = 0; g.globalAlpha = 1; g.strokeStyle = "#ffffff"; g.lineWidth = 1.6; g.strokeText(text, w / 2, y);
    };
    tube("Ziad Mohamed", 220, 230, "#ff5fd2", '"Tilt Neon", "IBM Plex Sans", sans-serif');
    tube("AI & ML Engineer", 470, 120, "#5ff3ff", '"Tilt Neon", "IBM Plex Sans", sans-serif');
  });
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
    g.fillStyle = "#070a1a";
    let x = 0; while (x < w) { const bw = 30 + Math.random() * 60, bh = 60 + Math.random() * 170; g.fillRect(x, h - bh, bw, bh); x += bw; }
    g.fillStyle = "rgba(255,200,120,.7)";
    for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, h - Math.random() * 150, 4, 6);
  });
}

function notesTexture() {
  return canvasTex(380, 540, (g, w) => {
    g.fillStyle = "#f7f5ee"; g.fillRect(0, 0, w, 540);
    g.strokeStyle = "#c9d3ef"; g.lineWidth = 1;
    for (let y = 60; y < 540; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = "#141a33"; g.font = "700 24px 'IBM Plex Sans', sans-serif"; g.fillText("Ideas", 24, 44);
    // a small hand-drawn network sketch
    const L = [[70, [140, 200, 260]], [170, [120, 180, 240, 300]], [270, [170, 250]]];
    g.strokeStyle = "#3b4cc0"; g.lineWidth = 1.5;
    for (let i = 0; i < L.length - 1; i++) L[i][1].forEach((ya) => L[i + 1][1].forEach((yb) => { g.beginPath(); g.moveTo(L[i][0], ya); g.lineTo(L[i + 1][0], yb); g.stroke(); }));
    L.forEach(([x, ys]) => ys.forEach((y) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.strokeStyle = "#141a33"; g.lineWidth = 2; g.stroke(); }));
    g.fillStyle = "#e2483d"; g.font = "600 18px 'IBM Plex Sans', sans-serif"; g.fillText("verify before you trust", 40, 380);
    g.fillStyle = "#9aa0b5";
    for (let i = 0; i < 6; i++) g.fillRect(24, 410 + i * 22, w - 48 - (i % 3) * 40, 5);
  });
}
