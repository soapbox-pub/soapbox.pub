import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, din, ease, spring, text } from "@/components/scene/draw";
import { star } from "./drawToys";

/* A wish goes in the top, Din chews on the idea, and toy number 19 rolls out. */

type X = CanvasRenderingContext2D;
const EACH = 4.6;
const poly = (x: X, pts: number[][], fill: string) => { x.fillStyle = fill; x.beginPath(); pts.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill(); };

/** New toys, drawn about 100 units across and standing on (0, 0). */
const wishes: Array<{ ask: string; draw: (x: X, t: number) => void }> = [
  { ask: "Karaoke for cats", draw: (x, t) => { const m = Math.abs(Math.sin(t * 9)); box(x, -34, -52, 68, 52, 26, C.violet); poly(x, [[-30, -88], [-34, -118], [-8, -100]], C.violet); poly(x, [[30, -88], [34, -118], [8, -100]], C.violet); circle(x, 0, -76, 33, C.violet); for (const e of [-12, 12]) { circle(x, e, -82, 8, C.white); circle(x, e, -82, 4, C.ink); } x.fillStyle = C.ink; x.beginPath(); x.ellipse(0, -62, 8, 3 + m * 9, 0, 0, 7); x.fill(); x.save(); x.translate(30, -44); x.rotate(0.6); box(x, -5, -8, 10, 34, 4, C.ink); circle(x, 0, -14, 12, "#c9bfe0"); x.restore(); } },
  { ask: "A quiz about clouds", draw: (x, t) => { for (const [a, b, r] of [[-34, -34, 28], [0, -52, 38], [36, -36, 29]]) circle(x, a, b, r, C.white); box(x, -60, -40, 122, 36, 18, C.white); text(x, "?", 0, -84 + Math.sin(t * 5) * 5, 46, C.pink); for (const e of [-14, 14]) circle(x, e, -34, 5.5, C.ink); x.strokeStyle = C.ink; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.arc(0, -28, 9, 0.2, Math.PI - 0.2); x.stroke(); } },
  { ask: "Dungeon night for two", draw: (x, t) => { x.save(); x.translate(0, -48); x.rotate(Math.sin(t * 4) * 0.14); const at = (i: number, d: number) => [Math.sin((i / 6) * 6.283) * d, -Math.cos((i / 6) * 6.283) * d]; poly(x, [0, 1, 2, 3, 4, 5].map((i) => at(i, 48)), C.pink); poly(x, [0, 2, 4].map((i) => at(i, 33)), "#ff8fbd"); for (const e of [-10, 10]) circle(x, e, 0, 4.6, C.ink); x.strokeStyle = C.ink; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.arc(0, 5, 8, 0.2, Math.PI - 0.2); x.stroke(); x.restore(); poly(x, [[-24, -92], [-28, -122], [-10, -106], [0, -128], [10, -106], [28, -122], [24, -92]], C.yellow); } },
  { ask: "A diary for my plants", draw: (x, t) => { poly(x, [[-34, -46], [34, -46], [25, 0], [-25, 0]], C.amber); box(x, -40, -58, 80, 16, 5, "#ffa84f"); for (const s of [-1, 1]) { x.save(); x.translate(0, -56); x.rotate(s * (0.65 + Math.sin(t * 3 + s) * 0.12)); x.fillStyle = C.green; x.beginPath(); x.ellipse(0, -32, 14, 34, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = "#23c258"; x.beginPath(); x.ellipse(0, -92, 14, 36, 0, 0, 7); x.fill(); for (const e of [-10, 10]) circle(x, e, -30, 4.6, C.ink); x.strokeStyle = C.ink; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.arc(0, -24, 8, 0.2, Math.PI - 0.2); x.stroke(); } },
];

function gear(x: X, cx: number, cy: number, r: number, turn: number, fill: string, hole: string) {
  x.save(); x.translate(cx, cy); x.rotate(turn); x.fillStyle = fill;
  for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.beginPath(); x.roundRect(-r * 0.2, -r * 1.24, r * 0.4, r * 0.5, r * 0.08); x.fill(); }
  circle(x, 0, 0, r, fill); circle(x, 0, 0, r * 0.36, hole); x.restore();
}

function start() {
  const paper = confetti(19);
  let made = -1;
  return ({ x, w, h, t, dt }: Frame) => {
    const wide = w > h * 1.15, u = wide ? Math.min(h / 560, w / 1180) : Math.min(w / 430, h / 560), turn = Math.floor(t / EACH), now = t % EACH, wish = wishes[turn % wishes.length];
    x.clearRect(0, 0, w, h);
    x.save(); x.scale(u, u);
    const W = w / u, H = h / u, belt = H - 86, mx = wide ? W * 0.635 : W * 0.66, r = wide ? 134 : 88, my = belt - r - 14;
    const chew = now > 0.95 && now < 2.3, spit = now >= 2.3 && now < 3, busy = now > 0.8 && now < 2.4;
    // big slow wheels behind
    x.globalAlpha = 0.55; if (wide) { gear(x, W * 0.92, H * 0.3, 88, t * 0.3, C.amber, C.yellow); gear(x, W * 0.92 - 126, H * 0.3 - 84, 52, -t * 0.5, C.amber, C.yellow); } else gear(x, W * 0.16, H * 0.2, 62, t * 0.3, C.amber, C.yellow); x.globalAlpha = 1;
    // belt
    box(x, -20, belt, W + 40, 30, 15, C.ink); x.fillStyle = C.ink; x.fillRect(0, belt + 16, W, 100); const roll = 46 - ((t * 118) % 46);
    for (let px = -46; px < W + 46; px += 46) { x.fillStyle = "#4a2b7b"; x.fillRect(px + roll, belt + 5, 24, 5); circle(x, px + 23, belt + 30, 6, "#4a2b7b"); }
    // machine
    const shake = busy ? Math.sin(t * 55) * 3.4 : 0, bulge = chew ? Math.abs(Math.sin(t * 11)) * 0.04 : 0;
    x.save(); x.translate(mx + shake, belt); x.scale(1 + bulge, 1 - bulge);
    box(x, -r * 1.34, -r * 2.3, r * 2.68, r * 2.3, 34, C.blue); box(x, -r * 1.34, -34, r * 2.68, 34, 12, "#0668c4");
    poly(x, [[-r * 0.7, -r * 3.12], [r * 0.7, -r * 3.12], [r * 0.4, -r * 2.26], [-r * 0.4, -r * 2.26]], C.pink); box(x, -r * 0.78, -r * 3.22, r * 1.56, 20, 9, "#c22a6b");
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) circle(x, s * r * 1.17, -r * (0.6 + i * 0.42), 8.5, busy && Math.floor(t * 9 + i) % 3 === 0 ? C.yellow : i === 1 ? C.pink : C.white);
    x.restore();
    gear(x, mx - r * 1.38, my + r * 0.3, 32, busy ? t * 7 : t, C.violet, C.yellow); gear(x, mx + r * 1.38, my - r * 0.7, 27, busy ? -t * 8 : -t, C.violet, C.yellow);
    for (let i = 0; i < 4; i++) { const q = busy ? (t * 1.4 + i / 4) % 1 : 0; if (q > 0) { x.globalAlpha = 1 - q; circle(x, mx + r * 1.05 + Math.sin(q * 7 + i) * 10, my - r * 1.4 - q * 92, 9 + q * 19, C.white); x.globalAlpha = 1; } }
    din(x, mx + shake, my, r, chew ? 0.25 + Math.abs(Math.sin(t * 11)) * 0.5 : spit ? 1.18 : 0.85);
    // the wish
    const drop = clamp((now - 0.35) / 0.55), px = mx, py = my - r * 2.86 + drop * drop * r * 1.05;
    if (now < 0.95) { const f = 25, z = spring(clamp(now * 4)); x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const tw = x.measureText(wish.ask).width + 42; x.save(); x.beginPath(); x.rect(0, -300, W, my - r * 2.02 + 300); x.clip(); x.translate(px, py); x.scale(z * (1 - drop * 0.55), z * (1 - drop * 0.15)); x.rotate(-0.04 + drop * 0.12); box(x, -tw / 2, -28, tw, 56, 9, C.white); text(x, wish.ask, 0, 2, f, C.ink); x.restore(); }
    // the toy comes out, lands on the belt, and rides off
    const ride = (k: number, age: number) => {
      const jump = clamp(age / 0.62), ex = mx - r * 0.1 - ease(jump) * r * (wide ? 2.2 : 2), z = 0.3 + ease(jump * 1.4) * (wide ? 1.1 : 0.8), gx = ex - Math.max(0, age - 0.62) * 118, gy = my + r * 0.42 + (belt - my - r * 0.42) * jump * jump - Math.sin(jump * Math.PI) * 88;
      if (gx < -90) return;
      const squash = jump >= 1 ? Math.exp(-(age - 0.62) * 7) * Math.cos((age - 0.62) * 24) * 0.24 : 0;
      x.save(); x.translate(gx, gy); x.rotate((1 - jump) * 2.4); x.scale(z * (1 + squash), z * (1 - squash)); wishes[k % wishes.length].draw(x, t); x.restore();
      if (age > 0.75) { const a = spring(clamp((age - 0.75) * 3.4)), n = `Toy ${19 + (k % 80)}`; x.save(); x.translate(gx, gy - (wide ? 184 : 138)); x.scale(a, a); x.font = '800 24px "Outfit Variable", Outfit, sans-serif'; const tw = x.measureText(n).width + 32; box(x, -tw / 2, -21, tw, 42, 21, C.ink); text(x, n, 0, 1, 24, C.white); x.restore(); }
    };
    for (let k = Math.max(0, turn - 3); k <= turn; k++) { const age = t - k * EACH - 2.45; if (age > 0) ride(k, age); }
    if (now > 2.45 && made !== turn) { made = turn; paper.burst(mx - r * 0.6, my + r * 0.3, 44, 520); }
    // ideas waiting in line
    if (wide) for (let i = 1; i < 4; i++) { const k = wishes[(turn + i) % wishes.length].ask, f = 21, slide = ease(clamp((now - 0.2) * 1.4)); x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const tw = x.measureText(k).width + 38, py2 = belt - 34 - (i - 1 + (1 - slide)) * 66; x.save(); x.translate(Math.min(W - tw / 2 - 24, W * 0.9), py2); x.rotate((i % 2 ? 1 : -1) * 0.025); box(x, -tw / 2, -26, tw, 52, 9, C.white); text(x, k, 0, 1, f, C.ink); x.restore(); }
    star(x, mx - r * 0.98, my - r * 1.02, 15, C.yellow, t); star(x, mx + r * 0.98, my + r * 1.02 - 20, 13, C.yellow, -t);
    paper.draw(x, dt, 8, 640);
    x.restore();
  };
}

export function ToyMachine() {
  return <Scene start={start} still={3.5} label="Written wishes drop into a machine with Din's smiling face. Din chews on each one, gears spin, and a finished toy pops out onto a conveyor belt: a karaoke cat, a cloud quiz, a dungeon die with a crown, and a plant diary." className="h-[470px] sm:h-[620px]" />;
}
