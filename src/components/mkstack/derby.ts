import { box, C, circle, clamp, spring, text } from "@/components/scene/draw";

/* The soapbox derby on the MKStack page: carts, drivers, and Dork, the robot in the pit crew. */

type X = CanvasRenderingContext2D;

export const SKY = { near: "#0668c4", far: "#2f9df5", ice: "#cfe6ff" };
const WOOD = "#a65a1c", WOOD_DARK = "#7a3f10";

export interface Driver { skin: string; helmet: string; stripe: string; top: string }
export const DRIVERS: Driver[] = [
  { skin: "#c98a5b", helmet: C.yellow, stripe: C.ink, top: C.violet },
  { skin: "#8a5a3c", helmet: C.white, stripe: C.pink, top: C.amber },
  { skin: "#f3c9a5", helmet: C.green, stripe: C.ink, top: C.ink },
  { skin: "#5c3a26", helmet: C.cyan, stripe: C.white, top: C.yellow },
  { skin: "#e8a87c", helmet: C.violet, stripe: C.yellow, top: C.lime },
];

/** Someone in the cockpit, from the chest up. The seat is at (0, 0). `up` raises the arms. */
export function driver(x: X, d: Driver, up = 0, lean = 0) {
  x.save(); x.rotate(lean); x.lineCap = "round"; x.lineJoin = "round";
  const arm = (side: number) => {
    const hand = [side * (9 + up * 8) + (1 - up) * 14, -10 - up * 34 + (1 - up) * 3];
    x.strokeStyle = d.top; x.lineWidth = 7; x.beginPath(); x.moveTo(side * 5, -14); x.lineTo(side * (10 + up * 4) + (1 - up) * 6, -9 - up * 12); x.lineTo(hand[0], hand[1]); x.stroke();
    circle(x, hand[0], hand[1], 4.6, d.skin);
  };
  arm(-1);
  box(x, -10, -19, 20, 24, 8, d.top);
  arm(1);
  circle(x, 0, -30, 14, d.skin);
  x.fillStyle = d.helmet; x.beginPath(); x.arc(-0.5, -32, 15.5, Math.PI * 0.94, Math.PI * 2.02); x.lineTo(15, -31); x.fill();
  box(x, 9, -33.5, 12, 4, 2, d.helmet);
  x.strokeStyle = d.stripe; x.lineWidth = 4; x.beginPath(); x.arc(-0.5, -32, 11.4, Math.PI * 1.12, Math.PI * 1.62); x.stroke();
  circle(x, 4, -26.5, 1.9, C.ink); circle(x, 11, -26.5, 1.9, C.ink);
  x.fillStyle = C.ink; x.beginPath(); x.arc(7.5, -22.6, 3 + up * 1.4, 0, Math.PI); x.fill();
  x.restore();
}

/** Dork, the kit's AI agent. His face in the terminal is <[o_o]>, so that's his face here. Feet at (0, 0), about 70 tall. */
export function dork(x: X, t: number, o: { up?: number; blink?: boolean; happy?: boolean; bust?: boolean } = {}) {
  const { up = 0, happy = true, bust } = o, blink = o.blink ?? Math.sin(t * 1.7) > 0.96;
  x.save(); x.lineCap = "round"; x.lineJoin = "round";
  if (!bust) { box(x, -11, -12, 8, 12, 3, C.ink); box(x, 3, -12, 8, 12, 3, C.ink); }
  x.strokeStyle = "#b9c6da"; x.lineWidth = 5;
  for (const m of [-1, 1]) { const hy = -20 - up * 22 + Math.sin(t * 13 + m) * up * 5; x.beginPath(); x.moveTo(m * 13, -24); x.lineTo(m * 22, -21 - up * 8); x.lineTo(m * (24 + up * 3), hy); x.stroke(); circle(x, m * (24 + up * 3), hy, 5, C.yellow); }
  box(x, -15, -32, 30, 23, 7, C.white); circle(x, 0, -21, 4.4, C.pink);
  x.save(); x.translate(0, -34 + Math.sin(t * 6) * 0.8); x.rotate(Math.sin(t * 2.4) * 0.05);
  x.strokeStyle = C.yellow; x.lineWidth = 5.5;
  for (const m of [-1, 1]) { x.beginPath(); x.moveTo(m * 26, -25); x.lineTo(m * 34, -16); x.lineTo(m * 26, -7); x.stroke(); }
  box(x, -22, -33, 44, 34, 9, C.white); box(x, -18, -29, 36, 26, 6, C.ink);
  for (const m of [-1, 1]) { if (blink) box(x, m * 9 - 4.5, -18.5, 9, 3, 1.5, C.lime); else { circle(x, m * 9, -18, 5, C.lime); circle(x, m * 9, -18, 2.2, C.ink); } }
  x.strokeStyle = C.lime; x.lineWidth = 2.6; x.beginPath(); if (happy) x.arc(0, -11.5, 4.4, 0.25, Math.PI - 0.25); else { x.moveTo(-4, -8); x.lineTo(4, -8); } x.stroke();
  x.strokeStyle = C.white; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -33); x.lineTo(0, -41); x.stroke(); circle(x, 0, -43, 3.6, C.pink);
  x.restore(); x.restore();
}

