import { box, C, circle, text } from "@/components/scene/draw";

/* The public square on the About and Get Involved pages: its neighbors, its soapboxes, and the Warden who wants quiet. Nobody here is a real person. */

type X = CanvasRenderingContext2D;
type P = readonly [number, number];

export const WOOD = "#d98838", GRAIN = "#a85c1e", LIGHT_WOOD = "#f0ab5c", LEAF = "#7ec22f", DEEP_LEAF = "#58a02a";

type Hair = "short" | "bob" | "curls" | "bun" | "scarf" | "turban" | "cap" | "bald" | "braid" | "mohawk" | "sunhat" | "gray";

export interface Look {
  skin: string;
  hair: Hair;
  /** Hair, scarf, or hat. */
  top: string;
  wear: string;
  legs: string;
  cut?: "tee" | "dress" | "coat" | "overalls";
  /** Second color: straps, buttons, a hat band. */
  trim?: string;
  glasses?: boolean;
  beard?: string;
  /** Uses a wheelchair. */
  wheels?: boolean;
  size?: number;
}

const DARK = "#1a0f24", BROWN = "#4a2814", NIGHT = "#3b2164";

/** The first neighbor carries the soapbox. */
export const FOLKS: Look[] = [
  { skin: "#c58455", hair: "braid", top: DARK, wear: C.pink, legs: NIGHT, cut: "coat", trim: C.white },
  { skin: "#f3c7a2", hair: "gray", top: "#ece7f5", wear: C.blue, legs: C.ink, cut: "tee", glasses: true },
  { skin: "#7a4a2f", hair: "curls", top: DARK, wear: C.green, legs: C.violet, cut: "dress" },
  { skin: "#e6ac7e", hair: "short", top: BROWN, wear: C.white, legs: C.blue, cut: "overalls", trim: C.blue, beard: BROWN },
  { skin: "#d79c6e", hair: "scarf", top: C.cyan, wear: C.violet, legs: C.ink, cut: "dress" },
  { skin: "#5f3a24", hair: "short", top: DARK, wear: C.amber, legs: NIGHT, cut: "tee", wheels: true },
  { skin: "#f6d2b3", hair: "mohawk", top: C.pink, wear: C.ink, legs: C.violet, cut: "tee" },
  { skin: "#b87746", hair: "turban", top: C.blue, wear: C.white, legs: C.ink, cut: "coat", trim: C.amber, beard: DARK },
  { skin: "#e9b48c", hair: "sunhat", top: C.white, wear: C.lime, legs: C.white, cut: "dress", trim: C.pink },
  { skin: "#8d5a38", hair: "bald", top: DARK, wear: C.cyan, legs: C.ink, cut: "overalls", trim: C.violet, glasses: true },
  { skin: "#f0bf98", hair: "bob", top: "#c2491d", wear: C.violet, legs: C.ink, cut: "tee", size: 0.78 },
  { skin: "#a4683f", hair: "cap", top: C.green, wear: C.pink, legs: C.blue, cut: "tee", size: 0.74 },
  { skin: "#c98c60", hair: "bun", top: BROWN, wear: C.blue, legs: NIGHT, cut: "dress", glasses: true },
  { skin: "#6b4229", hair: "braid", top: DARK, wear: C.lime, legs: C.ink, cut: "coat", trim: C.ink },
];

export type Mood = "smile" | "cheer" | "talk" | "worry" | "bored" | "strain";

export interface Pose {
  /** Where each hand is, in units from the feet. Left out, the arm hangs. */
  l?: P;
  r?: P;
  /** Both arms up, from 0 to 1. */
  up?: number;
  mood?: Mood;
  lean?: number;
  /** Legs swing while walking. */
  step?: number;
  /** Which way the eyes point, from -1 to 1. */
  look?: number;
  flip?: boolean;
}

