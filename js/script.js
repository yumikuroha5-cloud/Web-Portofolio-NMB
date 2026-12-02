/* ==========================================================================
   VOYAGER ARCHIVE — script.js
   Content lives in js/config.js. The 3D Voyager lives in js/voyager3d.js.
   Modules: Utils · Theme/Accent · I18n · Sfx (sound) · Loader · Stars · Scroll/Dock nav
            · Render · Projects · Fx (decode animations) · Modal · Recon · Pulsar · Contact/Link · Boot
   ========================================================================== */
(() => {
  "use strict";
  const P = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 700px)").matches;
  const lite = small || (navigator.hardwareConcurrency || 4) <= 2;   // fewer stars + lower pixel ratio on weak devices

  /* ---------- Utils ---------- */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
  };
  let lang = store.get("lang") || ((navigator.language || "").toLowerCase().startsWith("id") ? "id" : "en");
  const t = (x) => (Array.isArray(x) ? x[lang === "id" ? 0 : 1] : x);
  const U = (k) => t(P.ui[k]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icons = () => { if (window.lucide) window.lucide.createIcons(); };
  const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(",");
  const initials = P.owner.name.split(/\s+/).map((w) => w[0]).join("").toUpperCase();
  const catLabel = (id) => { const c = P.categories.find((x) => x.id === id); return c ? t(c.label) : id; };
  const isReal = (u) => u && u !== "#";
  const thumbErr = "this.onerror=null;this.hidden=true";   // a missing thumbnail never shows a broken-image icon
  const ico = (n) => `<i data-lucide="${n}"></i>`;

  /* ---------- Theme + interactive accent color ---------- */
  const ACCENTS = {
    gold:   { name: ["Emas Antik", "Antique Gold"], d: ["#d6b26a", "#f3dca2"], l: ["#6f4c0a", "#8f6410"] },
    earth:  { name: ["Biru Bumi", "Earth Blue"],    d: ["#6fb6ff", "#bfe0ff"], l: ["#14558f", "#1f72b8"] },
    pulsar: { name: ["Teal Pulsar", "Pulsar Teal"], d: ["#4fd1c5", "#a8f0e8"], l: ["#0b6b63", "#12857b"] },
    mars:   { name: ["Karat Mars", "Mars Rust"],    d: ["#e07a4f", "#f6b494"], l: ["#9a3d12", "#b9501e"] },
    nebula: { name: ["Ungu Nebula", "Nebula Violet"], d: ["#b48cff", "#dcc8ff"], l: ["#5b34a8", "#7448cc"] },
  };
  let accent = ACCENTS[store.get("accent")] ? store.get("accent") : "gold";
  function applyAccent(id, persist) {
    const a = ACCENTS[id] || ACCENTS.gold, light = root.dataset.theme === "light", [c, hi] = light ? a.l : a.d, st = root.style;
    st.setProperty("--gold", c); st.setProperty("--gold-hi", hi);
    st.setProperty("--glow", `rgba(${hexRgb(c)},${light ? 0.34 : 0.4})`);
    st.setProperty("--line", `rgba(${hexRgb(c)},${light ? 0.62 : 0.3})`);
    accent = id; if (persist) store.set("accent", id);
    $$(".swatch").forEach((b) => b.setAttribute("aria-pressed", b.dataset.accent === id));
    Stars.refresh();
  }
  function setTheme(th, animate) {
        root.dataset.theme = th; store.set("theme", th);
    $('meta[name="theme-color"]').content = th === "light" ? "#f5edd9" : "#05070f";
    applyAccent(accent, false);
  }
  function initAccent() {
    const pop = $("#accentPop"), btn = $("#accentBtn");
    pop.innerHTML = Object.entries(ACCENTS).map(([id, a]) => `<button class="swatch" type="button" data-accent="${id}" style="--c:${a.d[0]}" aria-pressed="${id === accent}" title="${esc(t(a.name))}" aria-label="${esc(t(a.name))}"></button>`).join("");
    const close = () => { pop.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", (e) => { e.stopPropagation(); const o = pop.classList.toggle("open"); btn.setAttribute("aria-expanded", o); Sfx.blip(700); });
    pop.addEventListener("click", (e) => { const b = e.target.closest("[data-accent]"); if (b) { applyAccent(b.dataset.accent, true); Sfx.blip(900); } });
    document.addEventListener("click", (e) => { if (!e.target.closest(".accent")) close(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  /* ---------- Language ---------- */
  function setLang(l) {
    lang = l; store.set("lang", l); root.lang = l;
    $$("[data-i18n]").forEach((el) => { el.textContent = U(el.dataset.i18n); });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = U(el.dataset.i18nPh); });
    $$("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", U(el.dataset.i18nAria)); });
    $("#langBtn").textContent = l.toUpperCase();
    $$(".swatch").forEach((b) => { const n = t(ACCENTS[b.dataset.accent].name); b.title = n; b.setAttribute("aria-label", n); });
    renderAll();
  }

  /* ---------- Sfx: tiny synthesized sounds (no audio files needed) ---------- */
  const Sfx = (() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    let ctx = null, master = null, spin = null, amb = null, armed = false, wantAmb = false, enabled = store.get("sound") !== "off";
    const running = () => enabled && ctx && ctx.state === "running";
    // Browsers block audio until the visitor interacts. Creating the context earlier only logs a console warning.
    ["pointerup", "keydown", "touchend", "click"].forEach((ev) => addEventListener(ev, () => { armed = true; if (enabled) unlock(); }, { once: true, passive: true, capture: true }));
    function unlock() {
      if (!AC || !armed) return;
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination); }
      if (ctx.state !== "running") ctx.resume().then(startAmb).catch(() => {}); else startAmb();
    }
    function tone(f0, dur, o = {}) {
      if (!running()) return;
      const { type = "sine", vol = 0.2, f1 = f0, delay = 0 } = o, t0 = ctx.currentTime + delay, osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(f0, t0); if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(master); osc.start(t0); osc.stop(t0 + dur + 0.05);
    }
    function burst(dur, o = {}) {
      if (!running()) return;
      const { vol = 0.2, freq = 2000, type = "highpass" } = o, n = Math.ceil(ctx.sampleRate * (dur + 0.05)), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t0 = ctx.currentTime;
      s.buffer = buf; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      s.connect(f).connect(g).connect(master); s.start(t0);
    }
    function crackle() { // vinyl surface noise: soft hiss + random pops
      const n = ctx.sampleRate * 2, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() - 0.5) * 0.02 + (Math.random() < 0.0007 ? Math.random() * 2 - 1 : 0);
      return buf;
    }
    /* Immersive bed: a slow, breathing pad on an open fifth, faint radio static, and a far-off signal ping every so often.
       It sinks (gets darker) as you scroll deeper, like Voyager moving away. */
    function startAmb() {
      if (!wantAmb || !running() || amb) return;
      const t0 = ctx.currentTime, out = ctx.createGain(), lp = ctx.createBiquadFilter();
      out.gain.setValueAtTime(0.0001, t0); out.gain.exponentialRampToValueAtTime(0.5, t0 + 3.5);
      lp.type = "lowpass"; lp.frequency.value = 800; lp.Q.value = 0.5; lp.connect(out); out.connect(master);
      const oscs = [[55, -6], [82.4, 5], [110, -3], [164.8, 7]].map(([f, d]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = d; g.gain.value = 0.045;
        o.connect(g).connect(lp); o.start(t0); return o;
      });
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 260; lfo.connect(lg).connect(lp.frequency); lfo.start(t0);
      const n = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
      n.buffer = crackle(); n.loop = true; nf.type = "bandpass"; nf.frequency.value = 2400; nf.Q.value = 0.8; ng.gain.value = 0.35; n.connect(nf).connect(ng).connect(out); n.start(t0);
      const timer = setInterval(() => { if (amb && running() && Math.random() < 0.7) tone([1320, 1760, 990][Math.floor(Math.random() * 3)], 1.6, { vol: 0.02 }); }, 9000);
      amb = { out, lp, oscs, lfo, n, timer };
    }
    function stopAmb(fade = 1.2) {
      if (!amb || !ctx) return;
      const a = amb, t0 = ctx.currentTime; amb = null; clearInterval(a.timer);
      try { a.out.gain.cancelScheduledValues(t0); a.out.gain.setValueAtTime(Math.max(a.out.gain.value, 0.0002), t0); a.out.gain.exponentialRampToValueAtTime(0.0001, t0 + fade);
        [...a.oscs, a.lfo, a.n].forEach((o) => o.stop(t0 + fade + 0.1)); } catch (e) { /* already stopped */ }
    }
    return {
      unlock, running,
      ambient(v) { wantAmb = v; v ? startAmb() : stopAmb(); },
      depth(p) { if (amb) amb.lp.frequency.setTargetAtTime(900 - p * 560, ctx.currentTime, 0.5); },
      whoosh() { burst(0.45, { vol: 0.05, freq: 700, type: "lowpass" }); tone(196, 0.5, { vol: 0.03, f1: 294 }); },
      get on() { return enabled; },
      setEnabled(v) { enabled = v; store.set("sound", v ? "on" : "off"); if (v) unlock(); else { this.stopSpin(0.2); stopAmb(0.4); } },
      thunk() { tone(95, 0.22, { type: "sawtooth", vol: 0.16, f1: 40 }); burst(0.12, { vol: 0.12, freq: 400, type: "lowpass" }); }, // the alien struggling
      tick() { burst(0.025, { vol: 0.35, freq: 3000 }); tone(180, 0.09, { vol: 0.18, f1: 90 }); },                                        // stylus lands
      chirp() { tone(600, 0.35, { vol: 0.1, f1: 1500 }); },                                                                                // Voyager aiming
      ping() { tone(1180, 0.9, { vol: 0.16 }); tone(1180, 0.9, { vol: 0.07, delay: 0.18 }); },                                            // Earth locked
      chime() { [440, 659.25, 880].forEach((f, i) => tone(f, 0.9, { type: "triangle", vol: 0.12, delay: i * 0.14 })); },                  // transmission received
      thud() { tone(130, 0.3, { vol: 0.16, f1: 55 }); burst(0.08, { vol: 0.08, freq: 500, type: "lowpass" }); },                           // poke the card
      blip(f = 820) { tone(f, 0.08, { type: "square", vol: 0.04, f1: f * 1.5 }); },
      spinUp() {
        if (!running() || spin) return;
        const t0 = ctx.currentTime, o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
        o1.type = "sawtooth"; o2.type = "triangle";
        o1.frequency.setValueAtTime(34, t0); o1.frequency.exponentialRampToValueAtTime(88, t0 + 1.4);
        o2.frequency.setValueAtTime(68, t0); o2.frequency.exponentialRampToValueAtTime(176, t0 + 1.4);
        lp.type = "lowpass"; lp.frequency.value = 420;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.1, t0 + 0.8);
        o1.connect(lp); o2.connect(lp); lp.connect(g).connect(master); o1.start(t0); o2.start(t0);
        const c = ctx.createBufferSource(), cf = ctx.createBiquadFilter(), cg = ctx.createGain();
        c.buffer = crackle(); c.loop = true; cf.type = "highpass"; cf.frequency.value = 1500; cg.gain.value = 0.7;
        c.connect(cf).connect(cg).connect(master); c.start(t0);
        spin = { o1, o2, g, c, cg };
      },
      stopSpin(fade = 0.5) {
        if (!spin || !ctx) return;
        const t0 = ctx.currentTime, s = spin; spin = null;
        try {
          s.g.gain.cancelScheduledValues(t0); s.g.gain.setValueAtTime(Math.max(s.g.gain.value, 0.0002), t0); s.g.gain.exponentialRampToValueAtTime(0.0001, t0 + fade);
          s.cg.gain.setTargetAtTime(0, t0, fade / 3); s.o1.stop(t0 + fade + 0.05); s.o2.stop(t0 + fade + 0.05); s.c.stop(t0 + fade + 0.05);
        } catch (e) { /* already stopped */ }
      },
    };
  })();

  /* ---------- Loader: an alien tries to start the Golden Record; Voyager aims at Earth ---------- */
  const Loader = (() => {
    const el = $("#loader"), txt = $("#ldText"), rec = $("#ldRecord"), scene = $("#ldScene"), voy = $("#ldVoy"), earth = $("#ldEarth"), btn = $("#ldSound");
    let done = false, raf = 0, t0 = 0;
    // Record angle keyframes [ms, degrees]: stalls, jerks and finally spins up
    const K = [[0, 0], [900, 0], [1050, 22], [1250, 8], [1500, 55], [1650, 38], [1900, 120], [2050, 108], [2300, 250], [2450, 245], [2750, 420]];
    const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);
    function angle(ms) {
      if (ms < 2750) { for (let i = 1; i < K.length; i++) if (ms <= K[i][0]) { const [a, b] = [K[i - 1], K[i]]; return a[1] + (b[1] - a[1]) * ease((ms - a[0]) / (b[0] - a[0])); } }
      const dt = (ms - 2750) / 1000, ramp = 0.6, w = 300;
      return 420 + (dt < ramp ? (w * dt * dt) / (2 * ramp) : w * (dt - ramp / 2));
    }
    function frame(now) {
      const ms = now - t0, wob = ms < 2750 ? 1 + 0.012 * Math.sin(ms * 0.04) : 1;
      rec.style.transform = `rotate(${angle(ms).toFixed(1)}deg) scale(${wob})`;
      raf = requestAnimationFrame(frame);
    }
    const say = (s) => { if (!done) txt.textContent = s; };
    function label() { btn.textContent = !Sfx.on ? "SOUND: OFF" : Sfx.running() ? "SOUND: ON" : "TAP FOR SOUND"; }
    function finish() {
      if (done) return; done = true; cancelAnimationFrame(raf); Sfx.stopSpin(0.6); Sfx.ambient(true);
      el.classList.add("done"); document.body.classList.remove("is-loading"); setTimeout(() => el.remove(), 900);
    }
    function start() {
      label();
      btn.addEventListener("click", () => {
        if (!Sfx.on) Sfx.setEnabled(true); else if (!Sfx.running()) Sfx.unlock(); else Sfx.setEnabled(false);
        setTimeout(() => { label(); syncSoundBtn(); if (Sfx.running() && performance.now() - t0 > 2750 && !done) Sfx.spinUp(); }, 120);
      });
      $("#ldSkip").addEventListener("click", finish); setTimeout(finish, 8000);
      if (reduce) { voy.classList.add("show", "aim"); scene.classList.add("lock"); say("TRANSMISSION RECEIVED."); setTimeout(finish, 700); return; }
      t0 = performance.now(); raf = requestAnimationFrame(frame);
      const at = (ms, fn) => setTimeout(() => { if (!done) fn(); }, ms);
      at(0, () => say("INITIALIZING PERSONAL ARCHIVE...")); at(1100, () => say("DECODING EARTH TRANSMISSION..."));
      at(2300, () => say("ESTABLISHING CONNECTION...")); at(3300, () => { say("TRANSMISSION RECEIVED."); Sfx.chime(); });
      [1050, 1500, 1900, 2300].forEach((ms) => at(ms, () => Sfx.thunk()));       // failed attempts
      at(1500, () => voy.classList.add("show")); at(2200, () => { voy.classList.add("aim"); Sfx.chirp(); });
      at(2700, () => Sfx.tick()); at(2750, () => Sfx.spinUp());
      at(2900, () => { scene.classList.add("lock"); earth.classList.add("ping"); Sfx.ping(); });
      at(4300, finish);
      setTimeout(label, 400); // audio may have been allowed after a moment
    }
    return { start, label };
  })();
  function syncSoundBtn() {
    const b = $("#soundBtn"); b.setAttribute("aria-pressed", Sfx.on);
    b.innerHTML = `<i data-lucide="${Sfx.on ? "volume-2" : "volume-x"}"></i>`; icons();
  }

  /* ---------- Starfield (canvas, light on mobile) ---------- */
  const Stars = (() => {
    const c = $("#stars"), x = c.getContext("2d"), N = lite ? 55 : 130;
    const list = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), z: 0.2 + Math.random() * 0.8, tw: Math.random() * 6.28, gold: Math.random() < 0.15 }));
    let W = 0, H = 0, raf = 0, last = 0, rgb = "239,232,214", gold = "214,178,106";
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5);
      W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) draw(0);
    }
    function refresh() {
      rgb = root.dataset.theme === "light" ? "20,33,61" : "239,232,214";
      const g = getComputedStyle(root).getPropertyValue("--gold").trim(); if (g.startsWith("#")) gold = hexRgb(g);
      if (reduce) draw(0);
    }
    function draw(ts) {
      x.clearRect(0, 0, W, H);
      const off = window.scrollY, base = root.dataset.theme === "light" ? 0.8 : 1;
      for (const s of list) {
        const px = (((s.x * W - ts * 0.006 * s.z) % W) + W) % W, py = (((s.y * H - off * 0.08 * s.z) % H) + H) % H;
        const a = (0.3 + 0.5 * Math.abs(Math.sin(s.tw + ts * 0.0006))) * base * s.z;
        x.fillStyle = `rgba(${s.gold ? gold : rgb},${a.toFixed(3)})`; x.beginPath(); x.arc(px, py, 0.5 + s.z * 1.1, 0, 6.283); x.fill();
      }
    }
    function loop(ts) { raf = requestAnimationFrame(loop); if (ts - last < (lite ? 50 : 33)) return; last = ts; draw(ts); }
    function init() {
      resize(); addEventListener("resize", resize);
      if (reduce) return;
      raf = requestAnimationFrame(loop);
      document.addEventListener("visibilitychange", () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(loop); });
    }
    return { init, refresh };
  })();

  /* ---------- Half Golden-Record navigation (symbols from the record's cover) ---------- */
  const NAV = [
    ["home", "nav_home", '<circle cx="12" cy="12" r="1.3"/><path d="M12 12 4 7M12 12 3 13.5M12 12 7 20.5M12 12 14.5 3M12 12 21 9M12 12 19 19.5"/>'],                     // pulsar map
    ["about", "nav_about", '<circle cx="6" cy="12" r="3.4"/><circle cx="18" cy="12" r="3.4"/><path d="M9.4 12h5.2M6 8.6V6.8M18 15.4v1.8"/>'],                              // hydrogen
    ["skills", "nav_skills", '<path d="M2 12h3l2-6 3 12 3-9 2 5 2-2h5"/>'],                                                                                              // waveform
    ["projects", "nav_projects", '<rect x="4.5" y="3" width="15" height="18" rx="1"/><circle cx="12" cy="14" r="3.6"/><path d="M7.5 6.5h9"/>'],                           // image frame
    ["experience", "nav_experience", '<circle cx="10.5" cy="13" r="7.5"/><circle cx="10.5" cy="13" r="1.8"/><path d="M18.5 4.5l-5.2 5.8M16.5 3l3.5 3"/>'],               // turntable
    ["education", "nav_education", '<path d="M3 17 7 6l4 11 4-11 4 11"/><path d="M3 21h18"/>'],                                                                          // binary time loops
    ["contact", "nav_contact", '<path d="M3 14h13"/><rect x="16" y="11" width="5" height="6" rx="1"/><path d="M5 17.5h8M5 20h8"/>'],                                     // stylus arm
  ];
  const SPY = { notes: "projects", testimonials: "experience" };   // sections that are not in the dock highlight their neighbour
  let activeId = "home";
  const labelFor = (id) => U(NAV.find((n) => n[0] === id)[1]);
  function renderDock() {
    $("#dockItems").innerHTML = NAV.map(([id, k, svg]) => `<li><a class="dock-link${id === activeId ? " active" : ""}" href="#${id}" data-id="${id}" aria-label="${esc(U(k))}" ${id === activeId ? 'aria-current="true"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg}</svg><span class="dock-text">${esc(U(k))}</span></a></li>`).join("");
  }
  function setActive(id) {
    if (id !== activeId) Sfx.whoosh();   // soft sweep when you move to another section
    activeId = id;
    $$(".dock-link").forEach((a) => { const on = a.dataset.id === id; a.classList.toggle("active", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
  }
  function initDock() { $("#dockItems").addEventListener("click", (e) => { if (e.target.closest(".dock-link")) Sfx.blip(660); }); }

  /* ---------- Scroll: Voyager recedes, header, back-to-top, reveal, nav spy ---------- */
  function initScroll() {
    const v = $("#voyager"), top = $("#toTop"); let tick = false;
    const update = () => {
      const max = root.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0;
      v.style.setProperty("--p", p.toFixed(4));
      Sfx.depth(p);
      top.classList.toggle("show", scrollY > 600); tick = false;
    };
    addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    update();
    top.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));
    const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(SPY[e.target.id] || e.target.id); }), { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach((s) => spy.observe(s));
  }
  const revealIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); revealIO.unobserve(e.target);
    if (e.target.id === "stats") countUp();
  }), { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
  const observeReveals = () => $$(".reveal:not(.in), #stats:not(.in)").forEach((el) => (reduce ? el.classList.add("in") : revealIO.observe(el)));

  let statsDone = false;
  function countUp() {
    statsDone = true;
    $$("#stats b").forEach((b) => {
      const end = +b.dataset.n; if (reduce || !end) { b.textContent = end; return; }
      const t0 = performance.now();
      const step = (now) => { const k = Math.min(1, (now - t0) / 1200); b.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* ---------- Fx: Golden Record diagrams "decode" thumbnails ----------
     wave (waveform) · record (turntable + stylus) · binary (0 1) · hydrogen · frame (scan lines) · pulsar */
  const Fx = (() => {
    const seen = new Set(), DUR = { wave: 2200, record: 2600, binary: 1800, hydrogen: 2000, frame: 2200, pulsar: 2200 };
    const erase = (c) => { c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000"; };
    const draw = (c, col) => { c.globalCompositeOperation = "source-over"; c.strokeStyle = col.ink; c.fillStyle = col.ink; c.lineWidth = 1.6; c.setLineDash([]); c.globalAlpha = 1; };
    const L = [[10, .95], [34, .78], [58, .9], [80, .62], [104, .86], [128, .7], [150, .95], [176, .6], [200, .82], [224, .7], [248, .9], [272, .55], [300, .8], [330, .68]];

    const kinds = {
      wave(c, w, h, q, col, now) {                         // a waveform opens up into the certificate
        const half = h / 2, front = q * w * 1.5, env = (x) => (x >= front ? 0 : half * Math.pow(Math.min(1, (front - x) / (w * 0.5)), 0.8));
        erase(c); c.beginPath();
        for (let x = 0; x <= w; x += 6) { const y = half - env(x) - 1; x ? c.lineTo(x, y) : c.moveTo(x, y); }
        for (let x = w; x >= 0; x -= 6) c.lineTo(x, half + env(x) + 1);
        c.closePath(); c.fill(); draw(c, col); c.beginPath();
        for (let x = 0; x <= Math.min(w, front); x += 2) {
          const amp = (1 - Math.min(1, (front - x) / (w * 0.5))) * half * 0.7, y = half + amp * (Math.sin(x * 0.09 + now * 0.01) * 0.6 + Math.sin(x * 0.23) * 0.3 + Math.sin(x * 0.51 + now * 0.02) * 0.1);
          x ? c.lineTo(x, y) : c.moveTo(x, y);
        }
        c.stroke(); if (front < w) c.fillRect(front, 0, 1.5, h);
      },
      record(c, w, h, q, col, now) {                       // turntable: a wedge sweeps round while the stylus tracks inward
        const cx = w * 0.42, cy = h * 0.52, R = Math.min(w, h) * 0.38, ang = -Math.PI / 2 + q * Math.PI * 2;
        erase(c); c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, Math.hypot(w, h), -Math.PI / 2, ang); c.closePath(); c.fill();
        draw(c, col); c.setLineDash([7, 5]); c.lineDashOffset = -now * 0.02; c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.stroke(); c.setLineDash([]);
        c.beginPath(); c.arc(cx, cy, R * 0.12, 0, 6.283); c.stroke(); c.beginPath(); c.arc(cx, cy, R * 0.04, 0, 6.283); c.stroke();
        const rr = R * (1 - 0.75 * q), tx = cx + rr * Math.cos(ang), ty = cy + rr * Math.sin(ang), px = w * 0.9, py = h * 0.14;
        c.beginPath(); c.moveTo(px, py); c.lineTo(tx, ty); c.stroke(); c.beginPath(); c.arc(px, py, 4, 0, 6.283); c.stroke(); c.fillRect(tx - 3, ty - 3, 6, 6);
      },
      binary(c, w, h, q, col, now) {                       // 0 1 digits resolve into the picture
        const cell = Math.max(14, Math.round(w / 22)), cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
        c.font = `${Math.round(cell * 0.8)}px "JetBrains Mono", monospace`; c.textAlign = "center"; c.textBaseline = "middle";
        for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
          const rnd = Math.abs((Math.sin(k * 12.9898 + r * 78.233) * 43758.5453) % 1), tr = (k / cols) * 0.55 + rnd * 0.4;
          if (q >= tr + 0.06) { erase(c); c.fillRect(k * cell, r * cell, cell + 1, cell + 1); }
          else { draw(c, col); c.globalAlpha = 0.45 + 0.55 * rnd; c.fillText(String((Math.floor(now / 170 + rnd * 10 + k) % 2)), k * cell + cell / 2, r * cell + cell / 2); }
        }
        c.globalAlpha = 1;
      },
      hydrogen(c, w, h, q, col, now) {                     // two hydrogen atoms; the spin flips as the image opens
        const cy = h / 2, r = Math.min(w, h) * 0.16, x1 = w * 0.27, x2 = w * 0.73, R = q * Math.hypot(w, h) * 0.55;
        erase(c); c.beginPath(); c.moveTo(x1 + R, cy); c.arc(x1, cy, R, 0, 6.283); c.moveTo(x2 + R, cy); c.arc(x2, cy, R, 0, 6.283); c.fill();
        draw(c, col); c.globalAlpha = 1 - Math.max(0, (q - 0.85) / 0.15);
        [x1, x2].forEach((x, i) => {
          c.beginPath(); c.arc(x, cy, r, 0, 6.283); c.stroke(); c.beginPath(); c.arc(x, cy, 3, 0, 6.283); c.fill();
          const up = (q < 0.55) === (i === 0), dir = up ? -1 : 1; c.beginPath(); c.moveTo(x, cy); c.lineTo(x, cy + dir * r * 0.8); c.moveTo(x - 4, cy + dir * r * 0.8 - dir * 6); c.lineTo(x, cy + dir * r * 0.8); c.lineTo(x + 4, cy + dir * r * 0.8 - dir * 6); c.stroke();
          const rip = (((now / 900 + i * 0.5) % 1) + 1) % 1;   // stays 0..1 even if the clock reads below zero c.globalAlpha *= (1 - rip); c.beginPath(); c.arc(x, cy, r + rip * r * 1.6, 0, 6.283); c.stroke(); c.globalAlpha = 1 - Math.max(0, (q - 0.85) / 0.15);
        });
        c.setLineDash([4, 5]); c.beginPath(); c.moveTo(x1 + r, cy); c.lineTo(x2 - r, cy); c.stroke(); c.setLineDash([]);
        c.beginPath(); c.arc(x1 + r + ((((now / 700) % 1) + 1) % 1) * (x2 - x1 - 2 * r), cy, 3, 0, 6.283); c.fill(); c.globalAlpha = 1;
      },
      frame(c, w, h, q, col) {                             // image-decoding diagram: scan lines coarse to fine
        const steps = [24, 12, 6, 3, 1], pi = Math.min(4, Math.floor(q * 5)), sy = (q * 5 - pi) * h;
        erase(c);
        for (let j = 0; j <= pi; j++) { const s = steps[j], lim = j < pi ? h : sy, th = s > 3 ? Math.max(1.5, s / 6) : 1; for (let y = 0; y < lim; y += s) c.fillRect(0, y, w, th); }
        draw(c, col); c.globalAlpha = 0.6 * (1 - q); c.strokeRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8); c.beginPath(); c.arc(w / 2, h / 2, Math.min(w, h) * 0.22, 0, 6.283); c.stroke();
        c.globalAlpha = 1; if (q < 1) c.fillRect(0, sy - 1, w, 2);
      },
      pulsar(c, w, h, q, col, now) {                       // pulsar map drawn by a radar sweep
        const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.46, ang = -Math.PI / 2 + q * Math.PI * 2;
        erase(c); c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, Math.hypot(w, h), -Math.PI / 2, ang); c.closePath(); c.fill();
        draw(c, col); c.globalAlpha = 1 - Math.max(0, (q - 0.85) / 0.15);
        L.forEach(([deg, len]) => { const a = -(deg * Math.PI) / 180, rel = ((a + Math.PI / 2) % 6.283 + 6.283) % 6.283; if (rel <= q * 6.283) { c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R * len, cy + Math.sin(a) * R * len); c.stroke(); } });
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); c.stroke(); c.globalAlpha = 1;
      },
    };

    function play(wrap) {
      const cv = wrap && wrap.querySelector(".fx-canvas"); if (!cv) return;
      const key = wrap.dataset.key; if (key) seen.add(key);
      const w = Math.round(wrap.clientWidth), h = Math.round(wrap.clientHeight);
      if (reduce || !w || !h) { cv.classList.add("done"); return; }
      const kind = kinds[wrap.dataset.fx] ? wrap.dataset.fx : "frame", dpr = Math.min(window.devicePixelRatio || 1, 2), c = cv.getContext("2d");
      cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cs = getComputedStyle(root), col = { cover: cs.getPropertyValue("--solid").trim() || "#0d1428", ink: cs.getPropertyValue("--gold-hi").trim() || "#f3dca2" };
      cv.classList.remove("done"); cancelAnimationFrame(wrap._fx);
      const t0 = performance.now(), D = DUR[kind];
      const step = (now) => {
        const q = Math.max(0, Math.min(1, (now - t0) / D));   // never below 0 (a negative radius throws)
        c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, w, h); c.fillStyle = col.cover; c.fillRect(0, 0, w, h);
        kinds[kind](c, w, h, q, col, now);
        if (q < 1) wrap._fx = requestAnimationFrame(step); else { cv.classList.add("done"); wrap._fxAt = now; }
      };
      wrap._fx = requestAnimationFrame(step);
    }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); if (!seen.has(e.target.dataset.key)) play(e.target); } }), { threshold: 0.3 });
    const observe = () => $$(".fx-wrap:not([data-obs])").forEach((w) => { w.dataset.obs = "1"; if (w.closest("dialog")) return; io.observe(w); });
    document.addEventListener("mouseover", (e) => {        // replay when hovering a card
      const card = e.target.closest(".proj, .cert"); if (!card || card.contains(e.relatedTarget)) return;
      const w = card.querySelector(".fx-wrap"); if (w && w._fxAt && performance.now() - w._fxAt > 800) play(w);
    });
    const markup = (key, kind) => `<canvas class="fx-canvas${reduce || seen.has(key) ? " done" : ""}" aria-hidden="true"></canvas>`;
    return { play, observe, markup, kindOf: (item, cat) => item.anim || P.fx[cat] || "frame" };
  })();

  /* ---------- Render (all text comes from config.js) ---------- */
  function level(n) { return n < 35 ? U("lv_beginner") : n < 60 ? U("lv_basic") : U("lv_inter"); }
  function bars(list) {
    return list.map((s) => `<li class="bar-row"><span>${esc(t(s.name))}</span><small>${s.level}% · ${level(s.level)}</small><span class="meter" style="--v:${s.level}" role="img" aria-label="${s.level}%"><i></i></span></li>`).join("");
  }
  function linkBtn(url, label, icon, cls = "btn small") {
    return isReal(url)
      ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${ico(icon)}${esc(label)}</a>`
      : `<span class="${cls} off" aria-disabled="true" title="${esc(U("soon"))}">${ico(icon)}${esc(label)}</span>`;
  }

  function renderAll() {
    const o = P.owner;
    $$("[data-owner=name]").forEach((e) => { e.textContent = o.name; });
    $$("[data-owner=initials]").forEach((e) => { e.textContent = initials; });
    const img = $("#portraitImg"); img.alt = `${o.name} — portrait`; if (img.getAttribute("src") !== o.photo) img.src = o.photo;

    $("#heroFacts").innerHTML = [["f_interest", t(o.interest)], ["f_location", t(o.location)], ["f_education", `${t(o.major)} · ${t(o.school)}`], ...(o.now ? [["f_now", t(o.now)]] : [])]
      .map(([k, v]) => `<li><span>${esc(U(k))}</span><span>${esc(v)}</span></li>`).join("");
    $("#aboutList").innerHTML = [["about_field_l", t(o.major)], ["about_school_l", t(o.school)], ["edu_period", t(o.period)], ["about_goal_l", U("about_goal")]]
      .map(([k, v]) => `<dt>${esc(U(k))}</dt><dd>${esc(v)}</dd>`).join("");
    let slot = $("#cvSlot"); if (!slot) { slot = document.createElement("div"); slot.id = "cvSlot"; $("#aboutList").after(slot); }
    slot.innerHTML = `<a class="btn small" href="${esc(o.cv)}" download>${ico("download")}${esc(U("cv"))}</a>`;

    $("#techBars").innerHTML = bars(P.skills.technical); $("#softBars").innerHTML = bars(P.skills.soft);
    const stats = [[P.projects.length, "stat_projects"], [P.skills.technical.length, "stat_skills"], [P.certificates.filter((c) => c.status !== "ongoing").length, "stat_certs"], [P.timeline.length, "stat_acts"]];
    $("#stats").innerHTML = stats.map(([n, k]) => `<li><b data-n="${n}">${statsDone || reduce ? n : 0}</b><span>${esc(U(k))}</span></li>`).join("");

    renderDock(); renderChips(); renderProjects();
    $("#timeline").innerHTML = P.timeline.map((e) => `<li class="tl-item reveal"><span class="mono">${esc(t(e.type))} · ${esc(t(e.date))}</span><h3>${esc(t(e.title))}</h3><p>${esc(t(e.text))}</p></li>`).join("");
    $("#eduCard").innerHTML = [["about_school_l", t(o.school)], ["edu_program", t(o.major)], ["edu_period", t(o.period)]].map(([k, v], i) => `<div${i === 0 && o.logo ? ' class="has-logo"' : ""}>${i === 0 && o.logo ? `<img class="school-logo" src="${esc(o.logo)}" alt="${esc(t(o.school))} logo" width="56" height="56" loading="lazy" decoding="async">` : ""}<span>${esc(U(k))}</span>${esc(v)}</div>`).join("");
    $("#certGrid").innerHTML = P.certificates.map((c, i) => {
      if (c.status === "ongoing") return `<button class="card cert ongoing" type="button" data-cert="${i}"><div class="cert-ongoing"><span class="code" aria-hidden="true">&lt;/&gt;</span><span class="pill"><i></i>${esc(U("cert_ongoing"))}</span>${Number.isFinite(c.progress) ? `<span class="prog" role="img" aria-label="${esc(U("progress"))} ${c.progress}%"><b style="width:${c.progress}%"></b></span>` : ""}</div><strong>${esc(t(c.title))}</strong><small>${esc(t(c.issuer))} · ${esc(t(c.year))}</small></button>`;
      const isPdf = /\.pdf(?:[?#]|$)/i.test(c.img);
      const media = isPdf
        ? `<iframe class="cert-pdf" src="${esc(c.img)}" title="${esc(t(c.title))}" loading="lazy" tabindex="-1"></iframe>`
        : `<img src="${esc(c.img)}" onerror="${thumbErr}" alt="" loading="lazy" width="800" height="566">${Fx.markup("c:" + i)}`;
      return `<button class="card cert" type="button" data-cert="${i}"><div class="fx-wrap"${isPdf ? "" : ` data-fx="${Fx.kindOf(c, "cert")}" data-key="c:${i}"`}>${media}</div><strong>${esc(t(c.title))}</strong><small>${esc(t(c.issuer))} · ${esc(t(c.year))}</small></button>`;
    }).join("");
    $("#awardList").innerHTML = P.awards.map((a) => `<li>${esc(t(a))}</li>`).join(""); $("#trainList").innerHTML = P.trainings.map((a) => `<li>${esc(t(a))}</li>`).join("");
    $("#awardList").closest(".card").hidden = !P.awards.length; $("#trainList").closest(".card").hidden = !P.trainings.length;

    $("#contactLinks").innerHTML = [
      [`mailto:${o.email}`, "mail", o.email, ""], [o.github, "github", "GitHub", ' target="_blank" rel="noopener noreferrer"'],
      [o.linkedin, "linkedin", "LinkedIn", ' target="_blank" rel="noopener noreferrer"'], [o.cv, "download", U("cv"), " download"],
    ].filter(([h]) => h).map(([h, i, l, x]) => `<li><a href="${esc(h)}"${x}>${ico(i)}<span>${esc(l)}</span></a></li>`).join("");
    $("#footSocial").innerHTML = [[o.github, "github", "GitHub"], [o.linkedin, "linkedin", "LinkedIn"], [`mailto:${o.email}`, "mail", "Email"]]
      .filter(([h]) => h).map(([h, i, l]) => `<a href="${esc(h)}" aria-label="${l}" target="_blank" rel="noopener noreferrer">${ico(i)}</a>`).join("");
    $("#year").textContent = new Date().getFullYear();
    renderNotes(); renderTestimonials();
    syncSoundBtn(); icons(); observeReveals(); Fx.observe();
  }

  /* ---------- Learning notes (blog) + testimonials: data comes from js/extras-data.js ---------- */
  const fmtDate = (d) => { const x = new Date(d + "T00:00:00"); return isNaN(x) ? String(d) : x.toLocaleDateString(lang === "id" ? "id-ID" : "en-US", { year: "numeric", month: "short", day: "numeric" }); };
  const blockText = (b) => (Array.isArray(b) ? t(b) : b.h ? t(b.h) : (b.list || []).map(t).join(" "));
  const readMin = (n) => Math.max(1, Math.round((n.body || []).map(blockText).join(" ").split(/\s+/).length / 180));
  function renderNotes() {
    const sec = $("#notes"); if (!sec) return; const list = (P.notes || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    sec.hidden = !list.length; if (!list.length) return;
    $("#noteGrid").innerHTML = list.map((n) => `<button class="card note-card reveal" type="button" data-note="${esc(n.id)}"><span class="mono note-meta">${esc(fmtDate(n.date))} · ${readMin(n)} ${esc(U("notes_min"))}</span><h3>${esc(t(n.title))}</h3><p>${esc(t(n.summary))}</p><span class="note-tags">${(n.tags || []).map((x) => `<span>${esc(x)}</span>`).join("")}</span></button>`).join("");
  }
  function openNote(id) {
    const n = (P.notes || []).find((x) => x.id === id); if (!n) return;
    const body = (n.body || []).map((b) => Array.isArray(b) ? `<p>${esc(t(b))}</p>` : b.h ? `<h4>${esc(t(b.h))}</h4>` : `<ul class="note-list">${(b.list || []).map((li) => `<li>${esc(t(li))}</li>`).join("")}</ul>`).join("");
    $("#modalBody").innerHTML = `<article class="report note-read"><header class="report-head"><span class="mono" id="modalTitle">${esc(U("notes_kicker"))} · ${esc(fmtDate(n.date))}</span><h3>${esc(t(n.title))}</h3></header>${body}</article>`;
    modal.showModal();
  }
  function initNotes() { const g = $("#noteGrid"); if (g) g.addEventListener("click", (e) => { const b = e.target.closest("[data-note]"); if (b) { Sfx.blip(660); openNote(b.dataset.note); } }); }
  function renderTestimonials() {   // only quotes with permission: true are shown; ?preview in the address shows sample data while the list is empty
    const sec = $("#testimonials"); if (!sec) return; let list = (P.testimonials || []).filter((q) => q && q.permission === true);
    const sample = !list.length && /[?&]preview(=|&|$)/.test(location.search); if (sample) list = P.testimonialSamples || [];
    sec.hidden = !list.length; if (!list.length) return;
    $("#quoteGrid").innerHTML = list.map((q) => `<figure class="card quote reveal">${sample ? `<span class="quote-sample">${esc(U("greet_sample"))}</span>` : ""}<blockquote><p>\u201c${esc(t(q.quote))}\u201d</p></blockquote><figcaption><b>${esc(q.name)}</b><span>${esc(t(q.role))}</span></figcaption></figure>`).join("");
  }

  /* ---------- Projects: search + filter + details ---------- */
  let cat = "all", query = "";
  function renderChips() {
    $("#chips").innerHTML = [{ id: "all", label: P.ui.all }, ...P.categories].map((c) => `<button class="chip" type="button" data-cat="${c.id}" aria-pressed="${c.id === cat}">${esc(t(c.label))}</button>`).join("");
  }
  function renderProjects() {
    const q = query.trim().toLowerCase();
    const list = P.projects.filter((p) => (cat === "all" || p.cat === cat) && [t(p.title), t(p.desc), p.tech.join(" "), catLabel(p.cat)].join(" ").toLowerCase().includes(q));
    $("#projGrid").innerHTML = list.map((p) => `
      <article class="card proj reveal">
        <div class="proj-img fx-wrap" data-fx="${Fx.kindOf(p, p.cat)}" data-key="p:${esc(p.id)}"><img src="${esc(p.thumb)}" alt="" loading="lazy" width="640" height="400" onerror="${thumbErr}">${p.demo ? `<span class="tag">${esc(U("demo_tag"))}</span>` : ""}${Fx.markup("p:" + p.id)}</div>
        <div class="proj-body">
          <span class="cat">${esc(catLabel(p.cat))}</span><h3>${esc(t(p.title))}</h3><p>${esc(t(p.desc))}</p>
          <ul class="tech">${p.tech.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          <div class="proj-actions">${p.play ? `<button class="btn primary small" type="button" data-play="${esc(p.id)}">${ico("play")}${esc(U("play"))}</button>` : ""}<button class="btn small" type="button" data-detail="${esc(p.id)}">${ico("file-text")}${esc(U("details"))}</button>${linkBtn(p.live, p.liveLabel ? t(p.liveLabel) : U("live"), "external-link")}${p.source !== p.live ? linkBtn(p.source, U("source"), "code") : ""}</div>
        </div>
      </article>`).join("");
    $("#projEmpty").hidden = list.length > 0; $("#projEmpty").textContent = U(P.projects.length ? "empty_search" : "empty");
    icons(); observeReveals(); Fx.observe();
  }
  function syncCertNav() { const r = $("#certGrid"); $(".cert-nav").hidden = r.scrollWidth <= r.clientWidth + 1; }
  function initProjects() {
    $("#chips").addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (!b) return; cat = b.dataset.cat; renderChips(); renderProjects(); Sfx.blip(740); });
    $("#search").addEventListener("input", (e) => { query = e.target.value; renderProjects(); });
    $("#projGrid").addEventListener("click", (e) => { const d = e.target.closest("[data-detail]"), g = e.target.closest("[data-play]"); if (g) openGame(g.dataset.play); else if (d) openProject(d.dataset.detail); });
    $("#modalBody").addEventListener("click", (e) => { const g = e.target.closest("[data-play]"); if (g) openGame(g.dataset.play); });
    const first = P.projects.find((p) => p.play), hb = $("#playHero");   // hero shortcut to the first playable game
    if (first) { hb.hidden = false; hb.addEventListener("click", () => openGame(first.id)); }
    $("#certGrid").addEventListener("click", (e) => { const b = e.target.closest("[data-cert]"); if (b) openCert(+b.dataset.cert); });
    const row = $("#certGrid"), by = (d) => row.scrollBy({ left: d * Math.min(row.clientWidth * 0.8, 460), behavior: reduce ? "auto" : "smooth" });
    $("#certPrev").addEventListener("click", () => by(-1)); $("#certNext").addEventListener("click", () => by(1));
    new ResizeObserver(syncCertNav).observe(row);   // arrows only when the cards overflow
  }

  /* ---------- Modal (mission report / certificate) ---------- */
  const modal = $("#modal");
  function openProject(id) {
    const p = P.projects.find((x) => x.id === id); if (!p) return;
    const body = P.detailFields.map((f) => { const v = p.details && p.details[f.key] ? t(p.details[f.key]) : f.key === "tech" ? p.tech.join(", ") : ""; return v ? `<h4>${esc(t(f.label))}</h4><p>${esc(v)}</p>` : ""; }).join("");
    $("#modalBody").innerHTML = `<article class="report"><header class="report-head"><span class="mono" id="modalTitle">${esc(U("report"))} · ${esc(catLabel(p.cat))}${p.demo ? " · " + esc(U("demo_tag")) : ""}</span><h3>${esc(t(p.title))}</h3></header>${body}<div class="proj-actions" style="margin-top:1.4rem">${p.play ? `<button class="btn primary small" type="button" data-play="${esc(p.id)}">${ico("play")}${esc(U("play"))}</button>` : ""}${linkBtn(p.live, p.liveLabel ? t(p.liveLabel) : U("live"), "external-link")}${p.source !== p.live ? linkBtn(p.source, U("source"), "code") : ""}</div></article>`;
    icons(); modal.showModal();
  }
  function openGame(id) {   // the game only loads when the visitor asks for it, and stops when the window closes
    const p = P.projects.find((x) => x.id === id); if (!p || !p.play) return;
    Sfx.blip(880);
    $("#modalBody").innerHTML = `<article class="report"><header class="report-head"><span class="mono" id="modalTitle">${esc(catLabel(p.cat))}</span><h3>${esc(t(p.title))}</h3></header><iframe class="game-frame" src="${esc(p.play)}" title="${esc(t(p.title))}" allow="fullscreen; autoplay" loading="eager"></iframe><div class="proj-actions" style="margin-top:1rem">${linkBtn(p.live, p.liveLabel ? t(p.liveLabel) : U("live"), "external-link")}</div></article>`;
    icons(); modal.showModal();
  }
  function openCert(i) {
    const c = P.certificates[i];
    if (c.status === "ongoing") {
      $("#modalBody").innerHTML = `<div class="cert-view"><h3 id="modalTitle" style="margin-bottom:.4rem">${esc(t(c.title))}</h3><p class="mono" style="color:var(--gold)">${esc(t(c.issuer))} · ${esc(U("cert_ongoing"))}</p><p style="color:var(--muted);margin-top:1rem">${esc(U("cert_ongoing_note"))}</p>${Number.isFinite(c.progress) ? `<span class="prog" style="margin-top:1.2rem" role="img" aria-label="${c.progress}%"><b style="width:${c.progress}%"></b></span>` : ""}</div>`;
      modal.showModal(); return;
    }
    if (/\.pdf(?:[?#]|$)/i.test(c.img)) {
      $("#modalBody").innerHTML = `<div class="cert-view"><h3 id="modalTitle" style="margin-bottom:1rem">${esc(t(c.title))}</h3><iframe class="cert-pdf" src="${esc(c.img)}" title="${esc(t(c.title))}"></iframe></div>`;
      modal.showModal(); return;
    }
    $("#modalBody").innerHTML = `<div class="cert-view"><h3 id="modalTitle" style="margin-bottom:1rem">${esc(t(c.title))}</h3><div class="fx-wrap" data-fx="${Fx.kindOf(c, "cert")}"><img src="${esc(c.img)}" alt="${esc(t(c.title))}">${Fx.markup("")}</div></div>`;
    modal.showModal(); requestAnimationFrame(() => Fx.play($("#modalBody .fx-wrap")));
  }
  function initModal() {
    $("#modalX").addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
    modal.addEventListener("close", () => { $("#modalBody").innerHTML = ""; });   // stops a running game
  }

  /* ---------- Image reconstruction (inspired by the record's image-decoding diagram) ---------- */
  const Recon = (() => {
    const cv = $("#recon"), wv = $("#wave"), log = $("#reconLog"), scan = $("#scanline");
    const W = 240, H = 320, cx = cv.getContext("2d"), wx = wv.getContext("2d");
    cv.width = W; cv.height = H; wv.width = 480; wv.height = 112;
    let tint, color, ready, raf = 0;
    function build(im) {
      color = document.createElement("canvas"); color.width = W; color.height = H;
      const c = color.getContext("2d");
      if (im) { const s = Math.max(W / im.width, H / im.height); c.drawImage(im, (W - im.width * s) / 2, 0, im.width * s, im.height * s); }
      else { c.fillStyle = "#0b1226"; c.fillRect(0, 0, W, H); c.fillStyle = "#d6b26a"; c.beginPath(); c.arc(W / 2, 120, 46, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(W / 2, 270, 90, 80, 0, 0, 6.283); c.fill(); }
      tint = document.createElement("canvas"); tint.width = W; tint.height = H;
      const tc = tint.getContext("2d"), data = c.getImageData(0, 0, W, H), d = data.data;
      for (let i = 0; i < d.length; i += 4) { const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255; d[i] = 10 + l * 233; d[i + 1] = 14 + l * 206; d[i + 2] = 30 + l * 132; }
      tc.putImageData(data, 0, 0);
    }
    const load = () => (ready = ready || new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = P.owner.photo; }).then(build));
    function wave(e, T, stroke) {
      const w = wv.width, h = wv.height, amp = e < T.wave ? 1 : Math.max(0, 1 - (e - T.wave) / (T.scan * 0.85));
      wx.clearRect(0, 0, w, h); wx.strokeStyle = stroke; wx.lineWidth = 2; wx.beginPath();
      const end = e < T.wave ? (e / T.wave) * w : w;
      for (let px = 0; px <= end; px += 2) { const y = h / 2 + amp * h * 0.38 * (Math.sin(px * 0.06 + e * 0.012) * 0.55 + Math.sin(px * 0.17) * 0.3 + Math.sin(px * 0.41 + e * 0.02) * 0.15); px ? wx.lineTo(px, y) : wx.moveTo(px, y); }
      wx.stroke();
    }
    function finalFrame() { cx.drawImage(color, 0, 0); scan.style.opacity = 0; wx.clearRect(0, 0, 480, 112); log.textContent = "SUBJECT IDENTIFIED."; }
    function play() {
      cancelAnimationFrame(raf);
      load().then(() => {
        if (reduce) { finalFrame(); return; }
        const T = { wave: 1400, scan: 3800, fade: 900 }, steps = [16, 8, 4, 2, 1], done = steps.map(() => 0);
        const stroke = getComputedStyle(root).getPropertyValue("--gold-hi").trim() || "#f3dca2";
        const rows = (j, upto) => { const s = steps[j]; for (let y = Math.ceil(done[j] / s) * s; y <= upto && y < H; y += s) cx.drawImage(tint, 0, y, W, 1, 0, y, W, s); done[j] = upto; };
        cx.clearRect(0, 0, W, H); log.textContent = "IMAGE TRANSMISSION: RECEIVED"; scan.style.opacity = 0;
        const t0 = performance.now(); let pct = -1, phase = 0;
        const frame = (now) => {
          const e = now - t0; wave(e, T, stroke);
          if (e < T.wave) { /* waveform appears */ }
          else if (e < T.wave + T.scan) {
            const q = (e - T.wave) / T.scan, pi = Math.min(4, Math.floor(q * 5)), sy = (q * 5 - pi) * H;
            for (let j = 0; j < pi; j++) if (done[j] < H) rows(j, H);
            rows(pi, sy); scan.style.opacity = 1; scan.style.top = (sy / H) * 100 + "%";
            const n = Math.round(q * 100); if (n !== pct) { pct = n; log.textContent = `RECONSTRUCTING IMAGE... ${n}%`; }
          } else if (e < T.wave + T.scan + T.fade) {
            steps.forEach((s, j) => rows(j, H)); cx.drawImage(tint, 0, 0);
            cx.globalAlpha = (e - T.wave - T.scan) / T.fade; cx.drawImage(color, 0, 0); cx.globalAlpha = 1;
            scan.style.opacity = 0; if (phase < 1) { phase = 1; log.textContent = "SUBJECT IDENTIFIED."; }
          } else { finalFrame(); return; }
          raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
      });
    }
    function init() {
      load();
      new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { play(); io.disconnect(); } }, { threshold: 0.35 }).observe($("#reconCard"));
      $("#reconReplay").addEventListener("click", play);
    }
    return { init };
  })();

  /* ---------- Pulsar map (cover diagram used as the "origin" mark) ---------- */
  function drawPulsar() {
    const L = [[10, .95], [34, .78], [58, .9], [80, .62], [104, .86], [128, .7], [150, .95], [176, .6], [200, .82], [224, .7], [248, .9], [272, .55], [300, .8], [330, .68]];
    let s = `<circle cx="100" cy="100" r="2.6" fill="currentColor"/>`;
    L.forEach(([deg, len]) => {
      const a = (deg * Math.PI) / 180, r = 88 * len, ex = 100 + Math.cos(a) * r, ey = 100 - Math.sin(a) * r;
      s += `<line x1="100" y1="100" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke-width="1.1"/>`;
      for (let k = 1; k <= 3; k++) { const q = r * (1 - k * 0.08), tx = 100 + Math.cos(a) * q, ty = 100 - Math.sin(a) * q, nx = -Math.sin(a) * 2.6, ny = -Math.cos(a) * 2.6; s += `<line x1="${(tx - nx).toFixed(1)}" y1="${(ty + ny).toFixed(1)}" x2="${(tx + nx).toFixed(1)}" y2="${(ty - ny).toFixed(1)}" stroke-width=".9"/>`; }
    });
    $("#pulsar").innerHTML = s;
  }

  /* ---------- Contact: mailto form + Voyager link HUD ----------
     window.LINK is shared with voyager3d.js: typingUntil / sentUntil are set here, lock (0..1) is set by the 3D scene. */
  const LINK = (window.LINK = { typingUntil: 0, sentUntil: 0, lock: 0 });
  function initContact() {
    const form = $("#contactForm"), panel = $("#linkPanel"), out = $("#linkStatus");
    const TEXT = { idle: "STANDBY · START TYPING TO CALL VOYAGER", aim: "ALIGNING ANTENNA TO EARTH...", lock: "ANTENNA LOCKED · RECEIVING YOUR SIGNAL", sent: "SIGNAL RECEIVED. THANK YOU, EXPLORER." };
    form.addEventListener("input", () => { LINK.typingUntil = performance.now() + 2600; });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target.elements, name = f["name"].value.trim(), mail = f["email"].value.trim(), msg = f["message"].value.trim(), res = $("#formMsg");
      if (!name || !msg || !/^\S+@\S+\.\S+$/.test(mail)) { res.textContent = U("form_err"); return; }
      LINK.sentUntil = LINK.typingUntil = performance.now() + 3500; Sfx.chime();
      res.textContent = U("form_ok");
      const fa = $("#fbAddr"); fa.textContent = P.owner.email; fa.href = `mailto:${P.owner.email}`; $("#formFallback").hidden = false;
      $("#copyMail").onclick = async (ev) => { const b = ev.currentTarget; try { await navigator.clipboard.writeText(P.owner.email); b.textContent = U("copied"); } catch (er) { b.textContent = P.owner.email; } setTimeout(() => { b.textContent = U("copy_email"); }, 2000); };
      location.href = `mailto:${P.owner.email}?subject=${encodeURIComponent(`Portfolio message from ${name}`)}&body=${encodeURIComponent(`${msg}\n\n— ${name} (${mail})`)}`;
    });
    // default label positions (voyager3d.js moves them when the 3D scene is running)
    Object.assign($("#tagVoy").style, { left: "31%", top: "6%" }); Object.assign($("#tagEarth").style, { left: "86%", top: "70%" });
    let last = "";
    setInterval(() => {
      const now = performance.now(), typing = now < LINK.typingUntil, sent = now < LINK.sentUntil, has3d = root.classList.contains("has3d");
      const lock = has3d ? LINK.lock : typing && LINK.typingUntil - now < 1400 ? 1 : 0;
      const state = sent ? "sent" : typing && lock > 0.6 ? "lock" : typing ? "aim" : "idle";
      if (state !== last) { last = state; out.textContent = TEXT[state]; panel.classList.toggle("typing", typing); if (state === "lock") Sfx.blip(1100); }
    }, 200);
  }

  /* ---------- Zero-gravity poke: click the hero card and it drifts away from the click, then floats back ---------- */
  function initPush() {
    const card = $("#pcard"); if (!card) return;
    let x = 0, y = 0, r = 0, vx = 0, vy = 0, vr = 0, raf = 0, last = 0;
    const K = 18, C = 2.4, KR = 30, CR = 3;                  // soft spring, very little damping: no air in space
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    function loop(now) {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      vx += (-K * x - C * vx) * dt; vy += (-K * y - C * vy) * dt; vr += (-KR * r - CR * vr) * dt;
      x += vx * dt; y += vy * dt; r += vr * dt;
      card.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r.toFixed(2)}deg)`;
      if (Math.abs(x) + Math.abs(y) + Math.abs(r) + (Math.abs(vx) + Math.abs(vy) + Math.abs(vr)) * 0.05 < 0.06) { card.style.transform = ""; x = y = r = vx = vy = vr = 0; raf = 0; return; }
      raf = requestAnimationFrame(loop);
    }
    function poke(px, py) {                                  // px, py: -1..1, where on the card the click landed
      Sfx.thud(); if (reduce) return;
      const fx0 = -px, fy0 = -py * 0.6, m = Math.hypot(fx0, fy0) || 1, fx = fx0 / m, fy = fy0 / m;
      vx = clamp(vx + fx * 340, 520); vy = clamp(vy + fy * 340, 520); vr = clamp(vr + ((px * fy - py * fx) * 260), 160);
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    }
    card.addEventListener("click", (e) => {
      const b = card.getBoundingClientRect(), a = card.offsetWidth ? card.offsetWidth / b.width : 1;
      const px = ((e.clientX - (b.left + b.width / 2)) / (b.width / 2)) || 0, py = ((e.clientY - (b.top + b.height / 2)) / (b.height / 2)) || 0;
      if (e.detail === 0) { const t0 = Math.random() * 6.283; poke(Math.cos(t0), Math.sin(t0)); } else poke(px * a, py * a);
    });
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const t0 = Math.random() * 6.283; poke(Math.cos(t0), Math.sin(t0)); } });
  }

  /* ---------- Interactive extras ---------- */
  function initInteractive() {
    document.addEventListener("pointermove", (e) => {   // card spotlight follows the pointer
      if (e.pointerType === "touch") return;
      const c = e.target.closest && e.target.closest(".card"); if (!c) return;
      const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
    $("#soundBtn").addEventListener("click", () => { Sfx.setEnabled(!Sfx.on); syncSoundBtn(); Sfx.blip(900); });
    if (reduce) { const o = $("#orbitSvg"); if (o && o.pauseAnimations) o.pauseAnimations(); }
  }

  /* ---------- Boot ---------- */
  function boot() {
    $("#themeBtn").addEventListener("click", () => { setTheme(root.dataset.theme === "light" ? "dark" : "light", true); Sfx.blip(root.dataset.theme === "light" ? 780 : 520); });
    $("#langBtn").addEventListener("click", () => setLang(lang === "id" ? "en" : "id"));
    const lj = $("#lucideJs"); if (lj) lj.addEventListener("load", icons);   // icons also render if lucide arrives after boot
    Stars.init(); initAccent(); setTheme(root.dataset.theme || "dark");
    initScroll(); initDock(); initProjects(); initModal(); initNotes(); initContact(); initInteractive(); initPush(); drawPulsar();
    setLang(lang);
    Recon.init(); Loader.start();
  }
  document.addEventListener("DOMContentLoaded", boot);
})();
