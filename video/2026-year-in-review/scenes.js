/* The Soapbox 2026 year in review video.
 *
 * Real recordings of our apps float in 3D over a living copy of the logo's
 * network. render.mjs loads this in headless Chromium, calls seek(t) for each
 * frame, waits for the pictures, and takes a screenshot. The music runs at 120
 * BPM from zero, so every half second is a beat and cuts land on them.
 */
const A = window.ASSETS, CL = window.CLIPS, ST = window.STILLS, LG = window.LOGOS;
const C = { blue: "#0a8cf0", line: "#0668c4", violet: "#7c52e0", deep: "#4a2ba6", orange: "#ed4c18", green: "#2ee66b", pink: "#ff4f98", amber: "#ff8a1f", magenta: "#d227ec", yellow: "#ffd234", cyan: "#19e0ea", lime: "#a6db3c", ink: "#1d0f30", night: "#100b15", white: "#ffffff" };
const N = window.CLIP_LENGTHS;
const stage = document.getElementById("stage");
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, p) => a + (b - a) * p;
const out = (p) => 1 - Math.pow(1 - clamp(p), 4);
const io = (p) => { p = clamp(p); return p < 0.5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2; };
/** 0 to 1 with a bounce past the end. `x` is seconds. */
const spring = (x, f = 11, d = 6.5) => (x <= 0 ? 0 : 1 - Math.exp(-d * x) * Math.cos(f * x));
const rnd = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
const el = (css, parent, html, tag = "div") => { const e = document.createElement(tag); Object.assign(e.style, css); if (html !== undefined) e.innerHTML = html; parent.appendChild(e); return e; };
const px = (n) => `${n}px`;
const pending = new Set();
const DIN = `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><g fill="#1d0f30"><g class="eyes"><circle cx="35" cy="32" r="8.5"/><circle cx="65" cy="32" r="8.5"/></g></g><g class="mouth"><path d="M22 49H78A28 28 0 0 1 22 49Z" fill="#1d0f30" stroke="#1d0f30" stroke-width="5" stroke-linejoin="round"/><path d="M35.6 73A16 16 0 0 1 64.4 73A28 28 0 0 1 35.6 73Z" fill="#ffd234"/></g></svg>`;
const net = (n) => `${A}/network/${n}`;
const LOGO = { ditto: [C.violet, net("ditto.svg"), 0.78], armada: ["#100b15", net("armada-dark.svg"), 0.98], agora: [C.orange, net("agora.svg"), 0.6], shakespeare: [C.magenta, `${A}/logos/shakespeare-logo.png`, 0.7], npanel: [C.amber, net("npanel.svg"), 0.7], relay: [C.deep, net("ditto.svg"), 0.72], din: [C.green, null, 1] };

const scenes = [];
/** One shot. `from` is where its circle opens on screen; `cam(q)` moves the camera. */
function scene(at, bg, fg, o, build) {
  const root = el({ position: "absolute", inset: "0", overflow: "hidden", background: bg, color: fg }, stage);
  const cv = el({ position: "absolute", left: "0", top: "0" }, root, undefined, "canvas"); cv.width = 1920; cv.height = 1080;
  const world = el({ position: "absolute", inset: "0", perspective: "1700px", transformStyle: "preserve-3d" }, root);
  const rig = el({ position: "absolute", inset: "0", transformStyle: "preserve-3d", transformOrigin: "960px 540px" }, world);
  const ups = [];
  const s = {
    root, rig, ups, cv,
    on(f) { ups.push(f); },
    /** Puts an element in the scene, springs it in at `t`, floats it, and throws it out at `end`. */
    fly(e, { x, y, w, h, t = 0, end = 99, rx = 0, ry = 0, rz = 0, z = 0, s: sc = 1, from = {}, to = {}, f = 8, d = 5.5, float = 1, seed = 1, path }) {
      Object.assign(e.style, { position: "absolute", left: px(-w / 2), top: px(-h / 2), width: px(w), height: px(h) });
      const F = { x: 0, y: 900, z: 0, rx: 0, ry: 0, rz: 0, s: 1, ...from }, T = { x: 0, y: -1300, z: 0, rx: 0, ry: 0, rz: 0, s: 1, ...to };
      const shown = e.style.display;
      ups.push((q) => {
        const p = spring(q - t, f, d), k = clamp((q - end) / 0.45) ** 2.4;
        if (q < t || k >= 1) { e.style.display = "none"; return; }
        e.style.display = shown;
        const extra = path ? path(q - t) : {}, a = 10 * float, w1 = q * 0.9 + seed * 2.1, g = (n, base) => base + F[n] * (1 - p) + T[n] * k + (extra[n] || 0);
        e.style.transform = `translate3d(${g("x", x) + Math.sin(w1) * a}px,${g("y", y) + Math.cos(w1 * 1.2) * a}px,${g("z", z)}px) rotateX(${g("rx", rx) + Math.sin(w1 * 0.8) * 1.6 * float}deg) rotateY(${g("ry", ry) + Math.cos(w1 * 0.7) * 2.4 * float}deg) rotateZ(${g("rz", rz)}deg) scale(${Math.max(0.0001, sc * mix(F.s, 1, p) * mix(1, T.s, k) * (extra.s ?? 1))})`;
      });
      return e;
    },
    /** A recording in a frame. `start` and `speed` pick the part. */
    clip(name, o) {
      const phone = o.phone, rad = phone ? 46 : 26, rim = phone ? 12 : 10;
      const e = el({ borderRadius: px(rad), background: o.rim || (phone ? "#0b0b0f" : C.white), padding: px(rim), boxSizing: "border-box", boxShadow: "0 50px 90px rgba(10,4,25,.42)", overflow: "hidden", backfaceVisibility: "hidden" }, o.flat ? root : rig);
      const i = el({ width: "100%", height: "100%", objectFit: "cover", objectPosition: o.focus || "50% 0", display: "block", borderRadius: px(rad - rim) }, e, undefined, "img");
      const n = N[name]; let last = -1;
      if (n) ups.push((q) => { if (q < o.t || q > (o.end ?? 99) + 0.5) return; const k = Math.min(n, Math.max(1, 1 + Math.floor((o.start || 0) * 30 + (q - o.t) * 30 * (o.speed ?? 1)))); if (k !== last) { last = k; i.src = `${CL}/${name}/${String(k).padStart(4, "0")}.jpg`; pending.add(i); } });
      else i.src = name.includes("/") ? name : `${ST}/${name}.jpg`;
      return s.fly(e, o);
    },
    /** A circle with a logo, photo or drawing in it. */
    dot(o) {
      const rim = o.rim ?? o.r * 0.1;
      const e = el({ borderRadius: "50%", background: o.color || C.white, border: rim ? `${rim}px solid ${o.rimColor || C.white}` : "none", boxSizing: "border-box", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }, o.flat ? root : rig, o.html);
      if (o.img) { const k = o.k || 1; el({ width: `${k * 100}%`, height: `${k * 100}%`, objectFit: k === 1 ? "cover" : "contain" }, e, undefined, "img").src = o.img; }
      return s.fly(e, { from: { y: 0, s: 0 }, to: { y: 0, s: 0 }, f: 12, d: 7, ...o, w: o.r * 2, h: o.r * 2 });
    },
    logo(id, o) { const [color, img, k] = LOGO[id]; return s.dot({ color, img, k, html: img ? undefined : DIN, ...o }); },
    /** Words that slam in one after another, each on its own spring. */
    words(text, x, y, size, t, o = {}) {
      const box = el({ position: "absolute", left: px(x), top: px(y), width: o.w ? px(o.w) : "max-content", fontFamily: "Outfit", fontWeight: 800, fontSize: px(size), lineHeight: o.lh || 1, letterSpacing: "-0.03em", color: o.color || "inherit", textAlign: o.align || "left", zIndex: 5, fontVariantNumeric: "tabular-nums" }, root);
      const list = text.split(" ").map((w, i) => { if (w === "/") { el({}, box, undefined, "br"); return null; } const hi = w.startsWith("*"); const e = el({ display: "inline-block", marginRight: "0.24em", color: hi ? o.hi || C.yellow : "inherit", transformOrigin: "0 100%" }, box, hi ? w.slice(1) : w, "span"); return e; }).filter(Boolean);
      ups.push((q) => { const k = clamp((q - (o.end ?? 99)) / 0.3) ** 2; list.forEach((e, i) => { const a = q - t - i * (o.gap ?? 0.09), p = spring(a, 13, 8); e.style.visibility = a > 0 && k < 1 ? "visible" : "hidden"; e.style.transform = `translateY(${(1 - p) * size * 0.9 - k * 500}px) rotate(${(1 - p) * (i % 2 ? 9 : -9)}deg) scale(${mix(0.6, 1, p)})`; }); });
      return box;
    },
    /** A number on a tilted sticker, counting up as it lands. */
    sticker(num, label, o) {
      const e = el({ background: o.bg || C.yellow, color: o.fg || C.ink, borderRadius: "40px", padding: "26px 40px 30px", boxSizing: "border-box", fontFamily: "Outfit", boxShadow: "0 40px 70px rgba(10,4,25,.38)" }, root);
      const n = el({ fontWeight: 800, fontSize: px(o.size || 128), lineHeight: 0.95, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }, e);
      el({ fontFamily: "Figtree", fontWeight: 700, fontSize: px(o.small || 38), lineHeight: 1.12, marginTop: "8px" }, e, label);
      e.style.zIndex = 6;
      ups.push((q) => { n.textContent = typeof num === "number" ? (o.pre || "") + Math.round(num * out((q - o.t) / 1.1)).toLocaleString("en-US") + (o.post || "") : num; });
      return s.fly(e, { rz: -4, from: { y: 0, s: 0, rz: 40 }, to: { y: 500 }, f: 11, d: 6, float: 0.6, ...o });
    },
  };
  build(s);
  scenes.push({ at, root, rig, cv, ups, o, bg });
}

