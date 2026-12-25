import { Scene, type Frame } from "@/components/scene/Scene";
import { box, BRIGHT, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";

/* Three people, three big ideas. Each poster is a short loop. */

const LOOP = 7;

/** A drummer's first show fills up. */
function show() {
  const paper = confetti(3), r = dice(8);
  const crowd = Array.from({ length: 34 }, (_, i) => ({ px: (i % 17) / 16 + (r() - 0.5) * 0.03, row: i < 17 ? 0 : 1, c: ["#3b2164", "#4a2b7b", "#2c174d"][Math.floor(r() * 3)], o: r() * 6 }));
  let party = -1;
  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, beat = Math.abs(Math.sin(t * Math.PI * 2)), u = Math.min(w, h);
    x.fillStyle = C.ink;
    x.fillRect(0, 0, w, h);
    [C.pink, C.cyan, C.yellow, C.violet].forEach((c, i) => {
      const a = Math.sin(t * 1.4 + i * 1.7) * 0.42, px = w * (0.14 + i * 0.24);
      x.save(); x.translate(px, -h * 0.03); x.rotate(a); x.globalAlpha = 0.36 + beat * 0.3; x.fillStyle = c;
      x.beginPath(); x.moveTo(-u * 0.02, 0); x.lineTo(u * 0.02, 0); x.lineTo(u * 0.17, h * 1.1); x.lineTo(-u * 0.17, h * 1.1); x.fill(); x.restore();
    });
    // stage and drums
    const cx = w / 2, fl = h * 0.66;
    box(x, w * 0.1, fl, w * 0.8, h * 0.4, u * 0.03, "#5b3f8c");
    x.save(); x.translate(cx, fl);
    const L = Math.sin(t * Math.PI * 4), R = Math.sin(t * Math.PI * 4 + 1.8);
    x.lineCap = "round"; x.strokeStyle = C.amber; x.lineWidth = u * 0.062;
    for (const [side, m] of [[-1, L], [1, R]] as const) {
      x.beginPath(); x.moveTo(side * u * 0.05, -u * 0.36); x.lineTo(side * u * 0.17, -u * 0.31 - m * u * 0.05); x.lineTo(side * u * 0.21, -u * 0.38 - m * u * 0.08); x.stroke();
      x.save(); x.strokeStyle = C.yellow; x.lineWidth = u * 0.015; x.beginPath(); x.moveTo(side * u * 0.21, -u * 0.38 - m * u * 0.08); x.lineTo(side * u * 0.24, -u * 0.27 - Math.max(0, m) * u * 0.27); x.stroke(); x.restore();
    }
    box(x, -u * 0.085, -u * 0.41, u * 0.17, u * 0.26, u * 0.05, C.amber);
    const nod = beat * u * 0.014;
    circle(x, 0, -u * 0.48 + nod, u * 0.078, "#8a5a3c");
    x.fillStyle = "#120a1f"; x.beginPath(); x.arc(0, -u * 0.5 + nod, u * 0.09, Math.PI * 0.98, Math.PI * 2.02); x.fill();
    circle(x, 0, -u * 0.115, u * (0.155 + beat * 0.008), C.white);
    circle(x, 0, -u * 0.115, u * (0.128 + beat * 0.008), C.pink);
    for (const s of [-1, 1]) {
      box(x, s * u * 0.215 - u * 0.075, -u * 0.225, u * 0.15, u * 0.12, u * 0.02, C.cyan);
      box(x, s * u * 0.215 - u * 0.082, -u * 0.24, u * 0.164, u * 0.028, u * 0.014, C.white);
      x.save(); x.translate(s * u * 0.33, -u * 0.36); x.rotate(s * (0.18 + (s < 0 ? L : R) * 0.09)); x.fillStyle = C.yellow; x.beginPath(); x.ellipse(0, 0, u * 0.1, u * 0.017, 0, 0, 7); x.fill(); x.restore();
      x.fillStyle = "#b9a7d6"; x.fillRect(s * u * 0.33 - u * 0.005, -u * 0.35, u * 0.01, u * 0.35);
    }
    x.restore();
    // the crowd arrives
    const full = clamp(now / 3.6);
    crowd.forEach((p, i) => {
      const a = ease((full * crowd.length - i) / 5);
      if (a <= 0) return;
      const s = u * (p.row ? 0.062 : 0.052), y = h * (p.row ? 1 : 0.9) - Math.abs(Math.sin(t * Math.PI * 2 + p.o * 0.3)) * u * 0.035 + (1 - a) * h * 0.3, px = p.px * w;
      if (i % 3 === 0) { x.strokeStyle = p.c; x.lineWidth = s * 0.62; x.lineCap = "round"; x.beginPath(); x.moveTo(px + s, y + s); x.lineTo(px + s * 1.2, y - s * 1.7); x.stroke(); }
      circle(x, px, y, s, p.c); box(x, px - s * 1.3, y + s * 0.8, s * 2.6, h * 0.3, s, p.c);
    });
    const sold = Math.round(ease(now / 3.7) * 400), z = now > 3.8 ? spring(clamp((now - 3.8) * 3)) : 0;
    if (z <= 0) { box(x, w * 0.05, h * 0.055, u * 0.44, u * 0.125, u * 0.063, C.white); text(x, `${sold} tickets`, w * 0.05 + u * 0.22, h * 0.055 + u * 0.066, u * 0.064, C.ink); }
    else {
      if (party !== Math.floor(t / LOOP)) { party = Math.floor(t / LOOP); for (let i = 0; i < 5; i++) paper.burst(w * (0.1 + i * 0.2), h * 0.3, 16, u * 0.7); }
      x.save(); x.translate(w / 2, h * 0.115); x.rotate(-0.04); x.scale(z, z); box(x, -u * 0.31, -u * 0.075, u * 0.62, u * 0.15, u * 0.04, C.yellow); text(x, "Sold out", 0, u * 0.006, u * 0.115, C.ink); x.restore();
    }
    paper.draw(x, dt, u * 0.013, h * 0.8);
  };
}