/** A neighbor, 26 units tall, with the feet at (px, py). `s` is the size of a unit. */
export function person(x: X, px: number, py: number, s: number, k: Look, { l, r, up = 0, mood = "smile", lean = 0, step, look = 0, flip = false }: Pose = {}) {
  const z = s * (k.size ?? 1);
  x.save();
  x.translate(px, py);
  x.scale(flip ? -z : z, z);
  x.lineCap = x.lineJoin = "round";
  const eyes = flip ? -look : look;
  const limb = (pts: P[], w: number, c: string) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); };
  const swing = step === undefined ? 0 : Math.sin(step), kick = step === undefined ? 0 : Math.cos(step);

  let hip = -8;
  if (k.wheels) {
    hip = -7.4;
    box(x, -5.6, -13.4, 2, 9.4, 1, C.ink);
    limb([[0, -7.6], [5.2, -7.2], [5.8, -2]], 2.7, k.legs);
    box(x, 4.4, -1.8, 4.2, 1.7, 0.8, C.ink);
  } else {
    const foot = (side: number, dir: number) => {
      const fx = side * 1.8 + swing * dir * 3, fy = -1.1 - Math.max(0, kick * dir) * 1.9;
      limb([[side * 1.7, hip], [side * 1.75 + swing * dir * 1.6, (hip + fy) / 2 - Math.abs(swing) * 0.3], [fx, fy]], 2.6, k.legs);
      box(x, fx - 1.6 + (step === undefined ? side * 0.35 : 0.5), fy - 0.6, 3.6, 1.8, 0.9, C.ink);
    };
    foot(-1, -1); foot(1, 1);
  }

  x.translate(0, hip); x.rotate(lean); x.translate(0, -hip);
  const hem = k.cut === "dress" ? hip + 2.6 : k.cut === "coat" ? hip + 1.8 : hip + 0.8, wide = k.cut === "dress" ? 5.4 : k.cut === "coat" ? 4.7 : 4.1;
  if (k.hair === "bob") box(x, -5, -24.4, 10, 9.6, 4, k.top);
  if (k.hair === "scarf") { x.fillStyle = k.top; x.beginPath(); x.ellipse(0, -20.2, 5.6, 6.3, 0, 0, 7); x.fill(); }

  // the arm behind
  const hang = (side: number): P => { const a = 0.32 + up * 2.45 + (step === undefined ? 0 : swing * side * 0.55); return [side * 3.4 + Math.sin(a) * side * 6.8, -15.4 + Math.cos(a) * 6.8]; };
  const arm = (side: number, to: P) => {
    const sx = side * 3.3, sy = -15.3, dx = to[0] - sx, dy = to[1] - sy, d = Math.hypot(dx, dy) || 1, bend = Math.sqrt(Math.max(0, 13 - (d * d) / 4)) * (dy < 1 ? 0.55 : 0.75);
    const ex = (sx + to[0]) / 2 + (dy / d) * bend * side * (dy > 0 ? 1 : -1), ey = (sy + to[1]) / 2 + Math.abs(dx / d) * bend * 0.8;
    x.strokeStyle = k.wear; x.lineWidth = 2.5; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(ex, ey, to[0], to[1]); x.stroke();
    circle(x, to[0], to[1], 1.45, k.skin);
  };
  const left = l ?? hang(-1), right = r ?? hang(1);
  if (!l || l[1] > -12) arm(-1, left);
  if (!r || r[1] > -12) arm(1, right);

  // body
  x.fillStyle = k.wear;
  x.beginPath(); x.moveTo(-2.4, -17.6); x.lineTo(2.4, -17.6); x.quadraticCurveTo(4.5, -17.2, 4.4, -14); x.lineTo(wide, hem - 0.8); x.quadraticCurveTo(wide, hem, wide - 1, hem); x.lineTo(-wide + 1, hem); x.quadraticCurveTo(-wide, hem, -wide, hem - 0.8); x.lineTo(-4.4, -14); x.quadraticCurveTo(-4.5, -17.2, -2.4, -17.6); x.fill();
  if (k.cut === "coat") { limb([[0, -15.6], [0, hem - 0.6]], 0.55, k.trim ?? C.white); for (const b of [-13.6, -11, -8.4]) circle(x, 1.3, b, 0.5, k.trim ?? C.white); }
  if (k.cut === "overalls") { box(x, -3, -13.2, 6, hem + 13.2, 1, k.trim ?? C.blue); limb([[-2.3, -13], [-2.6, -16.8]], 1, k.trim ?? C.blue); limb([[2.3, -13], [2.6, -16.8]], 1, k.trim ?? C.blue); }
  if (k.wheels) { x.strokeStyle = C.ink; x.lineWidth = 1.1; x.beginPath(); x.arc(-1, -4.8, 4.5, 0, 7); x.stroke(); x.lineWidth = 0.4; const turn = step ?? 0; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-1 + Math.cos(turn + i * 0.785) * 4.3, -4.8 + Math.sin(turn + i * 0.785) * 4.3); x.lineTo(-1 - Math.cos(turn + i * 0.785) * 4.3, -4.8 - Math.sin(turn + i * 0.785) * 4.3); x.stroke(); } circle(x, -1, -4.8, 0.9, C.ink); circle(x, 5, -1, 1.1, C.ink); }

  // head
  x.save();
  x.translate(eyes * 0.35, mood === "bored" ? 0.5 : 0);
  if (k.hair === "curls") for (const [a, b, q] of [[-3.7, -22.4, 3], [3.7, -22.4, 3], [0, -25.2, 3.5], [-2.8, -24.6, 2.9], [2.8, -24.6, 2.9]]) circle(x, a, b, q, k.top);
  if (k.hair === "bun") circle(x, 0, -26.6, 2.1, k.top);
  if (k.hair === "braid") { circle(x, -4.2, -17.4, 1.5, k.top); circle(x, -4.6, -15, 1.25, k.top); circle(x, -4.7, -13, 0.95, k.top); }
  if (k.hair === "mohawk") for (let i = 0; i < 5; i++) { x.fillStyle = k.top; x.beginPath(); x.moveTo(-2.7 + i * 1.1, -24.4); x.lineTo(-1.9 + i * 1.05, -28 - (2 - Math.abs(i - 2)) * 0.7); x.lineTo(-0.8 + i * 1.1, -24.4); x.fill(); }
  circle(x, 0, -21, 4.5, k.skin);
  for (const e of [-1, 1]) if (k.hair !== "scarf") circle(x, e * 4.4 - eyes * 0.4, -20.7, 0.95, k.skin);
  if (k.beard) { x.fillStyle = k.beard; x.beginPath(); x.arc(0, -20.6, 4.5, 0.12, Math.PI - 0.12); x.quadraticCurveTo(-2.6, -19.4, 0, -19.5); x.quadraticCurveTo(2.6, -19.4, 4.4, -20.1); x.fill(); }
  x.fillStyle = k.top;
  if (["short", "bob", "bun", "braid", "gray"].includes(k.hair)) { x.beginPath(); x.arc(0, -21.2, 4.75, Math.PI * 0.99, Math.PI * 2.01); x.quadraticCurveTo(1.8, -23.9, -1.2, -23.6); x.quadraticCurveTo(-3.6, -23.2, -4.75, -21); x.fill(); }
  if (k.hair === "gray") for (const e of [-1, 1]) circle(x, e * 4.3, -21.6, 1.5, k.top);
  if (k.hair === "scarf") { x.beginPath(); x.arc(0, -20.7, 4.75, Math.PI * 1.14, Math.PI * 1.86); x.quadraticCurveTo(0, -23, -4, -22.7); x.fill(); x.fillStyle = k.top; x.beginPath(); x.moveTo(-4.2, -18); x.quadraticCurveTo(0, -14.8, 4.2, -18); x.lineTo(3.4, -15.2); x.quadraticCurveTo(0, -13.6, -3.4, -15.2); x.fill(); }
  if (k.hair === "turban") { x.beginPath(); x.ellipse(0, -24, 5.2, 3.4, 0, 0, 7); x.fill(); x.strokeStyle = C.white; x.lineWidth = 0.4; x.beginPath(); x.moveTo(-4.6, -23.2); x.quadraticCurveTo(0, -27, 4.7, -24.6); x.moveTo(-4.8, -24.6); x.quadraticCurveTo(0, -23, 4.4, -22.6); x.stroke(); }
  if (k.hair === "cap") { x.beginPath(); x.arc(0, -21.8, 4.7, Math.PI, 0); x.fill(); box(x, eyes < 0 ? -7.8 : 0, -22.6, 7.8, 1.5, 0.75, k.top); }
  if (k.hair === "sunhat") { x.beginPath(); x.ellipse(0, -23.2, 7.8, 1.5, 0, 0, 7); x.fill(); x.beginPath(); x.arc(0, -23.4, 4.2, Math.PI, 0); x.fill(); box(x, -4.2, -24.8, 8.4, 1.4, 0, k.trim ?? C.pink); }
  // face
  const ex = eyes * 1.05, ey = -20.9;
  if (mood === "strain" || mood === "cheer") for (const e of [-1, 1]) { x.strokeStyle = C.ink; x.lineWidth = 0.7; x.beginPath(); if (mood === "cheer") x.arc(ex + e * 1.65, ey + 0.35, 0.85, Math.PI * 1.1, Math.PI * 1.9); else { x.moveTo(ex + e * 2.3, ey - 0.7); x.lineTo(ex + e * 1.1, ey); x.lineTo(ex + e * 2.3, ey + 0.6); } x.stroke(); }
  else for (const e of [-1, 1]) { circle(x, ex + e * 1.65, ey, 0.72, C.ink); if (mood === "bored") { x.fillStyle = k.skin; x.fillRect(ex + e * 1.65 - 0.9, ey - 0.9, 1.8, 0.85); } }
  if (k.glasses) { x.strokeStyle = C.ink; x.lineWidth = 0.45; for (const e of [-1, 1]) { x.beginPath(); x.arc(ex + e * 1.75, ey, 1.45, 0, 7); x.stroke(); } }
  x.strokeStyle = x.fillStyle = C.ink; x.lineWidth = 0.65; x.beginPath();
  if (mood === "smile") { x.arc(ex, -19.4, 1.3, 0.3, Math.PI - 0.3); x.stroke(); }
  else if (mood === "bored") { x.moveTo(ex - 1, -18.6); x.lineTo(ex + 1, -18.6); x.stroke(); }
  else if (mood === "worry") { x.ellipse(ex, -18.4, 0.75, 0.9, 0, 0, 7); x.fill(); }
  else if (mood === "strain") { box(x, ex - 1.5, -19.2, 3, 1.3, 0.4, C.white); x.strokeStyle = C.ink; x.lineWidth = 0.35; x.beginPath(); x.roundRect(ex - 1.5, -19.2, 3, 1.3, 0.4); x.moveTo(ex, -19.2); x.lineTo(ex, -17.9); x.stroke(); }
  else { x.arc(ex, -19.3, mood === "cheer" ? 1.75 : 1.25, 0, Math.PI); x.closePath(); x.fill(); }
  x.restore();

  // raised arms go in front of the hair
  if (l && l[1] <= -12) arm(-1, left);
  if (r && r[1] <= -12) arm(1, right);
  x.restore();
}

