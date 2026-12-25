import { C, circle } from "@/components/scene/draw";

/* The drawn donors, organizers, and neighbors in Agora's scenes. None of them is a real person. */

type X = CanvasRenderingContext2D;

export const AGORA = "#ed4c18";
const INK = C.ink;

export interface Look {
  skin: string;
  hair: "short" | "afro" | "long" | "scarf" | "bun" | "cap" | "bald" | "braids";
  /** Hair, scarf, or cap. */
  top: string;
  shirt: string;
  legs: string;
}

export const CAST: Look[] = [
  { skin: "#8a5a3c", hair: "afro", top: "#120a1f", shirt: C.yellow, legs: "#3b2164" },
  { skin: "#f0c09a", hair: "long", top: "#a8461c", shirt: C.cyan, legs: INK },
  { skin: "#c98a5e", hair: "scarf", top: C.pink, shirt: C.violet, legs: "#3b2164" },
  { skin: "#6d4128", hair: "short", top: "#120a1f", shirt: C.white, legs: C.blue },
  { skin: "#e8a87c", hair: "cap", top: C.blue, shirt: C.amber, legs: INK },
  { skin: "#a86d45", hair: "bun", top: "#2a1220", shirt: C.green, legs: C.violet },
  { skin: "#f3cfae", hair: "bald", top: "#ffffff", shirt: C.blue, legs: INK },
  { skin: "#7a4a2f", hair: "braids", top: "#120a1f", shirt: C.pink, legs: "#3b2164" },
  { skin: "#d9a074", hair: "scarf", top: C.yellow, shirt: C.blue, legs: INK },
  { skin: "#b97b52", hair: "short", top: "#2a1220", shirt: C.lime, legs: "#3b2164" },
];

/** A head, `r` wide from the middle, looking `look` (-1 left, 1 right). */
export function head(x: X, cx: number, cy: number, r: number, p: Look, look = 0, joy = 1) {
  x.fillStyle = p.top;
  if (p.hair === "afro") circle(x, cx, cy - r * 0.32, r * 1.36, p.top);
  if (p.hair === "long") for (const s of [-1, 1]) { x.beginPath(); x.roundRect(cx + s * r * 0.86 - r * 0.34, cy - r * 0.6, r * 0.68, r * 1.95, r * 0.34); x.fill(); }
  if (p.hair === "scarf") { x.beginPath(); x.ellipse(cx, cy + r * 0.12, r * 1.26, r * 1.4, 0, 0, 7); x.fill(); }
  if (p.hair === "bun") circle(x, cx, cy - r * 1.28, r * 0.5, p.top);
  if (p.hair === "braids") for (const s of [-1, 1]) { x.beginPath(); x.roundRect(cx + s * r * 1.02 - r * 0.24, cy - r * 0.4, r * 0.48, r * 1.9, r * 0.24); x.fill(); }
  circle(x, cx, cy, r, p.skin);
  x.fillStyle = p.top;
  if (p.hair === "scarf") { x.beginPath(); x.arc(cx, cy, r * 1.05, Math.PI * 1.12, Math.PI * 1.88); x.closePath(); x.fill(); }
  else if (p.hair === "cap") { x.beginPath(); x.arc(cx, cy - r * 0.16, r * 1.06, Math.PI, 0); x.closePath(); x.fill(); x.beginPath(); x.roundRect(look < 0 ? cx - r * 1.65 : cx, cy - r * 0.36, r * 1.65, r * 0.3, r * 0.15); x.fill(); }
  else if (p.hair !== "bald") { x.beginPath(); x.arc(cx, cy - r * 0.06, r * 1.06, Math.PI * 1.02, Math.PI * 1.98); x.quadraticCurveTo(cx + r * 0.1, cy - r * 0.92, cx - r * 1.04, cy - r * 0.08); x.fill(); }
  const ex = cx + look * r * 0.26;
  circle(x, ex - r * 0.34, cy + r * 0.06, r * 0.125, INK);
  circle(x, ex + r * 0.34, cy + r * 0.06, r * 0.125, INK);
  // a smile, wider with joy
  x.fillStyle = x.strokeStyle = INK;
  if (joy > 0.6) { x.beginPath(); x.arc(ex, cy + r * 0.3, r * 0.36, 0, Math.PI); x.closePath(); x.fill(); }
  else { x.lineWidth = r * 0.13; x.lineCap = "round"; x.beginPath(); if (joy > 0) x.arc(ex, cy + r * 0.22, r * 0.34, 0.5, Math.PI - 0.5); else { x.moveTo(ex - r * 0.24, cy + r * 0.5); x.lineTo(ex + r * 0.24, cy + r * 0.5); } x.stroke(); }
}

