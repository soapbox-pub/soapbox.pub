import { useCallback, useEffect, useRef } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, spring, text } from "@/components/scene/draw";
import { usePointer } from "@/components/scene/usePointer";
import { star } from "./drawToys";
import { useNear, useRelay } from "./useRelay";

/* Hide-and-seek in a park. One hiding spot has a treasure. The others are taken. */

type X = CanvasRenderingContext2D;
type Critter = "frog" | "owl" | "snail" | "bunny" | "bee" | "duck";

const poly = (x: X, pts: number[][], fill: string) => { x.fillStyle = fill; x.beginPath(); pts.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill(); };

/** Hiding places, about 100 units wide, standing on (0, 0). `o` opens them. */
const places: Array<{ who: Critter; says: string; draw: (x: X, o: number) => void }> = [
  { who: "owl", says: "I'm nocturnal!", draw: (x, o) => { box(x, -46, -96, 92, 96, 14, "#8a4f1d"); box(x, -36, -84, 72, 70, 26, "#3b1f0a"); x.save(); x.translate(0, -90 - o * 46); x.rotate(o * 0.3); box(x, -56, -18, 112, 30, 12, "#a9652b"); x.fillStyle = "#c98a4a"; x.beginPath(); x.ellipse(0, -10, 48, 8, 0, 0, 7); x.fill(); x.restore(); if (o < 0.4) box(x, -36, -84, 72, 70 * (1 - o), 26, "#7a4416"); } },
  { who: "frog", says: "Occupied.", draw: (x, o) => { x.save(); x.translate(-o * 8, -o * 66); x.rotate(-o * 0.5); x.fillStyle = "#8d86a3"; x.beginPath(); x.moveTo(-62, 0); x.bezierCurveTo(-66, -58, -26, -76, 8, -68); x.bezierCurveTo(50, -64, 66, -28, 60, 0); x.fill(); x.fillStyle = "#aaa4bd"; x.beginPath(); x.ellipse(-12, -46, 26, 11, -0.3, 0, 7); x.fill(); x.restore(); } },
  { who: "bunny", says: "Do you mind?", draw: (x, o) => { for (const [a, b, r, s] of [[-40, -30, 32, -1], [40, -30, 32, 1], [-16, -58, 34, -1], [20, -56, 32, 1], [0, -26, 36, 0]]) circle(x, a + s * o * 34, b - (s ? 0 : -o * 12), r, s ? "#1f9a4d" : "#28b35c"); for (const [a, b, s] of [[-34, -44, -1], [26, -64, 1], [42, -26, 1], [-8, -72, -1]]) circle(x, a + s * o * 34, b, 5, "#ff5d8f"); } },
  { who: "bee", says: "Bzz off!", draw: (x, o) => { x.fillStyle = "#c4581c"; x.beginPath(); x.moveTo(-34, 0); x.lineTo(-44, -58); x.lineTo(44, -58); x.lineTo(34, 0); x.fill(); box(x, -50, -70, 100, 18, 6, "#dd6f2c"); x.save(); x.translate(0, -66 - o * 34); x.rotate(-o * 0.4); x.strokeStyle = "#1c7d3e"; x.lineWidth = 7; x.lineCap = "round"; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -42); x.stroke(); for (let i = 0; i < 6; i++) { const a = i * 1.05; circle(x, Math.cos(a) * 17, -52 + Math.sin(a) * 17, 12, C.white); } circle(x, 0, -52, 11, C.violet); x.restore(); } },
  { who: "snail", says: "Took you long enough", draw: (x, o) => { x.fillStyle = "#fff3dd"; box(x, -14, -46, 28, 46, 10, "#fff3dd"); x.save(); x.translate(o * 20, -o * 40); x.rotate(o * 0.5); x.fillStyle = "#ff3d5a"; x.beginPath(); x.moveTo(-60, -34); x.bezierCurveTo(-56, -98, 56, -98, 60, -34); x.closePath(); x.fill(); for (const [a, b, r] of [[-28, -58, 9], [4, -76, 8], [30, -52, 10], [-4, -46, 6]]) circle(x, a, b, r, C.white); x.restore(); } },
  { who: "duck", says: "Quack.", draw: (x, o) => { box(x, -7, -60, 14, 60, 2, "#7a3f10"); box(x, -42, -112, 84, 56, 24, C.blue); box(x, -42, -90, 84, 34, 4, C.blue); box(x, -30, -98, 60, 36, 14, "#0b3f78"); x.save(); x.translate(-30, -62); x.scale(1, 1 - o * 1.6); box(x, 0, -38, 60, 38, 10, "#47aaf7"); x.restore(); box(x, 38, -112 - o * 0, 6, 30, 2, C.pink); box(x, 38, -112, 24, 13, 2, C.pink); } },
];

