import { box, C, circle, text } from "@/components/scene/draw";

/* The people and homes in the Ditto page's scenes. */

type X = CanvasRenderingContext2D;

export type Hat = "none" | "cap" | "beanie" | "crown" | "bun" | "party" | "cat" | "space" | "afro" | "headset" | "bow" | "leaf" | "long" | "wizard";

export interface Person {
  skin: string;
  top: string;
  legs: string;
  hair: string;
  hat: Hat;
}

export interface Pose {
  /** Where the legs are in a step, in radians. Leave out to stand. */
  walk?: number;
  /** Arms: 0 hangs down, 1 is straight up. */
  left?: number;
  right?: number;
  /** Leans the body, in radians. */
  lean?: number;
  /** Smile, from 0 to 1. */
  joy?: number;
  /** Looks to the left. */
  flip?: boolean;
}

const SKIN = ["#8a5a3c", "#e8a87c", "#f3c9a5", "#5c3a26", "#c98a5b"];

export const CROWD: Person[] = [
  { skin: SKIN[0], top: C.yellow, legs: "#3b2164", hair: "#120a1f", hat: "afro" },
  { skin: SKIN[2], top: C.cyan, legs: "#3b2164", hair: "#d8431f", hat: "bun" },
  { skin: SKIN[4], top: C.amber, legs: "#0668c4", hair: "#3a1d12", hat: "cap" },
  { skin: SKIN[3], top: C.green, legs: "#1d0f30", hair: "#120a1f", hat: "crown" },
  { skin: SKIN[1], top: C.white, legs: "#7c52e0", hair: "#ffd234", hat: "cat" },
  { skin: SKIN[2], top: C.lime, legs: "#1f3a93", hair: "#6b3fa0", hat: "headset" },
  { skin: SKIN[0], top: C.pink, legs: "#1d0f30", hair: "#120a1f", hat: "party" },
  { skin: SKIN[4], top: C.yellow, legs: "#0668c4", hair: "#120a1f", hat: "beanie" },
  { skin: SKIN[1], top: C.cyan, legs: "#1d0f30", hair: "#7a3f10", hat: "bow" },
  { skin: SKIN[3], top: C.amber, legs: "#3b2164", hair: "#ff4f98", hat: "long" },
  { skin: SKIN[2], top: C.green, legs: "#1f3a93", hair: "#3a1d12", hat: "wizard" },
  { skin: SKIN[0], top: C.white, legs: "#ed4c18", hair: "#120a1f", hat: "space" },
  { skin: SKIN[4], top: C.pink, legs: "#3b2164", hair: "#120a1f", hat: "leaf" },
];

export const GRAY: Person = { skin: "#b9b9c4", top: "#92929f", legs: "#6d6d7a", hair: "#7d7d8a", hat: "none" };

