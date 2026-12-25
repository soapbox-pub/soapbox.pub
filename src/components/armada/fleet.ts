import { box, C, circle, text } from "@/components/scene/draw";

/* Ships, crew, and sea for the Armada page's scenes. Everything is drawn in its own small units, then scaled. */

type X = CanvasRenderingContext2D;

export type Mark = "armada" | "pad" | "note" | "book" | "heart" | "code" | "bolt";
type Hat = "none" | "beanie" | "bandana" | "phones" | "crown" | "cat" | "bun" | "long" | "afro" | "captain" | "cap";

export interface Look {
  skin: string;
  shirt: string;
  hair: string;
  hat: Hat;
  /** Color of the hat, when it isn't hair. */
  trim?: string;
}

export const CREW: Look[] = [
  { skin: "#8a5a3c", shirt: C.yellow, hair: "#120a1f", hat: "captain", trim: C.white },
  { skin: "#f0b48c", shirt: C.cyan, hair: "#7a3f10", hat: "long" },
  { skin: "#c98a5e", shirt: C.green, hair: "#120a1f", hat: "phones", trim: C.violet },
  { skin: "#f6c9a6", shirt: C.violet, hair: C.amber, hat: "beanie", trim: C.lime },
  { skin: "#6b4226", shirt: C.amber, hair: "#120a1f", hat: "afro" },
  { skin: "#e8a87c", shirt: C.white, hair: C.blue, hat: "cat", trim: C.blue },
  { skin: "#f0b48c", shirt: C.lime, hair: "#120a1f", hat: "bandana", trim: C.violet },
  { skin: "#a86c45", shirt: C.blue, hair: "#3b2164", hat: "bun" },
  { skin: "#f6c9a6", shirt: C.amber, hair: "#120a1f", hat: "crown", trim: C.yellow },
  { skin: "#7d4e31", shirt: C.cyan, hair: "#120a1f", hat: "cap", trim: C.blue },
];

export type Mood = "smile" | "cheer" | "worry" | "talk";

export interface Pose {
  /** Arms: 0 hangs, 1 is straight up. */
  left?: number;
  right?: number;
  mood?: Mood;
  /** Bend at the hips, in radians. */
  lean?: number;
  /** Legs step while walking. */
  step?: number;
  flip?: boolean;
}