function critter(x: X, who: Critter, t: number) {
  const eyes = (gap: number, y: number, r: number) => { for (const e of [-1, 1]) { circle(x, e * gap, y, r, C.white); circle(x, e * gap + Math.sin(t * 2) * r * 0.25, y, r * 0.55, C.ink); } };
  if (who === "frog") { circle(x, -15, -40, 12, "#19e0ea"); circle(x, 15, -40, 12, "#19e0ea"); x.fillStyle = "#19e0ea"; x.beginPath(); x.ellipse(0, -20, 32, 24, 0, 0, 7); x.fill(); eyes(15, -42, 8); x.strokeStyle = C.ink; x.lineWidth = 3.4; x.beginPath(); x.moveTo(-15, -17); x.lineTo(15, -17); x.stroke(); }
  if (who === "owl") { x.fillStyle = "#b97a3c"; x.beginPath(); x.ellipse(0, -28, 29, 34, 0, 0, 7); x.fill(); poly(x, [[-28, -46], [-24, -72], [-6, -56]], "#b97a3c"); poly(x, [[28, -46], [24, -72], [6, -56]], "#b97a3c"); eyes(12, -40, 12); poly(x, [[-5, -30], [5, -30], [0, -20]], C.amber); x.fillStyle = "#f1d3a5"; x.beginPath(); x.ellipse(0, -10, 16, 13, 0, 0, 7); x.fill(); }
  if (who === "bunny") { for (const e of [-1, 1]) { x.save(); x.translate(e * 10, -46); x.rotate(e * (0.14 + Math.sin(t * 4) * 0.07)); box(x, -8, -44, 16, 50, 8, "#f1ecff"); box(x, -4, -38, 8, 36, 4, "#ffb3d2"); x.restore(); } circle(x, 0, -28, 27, "#f1ecff"); eyes(11, -32, 7); poly(x, [[-4, -22], [4, -22], [0, -17]], C.pink); box(x, -5, -14, 10, 9, 2, C.white); }
  if (who === "bee") for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; x.save(); x.translate(Math.cos(a) * 30, -56 + Math.sin(a * 1.4) * 20); x.fillStyle = "#d9f3ff"; x.beginPath(); x.ellipse(-3, -11, 6, 10 + Math.sin(t * 40) * 3, -0.4, 0, 7); x.ellipse(5, -11, 6, 10 + Math.sin(t * 40) * 3, 0.4, 0, 7); x.fill(); x.fillStyle = C.yellow; x.beginPath(); x.ellipse(0, 0, 14, 10, 0, 0, 7); x.fill(); x.fillStyle = C.ink; x.fillRect(-4, -9.5, 4, 19); x.fillRect(4, -9, 3.5, 18); circle(x, -9, -2, 2, C.ink); x.restore(); }
  if (who === "snail") { x.fillStyle = "#ffd9a8"; box(x, -34, -14, 70, 14, 7, "#ffd9a8"); box(x, 22, -40, 13, 38, 6, "#ffd9a8"); circle(x, -4, -28, 23, "#b05cd6"); x.strokeStyle = "#7a2ea3"; x.lineWidth = 5; x.beginPath(); for (let a = 0; a < 11; a += 0.3) x.lineTo(-4 + Math.cos(a) * a * 1.7, -28 + Math.sin(a) * a * 1.7); x.stroke(); for (const e of [24, 34]) { x.strokeStyle = "#ffd9a8"; x.lineWidth = 3; x.beginPath(); x.moveTo(e, -38); x.lineTo(e + 2, -52); x.stroke(); circle(x, e + 2, -53, 4, C.ink); } }
  if (who === "duck") { x.fillStyle = C.yellow; x.beginPath(); x.ellipse(0, -18, 30, 20, 0, 0, 7); x.fill(); circle(x, 12, -46, 19, C.yellow); circle(x, 17, -50, 4, C.ink); poly(x, [[27, -50], [46, -43 + Math.sin(t * 9) * 2], [27, -37]], C.amber); }
}

