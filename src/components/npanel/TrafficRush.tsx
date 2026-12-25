import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { density, line, server, SKINS } from "./cast";

/* One visitor turns into a stadium. The small server grows a few arms and keeps its cool. */

const LOOP = 13;
const PEAK = 41549, RUSH = 2.6, TOP = 7.4;
const SHIRTS = [C.pink, C.violet, C.yellow, C.blue, C.amber, C.green, C.white];

function start() {
  const r = dice(19), paper = confetti(6);
  // Three rows, the back one first. Everyone gets a spot, and a time to show up.
  const crowd = Array.from({ length: 3 }, (_, row) => Array.from({ length: 24 }, (_, i) => ({ row, at: (i + (row === 1 ? 0.95 : 0.45)) / 24 + (r() - 0.5) * 0.01, o: r(), shirt: SHIRTS[Math.floor(r() * 7)], skin: SKINS[Math.floor(r() * 5)], hair: ["#120a1f", "#7a3f10", "#ffd234", "#3b2164"][Math.floor(r() * 4)] }))).flat();
  const first = crowd.findIndex((c) => c.row === 1 && c.at > 0.48);
  crowd.forEach((c, i) => { c.o = i === first ? 0 : 0.08 + c.o * 0.92; });
  let party = -1;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, k = density(x), wide = w > 1000 * k, u = Math.min(h, w * 0.9);
    x.clearRect(0, 0, w, h);
    const flood = clamp((now - RUSH) / (TOP - RUSH)), cx = w * 0.5, foot = h * 0.6, s = u * (wide ? 0.3 : 0.25);

    // spotlights and stage
    x.save();
    x.translate(cx, foot - s * 0.5);
    x.rotate(t * 0.1);
    x.fillStyle = "#5beaf1";
    for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(w, -w * 0.12); x.lineTo(w, w * 0.12); x.fill(); }
    x.restore();
    circle(x, cx, foot - s * 0.5, s * (0.98 + (flood >= 1 ? Math.abs(Math.sin(t * 5)) * 0.04 : 0)), C.white);
    box(x, cx - s * 1.5, foot, s * 3, h, s * 0.12, C.violet);
    box(x, cx - s * 1.6, foot - s * 0.03, s * 3.2, s * 0.13, s * 0.06, C.ink);
    for (let i = 0; i < 11; i++) circle(x, cx + (i - 5) * s * 0.28, foot + s * 0.035, s * 0.03, (i + Math.floor(t * 6)) % 3 ? C.yellow : C.white);

    // more arms as the crowd grows
    const arms = 1 + Math.floor(flood * 3.99), beat = 5 + flood * 11;
    const hands: number[][] = [];
    for (let i = 0; i < arms; i++) for (const side of [-1, 1]) {
      const sip = side === 1 && i === arms - 1 && now > TOP + 0.7;
      const grown = i === 0 ? 1 : spring(clamp((flood * 3.99 - i) * 2.4)), swing = Math.sin(t * beat + i * 1.7 + side);
      const sx = cx + side * s * 0.66, sy = foot - s * (0.3 + i * 0.15), a = -0.15 - i * 0.42 + swing * 0.38, l = s * 0.62 * grown;
      const hx = sip ? cx + side * s * 1.08 : sx + side * Math.cos(a) * l, hy = sip ? foot - s * 0.78 : sy + Math.sin(a) * l;
      line(x, [[sx, sy], [sx + side * l * 0.55, sy + (hy - sy) * 0.25 + s * 0.07], [hx, hy]], s * 0.075, C.ink);
      circle(x, hx, hy, s * 0.07, C.white);
      if (sip) {
        const gx = hx, gy = hy - s * 0.06;
        x.fillStyle = C.pink;
        x.beginPath(); x.moveTo(gx - s * 0.13, gy - s * 0.24); x.lineTo(gx + s * 0.13, gy - s * 0.24); x.lineTo(gx + s * 0.09, gy + s * 0.12); x.lineTo(gx - s * 0.09, gy + s * 0.12); x.fill();
        circle(x, gx + s * 0.13, gy - s * 0.25, s * 0.075, C.yellow);
        line(x, [[gx - s * 0.02, gy - s * 0.1], [gx - s * 0.1, gy - s * 0.42], [cx + s * 0.14, foot - s * 0.5]], s * 0.03, C.white);
      } else hands.push([hx, hy, side]);
    }
    server(x, cx, foot, s, t, { look: Math.sin(t * 2.4) * (1 - clamp((now - TOP) * 2)), shades: now > TOP ? ease((now - TOP) / 0.45) : 0 });

    // the crowd, back row first, with a page flying to each new face
    const here = (c: (typeof crowd)[number]) => (c.o === 0 ? 0.35 : RUSH + (TOP - RUSH) * 0.92 * Math.sqrt(c.o));
    for (let row = 0; row < 3; row++) {
      const size = u * (0.05 + row * 0.01), base = h * (0.76 + row * 0.095);
      for (const c of crowd) {
        if (c.row !== row) continue;
        const a = now - here(c);
        if (a < 0) continue;
        // phones have room for every third person, tablets for every other one
        const idx = Math.round(c.at * 24);
        if (w < 700 * k && c.o !== 0 && idx % 3 !== row % 3) continue;
        if (!wide && c.o !== 0 && idx % 2 !== row % 2 && w >= 700 * k) continue;
        const come = ease(a / 0.45), served = a > 1.05, wave = Math.max(0, Math.sin(t * 6 - c.at * 14)) * (served ? 1 : 0.15);
        const px = c.at * w, py = base + (1 - come) * h * 0.4 - wave * size * 0.75;
        for (const e of [-1, 1]) line(x, [[px + e * size * 0.85, py + size * 1.7], [px + e * size * 1.15, py + size * (served ? 0.3 - wave * 0.9 : 1.6)]], size * 0.42, c.shirt);
        box(x, px - size * 1.02, py + size * 0.85, size * 2.04, h * 0.3, size * 0.7, c.shirt);
        circle(x, px, py, size * 0.86, c.skin);
        x.fillStyle = c.hair;
        x.beginPath(); x.arc(px, py - size * 0.26, size * 0.88, Math.PI, Math.PI * 2); x.fill();
        circle(x, px - size * 0.3, py + size * 0.1, size * 0.1, C.ink);
        circle(x, px + size * 0.3, py + size * 0.1, size * 0.1, C.ink);
        x.fillStyle = x.strokeStyle = C.ink;
        x.lineWidth = size * 0.1;
        x.beginPath();
        if (served) { x.arc(px, py + size * 0.3, size * 0.32, 0, Math.PI); x.fill(); } else { x.arc(px, py + size * 0.45, size * 0.14, 0, 7); x.stroke(); }
        // their page
        const p = clamp((a - 0.55) / 0.5);
        if (p > 0 && a < 1.7 && hands.length) {
          const from = hands[Math.floor(c.at * 977) % hands.length], qx = from[0] + (px - from[0]) * p, qy = from[1] + (py - size * 1.7 - from[1]) * p - Math.sin(p * Math.PI) * h * 0.13;
          const z = size * 0.72 * (a > 1.35 ? 1 - (a - 1.35) / 0.35 : 1);
          x.save();
          x.translate(qx, qy);
          x.rotate(p < 1 ? p * 6 : 0);
          box(x, -z * 0.8, -z, z * 1.6, z * 2, z * 0.22, C.ink);
          box(x, -z * 0.66, -z * 0.86, z * 1.32, z * 1.72, z * 0.14, C.white);
          box(x, -z * 0.48, -z * 0.66, z * 0.96, z * 0.5, z * 0.08, c.shirt === C.white ? C.pink : c.shirt);
          box(x, -z * 0.48, z * 0.02, z * 0.96, z * 0.14, 0, C.ink);
          box(x, -z * 0.48, z * 0.34, z * 0.6, z * 0.14, 0, C.ink);
          x.restore();
        }
      }
    }

    // the counter
    const n = now < 1.3 ? 0 : flood <= 0 ? 1 : Math.round(1 + (PEAK - 1) * flood ** 3);
    const f = wide ? Math.min(h * 0.15, w * 0.066) : Math.min(w * 0.17, h * 0.16), tx = wide ? w * 0.17 : cx, ty = wide ? h * 0.24 : h * 0.085, z = now > TOP ? 1 + 0.12 * Math.max(0, 1 - (now - TOP) * 2.5) : 1;
    x.save();
    x.translate(tx, ty);
    x.scale(z, z);
    text(x, n.toLocaleString("en-US"), 0, 0, f, C.ink);
    text(x, n === 1 ? "page a second" : "pages a second", 0, f * 0.78, Math.max(17 * k, f * 0.27), C.ink, "center", 700);
    x.restore();
    if (now > TOP && party !== Math.floor(t / LOOP)) { party = Math.floor(t / LOOP); for (let i = 0; i < 7; i++) paper.burst(w * (0.08 + i * 0.14), h * 0.36, 22, u * 0.8); }
    if (wide) {
      // a dial that runs out of numbers
      const gx = w * 0.83, gy = h * 0.31, gr = h * 0.15, a = Math.PI * (1 + 0.04 + 0.92 * flood ** 1.6) + (flood >= 1 ? Math.sin(t * 40) * 0.03 : 0);
      circle(x, gx, gy, gr * 1.12, C.white);
      circle(x, gx, gy, gr, C.ink);
      [C.green, C.green, C.yellow, C.amber, C.pink].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = gr * 0.17; x.lineCap = "butt"; x.beginPath(); x.arc(gx, gy, gr * 0.76, Math.PI * (1 + i * 0.2) + 0.03, Math.PI * (1.2 + i * 0.2) - 0.03); x.stroke(); });
      line(x, [[gx, gy], [gx + Math.cos(a) * gr * 0.72, gy + Math.sin(a) * gr * 0.72]], gr * 0.08, C.white);
      circle(x, gx, gy, gr * 0.13, C.white);
      text(x, flood >= 1 ? "Full speed" : flood > 0 ? "Going viral" : "All quiet", gx, gy + gr * 0.5, gr * 0.27, C.white);
    }
    paper.draw(x, dt, u * 0.012, h * 0.9);
  };
}

export function TrafficRush() {
  return <Scene start={start} still={9.6} label="One visitor arrives, then a whole stadium. A small server grows extra arms, throws a page to each person, and reaches 41,549 pages a second. Then the server puts on sunglasses and sips a drink." className="h-[560px] sm:h-[600px]" />;
}