/** A sailor, 20 units tall, standing with the feet at (px, py). `s` is the size of a unit. */
export function sailor(x: X, px: number, py: number, s: number, look: Look, { left = 0, right = 0, mood = "smile", lean = 0, step = 0, flip = false }: Pose = {}) {
  x.save();
  x.translate(px, py);
  x.scale(flip ? -s : s, s);
  x.rotate(lean);
  x.lineCap = "round";
  x.lineJoin = "round";
  // legs
  x.strokeStyle = C.ink;
  x.lineWidth = 2.3;
  const stride = Math.sin(step) * 1.8;
  x.beginPath(); x.moveTo(-1.5, -5); x.lineTo(-1.6 + stride, -1.1); x.moveTo(1.5, -5); x.lineTo(1.6 - stride, -1.1); x.stroke();
  // arms
  const arm = (side: number, up: number) => {
    const a = Math.PI * (0.12 + up * 0.8);
    x.strokeStyle = look.shirt; x.lineWidth = 2.3;
    x.beginPath(); x.moveTo(side * 2.9, -9.6); x.lineTo(side * (2.9 + Math.sin(a) * 4.4), -9.6 + Math.cos(a) * 4.4); x.stroke();
    circle(x, side * (2.9 + Math.sin(a) * 5), -9.6 + Math.cos(a) * 5, 1.25, look.skin);
  };
  if (look.hat === "long") box(x, -4.9, -17.6, 9.8, 9.4, 3, look.hair);
  arm(-1, left);
  arm(1, right);
  box(x, -3.9, -11.4, 7.8, 7.6, 2.6, look.shirt);
  // head
  if (look.hat === "afro") circle(x, 0, -16.6, 5.9, look.hair);
  circle(x, 0, -14.8, 4.4, look.skin);
  x.fillStyle = look.hair;
  if (["none", "phones", "crown", "cat", "bun", "long", "afro", "cap"].includes(look.hat)) { x.beginPath(); x.arc(0, -15.1, 4.6, Math.PI * 1.02, Math.PI * 1.98); x.quadraticCurveTo(0, -17.8, -4.6, -15.3); x.fill(); }
  const trim = look.trim ?? look.hair;
  x.fillStyle = trim;
  if (look.hat === "bun") circle(x, 0, -20.2, 2, look.hair);
  if (look.hat === "beanie") { x.beginPath(); x.arc(0, -15.6, 4.8, Math.PI, 0); x.fill(); box(x, -5.1, -16.6, 10.2, 2, 1, C.white); circle(x, 0, -20.7, 1.3, C.white); }
  if (look.hat === "bandana") { x.beginPath(); x.arc(0, -15.4, 4.7, Math.PI * 0.98, Math.PI * 2.02); x.fill(); x.beginPath(); x.moveTo(-4.3, -15.9); x.lineTo(-7.9, -17.4); x.lineTo(-7, -13.9); x.fill(); circle(x, -1.5, -17.6, 0.55, C.white); circle(x, 1.6, -17.9, 0.55, C.white); circle(x, 0.2, -16.3, 0.55, C.white); }
  if (look.hat === "captain") { x.beginPath(); x.moveTo(-6, -16.6); x.quadraticCurveTo(-5.4, -21.8, 0, -20.4); x.quadraticCurveTo(5.4, -21.8, 6, -16.6); x.fill(); box(x, -5, -17.6, 10, 1.9, 0.9, C.ink); circle(x, 0, -18.9, 0.95, C.pink); }
  if (look.hat === "crown") { x.beginPath(); x.moveTo(-3.9, -17.6); x.lineTo(-4.3, -21.4); x.lineTo(-1.9, -19.5); x.lineTo(0, -22); x.lineTo(1.9, -19.5); x.lineTo(4.3, -21.4); x.lineTo(3.9, -17.6); x.fill(); }
  if (look.hat === "cat") for (const e of [-1, 1]) { x.beginPath(); x.moveTo(e * 1.2, -18.7); x.lineTo(e * 3.9, -22); x.lineTo(e * 4.5, -16.9); x.fill(); }
  if (look.hat === "cap") { x.beginPath(); x.arc(0, -16, 4.6, Math.PI, 0); x.fill(); box(x, 0, -16.8, 7.4, 1.5, 0.75, trim); }
  if (look.hat === "phones") { x.strokeStyle = trim; x.lineWidth = 1.3; x.beginPath(); x.arc(0, -15, 5.2, Math.PI, 0); x.stroke(); for (const e of [-1, 1]) box(x, e * 4.9 - 1.2, -16.4, 2.4, 3.8, 1.1, trim); }
  // face
  const eye = mood === "worry" ? 0.85 : 0.68;
  circle(x, -1.6, -14.7, eye, C.ink); circle(x, 1.6, -14.7, eye, C.ink);
  x.strokeStyle = x.fillStyle = C.ink; x.lineWidth = 0.65;
  x.beginPath();
  if (mood === "smile") { x.arc(0, -13.5, 1.4, 0.25, Math.PI - 0.25); x.stroke(); }
  else if (mood === "worry") { x.arc(0, -11.7, 1.1, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
  else { x.arc(0, -13.3, mood === "cheer" ? 1.8 : 1.2, 0, Math.PI); x.fill(); }
  x.restore();
}

let sail: Path2D | undefined;
/** The black sail from Armada's logo, `r` from its middle to its tip. */
export function armadaMark(x: X, cx: number, cy: number, r: number, fill: string, waves?: string) {
  sail ??= new Path2D("M64 4.225l-39.97 88.5h17.13l2.31-5.2 2.76-6.22-2.22-1.43-1.42-12.84h9.99l4.89-11.01L64 41.335l11.42 25.7h9.99l-1.43 12.84-2.22 1.43 2.77 6.22 2.31 5.2h17.13zM76.84 79.165l-12.85-9.5-12.85 9.5-.9-1.2 13.3-10.3h.9l13.3 10.3z");
  x.save();
  x.translate(cx, cy);
  x.scale(r / 60, r / 60);
  x.translate(-64, waves ? -64 : -49);
  x.fillStyle = fill;
  x.fill(sail);
  if (waves) { box(x, 30.4, 100.6, 67.2, 5, 2.5, waves); box(x, 42, 112.4, 44, 4, 2, waves); box(x, 53, 122.6, 22, 3, 1.5, waves); }
  x.restore();
}

/** What a ship's crew is into, painted on the sail. `r` is about half its width. */
export function emblem(x: X, mark: Mark, cx: number, cy: number, r: number, fill: string, cloth = C.white) {
  if (mark === "armada") return armadaMark(x, cx, cy, r * 1.25, fill);
  x.save();
  x.translate(cx, cy);
  x.scale(r / 10, r / 10);
  x.fillStyle = x.strokeStyle = fill;
  x.lineCap = x.lineJoin = "round";
  if (mark === "pad") {
    circle(x, 0, 0, 11, fill);
    box(x, -7.8, -3.9, 15.6, 7.8, 3.9, cloth); circle(x, -5.2, 2.7, 2.7, cloth); circle(x, 5.2, 2.7, 2.7, cloth);
    x.fillStyle = fill; x.fillRect(-6, -1.1, 4.2, 1.4); x.fillRect(-4.6, -2.5, 1.4, 4.2);
    circle(x, 2.9, 0.4, 0.95, fill); circle(x, 5, -1.6, 0.95, fill);
  } else if (mark === "note") {
    x.lineWidth = 2.4;
    x.beginPath(); x.moveTo(-4.2, 6); x.lineTo(-4.2, -7); x.lineTo(6.6, -9); x.lineTo(6.6, 4); x.stroke();
    circle(x, -6.4, 6, 3.4, fill); circle(x, 4.4, 4, 3.4, fill);
  } else if (mark === "book") {
    x.beginPath(); x.moveTo(-0.7, -5); x.quadraticCurveTo(-5, -8.4, -10, -6.8); x.lineTo(-10, 6); x.quadraticCurveTo(-5, 4.4, -0.7, 7.6); x.fill();
    x.beginPath(); x.moveTo(0.7, -5); x.quadraticCurveTo(5, -8.4, 10, -6.8); x.lineTo(10, 6); x.quadraticCurveTo(5, 4.4, 0.7, 7.6); x.fill();
  } else if (mark === "heart") {
    x.beginPath(); x.moveTo(0, 8.5); x.bezierCurveTo(-15, -2, -7, -12, 0, -4.4); x.bezierCurveTo(7, -12, 15, -2, 0, 8.5); x.fill();
  } else if (mark === "code") {
    x.lineWidth = 2.6;
    x.beginPath(); x.moveTo(-5, -5.6); x.lineTo(-10, 0); x.lineTo(-5, 5.6); x.moveTo(5, -5.6); x.lineTo(10, 0); x.lineTo(5, 5.6); x.moveTo(1.8, -7.4); x.lineTo(-1.8, 7.4); x.stroke();
  } else {
    x.beginPath(); x.moveTo(2.4, -10); x.lineTo(-6.8, 1.6); x.lineTo(-0.6, 1.6); x.lineTo(-2.4, 10); x.lineTo(6.8, -2); x.lineTo(0.6, -2); x.fill();
  }
  x.restore();
}

export interface Ship {
  hull: string;
  trim: string;
  sail: string;
  ink: string;
  mark: Mark;
  /** A bare hull, for scenes that write on it. */
  plain?: boolean;
}

/** Deck height above the water, in ship units. */
export const DECK = -17;

/**
 * A ship about 140 units long and 100 tall, floating with the water at (px, py).
 * `aboard` draws whoever is on deck, in ship units, between the sails and the rail.
 */
export function ship(x: X, px: number, py: number, s: number, t: number, look: Ship, { tilt = 0, aboard, flip = false }: { tilt?: number; aboard?: () => void; flip?: boolean } = {}) {
  x.save();
  x.translate(px, py);
  x.rotate(tilt);
  x.scale(flip ? -s : s, s);
  const puff = Math.sin(t * 1.6) * 1.2;
  // masts and flags
  for (const [mx, top] of [[-26, -80], [22, -92]] as const) {
    box(x, mx - 1.3, top, 2.6, -top - 10, 1.3, "#5a3210");
    x.fillStyle = look.trim;
    const f = (k: number) => Math.sin(t * 5 + k * 3) * 1.1;
    x.beginPath(); x.moveTo(mx, top); x.quadraticCurveTo(mx - 8, top + f(0.4), mx - 17, top + 4 + f(1)); x.quadraticCurveTo(mx - 8, top + 8 + f(0.5), mx, top + 8.5); x.fill();
  }
  // sails, swelling toward the bow
  const cloth = (l: number, top: number, w: number, h: number) => {
    x.fillStyle = look.sail;
    x.beginPath(); x.moveTo(l, top); x.lineTo(l + w, top + 1.5);
    x.quadraticCurveTo(l + w + 8 + puff, top + h * 0.55, l + w + 1, top + h);
    x.quadraticCurveTo(l + w * 0.5, top + h - 5 + puff * 0.4, l - 1, top + h);
    x.quadraticCurveTo(l + 5 + puff * 0.6, top + h * 0.55, l, top); x.fill();
    box(x, l - 2, top - 1.6, w + 5, 2.8, 1.4, "#5a3210");
  };
  cloth(-47, -68, 38, 27);
  cloth(-3, -80, 47, 37);
  emblem(x, look.mark, 24 + puff, -61, 11.5, look.ink, look.sail);
  aboard?.();
  // hull
  x.fillStyle = look.hull;
  x.beginPath(); x.moveTo(-64, -29); x.lineTo(-54, -29); x.quadraticCurveTo(-52, DECK - 2, -44, DECK - 2); x.lineTo(42, DECK - 2); x.quadraticCurveTo(58, -20, 72, -33);
  x.quadraticCurveTo(66, 2, 44, 10); x.lineTo(-42, 10); x.quadraticCurveTo(-62, 6, -64, -29); x.fill();
  x.strokeStyle = look.trim; x.lineWidth = 2.6; x.lineCap = "round";
  x.beginPath(); x.moveTo(-63, -29); x.lineTo(-54, -29); x.quadraticCurveTo(-52, DECK - 2, -44, DECK - 2); x.lineTo(42, DECK - 2); x.quadraticCurveTo(58, -20, 71, -32.5); x.stroke();
  if (!look.plain) for (let i = -2; i <= 2; i++) { circle(x, i * 17, -8, 4.2, look.trim); circle(x, i * 17, -8, 2.7, C.ink); }
  x.restore();
}

/** One rolling wave across the canvas, filled to the bottom. */
export function wave(x: X, w: number, h: number, y: number, amp: number, length: number, shift: number, fill: string) {
  x.fillStyle = fill;
  x.beginPath(); x.moveTo(0, h + 2);
  for (let px = 0; px <= w + 12; px += 12) x.lineTo(px, swell(px, y, amp, length, shift));
  x.lineTo(w, h + 2); x.fill();
}
/** Height of that wave at one spot, so things can float on it. */
export const swell = (px: number, y: number, amp: number, length: number, shift: number) => y + Math.sin(px / length + shift) * amp + Math.sin(px / (length * 0.43) - shift * 0.7) * amp * 0.35;

export function cloud(x: X, cx: number, cy: number, s: number, fill = "#ffffff") {
  for (const [a, b, r] of [[-1.3, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, cx + a * s, cy + b * s, r * s, fill);
  box(x, cx - 2.1 * s, cy + 0.2 * s, 4.2 * s, 0.85 * s, 0.42 * s, fill);
}

/** A speech bubble whose tail points down to (px, py). Stays between `lo` and `hi`. */
export function bubble(x: X, s: string, px: number, py: number, size: number, { fill = C.ink, ink = C.white, grow = 1, lo = 0, hi = 1e5 }: { fill?: string; ink?: string; grow?: number; lo?: number; hi?: number } = {}) {
  if (grow <= 0) return;
  x.save();
  x.translate(px, py);
  x.scale(grow, grow);
  x.font = `700 ${size}px "Outfit Variable", Outfit, sans-serif`;
  const w = x.measureText(s).width + size * 1.5, h = size * 1.95, tail = size * 0.6;
  const l = Math.min(Math.max(-w / 2, lo - px), hi - px - w);
  box(x, l, -h - tail, w, h, h * 0.42, fill);
  x.beginPath(); x.moveTo(-size * 0.45, -tail - 1); x.lineTo(size * 0.45, -tail - 1); x.lineTo(0, 0); x.fill();
  text(x, s, l + w / 2, -h / 2 - tail + size * 0.05, size, ink, "center", 700);
  x.restore();
}

/** A ban hammer, held by the end of its handle at (px, py). It points up at angle 0. */
export function hammer(x: X, px: number, py: number, s: number, angle: number) {
  x.save();
  x.translate(px, py);
  x.rotate(angle);
  x.scale(s, s);
  box(x, -3, -52, 6, 54, 3, "#5a3210");
  box(x, -22, -72, 44, 25, 5, C.ink);
  box(x, -26, -75, 9, 31, 3.5, "#3b2164"); box(x, 17, -75, 9, 31, 3.5, "#3b2164");
  text(x, "BAN", 0, -59, 14, C.white);
  x.restore();
}

/** A comic-book impact star. */
export function pow(x: X, cx: number, cy: number, r: number, spin: number, fill: string) {
  x.save(); x.translate(cx, cy); x.rotate(spin); x.fillStyle = fill; x.beginPath();
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, d = i % 2 ? r * 0.62 : r * (0.9 + ((i * 7) % 5) * 0.06); x.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
  x.fill(); x.restore();
}