/** A teacher's own video game, being played. */
function level() {
  let last = -1, score = 0;
  const paper = confetti(12);
  return ({ x, w, h, t, dt }: Frame) => {
    const u = Math.min(w, h), step = u * 0.52, speed = step / 1.05, off = t * speed, now = t / 1.05;
    x.fillStyle = C.cyan;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) { const cx = ((i * 0.31 * w - t * u * 0.05) % (w * 1.5) + w * 1.5) % (w * 1.5) - w * 0.2, cy = h * (0.14 + (i % 3) * 0.1); for (const [a, b, r] of [[0, 0, 0.055], [0.06, -0.02, 0.07], [0.13, 0, 0.055]]) circle(x, cx + a * u, cy + b * u, r * u, "#ffffff"); }
    const hill = (o: number, y: number, r: number, c: string) => { for (let i = -1; i < 5; i++) circle(x, i * r * 1.5 - ((off * o) % (r * 1.5)), y, r, c); };
    hill(0.2, h * 1.04, u * 0.42, "#12c0ca");
    hill(0.4, h * 1.08, u * 0.34, "#23c258");
    const hero = w * 0.32, height = (i: number) => h * (0.76 - [0, 0.12, 0.05, 0.19, 0.09, 0.15][((i % 6) + 6) % 6]);
    const first = Math.floor((off - hero) / step) - 1;
    for (let i = first; i * step - off + hero < w + step; i++) {
      const px = i * step - off + hero, top = height(i), pw = step * 0.66;
      box(x, px - pw / 2, top, pw, h, u * 0.045, "#7a3f10");
      box(x, px - pw / 2, top, pw, u * 0.075, u * 0.037, C.green);
      if (i > now - 0.05) { const wob = Math.abs(Math.cos(t * 4 + i)); x.fillStyle = C.yellow; x.beginPath(); x.ellipse(px + step * 0.5, Math.min(top, height(i + 1)) - u * 0.31, u * 0.043 * (0.3 + wob * 0.7), u * 0.043, 0, 0, 7); x.fill(); }
    }
    const i = Math.floor(now), k = now - i, a = height(i), b = height(i + 1), y = a + (b - a) * k - Math.sin(k * Math.PI) * u * 0.27;
    if (Math.floor(now - 0.5) !== last) { last = Math.floor(now - 0.5); score += 100; paper.burst(hero, y - u * 0.1, 8, u * 0.4); }
    const sq = k < 0.12 ? 1 - (0.12 - k) * 2.2 : 1 + Math.sin(k * Math.PI) * 0.08, s = u * 0.1;
    x.save(); x.translate(hero, y); x.scale(2 - sq, sq);
    box(x, -s * 0.8, -s * 1.75, s * 1.6, s * 1.75, s * 0.55, C.pink);
    circle(x, s * 0.2, -s * 1.12, s * 0.2, C.ink); circle(x, s * 0.62, -s * 1.12, s * 0.2, C.ink);
    x.fillStyle = C.yellow; x.beginPath(); x.moveTo(-s * 0.72, -s * 1.62); x.lineTo(-s * 0.72, -s * 2.3); x.lineTo(-s * 0.3, -s * 1.92); x.lineTo(0, -s * 2.4); x.lineTo(s * 0.3, -s * 1.92); x.lineTo(s * 0.72, -s * 2.3); x.lineTo(s * 0.72, -s * 1.62); x.fill();
    x.restore();
    paper.draw(x, dt, u * 0.012, h);
    text(x, "Fraction Quest", w * 0.05, h * 0.085, u * 0.082, C.ink, "left");
    text(x, String(score), w * 0.95, h * 0.085, u * 0.082, C.white, "right");
    if (score > 9900) score = 0;
  };
}