/** The network behind each shot: dots and lines at three depths, drifting past the camera, with sparks running along the lines. */
function network(s, line, dots, o = {}) {
  const r = rnd(o.seed || 7), n = o.n || 34, P = Array.from({ length: n }, (_, i) => ({ x: r() * 2500 - 290, y: r() * 1500 - 210, z: 0.35 + r() * 1, r: 10 + r() * 46, c: dots[i % dots.length], p: r() * 7 }));
  const E = []; P.forEach((a, i) => P.map((b, j) => [Math.hypot(a.x - b.x, a.y - b.y) + Math.abs(a.z - b.z) * 500, j]).sort((m, k) => m[0] - k[0]).slice(1, 3).forEach(([, j]) => { if (!E.some(([m, k]) => m === j && k === i)) E.push([i, j, r()]); }));
  s.on((q) => {
    const g = s.cv.getContext("2d"); g.clearRect(0, 0, 1920, 1080);
    const [vx, vy] = o.drift || [-60, -14], beat = 1 + 0.12 * Math.exp(-6 * ((q * 2) % 1));
    const pos = P.map((a) => [960 + (a.x - 960 + vx * q + Math.sin(q * 0.8 + a.p) * 22) * (0.75 + a.z * 0.4), 540 + (a.y - 540 + vy * q + Math.cos(q * 0.7 + a.p) * 22) * (0.75 + a.z * 0.4)]);
    g.lineCap = "round"; g.strokeStyle = line;
    for (const [i, j, k] of E) {
      const [ax, ay] = pos[i], [bx, by] = pos[j]; g.globalAlpha = o.alpha ?? 1; g.lineWidth = 7 + P[i].z * 9;
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
      const u = (q * 0.7 + k) % 1; g.globalAlpha = 1; g.fillStyle = o.spark || "#fff"; g.beginPath(); g.arc(mix(ax, bx, u), mix(ay, by, u), 7, 0, 7); g.fill();
    }
    P.forEach((a, i) => { g.globalAlpha = o.alpha ?? 1; g.fillStyle = a.c; g.beginPath(); g.arc(pos[i][0], pos[i][1], a.r * a.z * beat, 0, 7); g.fill(); });
    g.globalAlpha = 1;
    // Fade the network out behind the words.
    if (o.clear) { const [x, y, w, h] = o.clear; g.save(); g.globalCompositeOperation = "destination-out"; g.filter = "blur(45px)"; g.fillStyle = "rgba(0,0,0,.92)"; g.fillRect(x, y, w, h); g.restore(); }
  });
}

/* ---------------------------------------------------------------- 0:00 Title */
scene(0, C.blue, C.white, { cam: (q) => ({ s: mix(1.22, 1, out(q / 2.2)), x: mix(-120, 0, out(q / 2.2)), rz: mix(-5, 0, out(q / 2.2)) }), exit: [1130, 775] }, (s) => {
  const nodes = { shakespeare: [1165, 300, 118], armada: [1575, 262, 158], ditto: [1130, 775, 160], agora: [1560, 715, 122] };
  const far = { a: [820, 90, 92, C.yellow], b: [1900, 460, 118, C.yellow], c: [905, 610, 52, C.cyan], d: [1860, 930, 92, C.pink], e: [1360, 1040, 58, C.cyan], f: [1880, 60, 50, C.lime], g: [640, 960, 74, C.pink], h: [430, 60, 44, C.cyan] };
  const g = s.cv.getContext("2d"), at = {};
  const place = (q) => { for (const [k, [x, y, r]] of Object.entries({ ...nodes, ...far })) { const ph = x * 0.01 + y * 0.02; at[k] = [x + Math.sin(q * 1.1 + ph) * 14, y + Math.cos(q * 0.95 + ph) * 14, r]; } };
  const T = { shakespeare: 0.35, armada: 0.6, agora: 0.85, ditto: 0.1, a: 0.9, b: 1.0, c: 1.1, d: 1.2, e: 1.3, f: 1.25, g: 1.35, h: 1.4 };
  s.on((q) => {
    place(q); g.clearRect(0, 0, 1920, 1080); g.save();
    const c = scenes.length ? scenes[0].o.cam(q) : { s: 1, x: 0, rz: 0 };
    g.translate(960 + c.x, 540); g.rotate((c.rz * Math.PI) / 180); g.scale(c.s, c.s); g.translate(-960, -540); g.lineCap = "round";
    const tie = (a, b, w, col, t) => { const p = out((q - t) / 0.5); if (p <= 0) return; const [x, y] = at[a], [m, n] = at[b]; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(mix(x, m, p), mix(y, n, p)); g.stroke(); };
    [["shakespeare", "a"], ["armada", "b"], ["ditto", "c"], ["agora", "d"], ["agora", "e"], ["armada", "f"], ["ditto", "g"], ["a", "h"]].forEach(([a, b], i) => tie(a, b, 32, C.line, 0.8 + i * 0.07));
    for (const k of Object.keys(far)) { const p = Math.max(0, spring(q - T[k], 12, 7)); g.fillStyle = far[k][3]; g.beginPath(); g.arc(at[k][0], at[k][1], far[k][2] * p, 0, 7); g.fill(); }
    [["ditto", "shakespeare"], ["shakespeare", "armada"], ["armada", "agora"], ["agora", "ditto"]].forEach(([a, b], i) => tie(a, b, 42, C.white, 0.4 + i * 0.25));
    g.restore();
  });
  for (const [k, [x, y, r]] of Object.entries(nodes)) s.logo(k, { x, y, r, t: T[k], float: 0, rim: 17, path: (q) => ({ x: Math.sin((q + T[k]) * 1.1 + x * 0.01 + y * 0.02) * 14, y: Math.cos((q + T[k]) * 0.95 + x * 0.01 + y * 0.02) * 14, s: 1 + 0.045 * Math.exp(-6 * (((q + T[k]) * 2) % 1)) }) });
  s.words("Soapbox", 110, 268, 196, 1); s.words("2026 Year / in Review", 114, 470, 138, 1.5, { color: C.yellow, gap: 0.12, lh: 1.02 });
});