function hat(x: X, p: Person, s: number) {
  // The head is a circle of radius 0.34 s around (0, 0).
  const top = (fill: string) => { x.fillStyle = fill; x.beginPath(); x.arc(0, -s * 0.03, s * 0.37, Math.PI * 0.98, Math.PI * 2.02); x.fill(); };
  if (p.hat === "afro") { for (const [a, b, r] of [[-0.24, -0.1, 0.24], [0, -0.26, 0.3], [0.24, -0.1, 0.24]]) circle(x, a * s, b * s, r * s, p.hair); return; }
  if (p.hat === "space") return;
  if (p.hat === "long") { top(p.hair); box(x, -s * 0.4, -s * 0.06, s * 0.17, s * 0.62, s * 0.08, p.hair); return; }
  top(p.hair);
  if (p.hat === "cap") { top(C.pink); box(x, 0, -s * 0.13, s * 0.58, s * 0.11, s * 0.05, C.pink); }
  else if (p.hat === "beanie") { top(C.violet); box(x, -s * 0.4, -s * 0.14, s * 0.8, s * 0.14, s * 0.07, C.white); circle(x, 0, -s * 0.44, s * 0.1, C.white); }
  else if (p.hat === "crown") { x.fillStyle = C.yellow; x.beginPath(); x.moveTo(-s * 0.32, -s * 0.2); for (const [a, b] of [[-0.36, -0.64], [-0.16, -0.42], [0, -0.72], [0.16, -0.42], [0.36, -0.64], [0.32, -0.2]]) x.lineTo(a * s, b * s); x.fill(); }
  else if (p.hat === "bun") circle(x, -s * 0.1, -s * 0.46, s * 0.19, p.hair);
  else if (p.hat === "party") { x.fillStyle = C.cyan; x.beginPath(); x.moveTo(-s * 0.25, -s * 0.25); x.lineTo(s * 0.02, -s * 0.86); x.lineTo(s * 0.27, -s * 0.22); x.fill(); circle(x, s * 0.02, -s * 0.86, s * 0.09, C.yellow); }
  else if (p.hat === "cat") { x.fillStyle = p.hair; for (const m of [-1, 1]) { x.beginPath(); x.moveTo(m * s * 0.06, -s * 0.32); x.lineTo(m * s * 0.33, -s * 0.66); x.lineTo(m * s * 0.36, -s * 0.12); x.fill(); } }
  else if (p.hat === "headset") { x.strokeStyle = C.ink; x.lineWidth = s * 0.08; x.beginPath(); x.arc(0, 0, s * 0.41, Math.PI * 1.05, Math.PI * 1.95); x.stroke(); box(x, -s * 0.49, -s * 0.14, s * 0.18, s * 0.3, s * 0.08, C.pink); }
  else if (p.hat === "bow") { x.fillStyle = C.pink; x.beginPath(); x.moveTo(-s * 0.12, -s * 0.42); x.lineTo(-s * 0.46, -s * 0.62); x.lineTo(-s * 0.46, -s * 0.2); x.fill(); x.beginPath(); x.moveTo(-s * 0.12, -s * 0.42); x.lineTo(s * 0.22, -s * 0.62); x.lineTo(s * 0.22, -s * 0.2); x.fill(); circle(x, -s * 0.12, -s * 0.42, s * 0.09, C.yellow); }
  else if (p.hat === "leaf") { x.fillStyle = C.green; for (const m of [-1, 1]) { x.beginPath(); x.ellipse(m * s * 0.16, -s * 0.52, s * 0.2, s * 0.09, m * -0.6, 0, 7); x.fill(); } }
  else if (p.hat === "wizard") { x.fillStyle = C.violet; x.beginPath(); x.moveTo(-s * 0.34, -s * 0.2); x.quadraticCurveTo(-s * 0.02, -s * 0.5, -s * 0.16, -s * 0.98); x.quadraticCurveTo(s * 0.24, -s * 0.62, s * 0.34, -s * 0.2); x.fill(); box(x, -s * 0.54, -s * 0.24, s * 1.08, s * 0.11, s * 0.05, C.violet); circle(x, 0, -s * 0.46, s * 0.06, C.yellow); }
}

