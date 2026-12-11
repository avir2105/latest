import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/* Procedural low-poly noodle-bar kiosk. No external models or textures. */

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const lit = (color, intensity = 1) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(color), emissiveIntensity: intensity });
const mat = (color, rough = 0.8, metal = 0.05) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, flatShading: true });

function neonText(ctx, w, h, lines, palette) {
  ctx.fillStyle = "#0a0716"; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  lines.forEach((l) => {
    ctx.font = l.font;
    ctx.shadowColor = l.color; ctx.shadowBlur = l.blur ?? 28;
    ctx.fillStyle = l.color;
    ctx.fillText(l.text, w / 2, l.y);
    ctx.shadowBlur = 8; ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 0.85;
    ctx.fillText(l.text, w / 2, l.y); ctx.globalAlpha = 1;
  });
  ctx.shadowBlur = 0;
  ctx.strokeStyle = palette.cyan; ctx.lineWidth = 10; ctx.shadowColor = palette.cyan; ctx.shadowBlur = 24;
  ctx.strokeRect(14, 14, w - 28, h - 28);
}

export function createScene(canvas, cfg, opts) {
  const P = cfg.visual.palette;
  const V = cfg.visual;
  const mobile = opts.mobile;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: "high-performance" });
  renderer.setClearColor(P.bg, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const maxDpr = mobile ? V.mobile.maxPixelRatio : V.mobile.desktopMaxPixelRatio;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(P.bg);
  scene.fog = new THREE.FogExp2(P.bg, 0.018);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 120);
  const target = new THREE.Vector3(0.1, 2.0, 0.8);

  /* ---------- lights ---------- */
  scene.add(new THREE.HemisphereLight(0x5a5fa0, 0x120a1c, 0.55));
  const key = new THREE.DirectionalLight(0xb9c4ff, 0.55);
  key.position.set(-6, 10, 8);
  if (!mobile) {
    key.castShadow = true;
    const s = V.mobile.desktopShadowMap; key.shadow.mapSize.set(s, s);
    Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
    key.shadow.bias = -0.0006;
  }
  scene.add(key);
  const cyanL = new THREE.PointLight(P.cyan, 38, 16, 1.6); cyanL.position.set(-1.4, 4.2, 2.6); scene.add(cyanL);
  const magL = new THREE.PointLight(P.magenta, 34, 16, 1.6); magL.position.set(2.4, 4.0, 2.8); scene.add(magL);
  const warmL = new THREE.PointLight(P.warm, 26, 9, 1.8); warmL.position.set(0, 1.9, 1.3); scene.add(warmL);
  const winL = new THREE.PointLight(P.warm, 14, 7, 1.8); winL.position.set(0, 2.2, 0.2); scene.add(winL);

  /* ---------- ground, glow, reflection ---------- */
  const world = new THREE.Group(); scene.add(world);
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.9, 0.3, 40), mat(0x120f22, 0.35, 0.3));
  plat.position.y = -0.15; plat.receiveShadow = true; world.add(plat);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(7.75, 0.045, 6, 80), lit(P.cyan, 1.4));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.01; world.add(rim);

  const glowTex = canvasTex(512, 512, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.35, "rgba(255,255,255,0.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const addGlow = (color, x, z, size, op) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); world.add(m); return m;
  };
  addGlow(P.cyan, -1.6, 3.6, 8, 0.55); addGlow(P.magenta, 2.0, 3.9, 8, 0.5); addGlow(P.warm, 0, 2.4, 6, 0.4);
  // faint reflection of the neon sign on the wet ground (a mirrored, fading copy)
  const reflTex = canvasTex(512, 256, (c, w, h) => {
    neonText(c, w, h, [{ text: V.sign.line1, font: "700 64px 'Trebuchet MS', Arial", color: P.cyan, y: 90 }, { text: V.sign.line2, font: "700 56px 'Trebuchet MS', Arial", color: P.magenta, y: 175 }], P);
    c.globalCompositeOperation = "destination-in";
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(0,0,0,0.9)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const refl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), new THREE.MeshBasicMaterial({ map: reflTex, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
  refl.rotation.x = -Math.PI / 2; refl.rotation.z = Math.PI; refl.position.set(0, 0.03, 4.6); world.add(refl);

  /* ---------- kiosk ---------- */
  const kiosk = new THREE.Group(); world.add(kiosk);
  const cast = (m, recv = true) => { m.castShadow = !mobile; m.receiveShadow = recv; return m; };
  const box = (w, h, d, m, x, y, z, parent = kiosk) => { const b = cast(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)); b.position.set(x, y, z); parent.add(b); return b; };

  box(5.6, 3.4, 2.0, mat(0x1a1530, 0.9), 0, 1.7, -1.5);                         // back building
  box(5.9, 0.25, 2.2, mat(0x0f0c1c), 0, 0.12, -1.4);                              // plinth
  box(3.1, 1.15, 0.08, lit(P.warm, 1.15), 0, 2.15, -0.46);                        // kitchen window glow
  box(3.3, 0.12, 0.12, mat(0x2b2346), 0, 2.78, -0.42); box(3.3, 0.12, 0.12, mat(0x2b2346), 0, 1.54, -0.42);
  for (const x of [-1.55, 0, 1.55]) box(0.08, 1.2, 0.1, mat(0x2b2346), x, 2.15, -0.42);
  box(1.0, 0.7, 0.6, mat(0x39345a, 0.6, 0.4), -2.15, 3.15, -0.35);               // AC unit
  const vent = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.6, 8), mat(0x4a4570, 0.5, 0.5))); vent.position.set(2.2, 3.9, -1.7); kiosk.add(vent);

  // counter
  box(5.0, 1.1, 1.5, mat(0x2a1f3d), 0, 0.55 + 0.1, 1.0);
  box(5.3, 0.14, 1.8, mat(0xb9773e, 0.55), 0, 1.25, 1.0);
  box(4.9, 0.05, 0.04, lit(P.warm, 1.6), 0, 1.12, 1.78);                          // warm counter strip
  box(4.9, 0.05, 0.04, lit(P.magenta, 1.2), 0, 0.28, 1.78);

  // pillars
  for (const x of [-2.55, 2.55]) { const p = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.5, 8), mat(0x35295a, 0.5, 0.3))); p.position.set(x, 1.85, 1.75); kiosk.add(p); }

  // canopy with striped texture
  const stripe = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "#2a1450" : "#c9308f"; c.fillRect((i * w) / 12, 0, w / 12 + 1, h); } });
  stripe.wrapS = THREE.RepeatWrapping;
  const roof = cast(new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.16, 3.2), [mat(0x2a1450), mat(0x2a1450), new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.8, flatShading: true }), mat(0x1a0d33), mat(0x2a1450), mat(0x2a1450)]));
  roof.position.set(0, 3.55, 0.45); roof.rotation.x = 0.12; kiosk.add(roof);
  const valance = cast(new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.3, 0.06), new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.8 })));
  valance.position.set(0, 3.38, 2.0); kiosk.add(valance);
  box(6.0, 0.05, 0.05, lit(P.magenta, 1.8), 0, 3.22, 2.04);                       // glowing hem

  // main neon sign
  const signTex = canvasTex(1024, 256, (c, w, h) => neonText(c, w, h, [
    { text: V.sign.line1, font: "800 92px 'Trebuchet MS', Arial", color: P.cyan, y: 100 },
    { text: V.sign.line2, font: "700 66px 'Trebuchet MS', Arial", color: P.magenta, y: 196 }], P));
  const sign = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.15, 0.16), [mat(0x120d22), mat(0x120d22), mat(0x120d22), mat(0x120d22), new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false }), mat(0x120d22)]);
  sign.position.set(0, 4.35, 0.6); kiosk.add(sign);
  box(0.07, 0.85, 0.07, mat(0x35295a), -1.7, 3.85, 0.55); box(0.07, 0.85, 0.07, mat(0x35295a), 1.7, 3.85, 0.55);
  const openTex = canvasTex(256, 128, (c, w, h) => neonText(c, w, h, [{ text: "OPEN", font: "800 70px Arial", color: P.magenta, y: 68, blur: 20 }], P));
  const openSign = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.06), new THREE.MeshBasicMaterial({ map: openTex, toneMapped: false }));
  openSign.position.set(-2.1, 2.5, 2.0); kiosk.add(openSign);

  // bowls + steam
  const steamTex = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const bowlProfile = [[0, 0], [0.18, 0], [0.3, 0.06], [0.36, 0.2], [0.38, 0.28], [0.34, 0.28], [0.32, 0.2], [0.26, 0.09], [0, 0.06]].map(([x, y]) => new THREE.Vector2(x, y));
  const steamers = [];
  const spb = mobile ? V.mobile.steamPerBowl : V.mobile.desktopSteamPerBowl;
  [[-1.5, 0.3], [-0.1, 0.5], [1.4, 0.35]].forEach(([x, z], i) => {
    const bowl = cast(new THREE.Mesh(new THREE.LatheGeometry(bowlProfile, 12), mat(i % 2 ? 0xf2efe6 : 0xe8f4f7, 0.4)));
    bowl.material.side = THREE.DoubleSide; bowl.position.set(x, 1.32, z + 0.7); kiosk.add(bowl);
    const broth = new THREE.Mesh(new THREE.CircleGeometry(0.3, 12), lit(0xd98a2b, 0.7)); broth.rotation.x = -Math.PI / 2; broth.position.set(x, 1.55, z + 0.7); kiosk.add(broth);
    for (let k = 0; k < 3; k++) { const egg = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), mat(0xf6e9c8)); egg.position.set(x + (k - 1) * 0.12, 1.58, z + 0.7 + (k % 2) * 0.08); kiosk.add(egg); }
    for (let k = 0; k < spb; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false, color: 0xcfe9ff }));
      s.userData = { x, z: z + 0.7, phase: k / spb + i * 0.13, drift: (Math.random() - 0.5) * 0.3 };
      kiosk.add(s); steamers.push(s);
    }
  });
  // chopsticks + condiment bottles
  box(0.04, 0.04, 0.9, mat(0x4a2c12), -0.7, 1.34, 1.3).rotation.y = 0.2;
  [[1.95, 0xff4040], [2.15, 0xffd23a], [2.35, 0x4ce0ff]].forEach(([x, c]) => { const b = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.34, 7), mat(c, 0.4))); b.position.set(x, 1.5, 1.45); kiosk.add(b); });

  // stools
  [-1.6, 0, 1.6].forEach((x, i) => {
    const g = new THREE.Group(); g.position.set(x, 0, 2.85); g.rotation.y = i * 0.8; kiosk.add(g);
    const top = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.12, 10), mat(0xc9308f, 0.6))); top.position.y = 0.95; g.add(top);
    for (let k = 0; k < 3; k++) { const l = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.95, 5), mat(0x35295a, 0.4, 0.5))); const a = (k / 3) * Math.PI * 2; l.position.set(Math.cos(a) * 0.2, 0.47, Math.sin(a) * 0.2); l.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); g.add(l); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 5, 14), mat(0x35295a, 0.4, 0.5)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.4; g.add(ring);
  });

  // lanterns
  const lanterns = [];
  [-2.4, -1.2, 0, 1.2, 2.4].forEach((x, i) => {
    const piv = new THREE.Group(); piv.position.set(x, 3.3, 2.0); kiosk.add(piv);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), lit(i % 2 ? 0xff5a3c : P.warm, 1.5)); body.scale.y = 1.2; body.position.y = -0.55; piv.add(body);
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 8), mat(0x1a1020)); capT.position.y = -0.33; piv.add(capT);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 4), mat(0x888888)); str.position.y = -0.17; piv.add(str);
    piv.userData = { phase: i * 1.3 }; lanterns.push(piv);
    const pl = new THREE.PointLight(i % 2 ? 0xff5a3c : P.warm, 3.2, 3.4, 2); pl.position.set(0, -0.55, 0); piv.add(pl);
  });

  // cables
  const cable = (pts, r = 0.025) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, r, 5), mat(0x0b0a14, 0.9)); kiosk.add(m); };
  cable([[-2.55, 3.4, 1.75], [-3.3, 2.9, 0.6], [-3.1, 2.0, -0.4], [-2.9, 0.3, -0.45]]);
  cable([[2.55, 3.4, 1.75], [3.3, 3.0, 0.4], [3.0, 1.0, -0.4], [3.1, 0.25, 0.3]]);
  cable([[-2.6, 3.0, -0.4], [-1.2, 2.55, -0.45], [0.3, 2.9, -0.4], [1.8, 2.5, -0.43], [2.6, 3.1, -0.4]], 0.02);
  cable([[2.2, 2.2, -0.5], [3.4, 1.4, -0.5], [4.2, 0.3, -0.2]], 0.03);

  // crates + barrels on right/back
  box(0.8, 0.6, 0.8, mat(0x6a4a2a, 0.9), 3.4, 0.55, -0.6); box(0.7, 0.5, 0.7, mat(0x7a5632, 0.9), 3.45, 1.1, -0.6).rotation.y = 0.3;
  const barrel = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.8, 9), mat(0x2d4a5e, 0.5, 0.3))); barrel.position.set(-3.5, 0.55, -0.6); kiosk.add(barrel);
  const bring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.015, 4, 12), lit(P.cyan, 1)); bring.rotation.x = Math.PI / 2; bring.position.set(-3.5, 0.78, -0.6); kiosk.add(bring);

  /* ---------- hotspots (physical objects → destinations) ---------- */
  const hotspots = []; // {dest,label,group,hit,anchor,mats}
  const addHotspot = (dest, label, group, anchorLocal, hitSize) => {
    const hit = new THREE.Mesh(new THREE.BoxGeometry(...hitSize), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData.dest = dest; group.add(hit);
    const mats = []; group.traverse((o) => { if (o.isMesh && o !== hit && o.material && o.material.emissive) mats.push([o.material, o.material.emissiveIntensity]); });
    const h = { dest, label, group, hit, anchor: new THREE.Vector3(...anchorLocal), mats, hover: 0 };
    group.userData.hotspot = h; hotspots.push(h); return h;
  };
  const ringMat = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });

  // WORK — project signboard on a post (front right)
  const workG = new THREE.Group(); workG.position.set(4.9, 0, 1.0); workG.rotation.y = -0.55; workG.scale.setScalar(0.82); world.add(workG);
  const wPost = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.0, 7), mat(0x35295a, 0.5, 0.3))); wPost.position.y = 1.5; workG.add(wPost);
  const workTex = canvasTex(512, 320, (c, w, h) => neonText(c, w, h, [{ text: "PROJECTS", font: "800 84px 'Trebuchet MS', Arial", color: P.magenta, y: 120 }, { text: "6 builds  ▸", font: "700 52px 'Trebuchet MS', Arial", color: P.cyan, y: 230 }], P));
  const workBoard = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.2, 0.12), [mat(0x120d22), mat(0x120d22), mat(0x120d22), mat(0x120d22), new THREE.MeshBasicMaterial({ map: workTex, toneMapped: false }), mat(0x120d22)]);
  workBoard.position.set(0, 2.9, 0.1); workG.add(workBoard);
  const arm = box(0.7, 0.06, 0.06, mat(0x35295a), -0.1, 3.52, 0.1, workG); arm.visible = false;
  const workH = addHotspot("work", "Projects", workG, [0, 3.0, 0.2], [2.3, 3.4, 0.9]); workH.hit.position.set(0, 1.9, 0.1);
  workH.glow = workBoard;

  // MENU board — About / Skills (front left)
  const menuG = new THREE.Group(); menuG.position.set(-4.4, 0, 2.6); menuG.rotation.y = 0.55; world.add(menuG);
  const menuTex = canvasTex(512, 720, (c, w, h) => {
    c.fillStyle = "#1b2a24"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#e8d9a8"; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = "#f6edc8"; c.textAlign = "center"; c.font = "800 86px Georgia, serif"; c.fillText("MENU", w / 2, 120);
    c.font = "italic 34px Georgia, serif"; c.fillStyle = "#e8d9a8"; c.fillText("about · skills · history", w / 2, 170);
    c.textAlign = "left"; c.font = "34px Georgia, serif"; c.fillStyle = "#f6edc8";
    ["LLM agents ........ vLLM", "RAG pipelines ...... hybrid", "Fine-tuning ........ QLoRA", "Deployments ........ GPU", "OCR + VLM ......... docs"].forEach((t, i) => c.fillText(t, 40, 260 + i * 70));
    c.textAlign = "center"; c.font = "italic 30px Georgia, serif"; c.fillStyle = P.warm; c.fillText("served daily — tap to read", w / 2, 650);
  });
  const menuBoard = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.1, 0.1), [mat(0x3a2412), mat(0x3a2412), mat(0x3a2412), mat(0x3a2412), new THREE.MeshStandardMaterial({ map: menuTex, emissiveMap: menuTex, emissive: new THREE.Color(0x8a8a8a), emissiveIntensity: 0.55, roughness: 0.9 }), mat(0x3a2412)]);
  menuBoard.position.y = 1.65; menuBoard.castShadow = !mobile; menuG.add(menuBoard);
  [-0.6, 0.6].forEach((x) => box(0.08, 1.2, 0.08, mat(0x3a2412), x, 0.6, -0.1, menuG).rotation.z = x * 0.12);
  const menuH = addHotspot("about", "Menu: About & Skills", menuG, [0, 2.9, 0], [1.9, 2.5, 0.7]); menuH.hit.position.y = 1.5;

  // MAILBOX — Contact (right of counter, front)
  const mailG = new THREE.Group(); mailG.position.set(3.7, 0, 4.2); mailG.rotation.y = -0.6; world.add(mailG);
  const mPost = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.3, 6), mat(0x35295a))); mPost.position.y = 0.65; mailG.add(mPost);
  const mBody = cast(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, 0.55), mat(0x2d6fd6, 0.5, 0.2))); mBody.position.y = 1.5; mailG.add(mBody);
  const mTop = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.85, 10, 1, false, 0, Math.PI), mat(0x2d6fd6, 0.5, 0.2))); mTop.rotation.z = Math.PI / 2; mTop.rotation.y = Math.PI / 2; mTop.position.y = 1.75; mailG.add(mTop);
  const mSlot = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.02), lit(P.cyan, 1.6)); mSlot.position.set(0, 1.55, 0.285); mailG.add(mSlot);
  const mFlag = cast(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.4, 0.2), lit(0xff3b3b, 0.9))); mFlag.position.set(0.46, 1.7, 0); mailG.add(mFlag);
  const mailH = addHotspot("contact", "Mailbox: Contact", mailG, [0, 2.3, 0], [1.2, 1.4, 1.0]); mailH.hit.position.y = 1.5;
  mailH.flag = mFlag;

  // CREDITS plaque (counter front, small)
  const credG = new THREE.Group(); credG.position.set(-2.1, 0.8, 1.77); world.add(credG);
  const credTex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#3a2f1a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#d8b25a"; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = "#f1d88a"; c.font = "700 38px Georgia, serif"; c.textAlign = "center"; c.fillText("CREDITS", w / 2, 60); c.font = "italic 24px Georgia, serif"; c.fillText("i", w / 2, 100); });
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 0.05), [mat(0x3a2f1a), mat(0x3a2f1a), mat(0x3a2f1a), mat(0x3a2f1a), new THREE.MeshStandardMaterial({ map: credTex, emissiveMap: credTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.6 }), mat(0x3a2f1a)]);
  credG.add(plaque);
  const credH = addHotspot("credits", "Credits", credG, [0, 0.35, 0], [0.9, 0.55, 0.4]);

  /* ---------- attention markers (small pulsing rings) ---------- */
  const rings = hotspots.map((h) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 24), ringMat(P.cyan)); m.userData.h = h;
    h.group.add(m); m.position.copy(h.anchor).add(new THREE.Vector3(0, h.dest === "credits" ? 0.2 : 0.35, 0)); return m;
  });

  /* ---------- controls ---------- */
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false; controls.enableDamping = !opts.reduced; controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.6; controls.target.copy(target);
  const C = V.camera;
  controls.minAzimuthAngle = C.azimuth - C.azimuthRange; controls.maxAzimuthAngle = C.azimuth + C.azimuthRange;
  const polar0 = Math.PI / 2 - C.elevation;
  controls.minPolarAngle = polar0 - C.polarRange; controls.maxPolarAngle = Math.min(polar0 + C.polarRange, Math.PI / 2 - 0.06);
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };
  let HALF_W = 7.2, HALF_H = 3.9; // composition bounds around target
  let baseDist = 20;
  let lastAspect = 0;
  function fit() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    HALF_W = camera.aspect < 0.6 ? 5.6 : camera.aspect < 0.95 ? 7.0 : 7.2;
    const vfov = THREE.MathUtils.degToRad(camera.fov), hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const dV = (HALF_H * 1.18) / Math.tan(vfov / 2), dH = (HALF_W * 0.86) / Math.tan(hfov / 2); // sheet narrows horizontal extent at 3/4 view
    const shape = lastAspect && Math.abs(camera.aspect - lastAspect) / lastAspect > 0.2; // rotation / big resize: reframe
    lastAspect = camera.aspect;
    const ratio = shape ? 1 : controls.getDistance() / baseDist || 1;
    baseDist = Math.max(dV, dH);
    controls.minDistance = baseDist * C.zoomIn; controls.maxDistance = baseDist * C.zoomOut;
    const d = THREE.MathUtils.clamp(baseDist * (isFinite(ratio) && ratio > 0 ? ratio : 1), controls.minDistance, controls.maxDistance);
    const dir = new THREE.Vector3().setFromSphericalCoords(1, shape ? polar0 : controls.getPolarAngle() || polar0, shape ? C.azimuth : controls.getAzimuthalAngle() || C.azimuth);
    camera.position.copy(controls.target).addScaledVector(dir, d);
    controls.update();
  }
  function resetCamera() {
    const dir = new THREE.Vector3().setFromSphericalCoords(1, polar0, C.azimuth);
    camera.position.copy(controls.target).addScaledVector(dir, baseDist); controls.update();
  }
  fit(); resetCamera();

  /* ---------- picking & highlight ---------- */
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  const hits = hotspots.map((h) => h.hit);
  function pick(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hits, false)[0];
    return hit ? hit.object.parent.userData.hotspot : null;
  }
  let hovered = null;
  function setHover(h) { hovered = h; }
  function screenPos(h) {
    const v = h.anchor.clone(); h.group.localToWorld(v); v.project(camera);
    const behind = v.z > 1;
    return { x: (v.x * 0.5 + 0.5) * canvas.clientWidth, y: (-v.y * 0.5 + 0.5) * canvas.clientHeight, behind };
  }

  /* ---------- animation ---------- */
  const t00 = performance.now();
  const tmp = new THREE.Vector3();
  function update(t, animate) {
    hotspots.forEach((h) => {
      const goal = h === hovered ? 1 : 0; h.hover += (goal - h.hover) * (animate ? 0.18 : 1);
      h.mats.forEach(([m, base]) => { m.emissiveIntensity = base * (1 + 0.55 * h.hover); });
      const s = 1 + 0.025 * h.hover; h.group.scale.setScalar(s);
    });
    rings.forEach((r) => { const h = r.userData.h; const p = animate ? (Math.sin(t * 2 + h.anchor.x) * 0.5 + 0.5) : 0.5; r.material.opacity = 0.18 + 0.25 * p + 0.4 * h.hover; r.lookAt(camera.position); });
    if (animate) {
      lanterns.forEach((l) => { const a = Math.sin(t * 1.1 + l.userData.phase) * 0.07; l.rotation.z = a; l.rotation.x = Math.cos(t * 0.9 + l.userData.phase) * 0.03; });
      steamers.forEach((s) => {
        const u = (t * 0.22 + s.userData.phase) % 1;
        s.position.set(s.userData.x + Math.sin(t + s.userData.phase * 9) * 0.06 + s.userData.drift * u, 1.62 + u * 1.1, s.userData.z);
        s.scale.setScalar(0.18 + u * 0.55); s.material.opacity = Math.sin(u * Math.PI) * 0.28;
      });
      const pulse = 0.92 + Math.sin(t * 3.1) * 0.05 + (Math.sin(t * 17) > 0.985 ? -0.12 : 0);
      cyanL.intensity = 38 * pulse; magL.intensity = 34 * (1.02 - (pulse - 0.92));
      mFlag.rotation.z = Math.sin(t * 2) * 0.06;
    } else { // static, readable pose: steam frozen mid-rise
      steamers.forEach((s) => { const u = s.userData.phase % 1; s.position.set(s.userData.x, 1.62 + u * 1.1, s.userData.z); s.scale.setScalar(0.18 + u * 0.55); s.material.opacity = Math.sin(u * Math.PI) * 0.28; });
    }
  }
  function render(animate = true) { const t = (performance.now() - t00) / 1000; controls.update(); update(t, animate); renderer.render(scene, camera); }

  function dispose() { renderer.dispose(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => { x.map && x.map.dispose(); x.dispose(); }); }); }

  return { get hovered() { return hovered; }, renderer, camera, controls, hotspots, pick, setHover, screenPos, fit, resetCamera, render, dispose, triangles: () => renderer.info.render.triangles };
}