/* ---------------------------------------------------------------- 0:05 Ditto */
scene(5, C.violet, C.white, { from: [1130, 775], cam: () => ({}), exit: [1500, 420] }, (s) => {
  network(s, "#5d37bd", ["#9a78f0", C.pink, "#5d37bd", C.cyan, "#9a78f0"], { seed: 11, clear: [60, 40, 740, 580] });
  s.logo("ditto", { x: 190, y: 170, r: 88, flat: 1, t: 0.15 }); s.words("Ditto", 305, 88, 160, 0.2);
  // Real profiles and pages on a turning carousel. Light themes and dark themes take turns.
  ["p_mk", "p_alex", "l_kawaii", "p_space", "p_morgan", "p_chad", "l_sky", "p_lemon"].forEach((c, i) => {
    const turn = (q) => (i / 8) * 6.283 - 0.35 - (q + 0.35 + i * 0.05) * 0.62;
    s.clip(c, { phone: 1, x: 1330, y: 585, w: 356, h: 766, t: 0.35 + i * 0.05, end: 4.25 + (i % 4) * 0.05, start: 0.1, speed: c === "l_kawaii" ? 0.2 : 0.75, float: 0.3, seed: i, from: { y: 1100 }, to: { y: -1500, rz: i % 2 ? 40 : -40 },
      path: (q) => { const a = turn(q); return { x: Math.sin(a) * 480, z: Math.cos(a) * 430 - 480, ry: Math.sin(a) * 32, y: Math.cos(a) * 26 }; } });
  });
  s.words("Your content. / Your vibe. / Your *rules.", 120, 320, 92, 0.75, { end: 4.2, gap: 0.16, lh: 1.08 });
  // The whole app changes its look, then the toys pile on.
  s.clip("themes2", { x: 1370, y: 440, w: 1010, h: 640, t: 4.55, end: 9.2, start: 0, speed: 1.12, ry: -13, rx: 4, rz: 1.5, from: { x: 1500, y: 0, ry: -70 }, to: { x: 1600, y: 0 }, seed: 2 });
  s.clip("l_paint", { phone: 1, x: 1690, y: 760, w: 292, h: 620, t: 5.5, end: 9.2, start: 0.1, speed: 0.9, ry: -16, rz: 7, z: 170, from: { x: 700, y: 300 }, seed: 4 });
  s.clip("letter", { x: 1040, y: 800, w: 430, h: 344, t: 6, end: 9.2, rz: -7, z: 190, rim: C.pink, float: 0.7, from: { y: 800, rz: 40 }, seed: 5 });
  // Blobbis, the virtual pets, hop in on the beat.
  ["flammi", "catti", "bloomi", "froggi", "mushie", "pandi", "droppi"].forEach((n, i) => {
    const t = 6.5 + i * 0.13, w = [220, 250, 250, 260, 230, 260, 220][i], e = el({ filter: "drop-shadow(0 22px 18px rgba(20,5,50,.45))" }, s.root); el({ width: "100%", height: "100%", display: "block" }, e, undefined, "img").src = `${LG}/${n}.svg`; e.style.zIndex = 7;
    s.fly(e, { x: 760 + i * 172, y: 965, w, h: w, t, end: 9.15, float: 0, from: { y: 420 }, to: { y: 500 }, f: 12, d: 6, path: (q) => { const b = ((q + t) * 2 + i * 0.5) % 2, h = b < 1 ? Math.sin(b * Math.PI) : 0; return { y: -h * 62, rz: Math.sin((q + t) * 6.283 + i) * 5 }; } });
  });
  s.words("Themes, games, / letters, *and *pets", 120, 320, 84, 4.75, { end: 9.1, gap: 0.12, lh: 1.08 });
  s.sticker("5.0 stars", "Highest-rated Nostr social<br>app on the App Store", { x: 385, y: 660, w: 540, h: 246, t: 5.5, end: 9.1, size: 104, small: 36, seed: 9 });
  s.sticker(7900, "users this year", { x: 330, y: 915, w: 430, h: 200, t: 7, end: 9.1, post: "+", bg: C.cyan, size: 108, rz: 4, seed: 6 });
});

/* ---------------------------------------------------------------- 0:14 Armada */
scene(14, C.pink, C.white, { from: [1500, 420], cam: (q) => ({ ry: mix(6, -5, q / 9), s: mix(1.04, 1.1, q / 9), y: mix(20, -20, q / 9) }), exit: [1290, 640] }, (s) => {
  const sea = el({ position: "absolute", inset: "-40px", width: "2000px", height: "1160px", objectFit: "cover" }, s.root, undefined, "img"); s.root.insertBefore(sea, s.cv);
  let last = ""; s.on((q) => { const wave = q > 4.6, k = wave ? 1 + Math.floor((q - 4.6) * 30 * 1.25) : 38 + Math.floor(q * 34); const src = `${CL}/${wave ? "wave" : "sail"}/${String(Math.min(N[wave ? "wave" : "sail"], k)).padStart(4, "0")}.jpg`; if (src !== last) { sea.src = last = src; pending.add(sea); } sea.style.transform = `scale(${1.02 + q * 0.012})`; });
  s.logo("armada", { x: 190, y: 170, r: 88, flat: 1, t: 0.15 }); s.words("Armada", 305, 88, 160, 0.2, { color: C.ink });
  s.words("Encrypted / group chat", 120, 300, 92, 0.75, { color: C.ink, end: 4.4 });
  s.clip("call", { x: 1420, y: 520, w: 950, h: 604, t: 0.75, end: 4.5, start: 1.5, speed: 0.75, ry: -15, rx: 4, z: 40, rim: "#100b15", from: { x: 1500, y: 100, ry: -70 }, to: { x: -2300, y: 0, ry: 40 } });
  s.clip("colors", { x: 640, y: 790, w: 620, h: 392, t: 1.75, end: 4.4, start: 0.8, ry: 14, rz: -4, z: 200, from: { y: 900, rz: 30 }, seed: 4 });
  s.clip(`${A}/media-kit/screenshots/armada/desktop-2.webp`, { x: 1425, y: 470, w: 930, h: 626, t: 4.8, end: 9.5, ry: -13, rx: 3, rim: "#100b15", focus: "0 0", from: { x: 1500, y: 0, ry: 60 }, seed: 2 });
  s.sticker(9400, "users since June", { x: 380, y: 480, w: 560, h: 250, t: 5, end: 9.5, post: "+", bg: C.ink, fg: C.white, size: 150, seed: 3 });
  s.sticker("Front page", "of Hacker News", { x: 470, y: 830, w: 520, h: 190, t: 6, end: 9.5, bg: C.amber, size: 84, rz: 5, seed: 7 });
  s.sticker("Interop", "with multiple Concord apps!", { x: 1490, y: 895, w: 580, h: 204, t: 6.75, end: 9.5, bg: C.cyan, size: 96, rz: -5, seed: 8 });
});