/** A person standing with their feet at (px, py). They're about 2.4 s tall. */
export function person(x: X, px: number, py: number, s: number, p: Person, pose: Pose = {}) {
  const { walk, left = 0, right = 0, lean = 0, joy = 1, flip } = pose;
  x.save();
  x.translate(px, py);
  if (flip) x.scale(-1, 1);
  x.lineCap = x.lineJoin = "round";
  const limb = (pts: number[][], lw: number, col: string) => {
    x.strokeStyle = col; x.lineWidth = s * lw; x.beginPath();
    pts.forEach(([a, b], i) => (i ? x.lineTo(a * s, b * s) : x.moveTo(a * s, b * s)));
    x.stroke();
  };
  const step = walk === undefined ? 0 : Math.sin(walk);
  const lift = walk === undefined ? 0 : Math.max(0, Math.cos(walk)) * 0.16, lift2 = walk === undefined ? 0 : Math.max(0, -Math.cos(walk)) * 0.16;
  limb([[-0.13, -0.78], [-0.14 + step * 0.16, -0.42 - lift * 0.4], [-0.15 + step * 0.42, -0.1 - lift]], 0.21, p.legs);
  limb([[0.13, -0.78], [0.14 - step * 0.16, -0.42 - lift2 * 0.4], [0.15 - step * 0.42, -0.1 - lift2]], 0.21, p.legs);
  x.translate(0, -s * 0.78); x.rotate(lean); x.translate(0, s * 0.78);
  const arm = (side: number, up: number) => {
    const a = Math.PI * (0.42 - up * 0.86), ex = side * (0.26 + Math.cos(a) * 0.32), ey = -1.36 + Math.sin(a) * 0.32;
    const b = a - 0.35 * (up > 0.3 ? 1 : -0.6);
    limb([[side * 0.2, -1.38], [ex, ey], [ex + side * Math.cos(b) * 0.3, ey + Math.sin(b) * 0.3]], 0.16, p.top);
    circle(x, (ex + side * Math.cos(b) * 0.36) * s, (ey + Math.sin(b) * 0.36) * s, s * 0.1, p.skin);
  };
  arm(-1, left);
  limb([[0, -0.86], [0, -1.32]], 0.52, p.top);
  arm(1, right);
  x.translate(0, -s * 1.94);
  if (p.hat === "space") { circle(x, 0, 0, s * 0.48, C.white); circle(x, s * 0.03, 0, s * 0.38, "#cfe6ff"); }
  circle(x, 0, 0, s * (p.hat === "space" ? 0.3 : 0.34), p.skin);
  hat(x, p, s);
  const eye = p.skin === SKIN[3] ? "#120a1f" : C.ink;
  circle(x, s * 0.02, s * 0.02, s * 0.045, eye);
  circle(x, s * 0.22, s * 0.02, s * 0.045, eye);
  x.strokeStyle = eye; x.lineWidth = s * 0.045; x.beginPath();
  if (joy > 0.3) x.arc(s * 0.12, s * 0.09, s * 0.1 * joy, 0.15, Math.PI - 0.15);
  else { x.moveTo(s * 0.05, s * 0.17); x.lineTo(s * 0.19, s * 0.17); }
  x.stroke();
  x.restore();
}

/* ---- Homes. Each is drawn 1 unit wide with its floor at y = 0. ---- */

type Home = (x: X, s: number, t: number) => void;

const poly = (x: X, fill: string, pts: number[][], s: number) => {
  x.fillStyle = fill; x.beginPath();
  pts.forEach(([a, b], i) => (i ? x.lineTo(a * s, b * s) : x.moveTo(a * s, b * s)));
  x.fill();
};
const door = (x: X, s: number, cx: number, w: number, h: number, fill: string) => {
  x.fillStyle = fill; x.beginPath(); x.moveTo((cx - w / 2) * s, 0); x.lineTo((cx - w / 2) * s, (-h + w / 2) * s); x.arc(cx * s, (-h + w / 2) * s, (w / 2) * s, Math.PI, 0); x.lineTo((cx + w / 2) * s, 0); x.fill();
  circle(x, (cx + w * 0.26) * s, -h * 0.42 * s, s * 0.018, C.yellow);
};

/** The gray box all homes start as. */
export const grayHome: Home = (x, s) => {
  box(x, -s * 0.4, -s * 0.78, s * 0.8, s * 0.78, s * 0.02, "#a9a9b6");
  box(x, -s * 0.44, -s * 0.84, s * 0.88, s * 0.1, s * 0.02, "#8b8b99");
  for (const a of [-0.24, 0.24]) { box(x, (a - 0.1) * s, -s * 0.6, s * 0.2, s * 0.18, s * 0.01, "#d6d6de"); x.fillStyle = "#8b8b99"; x.fillRect((a - 0.008) * s, -s * 0.6, s * 0.016, s * 0.18); }
  box(x, -s * 0.09, -s * 0.32, s * 0.18, s * 0.32, s * 0.01, "#7a7a88");
};