/** Someone in a gray suit with a padlock for a head. Same size and feet as `person`. */
export function warden(x: X, px: number, py: number, s: number, { l, r, up = 0, mood = "smile", lean = 0, step, look = 0, flip = false }: Pose = {}) {
  x.save();
  x.translate(px, py);
  x.scale(flip ? -s : s, s);
  x.lineCap = x.lineJoin = "round";
  const eyes = flip ? -look : look, swing = step === undefined ? 0 : Math.sin(step), kick = step === undefined ? 0 : Math.cos(step), suit = C.ink, steel = "#a9a3bd", dark = "#7b7394";
  for (const e of [-1, 1]) {
    const fx = e * 1.7 + swing * e * 3, fy = -1.1 - Math.max(0, kick * e) * 2.4;
    x.strokeStyle = suit; x.lineWidth = 2.7; x.beginPath(); x.moveTo(e * 1.7, -9); x.lineTo(fx, fy); x.stroke();
    box(x, fx - 1.4 + 0.5, fy - 0.6, 4, 1.8, 0.9, dark);
  }
  x.translate(0, -8); x.rotate(lean); x.translate(0, 8);
  const arm = (side: number, to: P) => { const sx = side * 3.9, sy = -16.2; x.strokeStyle = suit; x.lineWidth = 2.8; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo((sx + to[0]) / 2 + side * 1.6, (sy + to[1]) / 2 + 1.4, to[0], to[1]); x.stroke(); circle(x, to[0], to[1], 1.55, C.white); };
  const hang = (side: number): P => { const a = 0.25 + up * 2.5; return [side * 3.9 + Math.sin(a) * side * 7, -16.2 + Math.cos(a) * 7]; };
  if (!l || l[1] > -12) arm(-1, l ?? hang(-1));
  if (!r || r[1] > -12) arm(1, r ?? hang(1));
  box(x, -5, -18.6, 10, 12, 2.4, suit);
  x.fillStyle = C.white; x.beginPath(); x.moveTo(-2.2, -18.6); x.lineTo(2.2, -18.6); x.lineTo(0, -12.8); x.fill();
  x.fillStyle = C.pink; x.beginPath(); x.moveTo(-0.9, -18.6); x.lineTo(0.9, -18.6); x.lineTo(1.1, -12.6); x.lineTo(0, -10.8); x.lineTo(-1.1, -12.6); x.fill();
  // the padlock
  x.strokeStyle = dark; x.lineWidth = 2; x.beginPath(); x.moveTo(-3, -27); x.lineTo(-3, -29.4); x.arc(0, -29.4, 3, Math.PI, 0); x.lineTo(3, -27); x.stroke();
  box(x, -5.4, -28, 10.8, 9.4, 2.2, steel); box(x, -5.4, -20.8, 10.8, 2.2, 1.1, dark);
  const ex = eyes * 1.4, wide = mood === "worry" ? 1.75 : 1.45;
  for (const e of [-1, 1]) { circle(x, ex + e * 2.1, -24.9, wide, C.white); circle(x, ex + e * 2.1 + eyes * 0.5, -24.8, mood === "worry" ? 0.6 : 0.75, C.ink); }
  x.strokeStyle = C.ink; x.lineWidth = 0.9;
  if (mood !== "worry") for (const e of [-1, 1]) { x.beginPath(); x.moveTo(ex + e * 3.5, -27.1); x.lineTo(ex + e * 0.9, -26.2); x.stroke(); }
  circle(x, ex, -22, mood === "worry" ? 1 : 0.8, C.ink); if (mood === "worry") box(x, ex - 0.45, -22, 0.9, 2.2, 0.4, C.ink); else { x.beginPath(); x.moveTo(ex - 1.5, -21.7); x.lineTo(ex + 1.6, -22.3); x.stroke(); }
  if (r && r[1] <= -12) arm(1, r);
  if (l && l[1] <= -12) arm(-1, l);
  x.restore();
}

