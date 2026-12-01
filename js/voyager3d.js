/* ==========================================================================
   VOYAGER ARCHIVE — voyager3d.js  (3D Voyager 1 with Three.js)
   One WebGL renderer draws every 3D view and copies the result into ordinary 2D canvases:
     1. #bgVoyager   background Voyager that slowly drifts and recedes as you scroll
     2. #orbBack/#orbFront  a small Voyager orbiting the portrait card (passes behind, then in front)
     3. #linkCanvas  contact scene: Voyager swings its dish toward a small blue Earth while you type
   If WebGL or the model fails to load, the page keeps its 2D fallback drawings.
   ========================================================================== */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const MODEL = "assets/models/voyager.glb";   // dish axis = +Y in this model
const GL = 1024;                              // size of the shared WebGL canvas (pixels)
const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = matchMedia("(max-width: 700px)").matches || (navigator.hardwareConcurrency || 4) <= 2;   // weak device: lower pixel ratio, slower redraw

function fail(err) {
  console.warn("[voyager3d] using 2D fallback:", err);
  root.classList.add("no3d"); root.classList.remove("has3d");
}

async function main() {
  const bgC = $("#bgVoyager");
  if (!bgC) return;

  /* ----- renderer + environment ----- */
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }); } catch (e) { return fail(e); }
  renderer.setPixelRatio(1); renderer.setSize(GL, GL, false); renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.setScissorTest(true);
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  let gltf;
  try { gltf = await new GLTFLoader().loadAsync(MODEL); } catch (e) { return fail(e); }
  const proto = gltf.scene;
  proto.traverse((o) => {
    if (!o.isMesh) return;
    (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
      m.envMapIntensity = 0.9; m.side = THREE.DoubleSide;
      if (m.name === "clear") { m.transparent = true; m.depthWrite = false; }
    });
  });

  /* ----- helpers ----- */
  const Y = new THREE.Vector3(0, 1, 0), rollQ = new THREE.Quaternion();
  const aimQuat = (dir, roll, out) => { out.setFromUnitVectors(Y, dir.clone().normalize()); rollQ.setFromAxisAngle(Y, roll); return out.multiply(rollQ); };
  const makeRig = () => { const g = new THREE.Group(), m = proto.clone(true); m.position.set(0, -1.4, 0); g.add(m); return g; }; // pivot = dish centre
  function lights(scene) {
    scene.environment = env;
    const key = new THREE.DirectionalLight(0xfff0d0, 2.4); key.position.set(-4, 6, 8); scene.add(key);
    const rim = new THREE.DirectionalLight(0x7cc8ff, 1.3); rim.position.set(6, -2, -6); scene.add(rim);
    scene.add(new THREE.AmbientLight(0x8090b0, 0.55));
  }

  /* ----- generic view: render into the shared canvas, then copy into this view's 2D canvas(es) ----- */
  const views = [];
  function fit(v) {
    const dpr = Math.min(window.devicePixelRatio || 1, v.dpr), cw = v.canvases[0].clientWidth, ch = v.canvases[0].clientHeight;
    if (!cw || !ch) return false;
    const w = Math.min(GL, Math.round(cw * dpr)), h = Math.min(GL, Math.round(ch * dpr));
    if (w !== v.w || h !== v.h) { v.w = w; v.h = h; v.canvases.forEach((c) => { c.width = w; c.height = h; }); if (v.resize) v.resize(cw, ch); }
    return true;
  }
  function draw(v, layer = 0) {
    if (!fit(v)) return;
    renderer.setViewport(0, 0, v.w, v.h); renderer.setScissor(0, 0, v.w, v.h); renderer.clear(); renderer.render(v.scene, v.camera);
    v.canvases.forEach((c, i) => {
      const ctx = c.getContext("2d"); ctx.clearRect(0, 0, v.w, v.h);
      if (i === layer) ctx.drawImage(renderer.domElement, 0, GL - v.h, v.w, v.h, 0, 0, v.w, v.h);
    });
  }
  const addView = (v) => { Object.assign(v, { w: 0, h: 0, last: 0 }); views.push(v); return v; };

  /* ===== 1. Background Voyager (dish aimed toward the bottom-left, where the "Earth signal" starts) ===== */
  const bg = addView({ canvases: [bgC], dpr: small ? 1 : 1.5, minDt: small ? 48 : 33, visible: true, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(30, 1, 0.1, 300) });
  bg.camera.position.set(0, 0, 56); lights(bg.scene);
  const bgRig = makeRig(), bgQ = new THREE.Quaternion(), sway = new THREE.Quaternion(), eul = new THREE.Euler();
  aimQuat(new THREE.Vector3(-0.75, -0.45, 0.35), 0, bgQ); bgRig.quaternion.copy(bgQ); bg.scene.add(bgRig);
  bgRig.updateMatrixWorld(true); bgRig.position.sub(new THREE.Box3().setFromObject(bgRig).getCenter(new THREE.Vector3()));
  // The dish turns to look at your cursor; after a few seconds without movement it relaxes back to its resting pose.
  const mouse = { x: 0, y: 0, t: -1e9 }, bgBase = new THREE.Vector3(-0.75, -0.45, 0.35).normalize(), bgDir = new THREE.Vector3(), bgTarget = new THREE.Quaternion(), bgPos0 = bgRig.position.clone();
  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = performance.now(); }, { passive: true });
  bg.step = (t, dt) => {
    const active = performance.now() - mouse.t < 4000;
    if (active) { const r = bgC.getBoundingClientRect(); bgDir.set(mouse.x - (r.left + r.width / 2), -(mouse.y - (r.top + r.height / 2)), 380).normalize(); } else bgDir.copy(bgBase);
    aimQuat(bgDir, 0, bgTarget);
    if (!active) { eul.set(Math.sin(t * 0.2) * 0.06, Math.sin(t * 0.13) * 0.08, 0); sway.setFromEuler(eul); bgTarget.premultiply(sway); }
    bgRig.quaternion.slerp(bgTarget, 1 - Math.exp(-dt * (active ? 5 : 1.5)));
    const nx = active ? (mouse.x / innerWidth - 0.5) * 2 : 0, ny = active ? (0.5 - mouse.y / innerHeight) * 2 : 0, k = 1 - Math.exp(-dt * 3);
    bgRig.position.x += (bgPos0.x + nx * 0.9 - bgRig.position.x) * k; bgRig.position.y += (bgPos0.y + ny * 0.9 - bgRig.position.y) * k;
    return 0;
  };

  /* ===== 2. Small Voyager orbiting the portrait card ===== */
  const orbBack = $("#orbBack"), orbFront = $("#orbFront");
  let orb = null;
  if (orbBack && orbFront) {
    orb = addView({ canvases: [orbBack, orbFront], dpr: 2, minDt: small ? 33 : 16, visible: false, scene: new THREE.Scene(), camera: new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000) });
    orb.camera.position.z = 1000; lights(orb.scene);
    const rig = makeRig(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), cosA = 70 / 198, sinA = Math.sqrt(1 - cosA * cosA), beta = (-22 * Math.PI) / 180;
    let S = 1; orb.scene.add(rig);
    orb.resize = (cw, ch) => { const c = orb.camera; c.left = -cw / 2; c.right = cw / 2; c.top = ch / 2; c.bottom = -ch / 2; c.updateProjectionMatrix(); S = cw / 420; };
    orb.step = (t) => {                                   // same ellipse as the dotted ring in the SVG (rx 198, ry 70, rotated -22deg)
      const phi = reduce ? 1.0 : t * 0.38, R = 198 * S, x0 = R * Math.cos(phi), y0 = R * Math.sin(phi) * cosA, z0 = R * Math.sin(phi) * sinA;
      const x = x0 * Math.cos(beta) - y0 * Math.sin(beta), y = x0 * Math.sin(beta) + y0 * Math.cos(beta);
      pos.set(x, -y, z0); rig.position.copy(pos); rig.scale.setScalar(4.3 * S * (1 + 0.28 * Math.sin(phi)));
      aimQuat(pos.clone().negate(), 1.6, q); rig.quaternion.copy(q);   // the dish always faces the portrait
      return z0 > 0 ? 1 : 0;                              // near side is drawn in front of the card, far side behind it
    };
  }

  /* ===== 3. Contact: Voyager aims at Earth while the visitor types ===== */
  const linkC = $("#linkCanvas");
  let con = null, conCtl = null;
  if (linkC) {
    con = addView({ canvases: [linkC], dpr: 2, minDt: small ? 33 : 16, visible: false, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(32, 1.6, 0.1, 300) });
    con.camera.position.set(0, 0, 34); lights(con.scene);
    const rig = makeRig(), earthPos = new THREE.Vector3(8.2, -3.0, -4);
    rig.position.set(-5.5, 1.0, 0); rig.scale.setScalar(0.55); con.scene.add(rig);

    const earth = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 18), new THREE.MeshStandardMaterial({ color: 0x4aa3ff, emissive: 0x1b5fb0, emissiveIntensity: 0.9, roughness: 0.6 }));
    earth.position.copy(earthPos); con.scene.add(earth);
    const gc = document.createElement("canvas"); gc.width = gc.height = 128; const g = gc.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(160,215,255,1)"); gr.addColorStop(0.25, "rgba(90,170,245,.55)"); gr.addColorStop(1, "rgba(60,130,230,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    glow.position.copy(earthPos); glow.scale.setScalar(2.4); con.scene.add(glow);

    const sp = new Float32Array(140 * 3); for (let i = 0; i < 140; i++) { sp[i * 3] = (Math.random() - 0.5) * 80; sp[i * 3 + 1] = (Math.random() - 0.5) * 50; sp[i * 3 + 2] = -10 - Math.random() * 50; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    con.scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.16, color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false })));

    const N = 48, bp = new Float32Array(N * 3), bgm = new THREE.BufferGeometry(); bgm.setAttribute("position", new THREE.BufferAttribute(bp, 3));
    const beam = new THREE.Points(bgm, new THREE.PointsMaterial({ size: 0.24, color: 0x7cc8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    beam.frustumCulled = false; con.scene.add(beam);

    const qAim = new THREE.Quaternion(), qRest = new THREE.Quaternion(), qTarget = new THREE.Quaternion(), sw = new THREE.Quaternion(), e2 = new THREE.Euler();
    aimQuat(earthPos.clone().sub(rig.position), 1.6, qAim); aimQuat(new THREE.Vector3(-0.6, 0.8, 0.25), 1.6, qRest); rig.quaternion.copy(qRest);
    let lock = 0, pulse = 0, lastTyping = 0;

    const place = () => {                                  // keep the HTML labels on top of Voyager and Earth
      const pr = (v) => { const p = v.clone().project(con.camera); return [(p.x * 0.5 + 0.5) * 100, (-p.y * 0.5 + 0.5) * 100]; };
      const a = pr(rig.position.clone().add(new THREE.Vector3(0, 3.6, 0))), b = pr(earthPos.clone().add(new THREE.Vector3(0, -1.3, 0)));
      Object.assign($("#tagVoy").style, { left: a[0] + "%", top: a[1] + "%" }); Object.assign($("#tagEarth").style, { left: b[0] + "%", top: b[1] + "%" });
    };
    con.resize = (cw, ch) => { con.camera.aspect = cw / ch; con.camera.updateProjectionMatrix(); place(); };

    con.step = (t, dt) => {
      const L = window.LINK || {}, now = performance.now(), typing = now < (L.typingUntil || 0), sent = now < (L.sentUntil || 0);
      if ((L.typingUntil || 0) !== lastTyping) { lastTyping = L.typingUntil || 0; pulse = 1; }   // every keystroke makes Earth flash
      if (typing) qTarget.copy(qAim); else { e2.set(Math.sin(t * 0.4) * 0.05, Math.cos(t * 0.3) * 0.06, 0); sw.setFromEuler(e2); qTarget.copy(sw).multiply(qRest); }
      rig.quaternion.slerp(qTarget, 1 - Math.exp(-dt * (typing ? 3.4 : 1.2)));
      lock += ((typing && rig.quaternion.angleTo(qAim) < 0.09 ? 1 : 0) - lock) * (1 - Math.exp(-dt * 6)); L.lock = lock;
      pulse = Math.max(0, pulse - dt * 1.8); glow.scale.setScalar(2.4 + pulse * 1.6 + (sent ? Math.sin(t * 10) * 0.3 : 0));
      beam.material.opacity = lock * (sent ? 1 : 0.75);
      if (lock > 0.01) for (let i = 0; i < N; i++) {          // a signal from Earth travelling to the antenna
        const u = (i / N + t * 0.5) % 1, wob = Math.sin(u * 40 - t * 8) * 0.12 * lock;
        bp[i * 3] = earthPos.x + (rig.position.x - earthPos.x) * u; bp[i * 3 + 1] = earthPos.y + (rig.position.y - earthPos.y) * u + wob; bp[i * 3 + 2] = earthPos.z + (rig.position.z - earthPos.z) * u;
      }
      bgm.attributes.position.needsUpdate = true;
      return 0;
    };
    // reduced motion: no continuous animation, so snap to the aimed pose while typing
    conCtl = { snap() { const L = window.LINK || {}; const typing = performance.now() < (L.typingUntil || 0); rig.quaternion.copy(typing ? qAim : qRest); L.lock = typing ? 1 : 0; beam.material.opacity = typing ? 0.75 : 0; if (typing) { for (let i = 0; i < N; i++) { const u = i / N; bp[i * 3] = earthPos.x + (rig.position.x - earthPos.x) * u; bp[i * 3 + 1] = earthPos.y + (rig.position.y - earthPos.y) * u; bp[i * 3 + 2] = earthPos.z + (rig.position.z - earthPos.z) * u; } bgm.attributes.position.needsUpdate = true; } draw(con, 0); } };
  }

  /* ----- visibility: only render views that are on screen ----- */
  const watch = (el, v) => { if (!el || !v) return; new IntersectionObserver((es) => { v.visible = es[0].isIntersecting; if (v.visible && reduce) draw(v, v.step(0, 0)); }, { threshold: 0.05 }).observe(el); };
  watch($("#portraitCard"), orb); watch($("#linkPanel"), con);
  if (conCtl && reduce) { const f = $("#contactForm"); f.addEventListener("input", () => { conCtl.snap(); setTimeout(conCtl.snap, 2700); }); f.addEventListener("submit", () => setTimeout(conCtl.snap, 3600)); }

  renderer.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); views.length = 0; fail("context lost"); });
  root.classList.add("has3d"); root.classList.remove("no3d");
  window.Voyager3D = { ready: true };

  /* ----- main loop ----- */
  if (reduce) { views.forEach((v) => { if (v.visible) draw(v, v.step(0, 0)); }); addEventListener("resize", () => views.forEach((v) => { v.w = 0; if (v.visible) draw(v, v.step(0, 0)); })); return; }
  let prev = performance.now();
  (function loop(ts) {
    requestAnimationFrame(loop);
    if (document.hidden) { prev = ts; return; }
    for (const v of views) {
      if (!v.visible || ts - v.last < v.minDt) continue;
      const dt = Math.min(0.1, (ts - (v.last || prev)) / 1000); v.last = ts;
      draw(v, v.step(ts / 1000, dt));
    }
    prev = ts;
  })(performance.now());
}

main().catch(fail);