/** A round portrait, like a profile picture. */
export function badge(x: X, cx: number, cy: number, r: number, p: Look, bg: string, look = 0, joy = 1) {
  circle(x, cx, cy, r * 1.16, C.white);
  circle(x, cx, cy, r, bg);
  x.save();
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip();
  x.fillStyle = p.shirt;
  x.beginPath(); x.ellipse(cx, cy + r * 1.08, r * 0.82, r * 0.62, 0, 0, 7); x.fill();
  head(x, cx, cy + r * 0.02, r * 0.47, p, look, joy);
  x.restore();
}

export interface Pose {
  /** Legs swing with this, in radians. Leave out to stand still. */
  stride?: number;
  /** Hands, from the shoulders, in body units. Defaults to hanging down. */
  left?: [number, number];
  right?: [number, number];
  look?: number;
  joy?: number;
}

/** A whole person standing at (px, py), `s` units tall in all. */
export function figure(x: X, px: number, py: number, s: number, p: Look, { stride, left, right, look = 0, joy = 1 }: Pose = {}) {
  const k = s / 3.1, w = stride === undefined ? 0 : Math.sin(stride) * 0.42;
  const line = (pts: Array<[number, number]>, lw: number, col: string) => {
    x.strokeStyle = col; x.lineWidth = lw * k; x.lineCap = x.lineJoin = "round"; x.beginPath();
    pts.forEach(([a, b], i) => (i ? x.lineTo(px + a * k, py + b * k) : x.moveTo(px + a * k, py + b * k)));
    x.stroke();
  };
  const lift = stride === undefined ? 0 : Math.abs(Math.cos(stride)) * 0.05, hip = -1.02 - lift, sh = -1.82 - lift;
  for (const [side, sw] of [[-1, w], [1, -w]] as const) line([[side * 0.13, hip], [side * 0.15 + sw * 0.6, hip / 2], [side * 0.17 + sw, -0.12 - Math.max(0, stride === undefined ? 0 : Math.cos(stride) * side) * 0.16]], 0.3, p.legs);
  const l = left ?? [-0.52 - w * 0.5, 0.72], r = right ?? [0.52 + w * 0.5, 0.72];
  const arm = (side: number, [ax, ay]: [number, number]) => {
    // the elbow bends outward
    const mx = side * 0.3 + (ax - side * 0.3) * 0.5 + side * 0.12, my = ay * 0.5 + 0.04;
    line([[side * 0.3, sh + 0.06], [mx, sh + my], [ax, sh + ay]], 0.22, p.shirt);
    circle(x, px + ax * k, py + (sh + ay) * k, 0.14 * k, p.skin);
  };
  arm(-1, l);
  if (p.hair === "scarf") { x.fillStyle = p.shirt; x.beginPath(); x.moveTo(px - 0.3 * k, py + sh * k); x.lineTo(px + 0.3 * k, py + sh * k); x.lineTo(px + 0.5 * k, py - 0.5 * k); x.lineTo(px - 0.5 * k, py - 0.5 * k); x.fill(); }
  line([[0, sh + 0.14], [0, hip - 0.04]], 0.74, p.shirt);
  arm(1, r);
  head(x, px, py + (sh - 0.62) * k, 0.4 * k, p, look, joy);
}

/** A heart centred on (cx, cy). */
export function heart(x: X, cx: number, cy: number, s: number, fill: string) {
  x.fillStyle = fill;
  x.beginPath();
  x.moveTo(cx, cy + s * 0.78);
  x.bezierCurveTo(cx - s * 1.5, cy - s * 0.2, cx - s * 0.7, cy - s * 1.12, cx, cy - s * 0.36);
  x.bezierCurveTo(cx + s * 0.7, cy - s * 1.12, cx + s * 1.5, cy - s * 0.2, cx, cy + s * 0.78);
  x.fill();
}

/** A gift of light: a yellow coin with a heart, and a white rim. */
export function gift(x: X, cx: number, cy: number, r: number) {
  circle(x, cx, cy, r * 1.22, C.white);
  circle(x, cx, cy, r, C.yellow);
  heart(x, cx, cy + r * 0.02, r * 0.5, AGORA);
}

/** Words in a rounded label, centred on (cx, cy). Pass the canvas width as `w` to keep the label inside. */
export function tag(x: X, s: string, cx: number, cy: number, f: number, bg: string, fg: string, w?: number) {
  x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
  const tw = x.measureText(s).width + f * 1.3, l = w === undefined ? cx : Math.min(Math.max(cx, tw / 2 + 6), w - tw / 2 - 6);
  x.fillStyle = bg;
  x.beginPath(); x.roundRect(l - tw / 2, cy - f * 0.86, tw, f * 1.72, f * 0.86); x.fill();
  x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, l, cy + f * 0.06);
  return tw;
}

/** A point along a curve with one bend. */
export const curve = (a: number, b: number, c: number, t: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