/** Soapbox's mark: four dots, joined. */
export function mark(x: X, cx: number, cy: number, r: number, fill: string) {
  x.save(); x.translate(cx, cy); x.scale(r / 47.5, r / 47.5); x.translate(-47.5, -47.5);
  x.strokeStyle = fill; x.lineWidth = 11; x.lineJoin = "round";
  x.beginPath(); x.moveTo(75.5, 19.4); x.lineTo(26.3, 26); x.lineTo(19.5, 75.6); x.lineTo(71.2, 68.5); x.closePath(); x.stroke();
  circle(x, 75.5, 19.4, 19.4, fill); circle(x, 26.3, 26, 15, fill); circle(x, 19.5, 75.6, 19.4, fill); circle(x, 71.2, 68.5, 15, fill);
  x.restore();
}

/** A wooden soapbox. (cx, base) is the middle of its bottom edge. `paint` colors the slats. */
export function crate(x: X, cx: number, base: number, w: number, h: number, { paint = WOOD, edge = GRAIN, logo = true }: { paint?: string; edge?: string; logo?: boolean } = {}) {
  const l = cx - w / 2, t = base - h, r = Math.min(w, h) * 0.07;
  box(x, l, t, w, h, r, edge);
  const n = 3, gap = h * 0.04, slat = (h - gap * (n + 1)) / n;
  for (let i = 0; i < n; i++) box(x, l + gap, t + gap + i * (slat + gap), w - gap * 2, slat, r * 0.6, paint);
  const post = w * 0.11;
  for (const p of [l + gap, l + w - gap - post]) { box(x, p, t + gap, post, h - gap * 2, r * 0.6, paint); x.strokeStyle = edge; x.lineWidth = gap * 0.7; x.strokeRect(p + (p > cx ? 0 : post), t + gap, 0, h - gap * 2); for (let i = 0; i < n; i++) circle(x, p + post / 2, t + gap + i * (slat + gap) + slat / 2, Math.min(post, slat) * 0.11, edge); }
  if (logo) { const q = Math.min(h * 0.36, w * 0.24); circle(x, cx, t + h / 2, q, C.white); mark(x, cx, t + h / 2, q * 0.62, C.blue); }
}

