import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { crate, FOLKS, GRAIN, LEAF, person, say, tree, WOOD } from "@/components/about/square";

/* One volunteer folds a small fix into a paper plane. A reviewer waves the plane through, and copies land on phones all over a park. */

const LOOP = 16;
const THROW = 3, STAMP = 5.9, SPLIT = 7.2, LAND = 8.4;
/** The number of accounts that used Armada in 2026, counted December 24. */
const USERS = 9419;

/** Different clothes for the front row, so neighbors don't repeat. */
const RECOLOR = [{ wear: C.yellow, top: "#2a1220" }, { wear: C.white, top: "#8a3b12" }, { wear: C.cyan, top: C.violet }, { wear: C.violet, top: "#120a1f" }, { wear: C.amber, top: C.blue }];

function plane(x: CanvasRenderingContext2D, px: number, py: number, s: number, turn: number, fill: string = C.white) {
  x.save(); x.translate(px, py); x.rotate(turn); x.scale(s, s);
  x.fillStyle = fill; x.beginPath(); x.moveTo(8, 0); x.lineTo(-7, -5.4); x.lineTo(-3.6, 0.4); x.fill();
  x.fillStyle = "#c9d8ea"; x.beginPath(); x.moveTo(8, 0); x.lineTo(-3.6, 0.4); x.lineTo(-5, 5.4); x.fill();
  x.fillStyle = "#9fb4cd"; x.beginPath(); x.moveTo(8, 0); x.lineTo(-3.6, 0.4); x.lineTo(-3.2, 3.4); x.fill();
  x.restore();
}