/** A garage opens and the calendar fills up. */
function garage() {
  const paper = confetti(21), r = dice(31), order = Array.from({ length: 20 }, (_, i) => i).sort(() => r() - 0.5);
  let party = -1;
  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, u = Math.min(w, h);
    x.fillStyle = C.amber;
    x.fillRect(0, 0, w, h);
    x.save(); x.translate(w * 0.5, h * 0.5); x.rotate(t * 0.12); x.fillStyle = "#ffa347";
    for (let i = 0; i < 10; i++) { x.rotate(Math.PI / 5); x.beginPath(); x.moveTo(0, 0); x.lineTo(w * 1.3, -w * 0.2); x.lineTo(w * 1.3, w * 0.2); x.fill(); }
    x.restore();
    x.fillStyle = C.ink; x.fillRect(0, h * 0.84, w, h * 0.2);
    // building
    const bl = w * 0.05, bw = Math.min(w * 0.6, u * 0.62), bt = h * 0.4, bb = h * 0.84, dw = bw * 0.78, dl = bl + (bw - dw) / 2, dt0 = bt + (bb - bt) * 0.32;
    box(x, bl, bt, bw, bb - bt, u * 0.03, C.white);
    box(x, bl - u * 0.02, bt - u * 0.03, bw + u * 0.04, u * 0.075, u * 0.03, C.pink);
    x.save(); x.beginPath(); x.rect(dl, dt0, dw, bb - dt0); x.clip();
    x.fillStyle = "#3b2164"; x.fillRect(dl, dt0, dw, bb - dt0);
    circle(x, dl + dw / 2, dt0 + u * 0.02, u * 0.05, C.yellow);
    // the car rolls out
    const drive = ease((now - 1.3) / 1.5), cl = dl + dw * 0.08 + drive * 0, cy = bb - u * 0.045, cw = dw * 0.84;
    const car = (px: number) => {
      box(x, px, cy - u * 0.15, cw, u * 0.13, u * 0.04, C.blue);
      x.fillStyle = C.blue; x.beginPath(); x.moveTo(px + cw * 0.18, cy - u * 0.13); x.lineTo(px + cw * 0.3, cy - u * 0.25); x.lineTo(px + cw * 0.66, cy - u * 0.25); x.lineTo(px + cw * 0.82, cy - u * 0.13); x.fill();
      x.fillStyle = "#cfe6ff"; x.beginPath(); x.moveTo(px + cw * 0.27, cy - u * 0.14); x.lineTo(px + cw * 0.34, cy - u * 0.225); x.lineTo(px + cw * 0.62, cy - u * 0.225); x.lineTo(px + cw * 0.72, cy - u * 0.14); x.fill();
      for (const a of [0.24, 0.76]) { circle(x, px + cw * a, cy - u * 0.015, u * 0.052, C.ink); circle(x, px + cw * a, cy - u * 0.015, u * 0.022, C.white); }
      circle(x, px + cw * 0.96, cy - u * 0.095, u * 0.016, C.yellow);
    };
    car(cl);
    const open = ease((now - 0.3) / 1.1), dh = (bb - dt0) * (1 - open);
    x.fillStyle = "#c9bfe0"; x.fillRect(dl, dt0 - 1, dw, dh);
    x.fillStyle = "#a99bc9"; for (let y = dt0 + dh - u * 0.05; y > dt0 - u * 0.05; y -= u * 0.055) x.fillRect(dl, y, dw, u * 0.008);
    x.restore();
    const lit = now > 1.2 && (now > 1.7 || Math.floor(now * 14) % 2 === 0);
    x.save(); x.translate(bl + bw / 2, bt + (bb - bt) * 0.2);
    text(x, "Open", 0, u * 0.012, u * 0.085, lit ? "#0fae48" : "#d9d3e6"); x.restore();
    // the calendar fills
    const kw = Math.min(w * 0.42, u * 0.5), kl = w - kw - w * 0.05, kt = h * 0.05, cell = (kw - u * 0.06) / 5, kh = cell * 4 + u * 0.17;
    box(x, kl, kt, kw, kh, u * 0.035, C.ink);
    text(x, "Bookings", kl + u * 0.035, kt + u * 0.068, u * 0.06, C.white, "left");
    const n = clamp((now - 1.6) / 2.9) * 20;
    order.forEach((slot, i) => {
      const a = spring(clamp((n - i) / 1.6)), px = kl + u * 0.03 + (slot % 5) * cell, py = kt + u * 0.125 + Math.floor(slot / 5) * cell, g = cell * 0.08;
      box(x, px + g, py + g, cell - g * 2, cell - g * 2, cell * 0.2, "#38235a");
      if (a > 0) { const s = (cell - g * 2) * a; box(x, px + cell / 2 - s / 2, py + cell / 2 - s / 2, s, s, cell * 0.2, BRIGHT[slot % 5]); }
    });
    if (now > 4.7 && party !== Math.floor(t / LOOP)) { party = Math.floor(t / LOOP); for (let i = 0; i < 5; i++) paper.burst(w * (0.1 + i * 0.2), h * 0.3, 16, u * 0.7); }
    if (now > 4.7) { const z = spring(clamp((now - 4.7) * 3)); x.save(); x.translate(kl + kw / 2, kt + kh * 0.6); x.rotate(-0.09); x.scale(z, z); box(x, -kw * 0.56, -u * 0.075, kw * 1.12, u * 0.15, u * 0.04, C.yellow); text(x, "Fully booked", 0, u * 0.006, u * 0.07, C.ink); x.restore(); }
    paper.draw(x, dt, u * 0.013, h * 0.8);
  };
}

const stories = [
  { start: show, still: 5.4, alt: "A drummer plays to a crowd that keeps growing until the show sells out", title: "Launch your first record", body: "You play the drums. Din designs the album cover, builds the band's website, sells tickets, and books the next show." },
  { start: level, still: 2.4, alt: "A crowned character jumps between platforms in a math game called Fraction Quest", title: "Publish your own game", body: "You know what your students love. Din writes the code, draws the levels, and puts the game online for the whole class." },
  { start: garage, still: 6, alt: "A garage door rolls up on a finished car while a calendar fills with bookings", title: "Open your own shop", body: "You fix the cars. Din answers customers, fills the calendar, sends the invoices, and keeps the books." },
];

export function Stories() {
  return (
    <ul className="grid gap-x-7 gap-y-14 lg:grid-cols-3">
      {stories.map((s) => (
        <li key={s.title}>
          <Scene start={s.start} still={s.still} label={s.alt} className="aspect-square rounded-[2rem] sm:aspect-[16/10] lg:aspect-square" />
          <h3 className="mt-6 font-display text-4xl font-extrabold leading-none tracking-tight">{s.title}</h3>
          <p className="mt-3 text-xl leading-snug">{s.body}</p>
        </li>
      ))}
    </ul>
  );
}