export type Said = string | "@heart" | "@note" | "@star" | "@spark";

function icon(x: X, name: string, cx: number, cy: number, r: number, fill: string) {
  x.save(); x.translate(cx, cy); x.scale(r / 10, r / 10); x.fillStyle = x.strokeStyle = fill; x.lineCap = x.lineJoin = "round";
  if (name === "@heart") { x.beginPath(); x.moveTo(0, 8.5); x.bezierCurveTo(-15, -2, -7, -12, 0, -4.4); x.bezierCurveTo(7, -12, 15, -2, 0, 8.5); x.fill(); }
  else if (name === "@note") { x.lineWidth = 2.4; x.beginPath(); x.moveTo(-3.6, 6); x.lineTo(-3.6, -7); x.lineTo(6.4, -9); x.lineTo(6.4, 4); x.stroke(); circle(x, -6, 6, 3.3, fill); circle(x, 4, 4, 3.3, fill); }
  else if (name === "@spark") { x.lineWidth = 2.6; for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3 + 0.5; x.beginPath(); x.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); x.lineTo(-Math.cos(a) * 8, -Math.sin(a) * 8); x.stroke(); } }
  else { x.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, d = i % 2 ? 4.2 : 9.5; x.lineTo(Math.cos(a) * d, Math.sin(a) * d); } x.fill(); }
  x.restore();
}