export interface CartLook {
  body: string;
  stripe: string;
  wheel: string;
  number?: string;
}
export const CARTS: CartLook[] = [
  { body: C.pink, stripe: C.white, wheel: C.yellow, number: "1" },
  { body: C.violet, stripe: C.yellow, wheel: C.cyan },
  { body: C.amber, stripe: C.ink, wheel: C.white },
  { body: C.lime, stripe: C.violet, wheel: C.pink },
  { body: C.cyan, stripe: C.ink, wheel: C.amber },
];

export interface CartParts {
  /** How far each part is in place, 0 to 1. Parts left out are in place. */
  frame?: number; wheels?: number; body?: number; lamp?: number; paint?: number; flag?: number; seat?: number;
}

export function wheel(x: X, px: number, py: number, r: number, turn: number, color: string) {
  circle(x, px, py, r, C.ink); circle(x, px, py, r * 0.72, color);
  x.save(); x.translate(px, py); x.rotate(turn); x.strokeStyle = C.ink; x.lineWidth = r * 0.16;
  for (let i = 0; i < 3; i++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(-r * 0.68, 0); x.lineTo(r * 0.68, 0); x.stroke(); }
  x.restore(); circle(x, px, py, r * 0.24, C.ink);
}

/** A flag with a picture of the idea it carries. */
export function flag(x: X, t: number, color: string, mark: Mark) {
  x.strokeStyle = C.ink; x.lineWidth = 3; x.lineCap = "round"; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -58); x.stroke();
  const f = (k: number) => Math.sin(t * 9 - k * 3) * 3 * k;
  x.fillStyle = color; x.beginPath(); x.moveTo(-1, -59); x.quadraticCurveTo(-18, -62 + f(0.5), -38, -57 + f(1)); x.lineTo(-38, -29 + f(1)); x.quadraticCurveTo(-18, -34 + f(0.5), -1, -31); x.fill();
  x.save(); x.translate(-19, -45 + f(0.5)); drawMark(x, mark, 9, color === C.ink ? C.yellow : C.ink); x.restore();
}