function start() {
  const paper = confetti(17), r = dice(29);
  const flock = Array.from({ length: 26 }, (_, i) => ({ a: r(), b: r(), c: r(), who: (i * 5 + 2) % FOLKS.length }));
  let round = -1, landed = false;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, wide = w > h * 1.3, px = x.canvas.width / Math.max(1, x.canvas.clientWidth);
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); landed = false; }
    const s = Math.min(h * 0.0098, w * (wide ? 0.0062 : 0.0112)), ground = h * 0.84, word = Math.max(16 * px, s * 4.6);
    x.clearRect(0, 0, w, h);
    // The camera follows the plane across three places: a porch, a review desk, and a park.
    const view = wide ? w : w * 1.02, desk = view * (wide ? 0.78 : 1), park = view * (wide ? 1.62 : 2.05);
    const pan = (ease(clamp((now - THROW - 0.2) / 2.1)) * desk + ease(clamp((now - STAMP - 0.5) / 2)) * (park - desk)) * (1 - ease(clamp((now - LOOP + 0.8) / 0.8)));
    const X = (v: number, depth = 1) => v - pan * depth;

    // sky, hills, trees
    circle(x, w * 0.86, h * 0.17, s * 9, C.yellow);
    const cloud = (cx: number, cy: number, k: number) => { for (const [a, b, q] of [[-1.3, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, cx + a * k, cy + b * k, q * k, C.white); box(x, cx - 2.1 * k, cy + 0.2 * k, 4.2 * k, 0.85 * k, 0.42 * k, C.white); };
    for (let i = 0; i < 9; i++) { const v = X(i * view * 0.42 + t * s * (1 + (i % 3)), 0.35); if (v > -s * 20 && v < w + s * 20) cloud(v, h * (0.1 + ((i * 3) % 4) * 0.09), s * (3.6 + (i % 3) * 1.5)); }
    x.fillStyle = "#ff7bb2"; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 50; i++) { const wx = (i / 50) * w, q = (wx + pan * 0.5) / view; x.lineTo(wx, ground - s * (15 + Math.sin(q * 7) * 7 + Math.sin(q * 3.1 + 1) * 6)); } x.lineTo(w, h); x.fill();
    for (let i = 0; i < 17; i++) { const v = X(i * view * 0.19 + view * 0.06, 0.8); if (v > -s * 20 && v < w + s * 20) tree(x, v, ground - s * 1.5, s * (0.95 + ((i * 5) % 4) * 0.12), Math.sin(t + i) * s * 0.25, i % 2 ? LEAF : C.lime, "#58a02a"); }
    x.fillStyle = "#37c466"; x.fillRect(0, ground - s * 3, w, h);
    x.strokeStyle = "#2aa953"; x.lineWidth = s * 0.7; x.lineCap = "round"; for (let i = 0; i < 70; i++) { const v = X(((i * 0.618) % 1) * view * 2.8), gy = ground + ((i * 0.377) % 1) * (h - ground); if (v < 0 || v > w) continue; x.beginPath(); x.moveTo(v, gy); x.lineTo(v + s * 0.7, gy - s * 1.8); x.moveTo(v + s * 1.6, gy); x.lineTo(v + s * 2.2, gy - s * 1.4); x.stroke(); }

    // the volunteer's porch
    const hx = X(view * (wide ? 0.27 : 0.42));
    if (hx > -s * 80) {
      box(x, hx - s * 40, ground - s * 50, s * 44, s * 50, s, C.yellow); x.fillStyle = C.ink; x.beginPath(); x.moveTo(hx - s * 46, ground - s * 48); x.lineTo(hx - s * 18, ground - s * 72); x.lineTo(hx + s * 10, ground - s * 48); x.fill();
      box(x, hx - s * 34, ground - s * 40, s * 15, s * 15, s, C.white); box(x, hx - s * 32.6, ground - s * 38.6, s * 12.2, s * 12.2, s * 0.6, C.cyan); box(x, hx - s * 27.3, ground - s * 40, s * 1.6, s * 15, 0, C.white);
      box(x, hx - s * 12, ground - s * 30, s * 12, s * 30, s, C.violet); circle(x, hx - s * 3, ground - s * 15, s * 0.9, C.yellow);
      // a table, a laptop, and a small mistake
      const tx = hx + s * 26; box(x, tx - s * 11, ground - s * 11, s * 24, s * 2, s * 0.8, WOOD); for (const e of [-9, 10]) box(x, tx + e * s, ground - s * 10, s * 1.8, s * 10, s * 0.5, GRAIN);
      box(x, tx - s * 1, ground - s * 12, s * 12, s * 1.2, s * 0.5, C.ink); x.save(); x.translate(tx + s * 10, ground - s * 11.6); x.rotate(0.24); box(x, -s * 1.2, -s * 10.4, s * 1.5, s * 10.6, s * 0.6, C.ink); x.restore();
      const wind = clamp((now - 2.5) / 0.4), thrown = now > THROW;
      person(x, hx + s * 9.6, ground + s, s * 1.1, FOLKS[1], { r: now < 2.1 ? [8, -13 + Math.sin(t * 17) * 0.8] : thrown ? [9, -19] : [7 - wind * 12, -20 - wind * 2], l: now < 2.1 ? [6.4, -13.2 - Math.sin(t * 17) * 0.8] : [-6, -12], mood: thrown ? "cheer" : now < 2.1 ? "smile" : "smile", look: 0.8, lean: thrown ? 0.12 : -wind * 0.08 });
      if (now > 0.4 && now < 3.4) say(x, now < 1.9 ? "Found a typo" : "Fixed!", hx + s * 11, ground - s * 33, word * 1.15, { fill: C.white, grow: spring(clamp((now - (now < 1.9 ? 0.4 : 1.9)) * 5)), lo: 6 * px, hi: w - 6 * px });
    }

    // the reviewer at a soapbox desk
    const dx = X(desk + w * 0.56);
    if (dx > -s * 40 && dx < w + s * 60) {
      const ok = now > STAMP;
      person(x, dx + s * 4, ground - s * 1, s * 1.12, FOLKS[9], { l: ok ? [-6, -24] : [-7.6, -17], r: ok ? [6, -24] : [6, -14], mood: ok ? "cheer" : "smile", look: -0.6 });
      crate(x, dx + s * 4, ground + s * 1.4, s * 31, s * 12);
      if (now > STAMP - 1.3 && now < STAMP + 2) say(x, ok ? "Merged!" : "Let me see...", dx + s * 4, ground - s * 33, word * (ok ? 1.5 : 1.15), { fill: ok ? C.lime : C.white, grow: spring(clamp((now - (ok ? STAMP : STAMP - 1.3)) * 5)), lo: 6 * px, hi: w - 6 * px });
    }

    // the park, with somebody for each copy
    const cols = wide ? 11 : 5, crowd = wide ? 22 : 10;
    for (let i = 0; i < crowd; i++) {
      const f = flock[i], row = Math.floor(i / cols), u = (i % cols) + (row % 2 ? 0.75 : 0.25), gx = X(park + (u / cols) * w * 0.97 + w * 0.01), gy = ground + s * (1 + row * 9), k = s * (0.88 + row * 0.14);
      if (gx < -s * 14 || gx > w + s * 14) continue;
      const at = LAND + f.a * 2.4, got = now > at, joy = got ? Math.abs(Math.sin(t * 6.5 + i)) * s * 2.4 : 0, size = FOLKS[f.who].size ?? 1, phone = [6.2, -13.6] as const;
      person(x, gx, gy - joy, k, row ? { ...FOLKS[f.who], ...RECOLOR[i % RECOLOR.length] } : { ...FOLKS[f.who], ...(FOLKS[f.who].hair === "mohawk" ? { top: C.violet } : {}) }, { r: [phone[0], phone[1]], l: got ? [-6.2, -23 - Math.sin(t * 9 + i) * 1.4] : undefined, mood: got ? "cheer" : "bored", look: got ? 0 : 0.7 });
      const fx = gx + phone[0] * k * size, fy = gy - joy + phone[1] * k * size; x.save(); x.translate(fx + k * 0.6, fy - k * 2.4); x.rotate(0.12); const pop = got ? 1 + Math.max(0, 1 - (now - at) * 3) * 0.7 : 1; x.scale(pop, pop); box(x, -k * 2.4, -k * 4, k * 4.8, k * 8, k, C.ink); box(x, -k * 1.8, -k * 3.3, k * 3.6, k * 6.4, k * 0.5, got ? C.lime : "#7b7394"); if (got) { x.strokeStyle = C.ink; x.lineWidth = k * 0.8; x.beginPath(); x.moveTo(-k * 0.9, 0); x.lineTo(-k * 0.2, k * 0.9); x.lineTo(k * 1.1, -k * 1.1); x.stroke(); } x.restore();
    }

    // the plane, then the flock
    if (now > THROW && now < SPLIT) {
      const q = (now - THROW) / (SPLIT - THROW), from = view * (wide ? 0.27 : 0.42) + s * 22, to = desk + w * (wide ? 1.05 : 1.25), wx = from + (to - from) * (q < 0.62 ? ease(q / 0.62) * 0.66 : 0.66 + ((q - 0.62) / 0.38) * 0.34), wy = ground - s * (26 + Math.sin(q * Math.PI) * 30) + Math.sin(t * 3) * s * 1.4;
      x.strokeStyle = C.white; x.lineWidth = s * 0.7; x.setLineDash([s * 2, s * 2.4]); x.beginPath(); x.moveTo(X(wx) - s * 38, wy + s * 9); x.quadraticCurveTo(X(wx) - s * 20, wy - s * 3, X(wx) - s * 8, wy); x.stroke(); x.setLineDash([]);
      plane(x, X(wx), wy, s * 1.15, Math.sin(t * 2.4) * 0.12 - 0.08, now > STAMP ? C.lime : C.white);
    }
    if (now > SPLIT - 0.3) for (let i = 0; i < flock.length; i++) {
      const f = flock[i], land = i < crowd, at = LAND + f.a * 2.4, q = clamp((now - SPLIT + 0.3) / (at - SPLIT + 0.3));
      if (q >= 1) continue;
      const row = Math.floor(i / cols), u = (i % cols) + (row % 2 ? 0.75 : 0.25), ex = land ? park + (u / cols) * w * 0.97 + w * 0.01 + s * 6 : park + w * (0.3 + f.b), ey = land ? ground - s * (14 - row * 9) : -s * 20, sx = desk + w * 1.05, sy = ground - s * 40, wx = sx + (ex - sx) * q, wy = sy + (ey - sy) * q - Math.sin(q * Math.PI) * s * (12 + f.c * 24);
      plane(x, X(wx), wy, s * (0.62 + f.c * 0.3), Math.atan2(ey - sy, ex - sx) * q + Math.sin(t * 3 + i) * 0.16 - 0.3 * (1 - q), [C.white, C.lime, C.yellow, C.cyan][i % 4]);
    }

    if (now > LAND + 2.4 && !landed) { landed = true; for (let i = 0; i < 7; i++) paper.burst(w * (0.08 + i * 0.14), h * 0.4, 22, h * 0.7); }
    paper.draw(x, dt, s * 1.2, h * 0.7);

    // how far the fix has gone
    const cw = w / px, left = wide ? Math.max(32, (cw - 1280) / 2) * px : w * 0.05, n = wide ? Math.min(h * 0.17, w * 0.075) : w * 0.16, many = now < LAND ? 1 : Math.max(1, Math.round(ease(clamp((now - LAND) / 3.4)) * USERS)), bump = 1 + Math.max(0, 1 - Math.abs(now - LAND - 3.4) * 4) * 0.1;
    if (now > (wide ? 1.9 : 4)) { text(x, many.toLocaleString("en-US"), left, n * 0.66, n * bump, C.ink, "left"); text(x, many === 1 ? "small fix" : "people have your fix", left + n * 0.03, n * 1.34, n * 0.34, C.ink, "left", 700); }
  };
}

export function PaperPlane() {
  return (
    <Scene
      start={start}
      still={13}
      label="A volunteer corrects a typo and throws the fix as a paper plane. A reviewer cheers and merges the fix. The plane splits into a flock, copies land on phones across a park, and the counter climbs from 1 to 9,419 people."
      className="h-[480px] sm:h-[min(640px,66svh)] sm:min-h-[460px]"
    />
  );
}