function chest(x: X, open: number, t: number) {
  if (open > 0) { x.globalAlpha = clamp(open); star(x, 0, -48, 118 * open, C.yellow, t * 0.7, 12, 0.6); star(x, 0, -48, 78 * open, C.white, -t * 0.9, 9, 0.6); x.globalAlpha = 1; }
  x.save(); x.translate(-46, -44); x.rotate(-open * 0.75); box(x, 0, -34, 92, 38, 13, "#2f8f2f"); x.fillStyle = "#6fd86f"; for (const l of [5, 40, 75]) x.fillRect(l, -34, 11, 38); box(x, -4, -6, 100, 11, 3, "#6fd86f"); x.restore();
  if (open > 0.4) { star(x, -18, -52, 15, C.pink, t); circle(x, 4, -56, 13, C.cyan); heartless(x, 24, -50); }
  box(x, -46, -42, 92, 42, 6, "#3da33a"); x.fillStyle = "#6fd86f"; for (const l of [-41, 30]) x.fillRect(l, -42, 11, 42); box(x, -50, -9, 100, 9, 3, "#6fd86f");
  // the QR code that proves the find
  box(x, -18, -36, 36, 32, 3, C.white); x.fillStyle = C.ink; const r = dice(23); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) if (r() > 0.45) x.fillRect(-14 + i * 4.8, -32 + j * 4.8, 4.9, 4.9);
}
function heartless(x: X, a: number, b: number) { poly(x, [[a - 12, b + 8], [a - 14, b - 12], [a - 5, b - 2], [a, b - 16], [a + 5, b - 2], [a + 14, b - 12], [a + 12, b + 8]], C.yellow); }

/** Where each spot stands: share of the width, row, and which place. */
const WIDE = [[0.13, 1, 1], [0.27, 0, 5], [0.41, 1, 4], [0.55, 0, 0], [0.68, 1, 3], [0.86, 0, 2]] as const;
const TALL = [[0.2, 0, 5], [0.55, 0.02, 0], [0.86, 0, 1], [0.24, 1, 4], [0.55, 0.52, 3], [0.8, 1, 2]] as const;

let guy: HTMLImageElement | undefined;