/* ---------------------------------------------------------------- 0:23 Agora */
scene(23, C.night, C.white, { from: [1290, 640], cam: () => ({}), exit: [960, 540] }, (s) => {
  const map = el({ position: "absolute", left: "0", top: "0", width: "1920px", height: "1080px", transformOrigin: "0 0" }, s.rig);
  el({ width: "100%", height: "100%" }, map, undefined, "img").src = `${A}/agora/world-map-bg.png`;
  // The camera flies from place to place on the map.
  const stops = [[0, 960, 540, 1.05], [1.4, 640, 640, 2.5], [2.9, 1075, 650, 2.4], [5.3, 1150, 540, 3], [7.9, 960, 560, 1.12]];
  const at = (q) => { let i = 0; while (i < stops.length - 1 && q >= stops[i + 1][0]) i++; const a = stops[Math.max(0, i - 1)], b = stops[i], p = i ? io((q - b[0]) / 1) : 1; return [1, 2, 3].map((k) => mix(a[k], b[k], p)); };
  s.on((q) => { const [x, y, z] = at(q); map.style.transform = `translate(${960 - x * z}px,${540 - y * z}px) scale(${z})`; });
  const pins = [[575, 650], [985, 655], [1180, 715], [1148, 700], [1157, 513], [1135, 835], [455, 640], [1165, 600], [1295, 460], [1115, 890], [1650, 610], [1100, 750]];
  pins.forEach(([x, y], i) => { const e = el({ position: "absolute", left: px(x - 9), top: px(y - 9), width: "18px", height: "18px", borderRadius: "50%", background: C.yellow }, map), ring = el({ position: "absolute", left: px(x - 9), top: px(y - 9), width: "18px", height: "18px", borderRadius: "50%", border: `2px solid ${C.yellow}`, boxSizing: "border-box" }, map); s.on((q) => { const p = spring(q - 0.5 - i * 0.06), u = (q * 0.9 + i * 0.3) % 1; e.style.transform = `scale(${Math.max(0, p)})`; ring.style.transform = `scale(${1 + u * 3.4})`; ring.style.opacity = q > 0.6 ? 1 - u : 0; }); });
  const h = s.words("Agora", 305, 88, 160, 0.2); s.logo("agora", { x: 190, y: 170, r: 88, flat: 1, t: 0.15 });
  s.words("Fundraising / *without / *borders", 120, 300, 120, 0.45, { end: 2.85, hi: C.amber });
  const card = (img, a, b, sum, x, y, rz, t, end) => {
    const e = el({ background: C.white, borderRadius: "34px", padding: "14px", boxSizing: "border-box", color: C.ink, boxShadow: "0 50px 90px rgba(0,0,0,.6)" }, s.root); el({ width: "100%", height: "372px", objectFit: "cover", borderRadius: "22px", display: "block" }, e, undefined, "img").src = `${ST}/${img}.jpg`;
    el({ fontFamily: "Outfit", fontWeight: 800, fontSize: "56px", letterSpacing: "-0.03em", lineHeight: 1, margin: "24px 14px 4px" }, e, a); el({ fontFamily: "Figtree", fontWeight: 600, fontSize: "34px", lineHeight: 1.15, margin: "0 14px" }, e, b);
    const n = el({ position: "absolute", right: "-26px", top: "318px", background: C.amber, borderRadius: "28px", padding: "10px 26px 14px", fontFamily: "Outfit", fontWeight: 800, fontSize: "68px", letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums", transform: "rotate(-3deg)" }, e);
    s.on((q) => { n.innerHTML = `$${Math.round(sum * out((q - t - 0.1) / 0.8)).toLocaleString("en-US")} <span style="font:700 32px Figtree;letter-spacing:0">raised</span>`; });
    s.fly(e, { x, y, w: 590, h: 560, t, end, rz, from: { y: 1000, rz: rz + 25 }, to: { x: -1500, y: -200, rz: -30 }, seed: t });
  };
  card("g_venezuela", "Venezuela", "Registering young voters", 700, 1330, 600, 4, 1.75, 3);
  card("g_benin", "Benin", "Food for an orphanage", 2993, 350, 640, -4, 3.25, 5.3); card("g_kenya", "Kenya", "Mothers learning to earn", 1235, 965, 700, 2, 3.6, 5.35); card("g_uganda", "Uganda", "A home for orphans", 1335, 1580, 620, 5, 3.95, 5.4);
  card("g_sami", "Gaza", "Sami's family", 3100, 985, 640, -3, 5.7, 7.9); card("g_omar", "Gaza", "Omar's family of 23", 476, 1575, 610, 4, 6, 7.95);
  s.sticker(7700, "raised for families<br>in Gaza this year", { x: 345, y: 560, w: 540, h: 268, t: 6.25, end: 7.9, pre: "$", post: "+", size: 124, seed: 4 });
  s.clip("forbes", { flat: 1, x: 1330, y: 590, w: 940, h: 680, t: 8, end: 10.4, ry: -10, rz: 2, from: { x: 1400, y: 200, rz: 25 } });
  s.sticker("Forbes", "covered the families in Gaza<br>raising money on Agora", { x: 430, y: 520, w: 640, h: 260, t: 8.2, end: 10.4, bg: C.white, size: 116 });
  s.sticker(40, "countries", { x: 430, y: 850, w: 420, h: 230, t: 8.7, end: 10.4, post: "+", bg: C.amber, size: 140, rz: 4, seed: 5 });
});

/* ---------------------------------------------------------------- 0:33 Shakespeare */
scene(33, C.magenta, C.white, { from: [960, 540], cam: () => ({}), exit: [960, 540] }, (s) => {
  // Every tile is a different app someone made and published. None repeats.
  const apps = window.WALL, cols = 13, rows = 9, W = 500, H = 340, wall = el({ position: "absolute", left: "0", top: "0", transformStyle: "preserve-3d", transformOrigin: "0 0" }, s.rig);
  const cells = Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols), a = apps[(i * 37) % apps.length], e = el({ position: "absolute", left: px(c * W + (r % 2) * 120), top: px(r * H), width: px(W - 22), height: px(H - 22), borderRadius: "24px", border: `8px solid ${C.white}`, boxSizing: "border-box", overflow: "hidden", background: C.white }, wall);
    el({ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0", display: "block" }, e, undefined, "img").src = `${ST}/x_${a[0]}.jpg`;
    el({ position: "absolute", left: "12px", bottom: "12px", background: C.ink, color: C.white, borderRadius: "99px", padding: "4px 20px 8px", fontFamily: "Outfit", fontWeight: 700, fontSize: "32px", lineHeight: 1.1, whiteSpace: "nowrap" }, e, a[1]);
    return [e, c, r];
  });
  s.on((q) => {
    const p = io((q - 2.2) / 3), z = mix(1.12, 0.62, p), x = mix(5.1, 6.6, clamp((q - 1.4) / 6.8)) * W, y = mix(3.7, 4.6, clamp((q - 1.4) / 6.8)) * H;
    wall.style.transform = `translate3d(960px,540px,0) rotateX(${mix(10, 24, p)}deg) rotateZ(${mix(-4, -9, p)}deg) scale(${z}) translate(${-x}px,${-y}px)`;
    cells.forEach(([e, c, r]) => { const d = Math.hypot(c - 5, r - 3.7), t = 1.6 + Math.min(d, 6) * 0.11, k = spring(q - t, 9, 6); e.style.transform = `translateZ(${(1 - k) * 500}px) scale(${Math.max(0, k)}) rotate(${(1 - k) * 40}deg)`; e.style.visibility = q > t ? "visible" : "hidden"; });
  });
  s.clip("shake", { x: 960, y: 540, w: 1180, h: 738, t: 0.1, end: 1.75, start: 0.25, speed: 2.1, from: { y: 0, s: 0.5 }, to: { y: 0, s: 0.3 }, float: 0.3, focus: "50% 0" });
  const tag = el({ position: "absolute", left: "60px", top: "62px", width: "1140px", height: "216px", background: C.white, borderRadius: "110px", zIndex: 1, boxShadow: "0 30px 60px rgba(0,40,40,.4)" }, s.root); s.on((q) => { tag.style.transform = `scale(${Math.max(0, spring(q - 2.5, 11, 7))})`; });
  s.logo("shakespeare", { x: 190, y: 170, r: 88, flat: 1, t: 2.6 }).style.zIndex = 2;
  s.words("Shakespeare", 305, 98, 140, 2.7, { color: C.ink });
  s.sticker(2100, "projects deployed<br>to Shakespeare", { x: 440, y: 800, w: 620, h: 312, t: 4, post: "+", size: 176, seed: 3 });
  s.sticker(500, "people building", { x: 1500, y: 860, w: 480, h: 240, t: 5, post: "+", bg: C.cyan, size: 150, rz: 5, seed: 6 });
});

/* ---------------------------------------------------------------- 1:05 Toybox */
scene(41, C.lime, C.ink, { from: [960, 540], cam: (q) => ({ s: mix(1.1, 1, out(q / 3)), rz: Math.sin(q * 0.7) * 1.4 }), exit: [960, 540] }, (s) => {
  network(s, "#c4ec74", [C.white, "#c4ec74", C.pink, "#c4ec74", C.cyan], { seed: 9, drift: [-30, 30] });
  const T = [
    ["birds", "Birdstar", 1, 250, 560, 330, 640, -7, 0.9, {}], ["trmap", "Treasures", 0, 720, 330, 620, 388, 4, 1.25, {}], ["polaroids", "Polaroids", 0, 1370, 300, 640, 400, -4, 1.6, { speed: 1.2 }],
    ["espy", "Espy", 1, 1760, 640, 290, 560, 8, 1.95, {}], ["lief", "Lief", 0, 1290, 800, 580, 330, 5, 2.3, { focus: "20% 40%" }], ["oota", "Oota", 0, 720, 790, 560, 316, -5, 2.65, {}],
    ["tr2", "Treasures", 0, 1010, 555, 520, 392, -3, 3.3, { start: 4 }], ["surveil", "Surveil", 0, 420, 250, 560, 350, -8, 3.7, { speed: 1.3 }], ["rangerstar", "RangerStar", 0, 1610, 860, 560, 350, -6, 4.1, {}], ["books", "Bookstr", 0, 1640, 230, 540, 338, 6, 4.5, { speed: 0.8 }],
  ];
  T.forEach(([c, name, phone, x, y, w, h, rz, t, o], i) => {
    const a = Math.atan2(y - 540, x - 960), e = s.clip(c, { phone, x, y, w, h, rz, t, z: i * 22, from: { x: 960 - x, y: 540 - y, s: 0, rz: rz + (i % 2 ? 220 : -220) }, f: 9, d: 5, seed: i, float: 1.4, ...o });
    el({ position: "absolute", left: "50%", bottom: "18px", transform: "translateX(-50%)", background: C.ink, color: C.white, borderRadius: "99px", padding: "5px 24px 9px", fontFamily: "Outfit", fontWeight: 700, fontSize: "34px", whiteSpace: "nowrap" }, e, name);
  });
  const title = s.words("Infinite apps / for work and *play", 0, 400, 150, 0.15, { w: 1920, align: "center", hi: C.orange, end: 0.95 });
  // Confetti on the beat.
  const r = rnd(8), K = Array.from({ length: 90 }, () => [r() * 6.283, 500 + r() * 1100, 8 + r() * 22, [C.pink, C.yellow, C.violet, C.cyan, C.white][Math.floor(r() * 5)]]), top = el({ position: "absolute", inset: "0", zIndex: 7 }, s.root, undefined, "canvas"); top.width = 1920; top.height = 1080;
  s.on((q) => { const g = top.getContext("2d"); g.clearRect(0, 0, 1920, 1080); [0.9, 4.5].forEach((t) => { const u = (q - t) / 1.5; if (u <= 0 || u >= 1) return; for (const [a, v, z, c] of K) { g.fillStyle = c; g.beginPath(); g.arc(960 + Math.cos(a) * v * out(u), 540 + Math.sin(a) * v * out(u) * 0.8 + u * u * 420, z * (1 - u), 0, 7); g.fill(); } }); });
});

/* ---------------------------------------------------------------- 0:40 The relay */
scene(47.5, "#3b1a80", C.white, { from: [960, 540], cam: () => ({}), exit: [960, 610] }, (s) => {
  const v = el({ position: "absolute", inset: "0", width: "1920px", height: "1200px", top: "-60px", objectFit: "cover", filter: "blur(0px)" }, s.root, undefined, "img"); s.root.insertBefore(v, s.cv);
  let last = 0; s.on((q) => { const k = Math.min(N.relay, 1 + Math.floor(q * 30)); if (k !== last) { last = k; v.src = `${CL}/relay/${String(k).padStart(4, "0")}.jpg`; pending.add(v); } const p = io((q - 1.1) / 0.9); v.style.transform = `scale(${mix(1.15, 2.6, p)})`; v.style.filter = `blur(${p * 16}px) brightness(${mix(1, 0.62, p)})`; });
  // Every dot is a Nostr event streaming in.
  const r = rnd(5), E = Array.from({ length: 260 }, () => ({ a: r() * 6.283, d: r(), s: 0.5 + r() * 1.1, r: 5 + r() * 15, c: [C.cyan, C.yellow, C.pink, C.white, C.lime][Math.floor(r() * 5)] }));
  s.on((q) => { const g = s.cv.getContext("2d"); g.clearRect(0, 0, 1920, 1080); if (q < 1.2) return; const k = clamp((q - 1.2) / 0.8); for (const e of E) { const u = (e.d + q * 0.32 * e.s) % 1, R = mix(1300, 60, u ** 1.4), a = e.a + u * 1.3; g.globalAlpha = k * Math.sin(u * 3.14); g.fillStyle = e.c; g.beginPath(); g.arc(960 + Math.cos(a) * R, 470 + Math.sin(a) * R * 0.62, e.r * (0.5 + 1 - u), 0, 7); g.fill(); } g.globalAlpha = 1; });
  const url = el({ position: "absolute", left: "0", top: "112px", width: "1920px", textAlign: "center", zIndex: 5 }, s.root), pill = el({ display: "inline-block", background: C.white, color: "#3b1a80", borderRadius: "99px", padding: "12px 40px 17px", fontFamily: "Outfit", fontWeight: 700, fontSize: "50px", lineHeight: 1.1, letterSpacing: "-0.01em" }, url, "wss://relay.ditto.pub");
  s.on((q) => { url.style.visibility = q > 1.35 ? "visible" : "hidden"; pill.style.transform = `scale(${Math.max(0, spring(q - 1.35, 12, 7))})`; });
  s.words("The *#1 search relay / on Nostr", 0, 232, 168, 1.5, { w: 1920, align: "center", gap: 0.1 });
  const c = el({ position: "absolute", left: "0", width: "1920px", top: "610px", textAlign: "center", fontFamily: "Outfit", fontWeight: 800, fontSize: "200px", letterSpacing: "-0.035em", lineHeight: 1, fontVariantNumeric: "tabular-nums", color: C.cyan, zIndex: 5 }, s.root);
  s.on((q) => { c.style.visibility = q > 2.6 ? "visible" : "hidden"; c.textContent = Math.round(346366884 * out((q - 2.6) / 1.7) + clamp(q - 4.3, 0, 5) * 37).toLocaleString("en-US"); c.style.transform = `scale(${mix(0.6, 1, spring(q - 2.6, 11, 7))})`; });
  s.words("Nostr events and counting", 0, 830, 64, 3, { w: 1920, align: "center", gap: 0.07 });
});

/* ---------------------------------------------------------------- 0:46 Who runs on it */
scene(53.5, C.cyan, C.ink, { from: [960, 610], cam: (q) => ({ s: mix(1.12, 1, out(q / 2)), rz: mix(3, -2, q / 7) }), exit: [960, 610] }, (s) => {
  const g = s.cv.getContext("2d"), hub = [960, 660];
  const apps = [["electrum", "Electrum"], ["bitchat", "bitchat"], ["amethyst", "Amethyst"], ["meshllm", "Mesh LLM"], ["iris", "Iris"], ["zapstream", "zap.stream"], ["yakihonne", "YakiHonne"], ["nostria", "Nostria"], ["nostrudel", "noStrudel"], ["njump", "njump"]];
  const pos = (i, q) => { const a = (i / apps.length) * 6.283 + q * 0.16 - 2.6, near = Math.sin(a); return [hub[0] + Math.cos(a) * 760, hub[1] + near * 285 + 5, 0.8 + near * 0.24]; };
  s.on((q) => {
    g.clearRect(0, 0, 1920, 1080); const c = scenes.find((x) => x.cv === s.cv).o.cam(q); g.save(); g.translate(960, 540); g.rotate((c.rz * Math.PI) / 180); g.scale(c.s, c.s); g.translate(-960, -540); g.lineCap = "round";
    [340, 620, 900, 1200].forEach((R, i) => { g.strokeStyle = "rgba(255,255,255,.38)"; g.lineWidth = 10; g.beginPath(); const u = (R + q * 120) % 1240; g.ellipse(hub[0], hub[1], u, u * 0.42, 0, 0, 7); g.stroke(); });
    apps.forEach((_, i) => { const t = 0.6 + i * 0.2, p = out((q - t) / 0.45); if (p <= 0) return; const [x, y, k] = pos(i, q); g.strokeStyle = C.white; g.lineWidth = 22 * k; g.beginPath(); g.moveTo(...hub); g.lineTo(mix(hub[0], x, p), mix(hub[1], y, p)); g.stroke(); if (p >= 1) for (let m = 0; m < 3; m++) { let u = (q * 0.75 + m / 3 + i * 0.17) % 1; if (i % 2) u = 1 - u; g.fillStyle = [C.pink, C.deep, C.orange][m]; g.beginPath(); g.arc(mix(hub[0], x, u), mix(hub[1], y, u), 13 * k, 0, 7); g.fill(); } });
    g.restore();
  });
  s.logo("relay", { x: hub[0], y: hub[1], r: 158, t: 0.1, float: 0, rim: 18, path: (q) => ({ s: 1 + 0.06 * Math.exp(-6 * ((q * 2 + 0.2) % 1)) }) });
  apps.forEach(([f, name], i) => {
    const t = 0.7 + i * 0.2, e = el({ textAlign: "center" }, s.rig); el({ width: "164px", height: "164px", borderRadius: "50%", border: `12px solid ${C.white}`, boxSizing: "border-box", overflow: "hidden", background: C.white, margin: "0 auto" }, e, `<img src="${LG}/${f}" style="width:100%;height:100%;object-fit:cover;display:block">`);
    const l = el({ display: "inline-block", background: C.white, borderRadius: "99px", padding: "4px 20px 7px", fontFamily: "Outfit", fontWeight: 700, fontSize: "32px", marginTop: "-20px", position: "relative" }, e, name);
    s.fly(e, { x: 0, y: 0, w: 260, h: 210, t, float: 0, from: { y: 0, s: 0 }, f: 12, d: 7, path: (q) => { const [x, y, k] = pos(i, q + t); return { x, y: y + 18, s: k, z: 0 }; } }); s.on((q) => { e.style.zIndex = Math.round(pos(i, q)[2] * 100); });
  });
  s.words("Providing infrastructure / across the Nostr ecosystem", 0, 56, 104, 0.25, { w: 1920, align: "center", gap: 0.08, lh: 1.04 });
});

/* ---------------------------------------------------------------- 0:52 Speed */
scene(60, C.ink, C.white, { from: [960, 660], cam: (q) => ({ x: Math.sin(q * 40) * 1.6 }), exit: [300, 540] }, (s) => {
  const g = s.cv.getContext("2d"), r = rnd(3);
  const lane = (y, v, max, color, h, t0) => { const D = Array.from({ length: Math.round((v / max) * 95) }, () => [r(), r(), 0.8 + r() * 0.5]); s.on((q) => { const p = out((q - t0) / 0.8); if (p <= 0) return; g.fillStyle = "rgba(255,255,255,.07)"; g.beginPath(); g.roundRect(120, y, 1680 * p, h, h / 2); g.fill(); g.save(); g.beginPath(); g.roundRect(120, y, 1680 * p, h, h / 2); g.clip(); for (const [a, b, k] of D) { const sp = 0.35 + 0.9 * (v / max), x = 120 + (((a + q * sp * k) % 1.15) - 0.08) * 1680, yy = y + 14 + b * (h - 28), L = 40 + 190 * (v / max); g.strokeStyle = color; g.lineCap = "round"; g.lineWidth = 15; g.globalAlpha = 0.35; g.beginPath(); g.moveTo(x - L, yy); g.lineTo(x, yy); g.stroke(); g.globalAlpha = 1; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 1, yy); g.stroke(); } g.restore(); }); };
  s.on(() => g.clearRect(0, 0, 1920, 1080));
  s.words("Ditto Relay is *5x *faster / than strfry", 120, 70, 116, 0, { gap: 0.07, end: 3.4, lh: 1.02 });
  s.words("npanel hosts websites / *faster *than *nginx", 120, 70, 116, 3.7, { gap: 0.07, lh: 1.02 });
  const R = (names, t, end) => { const top = names[0][1]; names.forEach(([n, v, color], i) => { const y = [400, 740][i]; const b = el({ position: "absolute", left: "130px", top: px(y - 66), width: "1660px", display: "flex", justifyContent: "space-between", fontFamily: "Outfit", fontWeight: 800, fontSize: "56px", lineHeight: 1, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", zIndex: 4 }, s.root); const a = el({ color }, b, n, "span"), c = el({}, b, "", "span"); s.on((q) => { b.style.display = q >= t && q < end ? "flex" : "none"; c.innerHTML = `${Math.round(v * out((q - t) / 1)).toLocaleString("en-US")} <span style="font:600 34px Figtree">a second</span>`; }); }); };
  const only = (a, b, f) => { const n = s.ups.length; f(); const mine = s.ups.splice(n); s.on((q) => { if (q >= a && q < b) mine.forEach((u) => u(q)); }); };
  only(0, 3.6, () => { lane(400, 19200, 19200, "#a98bff", 200, -0.3); lane(740, 3700, 19200, C.blue, 200, -0.2); }); R([["Ditto Relay", 19200, "#a98bff"], ["strfry", 3700, C.blue]], 0, 3.6);
  only(3.6, 9, () => { lane(400, 41549, 41549, C.amber, 200, 3.4); lane(740, 36852, 41549, C.white, 200, 3.45); }); R([["npanel", 41549, C.amber], ["nginx", 36852, C.white]], 3.6, 9);
});

/* ---------------------------------------------------------------- 0:59 Open source */
scene(67, C.yellow, C.ink, { from: [300, 540], cam: (q) => ({ rz: mix(-2, 2, q / 6), s: mix(1.08, 1, out(q / 2)) }), exit: [960, 540] }, (s) => {
  network(s, "#ffe27c", [C.white, "#ffe27c", C.amber, "#ffe27c"], { seed: 4, spark: C.orange, drift: [50, -20] });
  // Each logo carries the faces of the teammates whose code it merged.
  // Three And Other Stuff partners land first, across the top.
  const L = [["whitenoise.png", "White Noise", ["alex"]], ["divine", "Divine", ["alex"]], ["marmot-protocol.png", "Marmot", ["derek"]], ["openclaw", "OpenClaw", ["alex"]], ["nostr.svg", "Nostr", ["alex", "chad", "dan"]], ["concord", "Concord", ["alex", "chad"]], ["plausible", "Plausible", ["alex"]], ["libgit2.png", "libgit2", ["dan"]], ["nbd-wtf.png", "nostr-tools", ["alex", "lemon"]], ["esm", "esm.sh", ["alex"]], ["lnbits.png", "LNbits", ["danidfra"]], ["amethyst", "Amethyst", ["alex"]]];
  const spots = [[950, 190], [1280, 160], [1620, 190], [880, 500], [1160, 480], [1440, 480], [1730, 510], [560, 870], [860, 830], [1160, 850], [1450, 830], [1740, 860]];
  L.forEach(([f, name, by], i) => {
    const t = 0.9 + i * 0.17, e = el({ textAlign: "center" }, s.rig); el({ width: "190px", height: "190px", borderRadius: "50%", border: `13px solid ${C.white}`, boxSizing: "border-box", overflow: "hidden", background: C.white, margin: "0 auto", boxShadow: "0 24px 40px rgba(90,60,0,.25)" }, e, `<img src="${LG}/${f}" style="width:100%;height:100%;object-fit:cover;display:block">`);
    el({ display: "inline-block", background: C.ink, color: C.white, borderRadius: "99px", padding: "4px 20px 7px", fontFamily: "Outfit", fontWeight: 700, fontSize: "30px", marginTop: "-22px", position: "relative" }, e, name);
    by.forEach((w, m) => { const a = el({ position: "absolute", left: px(172 + m * 20), top: px(-16 + m * 62), width: "92px", height: "92px", borderRadius: "50%", border: "6px solid #1fa84f", boxSizing: "border-box", overflow: "hidden", background: C.white, zIndex: 4 - m }, e, `<img src="${ST}/f_${w}.png" style="width:100%;height:100%;object-fit:cover;display:block">`); s.on((q) => { a.style.transform = `scale(${Math.max(0, spring(q - t - 0.5 - m * 0.12, 14, 8))})`; }); });
    s.fly(e, { x: spots[i][0], y: spots[i][1], w: 260, h: 230, t, from: { x: (i % 2 ? 1 : -1) * 500, y: -900, rz: 200 }, f: 7, d: 5, seed: i });
  });
  s.sticker(131, "contributions from<br>Team Soapbox to other<br>related open source projects", { x: 372, y: 400, w: 640, h: 460, t: 0.3, bg: C.ink, fg: C.white, size: 270, small: 41 });
});

/* ---------------------------------------------------------------- 1:06 The community's side of it */
scene(72.5, C.blue, C.white, { from: [960, 540], cam: (q) => ({ s: mix(1.15, 1, out(q / 2.4)), rz: mix(-3, 1.5, q / 4) }), exit: [960, 540] }, (s) => {
  const P = window.PEOPLE, hub = [1330, 560], g = s.cv.getContext("2d"), ring = (i) => (i < 8 ? 0 : 1), due = (i) => 0.3 + i * 0.055;
  const pos = (i, q) => { const o = ring(i), n = o ? P.length - 8 : 8, a = ((i - o * 8) / n) * 6.283 + (o ? -1 : 1) * q * 0.22 + o * 0.2; return [hub[0] + Math.cos(a) * (o ? 520 : 290), hub[1] + Math.sin(a) * (o ? 440 : 255)]; };
  s.on((q) => {
    const c = scenes.find((x) => x.cv === s.cv).o.cam(q); g.clearRect(0, 0, 1920, 1080); g.save(); g.translate(960, 540); g.rotate((c.rz * Math.PI) / 180); g.scale(c.s, c.s); g.translate(-960, -540); g.lineCap = "round";
    P.forEach((_, i) => { const p = out((q - due(i)) / 0.5); if (p <= 0) return; const [x, y] = pos(i, q); g.strokeStyle = C.line; g.lineWidth = 16; g.beginPath(); g.moveTo(x, y); g.lineTo(mix(x, hub[0], p), mix(y, hub[1], p)); g.stroke(); const u = (q * 0.9 + i * 0.37) % 1; if (p > 0.98) { g.fillStyle = [C.yellow, C.cyan, C.pink][i % 3]; g.beginPath(); g.arc(mix(x, hub[0], u), mix(y, hub[1], u), 11, 0, 7); g.fill(); } });
    g.restore();
  });
  P.forEach((f, i) => { const r = ring(i) ? 56 : 66, e = el({ borderRadius: "50%", border: `8px solid ${C.white}`, boxSizing: "border-box", overflow: "hidden", background: C.white }, s.rig, `<img src="${ST}/${f}.png" style="width:100%;height:100%;object-fit:cover;display:block">`); s.fly(e, { x: 0, y: 0, w: r * 2, h: r * 2, t: due(i), float: 0, from: { y: 0, s: 0 }, f: 12, d: 7, path: (q) => { const [x, y] = pos(i, q + due(i)); return { x, y }; } }); });
  s.dot({ color: C.white, img: `${A}/logo.svg`, k: 0.66, x: hub[0], y: hub[1], r: 118, rim: 0, t: 0.1, float: 0, path: (q) => ({ s: 1 + 0.06 * Math.exp(-6 * (((q + 0.1) * 2) % 1)) }) });
  s.sticker(95, "community members<br>contributed to<br>Soapbox projects", { x: 400, y: 400, w: 580, h: 480, t: 0.2, post: "+", bg: C.yellow, size: 250, small: 48 });
  s.sticker(400, "code changes, bug reports,<br>and ideas", { x: 430, y: 820, w: 560, h: 260, t: 1.25, post: "+", bg: C.white, size: 120, small: 38, rz: 3, seed: 4 });
});

/* ---------------------------------------------------------------- 1:12 Next year */
scene(76, C.ink, C.white, { from: [960, 540], cam: (q) => ({ s: 1 + q * 0.05 }), exit: [960, 640] }, (s) => {
  network(s, "#3a2560", [C.pink, C.cyan, C.yellow, C.lime, C.violet, C.orange], { seed: 21, n: 48, drift: [0, -40] });
  s.words("Coming in", 0, 170, 150, 0.1, { w: 1900, align: "center" }); s.words("*2027", 0, 330, 560, 0.5, { w: 1880, align: "center" });
});

/* ---------------------------------------------------------------- 1:18 DinOS */
scene(78.5, C.cyan, C.ink, { from: [960, 640], cam: () => ({}), exit: [960, 420] }, (s) => {
  network(s, "#7df0f5", [C.white, C.yellow, "#7df0f5", C.pink, "#7df0f5", C.green], { seed: 15, spark: C.ink, clear: [60, 40, 760, 540] });
  // When the desktop changes its look, the look spills out of the laptop and fills the shot.
  [["stardust", 5.72], ["cherry", 6.7], ["oldgrowth", 7.22]].forEach(([n, t], i) => { const e = el({ position: "absolute", inset: "0", width: "1920px", height: "1080px", objectFit: "cover", zIndex: 1 + i }, s.root, undefined, "img"); e.src = `${ST}/look_${n}.jpg`; s.on((q) => { const p = clamp((q - t) / 0.55); e.style.display = p > 0 && q < 8.3 ? "block" : "none"; e.style.clipPath = `circle(${(p * p * 1500).toFixed(0)}px at 960px 540px)`; e.style.transform = `scale(${1.12 - 0.03 * clamp(q - t, 0, 3)})`; }); });
  // The laptop. Each cut is [starts at, film, seconds into the film, speed].
  const cuts = [[0, "din", 1.9, 1.25], [2, "din", 5.6, 1.2], [3.1, "hack", 0.4, 1.3], [3.8, "hack", 3.7, 1.35], [4.6, "hack", 10.2, 1.2], [5.3, "hack", 12.1, 1.15], [6.2, "hack", 13.77, 1.2], [6.95, "hack", 15.7, 1.2]];
  const lap = el({ position: "absolute", zIndex: 5, transformStyle: "preserve-3d" }, s.root); s.root.appendChild(lap);
  const lid = el({ position: "absolute", left: "4%", top: "0", width: "92%", height: "95%", background: "#17131f", borderRadius: "34px 34px 0 0", padding: "24px 18px 16px", boxSizing: "border-box", boxShadow: "0 60px 90px rgba(0,30,50,.45)" }, lap), scr = el({ width: "100%", height: "100%", objectFit: "cover", display: "block", borderRadius: "8px" }, lid, undefined, "img");
  el({ position: "absolute", left: "0", bottom: "0", width: "100%", height: "5%", borderRadius: "0 0 24px 24px", background: "linear-gradient(#eef0f4,#aab0bd)" }, lap); el({ position: "absolute", left: "43%", bottom: "2.8%", width: "14%", height: "2.2%", borderRadius: "0 0 10px 10px", background: "#8f96a5" }, lap);
  let last = ""; s.on((q) => { if (q > 8.4) return; const [t, f, a, v] = cuts.filter((c) => q >= c[0]).pop() || cuts[0], k = Math.min(N[f], Math.max(1, 1 + Math.floor((a + (q - t) * v) * 30))), src = `${CL}/${f}/${String(k).padStart(4, "0")}.jpg`; if (src !== last) { scr.src = last = src; pending.add(scr); } });
  s.fly(lap, { x: 1370, y: 580, w: 1040, h: 700, t: 0.6, end: 7.9, float: 0.5, from: { x: 1300, y: 200, rz: 25 }, to: { y: 1200 }, path: (q) => { const p = io((q - 2.3) / 0.7); return { x: -410 * p, y: -30 * p, s: 1 + 0.4 * p }; } });
  const top = (e) => { e.style.zIndex = 8; return e; };
  const head = (end) => { top(s.dot({ color: C.green, html: DIN, x: 190, y: 180, r: 108, t: 0.15, end, rim: 13, flat: 1, path: (q) => ({ rz: Math.sin(q * 3) * 5 }) })); };
  head(3); top(s.words("DinOS", 325, 110, 140, 0.25, { end: 3 })); top(s.words("The AI operating / system *you *own", 110, 350, 70, 0.8, { hi: "#5b22d6", lh: 1.06, end: 3 }));
  const say = (text, t, end) => { const e = el({ background: C.white, borderRadius: "44px 44px 44px 12px", padding: "24px 38px 28px", boxSizing: "border-box", fontFamily: "Figtree", fontWeight: 700, fontSize: "42px", lineHeight: 1.15, boxShadow: "0 30px 60px rgba(0,60,70,.3)" }, s.root); e.style.zIndex = 9; s.on((q) => { e.textContent = text.slice(0, Math.max(0, Math.floor((q - t - 0.1) * 55))) || " "; }); s.fly(e, { x: 400, y: 690, w: 580, h: 156, t, end, rz: -2, from: { y: 200, s: 0.3 }, to: { y: -300, s: 0.4 }, f: 11, d: 7, float: 0.5 }); };
  say("Make a website for my bike tours.", 0.5, 1.75); say("Now make me a space game.", 1.95, 3);
  // The snowboarder who runs a business from a phone.
  const ride = el({ position: "absolute", inset: "0", width: "1920px", height: "1080px", zIndex: 10 }, s.root, undefined, "img"); let lr = 0;
  s.on((q) => { const p = clamp((q - 7.75) / 0.45); ride.style.display = p > 0 && q < 10 ? "block" : "none"; if (p <= 0 || q > 10) return; const k = Math.min(N.ride, 62 + Math.floor((q - 7.75) * 30 * 1.75)); if (k !== lr) { lr = k; ride.src = `${CL}/ride/${String(k).padStart(4, "0")}.jpg`; pending.add(ride); } ride.style.clipPath = p >= 1 ? "none" : `circle(${(p * p * 2300).toFixed(0)}px at 960px 1000px)`; });
  const w = s.words("Run your business / from a mountaintop", 90, 90, 96, 8, { color: C.white, lh: 1.04, end: 9.55 }); w.style.zIndex = 11;
  // The face, and the date.
  const card = el({ position: "absolute", inset: "0", background: C.green, zIndex: 12 }, s.root); s.on((q) => { const p = clamp((q - 9.5) / 0.4); card.style.display = p > 0 ? "block" : "none"; card.style.clipPath = p >= 1 ? "none" : `circle(${(p * p * 2300).toFixed(0)}px at 960px 420px)`; });
  const face = s.dot({ color: C.yellow, html: DIN, x: 960, y: 370, r: 255, t: 9.6, rim: 26, flat: 1, path: (q) => ({ rz: Math.sin(q * 5) * 5 }) }); face.style.zIndex = 13;
  const big = s.words("Launching 2027", 0, 700, 200, 9.8, { w: 1920, align: "center" }); big.style.zIndex = 13;
});

/* ---------------------------------------------------------------- 1:21 The protocol. Details are not public, so this only names the goal. */
scene(89.5, C.violet, C.white, { from: [250, 230], cam: (q) => ({ s: 1 + q * 0.06, rz: -q }), exit: [960, 540] }, (s) => {
  network(s, C.white, [C.yellow, C.cyan, C.pink, C.lime, C.white, C.orange], { seed: 31, n: 44, spark: C.ink, drift: [-90, 0], alpha: 0.95 });
  const b = el({ position: "absolute", left: "430px", top: "330px", width: "1060px", height: "400px", background: C.ink, borderRadius: "80px" }, s.root); s.on((q) => { b.style.transform = `scale(${Math.max(0, spring(q - 0.1, 10, 7))}) rotate(-2deg)`; });
  s.words("Future-proof / *Nostr", 0, 372, 158, 0.3, { w: 1920, align: "center" });
});

/* ---------------------------------------------------------------- 1:23 The point */
scene(91.5, C.orange, C.white, { from: [960, 540], cam: (q) => ({ s: mix(1.25, 1.05, out(q / 4)), rz: mix(-7, -4, q / 4) }), exit: [960, 540] }, (s) => {
  const M = "media-kit/", P = [`${A}/${M}mk-with-bitcoin-babies-merchants-kenya-june-2026-agora.jpg`, `${ST}/camp2.jpg`, `${A}/${M}nostr-on-stage-oslo-freedom-forum-2026.jpg`, `${A}/${M}open-source-ai-training-taipei.webp`, `${ST}/camp6.jpg`, `${A}/${M}alex-awards-hackathon-prize-nairobi-btc++-june-2026.jpg`, `${A}/${M}mentoring-women-open-source-sao-paulo.webp`, `${ST}/camp8.jpg`, `${A}/${M}caracas-earthquake-relief-agora.webp`, `${A}/${M}leo-using-agora-oslo-freedom-forum-may-2026.jpg`, `${A}/${M}team-soapbox-oslo-norway-may-2026.jpg`, `${A}/${M}alex-and-mk-meet-bitcoin-babies-kenya-june-2026-agora.jpg`];
  for (let row = 0; row < 3; row++) { const line = el({ position: "absolute", left: "-900px", top: px(-70 + row * 412), whiteSpace: "nowrap" }, s.rig); for (let i = 0; i < 9; i++) el({ display: "inline-block", width: "540px", height: "384px", objectFit: "cover", objectPosition: P[(i + row * 4) % P.length].includes("team-soapbox") ? "50% 88%" : "50% 30%", borderRadius: "34px", border: `10px solid ${C.white}`, boxSizing: "border-box", marginRight: "28px" }, line, undefined, "img").src = P[(i + row * 4) % P.length]; s.on((q) => { line.style.transform = `translateX(${(row % 2 ? -1 : 1) * (q * 150 + out(q / 0.8) * 260) - (row % 2 ? 0 : 300)}px)`; }); }
  const b = el({ position: "absolute", left: "150px", top: "250px", width: "1620px", height: "580px", background: C.ink, borderRadius: "90px", boxShadow: "0 60px 110px rgba(40,5,0,.5)" }, s.root); s.on((q) => { b.style.transform = `scale(${Math.max(0, spring(q - 0.1, 9, 6.5))}) rotate(-1.5deg)`; });
  s.words("Empowering builders, / creatives, and communities / with tools for the / *future *of *freedom", 0, 298, 118, 0.3, { w: 1920, align: "center", lh: 1.04, gap: 0.12 });
});

/* ---------------------------------------------------------------- 1:27 The team, from the Team Soapbox follow pack */
scene(95, C.pink, C.white, { from: [960, 540], cam: (q) => ({ s: mix(1.14, 1, out(q / 2)), rz: mix(2, -0.6, out(q / 3)) }), exit: [960, 540] }, (s) => {
  const T = [["alex", "Alex Gleason", 1190, 200], ["mk", "MK Fain", 1470, 180], ["chad", "Chad Curtis", 1745, 210], ["morgan", "Morgan Maksoud-Miller", 275, 560], ["derek", "Derek Ross", 625, 525], ["danidfra", "Danidfra", 940, 560], ["shantaram", "Shantaram", 1290, 535], ["sam", "Sam", 1660, 565], ["dan", "DanConwayDev", 400, 885], ["jskitty", "JSKitty", 790, 895], ["patrick", "Patrick PReis", 1190, 885], ["lemon", "Lemon", 1580, 890]];
  const E = [[0, 1], [1, 2], [0, 5], [1, 6], [2, 7], [3, 4], [4, 5], [5, 6], [6, 7], [3, 8], [4, 8], [5, 9], [6, 10], [8, 9], [9, 10], [10, 11], [11, 7]], g = s.cv.getContext("2d"), at = (i, q) => [T[i][2] + Math.sin(q * 1.1 + i * 2) * 9, T[i][3] + Math.cos(q * 0.95 + i * 1.7) * 9], due = (i) => 0.35 + i * 0.13;
  s.on((q) => {
    const c = scenes.find((x) => x.cv === s.cv).o.cam(q); g.clearRect(0, 0, 1920, 1080); g.save(); g.translate(960, 540); g.rotate((c.rz * Math.PI) / 180); g.scale(c.s, c.s); g.translate(-960, -540); g.lineCap = "round";
    E.forEach(([a, b], i) => { const p = out((q - Math.max(due(a), due(b)) - 0.05) / 0.45); if (p <= 0) return; const [x, y] = at(a, q), [m, n] = at(b, q); g.strokeStyle = "#ff8dbc"; g.lineWidth = 30; g.beginPath(); g.moveTo(x, y); g.lineTo(mix(x, m, p), mix(y, n, p)); g.stroke(); if (p > 0.99) { const u = (q * 0.6 + i * 0.23) % 1; g.fillStyle = C.white; g.beginPath(); g.arc(mix(x, m, u), mix(y, n, u), 9, 0, 7); g.fill(); } });
    g.restore();
  });
  T.forEach(([f, name, x, y], i) => {
    const e = el({ textAlign: "center" }, s.rig); el({ width: "236px", height: "236px", borderRadius: "50%", border: `14px solid ${C.white}`, boxSizing: "border-box", overflow: "hidden", background: C.white, margin: "0 auto" }, e, `<img src="${ST}/f_${f}.png" style="width:100%;height:100%;object-fit:cover;display:block">`);
    el({ display: "inline-block", whiteSpace: "nowrap", background: C.ink, color: C.white, borderRadius: "99px", padding: "5px 24px 9px", fontFamily: "Outfit", fontWeight: 700, fontSize: "34px", marginTop: "-26px", position: "relative" }, e, name);
    s.fly(e, { x: 0, y: 0, w: 420, h: 270, t: due(i), float: 0, from: { y: 0, s: 0, rz: i % 2 ? 90 : -90 }, f: 11, d: 6.5, path: (q) => { const [m, n] = at(i, q + due(i)); return { x: m, y: n + 17, s: 1 + 0.03 * Math.exp(-6 * (((q + due(i)) * 2) % 1)) }; } });
  });
  s.words("Thank you, / Team Soapbox!", 110, 105, 118, 0.15, { lh: 1.02 });
});

/* ---------------------------------------------------------------- 1:32 Funders */
scene(99.5, C.blue, C.white, { from: [960, 540], cam: (q) => ({ s: mix(1.12, 1, out(q / 2)) }) }, (s) => {
  network(s, C.line, [C.line, C.line, C.cyan, C.line, C.line, C.white], { seed: 6, drift: [-30, -10] });
  const L = `${A}/logos`, F = [[1330, 300, "opensats-logo-soapbox.png", 0.74], [1660, 560, "hrf-humanrightsfoudnation-logo.png", 0.74], [1270, 760, "aos-andotherstuff-logo-soapbox.png", 0.66]];
  const g = el({ position: "absolute", inset: "0" }, s.root, undefined, "canvas"); g.width = 1920; g.height = 1080; s.root.insertBefore(g, s.cv.nextSibling);
  s.on((q) => { const c = g.getContext("2d"); c.clearRect(0, 0, 1920, 1080); c.strokeStyle = C.white; c.lineWidth = 40; c.lineCap = "round"; const z = mix(1.12, 1, out(q / 2)); c.save(); c.translate(960, 540); c.scale(z, z); c.translate(-960, -540); [[0, 1], [1, 2], [2, 0]].forEach(([a, b], i) => { const p = out((q - 0.7 - i * 0.2) / 0.5); if (p <= 0) return; c.beginPath(); c.moveTo(F[a][0], F[a][1]); c.lineTo(mix(F[a][0], F[b][0], p), mix(F[a][1], F[b][1], p)); c.stroke(); }); c.restore(); });
  F.forEach(([x, y, img, k], i) => s.dot({ x, y, r: 178, img: `${L}/${img}`, k, t: 0.4 + i * 0.2, rim: 0, float: 0, path: (q) => ({ s: 1 + 0.035 * Math.exp(-6 * ((q * 2) % 1)) }) }));
  s.words("Thank you", 110, 200, 200, 0.2); s.words("to our funders, contributors, / and fellow Nostr builders", 118, 430, 58, 0.8, { gap: 0.05, lh: 1.18 }); s.words("soapbox.pub", 112, 690, 150, 1.4);
  const m = el({ position: "absolute", left: "118px", top: "990px", font: "600 27px Figtree", zIndex: 5 }, s.root, window.CREDIT); s.on((q) => { m.style.opacity = clamp(q - 1.6); });
});

const DURATION = 104;
window.seek = async (t) => {
  scenes.forEach((s, i) => {
    const next = scenes[i + 1], open = i ? s.at - 0.28 : 0, on = t >= open && (!next || t < next.at + 0.38);
    s.root.style.display = on ? "block" : "none"; if (!on) return;
    const q = Math.max(0, t - s.at), p = i ? clamp((t - open) / 0.62) : 1, e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, [fx, fy] = s.o.from || [960, 540];
    s.root.style.clipPath = p >= 1 ? "none" : `circle(${(e * 2250).toFixed(1)}px at ${fx}px ${fy}px)`;
    // On the way out the camera dives at the point the next shot opens from.
    const d = next ? clamp((t - next.at + 0.42) / 0.75) ** 2.2 : 0, [ex, ey] = s.o.exit || [960, 540];
    s.root.style.transformOrigin = `${ex}px ${ey}px`; s.root.style.transform = d ? `scale(${1 + d * 1.6})` : "none"; s.root.style.zIndex = i;
    const c = { x: 0, y: 0, s: 1, rx: 0, ry: 0, rz: 0, ...s.o.cam(q) };
    s.rig.style.transform = `translate3d(${c.x}px,${c.y}px,0) rotateX(${c.rx}deg) rotateY(${c.ry}deg) rotateZ(${c.rz}deg) scale(${c.s})`;
    for (const u of s.ups) u(q);
  });
  const b = t % 2.5 > 2.36 ? 0.1 : 1, talk = 0.75 + 0.25 * Math.abs(Math.sin(t * 9));
  document.querySelectorAll(".eyes").forEach((e) => { e.style.transform = `translateY(${32 * (1 - b)}px) scaleY(${b})`; });
  document.querySelectorAll(".mouth").forEach((e) => { e.style.transform = `translateY(${49 * (1 - talk)}px) scaleY(${talk})`; });
  const wait = [...pending]; pending.clear(); await Promise.all(wait.map((i) => i.decode().catch(() => {})));
};
window.ready = async () => {
  await Promise.all([document.fonts.load("800 40px Outfit"), document.fonts.load("600 40px Figtree")]);
  const bad = []; await Promise.all([...document.images].filter((i) => i.src).map((i) => i.decode().catch(() => bad.push(i.src))));
  return { duration: DURATION, bad };
};