const castle: Home = (x, s, t) => {
  for (const a of [-0.38, 0.38]) {
    box(x, (a - 0.13) * s, -s * 0.86, s * 0.26, s * 0.86, s * 0.02, "#ff7fb4");
    poly(x, C.violet, [[a - 0.19, -0.84], [a, -1.24], [a + 0.19, -0.84]], s);
    x.save(); x.translate(a * s, -s * 1.24); poly(x, C.yellow, [[0, -0.16], [0.15 + Math.sin(t * 5 + a) * 0.02, -0.11 + Math.sin(t * 5 + a) * 0.015], [0, -0.06]], s); x.fillStyle = C.ink; x.fillRect(-s * 0.008, -s * 0.16, s * 0.016, s * 0.18); x.restore();
    circle(x, a * s, -s * 0.6, s * 0.055, C.yellow);
  }
  box(x, -s * 0.3, -s * 0.6, s * 0.6, s * 0.6, s * 0.02, C.pink);
  for (let i = 0; i < 4; i++) box(x, (-0.3 + i * 0.165) * s, -s * 0.69, s * 0.105, s * 0.12, s * 0.01, C.pink);
  door(x, s, 0, 0.24, 0.36, "#7a1b48");
  for (const a of [-0.18, 0.18]) circle(x, a * s, -s * 0.46, s * 0.045, C.yellow);
};

const boombox: Home = (x, s, t) => {
  const b = Math.abs(Math.sin(t * Math.PI * 2));
  x.strokeStyle = C.ink; x.lineWidth = s * 0.06; x.beginPath(); x.roundRect(-s * 0.36, -s * 0.94, s * 0.72, s * 0.4, s * 0.1); x.stroke();
  x.lineWidth = s * 0.02; x.beginPath(); x.moveTo(s * 0.36, -s * 0.7); x.lineTo(s * 0.52, -s * 1.12); x.stroke(); circle(x, s * 0.52, -s * 1.12, s * 0.03, C.pink);
  box(x, -s * 0.52, -s * 0.74, s * 1.04, s * 0.74, s * 0.09, C.yellow);
  for (const a of [-0.3, 0.3]) { circle(x, a * s, -s * 0.32, s * (0.185 + b * 0.012), C.ink); circle(x, a * s, -s * 0.32, s * (0.11 + b * 0.03), C.violet); circle(x, a * s, -s * 0.32, s * 0.04, C.white); }
  box(x, -s * 0.2, -s * 0.67, s * 0.4, s * 0.12, s * 0.03, C.ink);
  for (let i = 0; i < 6; i++) { const h = 0.03 + 0.06 * Math.abs(Math.sin(t * 7 + i * 1.3)); x.fillStyle = [C.green, C.cyan, C.pink][i % 3]; x.fillRect((-0.17 + i * 0.06) * s, (-0.565 - h) * s, s * 0.04, h * s); }
  door(x, s, 0, 0.18, 0.34, C.pink);
};

const treehouse: Home = (x, s, t) => {
  const sway = Math.sin(t * 1.4) * 0.012;
  poly(x, "#7a3f10", [[-0.16, 0], [-0.09, -0.5], [0.1, -0.5], [0.17, 0]], s);
  for (const [a, b, r, c] of [[-0.32, -0.74, 0.25, "#23c258"], [0.33, -0.76, 0.26, "#23c258"], [0, -0.98, 0.33, C.green], [-0.2, -0.86, 0.2, C.lime], [0.24, -0.98, 0.17, C.lime]] as const) circle(x, (a + sway) * s, b * s, r * s, c);
  box(x, -s * 0.25, -s * 0.78, s * 0.5, s * 0.34, s * 0.03, C.amber);
  poly(x, "#d8431f", [[-0.33, -0.75], [0, -1.02], [0.33, -0.75]], s);
  box(x, -s * 0.19, -s * 0.68, s * 0.14, s * 0.13, s * 0.03, "#fff3b8"); door(x, s, 0, 0, 0, "#000");
  box(x, s * 0.05, -s * 0.68, s * 0.12, s * 0.24, s * 0.04, "#7a3f10");
  box(x, -s * 0.3, -s * 0.46, s * 0.6, s * 0.05, s * 0.02, "#a65a1c");
  const g = Math.sin(t * 2.4) * 0.35;
  x.save(); x.translate(s * 0.36, -s * 0.6); x.rotate(g); x.strokeStyle = C.white; x.lineWidth = s * 0.014; for (const a of [-0.06, 0.06]) { x.beginPath(); x.moveTo(a * s, 0); x.lineTo(a * s, s * 0.42); x.stroke(); } box(x, -s * 0.09, s * 0.41, s * 0.18, s * 0.035, s * 0.015, C.pink); x.restore();
  x.strokeStyle = C.yellow; x.lineWidth = s * 0.018; x.beginPath(); for (const a of [-0.05, 0.05]) { x.moveTo(a * s, -s * 0.42); x.lineTo(a * s, 0); } for (let i = 1; i < 6; i++) { x.moveTo(-s * 0.05, -i * 0.07 * s); x.lineTo(s * 0.05, -i * 0.07 * s); } x.stroke();
};