export function TreasureHunt() {
  const { shell, pointer } = usePointer();
  const [near, isNear] = useNear<HTMLDivElement>();
  const hidden = useRelay(37516, isNear).length;
  const sign = useRef(0);
  useEffect(() => { sign.current = hidden; }, [hidden]);

  const start = useCallback(() => {
    if (!guy) { guy = new Image(); guy.src = "/assets/toybox/treasures-guy.webp"; }
    const paper = confetti(31), order = [1, 4, 0, 5, 2, 3];
    const opened = places.map(() => -1);
    let gold = 3, finds = 0, goal = -1, gx = 0.06, gy = 0.8, wait = 1, foundAt = -1, seen = pointer.current?.presses ?? 0, turn = 0, hop = 0;

    return ({ x, w, h, t, dt }: Frame) => {
      const wide = w > h * 1.15, spots = wide ? WIDE : TALL, u = wide ? Math.min(h / 520, w / 1080) : Math.min(w / 470, h / 560);
      const ground = (row: number) => h * (wide ? 0.62 + row * 0.27 : 0.5 + row * 0.42), size = (row: number) => u * (wide ? 0.92 + row * 0.3 : 0.85 + row * 0.2);
      const at = (i: number) => { const s = spots.find((q) => q[2] === i)!; return [s[0] * w, ground(s[1]), size(s[1])] as const; };
      x.clearRect(0, 0, w, h);

      // evening sky, hills, path
      const sx = w * (wide ? 0.79 : 0.76), sy = h * 0.2;
      x.save(); x.translate(sx, sy); x.rotate(t * 0.08); x.fillStyle = C.yellow; for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); poly(x, [[62 * u, -8 * u], [84 * u, 0], [62 * u, 8 * u]], C.yellow); } x.restore(); circle(x, sx, sy, 52 * u, C.yellow);
      const hill = (cx: number, cy: number, rx: number, ry: number, c: string) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
      hill(w * 0.16, h * 0.78, w * 0.42, h * 0.42, "#4fc46a"); hill(w * 0.86, h * 0.8, w * 0.5, h * 0.4, "#4fc46a"); hill(w * 0.5, h * 0.95, w * 0.6, h * 0.5, "#38b058");
      for (let i = 0; i < (wide ? 9 : 5); i++) { const px = ((i * 0.128 + 0.03) % 1) * w, py = h * (0.47 + ((i * 7) % 5) * 0.012), s = u * (0.55 + (i % 3) * 0.14); box(x, px - 5 * s, py - 14 * s, 10 * s, 40 * s, 0, "#7a3f10"); poly(x, [[px - 34 * s, py], [px, py - 92 * s], [px + 34 * s, py]], "#17803c"); poly(x, [[px - 27 * s, py - 36 * s], [px, py - 118 * s], [px + 27 * s, py - 36 * s]], "#1f9a4d"); }
      x.fillStyle = "#2a9b4b"; x.beginPath(); x.moveTo(0, h * 0.9); x.quadraticCurveTo(w * 0.5, h * 0.78, w, h * 0.9); x.lineTo(w, h); x.lineTo(0, h); x.fill();
      const r = dice(5); for (let i = 0; i < (wide ? 34 : 18); i++) { const px = r() * w, py = h * (0.6 + r() * 0.38), c = [C.white, C.yellow, "#ffb3d2"][i % 3]; for (let q = 0; q < 5; q++) circle(x, px + Math.cos(q * 1.26) * 4 * u, py + Math.sin(q * 1.26) * 4 * u, 3.2 * u, c); circle(x, px, py, 2.6 * u, C.amber); }

      // choosing a spot: the visitor's press, or the seeker's own hunch
      const p = pointer.current, mx = (p?.x ?? 0) * w, my = (p?.y ?? 0) * h;
      let hover = -1;
      if (p?.over && foundAt < 0) spots.forEach(([, , i]) => { const [a, b, s] = at(i); if (Math.hypot(mx - a, my - (b - 45 * s)) < 78 * s && opened[i] < 0) hover = i; });
      if (p && p.presses !== seen) { seen = p.presses; if (hover >= 0) { goal = hover; wait = 0; } }
      if (goal < 0 && foundAt < 0 && t > wait) { const left = order.filter((i) => opened[i] < 0 && i !== gold); goal = opened.filter((o) => o >= 0).length > 2 || !left.length ? gold : left[turn++ % left.length]; }
      if (goal >= 0) {
        const [a, b, s] = at(goal), tx = a / w - (a > w * 0.5 ? 104 : -104) * s / w, ty = (b + 6 * s) / h, dx = (tx - gx) * w, dy = (ty - gy) * h, d = Math.hypot(dx, dy), go = 430 * u * dt;
        if (d > go) { gx += (dx / d) * go / w; gy += (dy / d) * go / h; hop += dt * 11; }
        else { gx = tx; gy = ty; opened[goal] = t; if (goal === gold) { foundAt = t; finds++; } wait = t + 1.35; goal = -1; }
      }
      if (foundAt >= 0 && t - foundAt > 5) { foundAt = -1; opened.fill(-1); gold = order[(order.indexOf(gold) + 4) % order.length] === gold ? 0 : order[(order.indexOf(gold) + 4) % order.length]; wait = t + 0.7; }
      if (shell.current) shell.current.style.cursor = hover >= 0 ? "pointer" : "";

      const things: Array<[number, () => void]> = spots.map(([, , i]): [number, () => void] => [at(i)[1], () => {
        const [a, b, s] = at(i), since = opened[i] < 0 ? -1 : t - opened[i], o = since < 0 ? 0 : spring(clamp(since * 3)), won = i === gold && foundAt >= 0;
        const wiggle = hover === i ? Math.sin(t * 22) * 0.06 : opened[i] < 0 && Math.sin(t * 1.1 + i * 2.4) > 0.93 ? Math.sin(t * 34) * 0.035 : 0;
        x.save(); x.translate(a, b); x.scale(s * (hover === i ? 1.08 : 1), s * (hover === i ? 1.08 : 1));
        x.globalAlpha = 0.18; x.fillStyle = C.ink; x.beginPath(); x.ellipse(0, 2, 62, 9, 0, 0, 7); x.fill(); x.globalAlpha = 1;
        const rise = () => { x.save(); x.translate(0, won ? -clamp(since * 2) * 34 : i === 0 ? -34 - o * 26 : i === 5 ? -66 : i === 3 ? -44 : i === 2 ? -26 : 0); if (won) { x.scale(1.12, 1.12); chest(x, spring(clamp((since - 0.5) * 2)), t); } else { const z = 0.6 + o * 0.45; x.scale(z, z); critter(x, places[i].who, t); } x.restore(); };
        x.rotate(wiggle);
        const over = won || i === 0 || i === 5 || i === 3;
        if (o > 0.02 && !over) rise();
        places[i].draw(x, o);
        if (o > 0.02 && over) rise();
        x.restore();
      }]);
      things.push([gy * h, () => {
        // the seeker and a compass that warms up near the treasure
        const [a, b] = at(gold), far = Math.hypot(a - gx * w, b - gy * h) / Math.max(w * 0.55, 1), heat = 1 - clamp(far), s = size(clamp((gy - 0.55) * 3)) * 1.02, px = gx * w, py = gy * h, walking = goal >= 0, joy = foundAt >= 0;
        const lift = joy ? Math.abs(Math.sin(t * 7)) * 26 : walking ? Math.abs(Math.sin(hop)) * 9 : 0;
        x.save(); x.translate(px, py); x.scale(s, s); x.globalAlpha = 0.18; x.fillStyle = C.ink; x.beginPath(); x.ellipse(0, 2, 34, 7, 0, 0, 7); x.fill(); x.globalAlpha = 1;
        x.translate(0, -lift); x.rotate(joy ? Math.sin(t * 9) * 0.14 : walking ? Math.sin(hop) * 0.1 : Math.sin(t * 2) * 0.03); if (guy?.complete && guy.naturalWidth) x.drawImage(guy, -74, -148, 148, 148); x.restore();
        if (!joy && opened.every((o) => o < 0 || t - o > 1.5)) { const words = heat > 0.82 ? "Hot!" : heat > 0.52 ? "Warm" : "Cold", c = heat > 0.82 ? C.pink : heat > 0.52 ? C.yellow : C.cyan, f = Math.max(15 * (w / x.canvas.clientWidth), 20 * s), by = py - 172 * s - lift, z = 1 + (heat > 0.82 ? Math.sin(t * 13) * 0.07 : 0); x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const tw = x.measureText(words).width + f * 1.4; x.save(); x.translate(clamp(px, tw / 2 + 6, w - tw / 2 - 6), by); x.scale(z, z); box(x, -tw / 2, -f * 0.85, tw, f * 1.7, f * 0.85, c); poly(x, [[-f * 0.4, f * 0.75], [f * 0.4, f * 0.75], [0, f * 1.35]], c); text(x, words, 0, f * 0.05, f, C.ink); x.restore(); }
      }]);
      things.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());

      // the critters' opinions
      const k = w / Math.max(1, x.canvas.clientWidth), f = Math.max(15 * k, 21 * u);
      opened.forEach((o, i) => { const s = t - o; if (o < 0 || s > 1.5 || (i === gold && foundAt >= 0)) return; const [a, b, z] = at(i), g = spring(clamp(s * 4)) * clamp((1.5 - s) * 5); x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const tw = x.measureText(places[i].says).width + f * 1.4; x.save(); x.translate(clamp(a, tw / 2 + 8, w - tw / 2 - 8), b - 152 * z); x.scale(g, g); box(x, -tw / 2, -f * 0.9, tw, f * 1.8, f * 0.6, C.white); poly(x, [[-f * 0.4, f * 0.8], [f * 0.4, f * 0.8], [0, f * 1.4]], C.white); text(x, places[i].says, 0, f * 0.05, f, C.ink); x.restore(); });
      if (foundAt >= 0) {
        const s = t - foundAt, [a, b, z] = at(gold);
        if (s < dt * 1.5 + 0.001) for (let i = 0; i < 5; i++) paper.burst(a + (i - 2) * 30 * u, b - 90 * u, 26, 560 * u);
        const g = spring(clamp((s - 0.8) * 3)) * clamp((5 - s) * 4); if (g > 0) { const q = 46 * u; x.font = `800 ${q}px "Outfit Variable", Outfit, sans-serif`; const words = "Treasure found!", tw = x.measureText(words).width + q * 1.2; x.save(); x.translate(clamp(a, tw / 2 + 8, w - tw / 2 - 8), Math.max(q * 1.2, b - 222 * z)); x.rotate(-0.04); x.scale(g, g); box(x, -tw / 2, -q * 0.85, tw, q * 1.7, q * 0.45, C.ink); text(x, words, 0, q * 0.05, q, C.yellow); x.restore(); }
      }
      paper.draw(x, dt, 7 * u, h * 1.1);
      const g = Math.max(17 * k, 25 * u), msg = `${finds} found`; x.font = `800 ${g}px "Outfit Variable", Outfit, sans-serif`; const tw = x.measureText(msg).width + g * 1.5; const hx = wide ? w * 0.97 - tw : w * 0.04, hy = wide ? h * 0.96 - g * 1.8 : h * 0.12; box(x, hx, hy, tw, g * 1.8, g * 0.9, C.ink); text(x, msg, hx + tw / 2, hy + g * 0.94, g, C.white);
    };
  }, [pointer, shell]);

  return (
    <div ref={near}>
      <div ref={shell} className="select-none [touch-action:manipulation]">
        <Scene start={start} still={8.6} label="A small green explorer with a compass searches a park for a treasure. A frog, an owl, a rabbit, bees, a snail, and a duck are hiding in the wrong spots. The right one holds a chest full of light." className="h-[540px] sm:h-[min(640px,74svh)] sm:min-h-[480px]" />
      </div>
      {hidden > 0 && (
        <p className="bg-soap-ink px-5 py-5 text-white sm:px-8">
          <span className="mx-auto block max-w-7xl font-display text-xl font-bold leading-snug sm:text-2xl">
            <span className="tabular-nums text-soap-yellow">{hidden.toLocaleString("en-US")}{hidden >= 500 ? "+" : ""}</span> real treasures are on the map right now.
          </span>
        </p>
      )}
    </div>
  );
}