const FONT = '"Outfit Variable", Outfit, sans-serif';

/** Breaks a line of speech so no row is wider than `max`. */
export function wrap(x: X, s: string, size: number, max: number): string[] {
  x.font = `800 ${size}px ${FONT}`;
  const rows: string[] = [];
  let row = "";
  for (const word of s.split(/\s+/)) {
    let w = word;
    while (x.measureText(w).width > max && w.length > 1) { let n = w.length - 1; while (n > 1 && x.measureText(w.slice(0, n)).width > max) n--; if (row) rows.push(row); row = ""; rows.push(w.slice(0, n)); w = w.slice(n); }
    const next = row ? `${row} ${w}` : w;
    if (row && x.measureText(next).width > max) { rows.push(row); row = w; } else row = next;
  }
  if (row) rows.push(row);
  return rows;
}

/** What somebody says, in a bubble whose tail points down to (px, py). It stays between `lo` and `hi`. */
export function say(x: X, s: Said | string[], px: number, py: number, size: number, { fill = C.white, ink = C.ink, grow = 1, lo = 0, hi = 1e5 }: { fill?: string; ink?: string; grow?: number; lo?: number; hi?: number } = {}) {
  if (grow <= 0) return;
  x.save(); x.translate(px, py); x.scale(grow, grow);
  const pic = typeof s === "string" && s[0] === "@", rows = Array.isArray(s) ? s : [s];
  x.font = `800 ${size}px ${FONT}`;
  const w = pic ? size * 2 : Math.max(...rows.map((r) => x.measureText(r).width)) + size * 1.5, h = pic ? size * 1.95 : size * (0.85 + rows.length * 1.12), tail = size * 0.62;
  const l = Math.min(Math.max(-w / 2, lo - px), hi - px - w);
  box(x, l, -h - tail, w, h, Math.min(h * 0.45, size * 0.95), fill);
  x.beginPath(); x.moveTo(-size * 0.42, -tail - 1); x.lineTo(size * 0.42, -tail - 1); x.lineTo(0, 0); x.fill();
  if (pic) icon(x, rows[0], l + w / 2, -h / 2 - tail, size * 0.6, ink);
  else rows.forEach((r, i) => text(x, r, l + w / 2, -h - tail + size * (0.99 + i * 1.12), size, ink));
  x.restore();
}

/** A round tree. */
export function tree(x: X, px: number, py: number, s: number, sway = 0, fill = LEAF, dark = DEEP_LEAF) {
  box(x, px - s * 0.9, py - s * 13, s * 1.8, s * 13, s * 0.6, GRAIN);
  circle(x, px + sway, py - s * 19, s * 9, dark); circle(x, px - s * 5 + sway, py - s * 14.5, s * 6, dark); circle(x, px + s * 5 + sway, py - s * 14.5, s * 6, dark);
  circle(x, px - s * 1.4 + sway, py - s * 20.4, s * 7, fill); circle(x, px - s * 5.6 + sway, py - s * 15.6, s * 4.4, fill); circle(x, px + s * 4 + sway, py - s * 15.8, s * 4.4, fill);
}