const rocket: Home = (x, s, t) => {
  const shake = Math.sin(t * 34) * 0.006;
  for (let i = 0; i < 5; i++) { const k = (t * 0.9 + i / 5) % 1; circle(x, (i % 2 ? 1 : -1) * (0.08 + k * 0.42) * s, -s * 0.04, s * (0.05 + k * 0.07) * (1 - k), C.white); }
  x.save(); x.translate(shake * s, 0);
  poly(x, C.yellow, [[-0.12, -0.14], [0, 0.0 + Math.sin(t * 23) * 0.02], [0.12, -0.14]], s);
  for (const m of [-1, 1]) poly(x, C.pink, [[m * 0.18, -0.46], [m * 0.42, -0.08], [m * 0.42, 0], [m * 0.16, -0.12]], s);
  x.fillStyle = C.white; x.beginPath(); x.moveTo(-s * 0.18, -s * 0.12); x.bezierCurveTo(-s * 0.3, -s * 0.62, -s * 0.2, -s * 1.02, 0, -s * 1.28); x.bezierCurveTo(s * 0.2, -s * 1.02, s * 0.3, -s * 0.62, s * 0.18, -s * 0.12); x.fill();
  x.fillStyle = C.pink; x.beginPath(); x.moveTo(-s * 0.165, -s * 1.02); x.quadraticCurveTo(-s * 0.1, -s * 1.17, 0, -s * 1.28); x.quadraticCurveTo(s * 0.1, -s * 1.17, s * 0.165, -s * 1.02); x.fill();
  circle(x, 0, -s * 0.8, s * 0.115, C.violet); circle(x, 0, -s * 0.8, s * 0.08, C.cyan);
  box(x, -s * 0.09, -s * 0.44, s * 0.18, s * 0.32, s * 0.09, C.violet); circle(x, s * 0.045, -s * 0.28, s * 0.018, C.yellow);
  x.restore();
};

const mushroom: Home = (x, s, t) => {
  const sq = 1 + Math.sin(t * 3) * 0.018;
  x.save(); x.scale(1 / sq, sq);
  x.fillStyle = "#fff3da"; x.beginPath(); x.moveTo(-s * 0.24, -s * 0.5); x.quadraticCurveTo(-s * 0.2, -s * 0.2, -s * 0.3, 0); x.lineTo(s * 0.3, 0); x.quadraticCurveTo(s * 0.2, -s * 0.2, s * 0.24, -s * 0.5); x.fill();
  x.fillStyle = "#e8321f"; x.beginPath(); x.moveTo(-s * 0.54, -s * 0.44); x.bezierCurveTo(-s * 0.52, -s * 1.22, s * 0.52, -s * 1.22, s * 0.54, -s * 0.44); x.quadraticCurveTo(0, -s * 0.34, -s * 0.54, -s * 0.44); x.fill();
  for (const [a, b, r] of [[-0.3, -0.62, 0.08], [0, -0.84, 0.11], [0.32, -0.64, 0.085], [-0.06, -0.55, 0.05], [0.18, -0.95, 0.04]]) circle(x, a * s, b * s, r * s, C.white);
  door(x, s, 0, 0.2, 0.32, C.violet);
  circle(x, -s * 0.17, -s * 0.24, s * 0.045, C.cyan); circle(x, s * 0.17, -s * 0.24, s * 0.045, C.cyan);
  x.restore();
};