export type Mark = "bulb" | "heart" | "note" | "book" | "pawn" | "leaf" | "pin" | "bolt" | "chat" | "photo" | "moon" | "star";
/** Small signs, centred on (0, 0), `r` from the middle to the edge. */
export function drawMark(x: X, m: Mark, r: number, ink: string) {
  x.fillStyle = x.strokeStyle = ink; x.lineCap = x.lineJoin = "round"; x.lineWidth = r * 0.26;
  if (m === "bulb") { circle(x, 0, -r * 0.2, r * 0.68, ink); box(x, -r * 0.32, r * 0.42, r * 0.64, r * 0.2, r * 0.1, ink); box(x, -r * 0.24, r * 0.72, r * 0.48, r * 0.2, r * 0.1, ink); }
  else if (m === "heart") { x.beginPath(); x.moveTo(0, r * 0.85); x.bezierCurveTo(-r * 1.5, -r * 0.2, -r * 0.6, -r * 1.25, 0, -r * 0.35); x.bezierCurveTo(r * 0.6, -r * 1.25, r * 1.5, -r * 0.2, 0, r * 0.85); x.fill(); }
  else if (m === "note") { circle(x, -r * 0.35, r * 0.55, r * 0.36, ink); x.beginPath(); x.moveTo(-r * 0.05, r * 0.5); x.lineTo(-r * 0.05, -r * 0.8); x.quadraticCurveTo(r * 0.6, -r * 0.7, r * 0.6, -r * 0.1); x.stroke(); }
  else if (m === "book") { x.beginPath(); x.moveTo(0, -r * 0.45); x.quadraticCurveTo(-r * 0.5, -r * 0.9, -r, -r * 0.6); x.lineTo(-r, r * 0.55); x.quadraticCurveTo(-r * 0.5, r * 0.3, 0, r * 0.75); x.quadraticCurveTo(r * 0.5, r * 0.3, r, r * 0.55); x.lineTo(r, -r * 0.6); x.quadraticCurveTo(r * 0.5, -r * 0.9, 0, -r * 0.45); x.fill(); }
  else if (m === "pawn") { circle(x, 0, -r * 0.5, r * 0.42, ink); x.beginPath(); x.moveTo(-r * 0.25, -r * 0.2); x.lineTo(-r * 0.6, r * 0.75); x.lineTo(r * 0.6, r * 0.75); x.lineTo(r * 0.25, -r * 0.2); x.fill(); box(x, -r * 0.75, r * 0.6, r * 1.5, r * 0.3, r * 0.1, ink); }
  else if (m === "leaf") { x.beginPath(); x.moveTo(-r * 0.75, r * 0.75); x.quadraticCurveTo(-r * 1.1, -r * 0.9, r * 0.85, -r * 0.85); x.quadraticCurveTo(r * 1, r * 0.9, -r * 0.75, r * 0.75); x.fill(); }
  else if (m === "pin") { x.beginPath(); x.arc(0, -r * 0.3, r * 0.62, Math.PI * 0.85, Math.PI * 2.15); x.lineTo(0, r * 0.95); x.fill(); }
  else if (m === "bolt") { x.beginPath(); x.moveTo(r * 0.3, -r); x.lineTo(-r * 0.65, r * 0.15); x.lineTo(-r * 0.05, r * 0.15); x.lineTo(-r * 0.3, r); x.lineTo(r * 0.65, -r * 0.2); x.lineTo(r * 0.05, -r * 0.2); x.fill(); }
  else if (m === "chat") { box(x, -r, -r * 0.75, r * 2, r * 1.3, r * 0.4, ink); x.beginPath(); x.moveTo(-r * 0.5, r * 0.4); x.lineTo(-r * 0.55, r); x.lineTo(r * 0.1, r * 0.4); x.fill(); }
  else if (m === "photo") { box(x, -r, -r * 0.6, r * 2, r * 1.35, r * 0.28, ink); box(x, -r * 0.4, -r * 0.85, r * 0.8, r * 0.4, r * 0.14, ink); circle(x, 0, r * 0.08, r * 0.42, C.white); circle(x, 0, r * 0.08, r * 0.22, ink); }
  else if (m === "moon") { x.beginPath(); x.arc(0, 0, r * 0.85, 0.7, Math.PI * 1.72); x.quadraticCurveTo(-r * 0.45, r * 0.2, r * 0.65, r * 0.55); x.fill(); }
  else { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.fill(); }
}