/** A string of flags, sagging between two points. */
export function bunting(x: X, a: P, b: P, sag: number, size: number, t: number, colors: string[], shown = 1) {
  const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (size * 1.5)));
  const at = (q: number) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + Math.sin(q * Math.PI) * sag] as const;
  x.strokeStyle = C.ink; x.lineWidth = size * 0.11; x.beginPath();
  for (let i = 0; i <= 24; i++) { const q = (i / 24) * shown; if (i) x.lineTo(...at(q)); else x.moveTo(...at(q)); }
  x.stroke();
  for (let i = 0; i < n; i++) {
    const q = (i + 0.5) / n;
    if (q > shown) break;
    const [fx, fy] = at(q), sway = Math.sin(t * 3 + i * 0.9) * size * 0.14;
    x.fillStyle = colors[i % colors.length]; x.beginPath(); x.moveTo(fx - size * 0.52, fy); x.lineTo(fx + size * 0.52, fy); x.lineTo(fx + sway, fy + size * 1.15); x.fill();
  }
}

export function lamp(x: X, px: number, py: number, s: number) {
  box(x, px - s * 0.7, py - s * 42, s * 1.4, s * 42, s * 0.7, C.ink); box(x, px - s * 2.4, py - s * 2, s * 4.8, s * 2, s * 0.8, C.ink);
  circle(x, px, py - s * 44, s * 3.4, C.white); box(x, px - s * 2.6, py - s * 48.6, s * 5.2, s * 1.7, s * 0.8, C.ink);
}

/** A soap bubble. */
export function suds(x: X, cx: number, cy: number, r: number, alpha = 1) {
  x.save(); x.globalAlpha *= alpha;
  x.fillStyle = "rgba(255,255,255,0.42)"; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.strokeStyle = C.white; x.lineWidth = Math.max(1, r * 0.12); x.stroke();
  x.lineCap = "round"; x.lineWidth = Math.max(1, r * 0.16); x.beginPath(); x.arc(cx, cy, r * 0.66, Math.PI * 1.1, Math.PI * 1.45); x.stroke();
  x.restore();
}

/** A pigeon, about five units long, minding its own business. */
export function pigeon(x: X, px: number, py: number, s: number, t: number, { fly = 0, flip = false }: { fly?: number; flip?: boolean } = {}) {
  x.save(); x.translate(px, py); x.scale(flip ? -s : s, s);
  const peck = fly ? 0 : Math.max(0, Math.sin(t * 3)) * 0.9, gray = "#8f88a8";
  if (!fly) { x.strokeStyle = C.pink; x.lineWidth = 0.4; x.beginPath(); x.moveTo(-0.3, -1.4); x.lineTo(-0.3, 0); x.moveTo(0.6, -1.4); x.lineTo(0.6, 0); x.stroke(); }
  x.fillStyle = gray; x.beginPath(); x.ellipse(0, -2.6, 2.6, 1.6, -0.25, 0, 7); x.fill(); x.beginPath(); x.moveTo(-1.8, -2.6); x.lineTo(-4.4, -1.8); x.lineTo(-1.6, -1.6); x.fill();
  circle(x, 2.2 + peck * 0.5, -4.2 + peck * 2.4, 1.15, gray); circle(x, 2.5 + peck * 0.5, -4.4 + peck * 2.4, 0.25, C.ink);
  x.fillStyle = C.amber; x.beginPath(); x.moveTo(3.2 + peck * 0.5, -4.4 + peck * 2.4); x.lineTo(4.4 + peck * 0.5, -3.9 + peck * 2.6); x.lineTo(3.1 + peck * 0.5, -3.7 + peck * 2.4); x.fill();
  x.fillStyle = "#6d6589";
  if (fly) { const f = Math.sin(t * 22) * 3.4; x.beginPath(); x.moveTo(1, -3); x.lineTo(-1.8, -3 - f); x.lineTo(-1.8, -2.4); x.fill(); } else { x.beginPath(); x.ellipse(-0.6, -2.6, 1.7, 0.9, -0.25, 0, 7); x.fill(); }
  x.restore();
}