const disco: Home = (x, s, t) => {
  for (let i = 0; i < 5; i++) { x.save(); x.translate(0, -s * 0.98); x.rotate(Math.sin(t * 1.3 + i) * 0.3 + (i - 2) * 0.55); x.globalAlpha *= 0.55; poly(x, [C.pink, C.yellow, C.green, C.white, C.amber][i], [[-0.02, 0], [0.02, 0], [0.13, -0.8], [-0.13, -0.8]], s); x.restore(); }
  box(x, -s * 0.46, -s * 0.62, s * 0.92, s * 0.62, s * 0.05, C.violet);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) box(x, (-0.42 + i * 0.142) * s, (-0.57 + j * 0.14) * s, s * 0.12, s * 0.12, s * 0.02, [C.pink, C.yellow, C.cyan, C.green, C.amber][(i * 2 + j * 3 + Math.floor(t * 4)) % 5]);
  door(x, s, 0, 0.26, 0.27, C.ink);
  circle(x, 0, -s * 0.84, s * 0.235, "#dfe7ff");
  x.save(); x.beginPath(); x.arc(0, -s * 0.84, s * 0.235, 0, 7); x.clip();
  for (let i = -4; i < 5; i++) for (let j = -3; j < 4; j++) if ((i + j + Math.floor(t * 5)) % 3 === 0) box(x, (i * 0.062 - 0.026) * s, (-0.84 + j * 0.068 - 0.03) * s, s * 0.052, s * 0.058, s * 0.008, [C.cyan, "#a9b8ff", C.white, C.pink][(i * i + j * 2 + 8) % 4]);
  x.restore();
};

const catHome: Home = (x, s, t) => {
  const wag = Math.sin(t * 2.6) * 0.18;
  x.strokeStyle = C.amber; x.lineWidth = s * 0.1; x.lineCap = "round"; x.beginPath(); x.moveTo(s * 0.38, -s * 0.08); x.quadraticCurveTo(s * 0.66, -s * 0.12, s * (0.56 + wag * 0.3), -s * 0.52); x.stroke();
  for (const m of [-1, 1]) { poly(x, C.amber, [[m * 0.1, -0.84], [m * 0.36, -1.16], [m * 0.43, -0.7]], s); poly(x, C.pink, [[m * 0.2, -0.86], [m * 0.34, -1.04], [m * 0.37, -0.8]], s); }
  box(x, -s * 0.44, -s * 0.9, s * 0.88, s * 0.9, s * 0.26, C.amber);
  const blink = Math.sin(t * 0.9) > 0.985 ? 0.1 : 1;
  for (const m of [-1, 1]) { x.fillStyle = "#fff3b8"; x.beginPath(); x.ellipse(m * s * 0.19, -s * 0.62, s * 0.1, s * 0.1 * blink, 0, 0, 7); x.fill(); if (blink === 1) circle(x, (m * 0.19 + Math.sin(t * 0.7) * 0.03) * s, -s * 0.62, s * 0.052, C.ink);
    x.strokeStyle = C.white; x.lineWidth = s * 0.014; for (const k of [-0.03, 0.03]) { x.beginPath(); x.moveTo(m * s * 0.26, (-0.46 + k) * s); x.lineTo(m * s * 0.5, (-0.47 + k * 2.4) * s); x.stroke(); } }
  poly(x, C.pink, [[-0.045, -0.5], [0.045, -0.5], [0, -0.45]], s);
  door(x, s, 0, 0.27, 0.36, "#7a3f10");
};

export const HOMES: Home[] = [boombox, castle, treehouse, catHome, rocket, mushroom, disco];

/** A price tag shaped sign on a post, for the ads on gray lawns. */
export function adSign(x: X, s: number, fall: number) {
  x.save(); x.rotate(fall * 1.5);
  x.fillStyle = "#7a7a88"; x.fillRect(-s * 0.015, -s * 0.26, s * 0.03, s * 0.26);
  box(x, -s * 0.13, -s * 0.44, s * 0.26, s * 0.19, s * 0.02, "#f0f0f4"); text(x, "AD", 0, -s * 0.34, s * 0.125, "#6d6d7a");
  x.restore();
}