/** A derby cart facing right, wheels resting on (0, 0). About 130 wide and 60 tall without its driver. */
export function cart(x: X, t: number, turn: number, look: CartLook, o: CartParts & { who?: Driver; up?: number; copilot?: boolean; idea?: Mark; flagColor?: string; lean?: number } = {}) {
  const { frame = 1, wheels = 1, body = 1, lamp = 1, paint = 1, flag: pole = 1, seat = 1 } = o;
  const drop = (k: number, fn: () => void, from = -150) => { if (k <= 0) return; x.save(); const s = spring(clamp(k)); x.translate(0, (1 - s) * from); x.globalAlpha = clamp(k * 6); fn(); x.restore(); };
  // the flag stands behind the seat
  drop(pole, () => { x.save(); x.translate(-50, -40); flag(x, t, o.flagColor ?? C.yellow, o.idea ?? "bulb"); x.restore(); }, -190);
  if (seat > 0) {
    if (o.copilot) { x.save(); x.translate(-31, -26 + (1 - spring(clamp(seat))) * -160); x.scale(0.78, 0.78); dork(x, t, { up: o.up ?? 0, bust: true }); x.restore(); }
    if (o.who) { x.save(); x.translate(4, -34 + (1 - spring(clamp(seat))) * -160); driver(x, o.who, o.up ?? 0, o.lean ?? 0); x.restore(); }
  }
  drop(frame, () => { box(x, -56, -21, 116, 9, 3, WOOD); for (const a of [-38, 40]) box(x, a - 4, -24, 8, 14, 2, WOOD_DARK); });
  drop(body, () => {
    const shape = () => { x.beginPath(); x.moveTo(-58, -20); x.lineTo(-60, -44); x.quadraticCurveTo(-59, -51, -50, -50); x.lineTo(-44, -42); x.lineTo(16, -40); x.quadraticCurveTo(24, -50, 33, -44); x.bezierCurveTo(58, -42, 72, -32, 73, -22); x.quadraticCurveTo(72, -17, 64, -17); x.lineTo(-54, -17); x.quadraticCurveTo(-58, -17, -58, -20); x.closePath(); };
    x.fillStyle = paint > 0.35 ? look.body : "#e2b888"; shape(); x.fill();
    if (paint > 0.35) { x.save(); shape(); x.clip(); x.globalAlpha *= clamp(paint * 2); x.fillStyle = look.stripe; x.fillRect(-70, -27.5, 160, 4.4); x.restore(); }
    if (look.number && paint > 0.35) { circle(x, -14, -29.5, 10, C.white); text(x, look.number, -14, -28.8, 14, C.ink); }
  });
  drop(lamp, () => { box(x, 52, -47, 15, 12, 4, C.ink); circle(x, 67, -41, 6.4, C.white); circle(x, 67, -41, 3.4, C.cyan); });
  drop(wheels, () => { wheel(x, -37, -14, 14.5, turn, look.wheel); wheel(x, 40, -14, 14.5, turn, look.wheel); });
}

export function cloud(x: X, cx: number, cy: number, s: number, fill: string = C.white) {
  for (const [a, b, z] of [[-1.35, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, cx + a * s, cy + b * s, z * s, fill);
  box(x, cx - 2.15 * s, cy + 0.2 * s, 4.25 * s, 0.85 * s, 0.42 * s, fill);
}

export function tree(x: X, px: number, py: number, s: number, dark = "#1ba34b", light: string = C.green) {
  box(x, px - s * 0.07, py - s * 0.3, s * 0.14, s * 0.32, 2, WOOD_DARK);
  circle(x, px - s * 0.2, py - s * 0.5, s * 0.27, dark); circle(x, px + s * 0.2, py - s * 0.5, s * 0.27, dark); circle(x, px, py - s * 0.76, s * 0.33, light);
}

/** A label on a rounded plate. Returns nothing; `size` is the letter height. */
export function plate(x: X, s: string, px: number, py: number, size: number, bg: string = C.white, ink: string = C.ink, pop = 1) {
  if (pop <= 0) return;
  x.save(); x.translate(px, py); x.scale(pop, pop); x.font = `800 ${size}px "Outfit Variable", Outfit, sans-serif`;
  const w = x.measureText(s).width + size * 1.15; box(x, -w / 2, -size * 0.85, w, size * 1.7, size * 0.55, bg); text(x, s, 0, size * 0.05, size, ink); x.restore();
}
