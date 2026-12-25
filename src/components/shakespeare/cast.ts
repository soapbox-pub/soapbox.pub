/* The company in the Shakespeare page's theater: two masks, a crowd, a curtain, and the shows. */
import { box, C, circle, clamp, dice, spring, text } from "@/components/scene/draw";
import { CROWD, person, type Person } from "@/components/ditto/cast";
import { fitText, line } from "@/components/npanel/cast";

type X = CanvasRenderingContext2D;

export const PLUM = "#8b12a0", ROSE = "#e0357f", WOOD = "#c95f1c", PLANK = "#a84a12", NIGHT = "#2a1466";

/** The person whose idea it is. */
export const AUTHOR: Person = { skin: "#8a5a3c", top: C.green, legs: C.ink, hair: "#120a1f", hat: "bun" };
/** Stagehands wear yellow or cyan, with a headset. */
export const HANDS: Person[] = [
  { skin: "#f3c9a5", top: C.cyan, legs: C.violet, hair: "#d8431f", hat: "headset" },
  { skin: "#5c3a26", top: C.yellow, legs: C.violet, hair: "#120a1f", hat: "headset" },
  { skin: "#c98a5b", top: C.cyan, legs: C.violet, hair: "#3a1d12", hat: "cap" },
];

/** Moves from 0 to 1 between two moments, starting and stopping gently. */
export const during = (now: number, from: number, to: number) => {
  const a = clamp((now - from) / (to - from));
  return a * a * (3 - 2 * a);
};

/* ---- Comedy and Tragedy, from Shakespeare's logo ---- */

/** One of the logo's masks. `mood` runs from -1 (despair) to 1 (delight), and `clap` moves its hands. */
export function mask(x: X, who: "comedy" | "tragedy", cx: number, cy: number, r: number, mood: number, t: number, clap = 0) {
  const [face, ink] = who === "comedy" ? ["#4299e1", "#173b50"] : ["#fcc21b", "#7a5a0c"];
  x.save();
  x.translate(cx, cy);
  x.rotate((who === "comedy" ? -0.08 : 0.1) + Math.sin(t * (2 + clap * 7) + (who === "comedy" ? 0 : 1)) * (0.03 + clap * 0.05));
  // ribbons
  x.strokeStyle = "#f55123";
  x.lineWidth = r * 0.2;
  x.lineCap = "round";
  for (const m of [-1, 1]) {
    x.beginPath();
    x.moveTo(m * r * 0.8, -r * 0.3);
    x.quadraticCurveTo(m * r * 1.3, -r * 0.1, m * r * (1.12 + Math.sin(t * 3 + m) * 0.06), r * 0.45);
    x.stroke();
  }
  x.fillStyle = face;
  x.beginPath();
  x.moveTo(-r * 0.92, -r * 0.72);
  x.quadraticCurveTo(0, -r * 1.22, r * 0.92, -r * 0.72);
  x.bezierCurveTo(r * 1.02, r * 0.25, r * 0.55, r * 1.08, 0, r * 1.1);
  x.bezierCurveTo(-r * 0.55, r * 1.08, -r * 1.02, r * 0.25, -r * 0.92, -r * 0.72);
  x.fill();
  x.fillStyle = x.strokeStyle = ink;
  // Eyes arch up when happy and slope down when sad.
  x.lineWidth = r * 0.19;
  for (const m of [-1, 1]) {
    x.beginPath();
    x.moveTo(m * r * 0.24, -r * (0.26 + 0.16 * clamp(-mood)));
    x.quadraticCurveTo(m * r * 0.42, -r * (0.36 + 0.24 * clamp(mood)), m * r * 0.62, -r * (0.26 - 0.1 * clamp(-mood)));
    x.stroke();
  }
  x.beginPath();
  const m0 = r * (0.36 - mood * 0.14), dip = mood * r * 0.62, lip = mood * r * 0.12;
  x.moveTo(-r * 0.56, m0);
  x.quadraticCurveTo(0, m0 + lip, r * 0.56, m0);
  x.quadraticCurveTo(r * 0.36, m0 + dip, 0, m0 + dip);
  x.quadraticCurveTo(-r * 0.36, m0 + dip, -r * 0.56, m0);
  x.fill();
  x.stroke();
  // white gloves
  if (clap > 0) {
    const gap = Math.abs(Math.sin(t * 11 + (who === "comedy" ? 0 : 1.2))) * r * 0.34 * clap;
    for (const m of [-1, 1]) circle(x, m * (r * 0.17 + gap), r * 1.12, r * 0.23, C.white);
  }
  x.restore();
}

/* ---- The house ---- */

/** Two halves of a curtain. `open` runs from 0 to 1. */
export function curtain(x: X, l: number, top: number, w: number, h: number, open: number, t: number) {
  const folds = 8, half = (w / 2) * (1 - open * 0.89);
  for (const side of [0, 1]) {
    const f = half / folds;
    for (let i = 0; i < folds; i++) {
      const at = side ? l + w - (i + 1) * f : l + i * f;
      const sway = Math.sin(t * 2.2 + i * 0.8 + side * 2) * h * 0.006;
      x.fillStyle = i % 2 ? ROSE : C.pink;
      x.beginPath();
      x.moveTo(at - 0.6, top);
      x.lineTo(at + f + 0.6, top);
      x.lineTo(at + f + 0.6, top + h * 0.975 + sway);
      x.quadraticCurveTo(at + f / 2, top + h * 1.02 + sway, at - 0.6, top + h * 0.975 + sway);
      x.fill();
      x.fillStyle = C.yellow;
      x.fillRect(at - 0.6, top + h * 0.93 + sway, f + 1.2, h * 0.022);
    }
  }
}

/** The short, scalloped curtain along the top. */
export function valance(x: X, l: number, top: number, w: number, h: number, n: number) {
  const s = w / n;
  for (let i = 0; i < n; i++) {
    x.fillStyle = i % 2 ? C.pink : ROSE;
    x.beginPath();
    x.moveTo(l + i * s - 0.5, top);
    x.lineTo(l + (i + 1) * s + 0.5, top);
    x.lineTo(l + (i + 1) * s + 0.5, top + h * 0.5);
    x.quadraticCurveTo(l + (i + 0.5) * s, top + h * 1.4, l + i * s - 0.5, top + h * 0.5);
    x.fill();
  }
}

/** Light bulbs around a rectangle. Lit ones chase each other when `on`. */
export function bulbs(x: X, l: number, t0: number, w: number, h: number, gap: number, r: number, t: number, on: boolean, sides: "all" | "arch" = "all") {
  const pts: number[][] = [];
  const nx = Math.max(2, Math.round(w / gap)), ny = Math.max(2, Math.round(h / gap));
  for (let i = ny; i > 0; i--) pts.push([l, t0 + (i * h) / ny]);
  for (let i = 0; i <= nx; i++) pts.push([l + (i * w) / nx, t0]);
  for (let i = 1; i <= ny; i++) pts.push([l + w, t0 + (i * h) / ny]);
  if (sides === "all") for (let i = nx - 1; i > 0; i--) pts.push([l + (i * w) / nx, t0 + h]);
  const beat = Math.floor(t * 7);
  pts.forEach(([a, b], i) => circle(x, a, b, r, on ? ((i + beat) % 3 ? C.white : C.pink) : i % 2 ? C.white : "#fff0ad"));
}

const looks = CROWD.filter((p) => p.top !== C.pink);
/** One row of the audience, seen from behind. `joy` gets them on their feet. */
export function row(x: X, w: number, base: number, s: number, t: number, joy: number, seed: number, seats: string, full = 1) {
  const n = Math.ceil(w / (s * 1.36)) + 1, r = dice(seed), step = w / (n - 1);
  for (let i = 0; i < n; i++) {
    const p = looks[Math.floor(r() * looks.length)], late = r(), q = r(), off = (seed % 2) * step * 0.5;
    if (late > full) continue;
    const up = spring(clamp(joy * 1.6 - q * 0.6)), hop = up * Math.abs(Math.sin(t * (6 + q * 2) + q * 9)) * s * 0.22;
    const cx = i * step - off, y = base - up * s * 0.75 - hop;
    if (up > 0.3) {
      const gap = Math.abs(Math.sin(t * 11 + q * 6)) * 0.3;
      for (const m of [-1, 1]) {
        line(x, [[cx + m * s * 0.42, y - s * 0.05], [cx + m * s * 0.62, y - s * 0.75], [cx + m * s * (0.12 + gap), y - s * 1.42]], s * 0.2, p.top);
        circle(x, cx + m * s * (0.12 + gap), y - s * 1.45, s * 0.15, p.skin);
      }
    }
    box(x, cx - s * 0.55, y - s * 0.22, s * 1.1, s * 2.2, s * 0.42, p.top);
    circle(x, cx, y - s * 0.58, s * 0.4, p.skin);
    const hair = p.hair === "#120a1f" ? "#4a2a18" : p.hair;
    circle(x, cx, y - s * 0.64, s * (p.hat === "afro" ? 0.56 : 0.42), hair);
    if (p.hat === "bun") circle(x, cx, y - s * 1.1, s * 0.2, hair);
    if (p.hat === "long") box(x, cx - s * 0.42, y - s * 0.64, s * 0.84, s * 0.72, s * 0.2, hair);
    if (p.hat === "crown") { x.fillStyle = C.yellow; x.beginPath(); x.moveTo(cx - s * 0.34, y - s * 0.86); for (const [a, b] of [[-0.38, -1.24], [-0.17, -1.04], [0, -1.32], [0.17, -1.04], [0.38, -1.24], [0.34, -0.86]]) x.lineTo(cx + a * s, y + b * s); x.fill(); }
    if (p.hat === "beanie") { x.fillStyle = C.violet; x.beginPath(); x.arc(cx, y - s * 0.68, s * 0.44, Math.PI, 0); x.fill(); circle(x, cx, y - s * 1.14, s * 0.12, C.white); }
    if (p.hat === "party") { x.fillStyle = C.cyan; x.beginPath(); x.moveTo(cx - s * 0.28, y - s * 0.94); x.lineTo(cx, y - s * 1.62); x.lineTo(cx + s * 0.28, y - s * 0.94); x.fill(); circle(x, cx, y - s * 1.62, s * 0.1, C.yellow); }
  }
  x.fillStyle = seats;
  for (let i = -1; i < n + 1; i++) { x.beginPath(); x.roundRect(i * step - step * 0.46 - (seed % 2) * step * 0.5, base + s * 0.34, step * 0.92, s * 3, s * 0.34); x.fill(); }
}

export function flower(x: X, cx: number, cy: number, s: number, turn: number, color: string) {
  x.save();
  x.translate(cx, cy);
  x.rotate(turn);
  line(x, [[0, 0], [0, s * 1.5]], s * 0.2, C.green);
  for (let i = 0; i < 5; i++) circle(x, Math.cos(i * 1.257) * s * 0.44, Math.sin(i * 1.257) * s * 0.44, s * 0.36, color);
  circle(x, 0, 0, s * 0.28, C.yellow);
  x.restore();
}

/* ---- The shows: apps built as stage sets ---- */

export type Kind = "quiz" | "game" | "garden" | "band" | "map" | "shop" | "club" | "any";
export interface Show { idea: string; title: string; kind: Kind }

export const SHOWS: Show[] = [
  { idea: "A quiz for game night", title: "Game Night Quiz", kind: "quiz" },
  { idea: "A space game for my nephew", title: "Space Dodge", kind: "game" },
  { idea: "A planner for my garden", title: "Garden Planner", kind: "garden" },
  { idea: "A page for our band", title: "The Loud Aunts", kind: "band" },
  { idea: "A map of our road trip", title: "Road Trip Map", kind: "map" },
];

const hints: Array<[RegExp, Kind]> = [
  [/quiz|trivia|vote|poll|flash ?card|learn|teach|school|test/i, "quiz"],
  [/game|play|arcade|space|puzzle|race|adventure|pixel/i, "game"],
  [/garden|plant|flower|farm|tree|bird|nature|weather/i, "garden"],
  [/band|music|song|concert|podcast|dj|beat|album|choir|radio|show/i, "band"],
  [/map|trip|travel|route|hike|bike|ride|trail|tour|city|walk|run/i, "map"],
  [/shop|store|sell|bak|cake|food|recipe|order|menu|restaurant|cafe|market|craft/i, "shop"],
  [/club|chat|friend|family|commun|group|neighbo|team|wedding|party|church|class|meet|dating|people|book/i, "club"],
];

/** Turns whatever someone typed into a show. */
export function readIdea(raw: string): Show {
  const idea = raw.trim().replace(/\s+/g, " ").slice(0, 60);
  let title = idea.replace(/^(?:please\s+)?(?:build|make|create|design|write)(?:\s+me)?\s+/i, "").replace(/^(?:an?|the|my|our)\s+/i, "").replace(/^(?:app|website|site|web ?page|page)\s+(?:for|about|to|that|where|with|of)\s+/i, "").replace(/^(?:an?|the|my|our)\s+/i, "").replace(/[.!?]+$/, "");
  if (title.length > 26) title = title.slice(0, 27).replace(/\s+\S*$/, "").replace(/\s+(?:for|of|to|the|a|an|my|our|with|and|that)$/i, "");
  return { idea, title: (title || "Your Idea").replace(/(^|\s)\S/g, (s) => s.toUpperCase()), kind: hints.find(([p]) => p.test(idea))?.[1] ?? "any" };
}

const cloth: Record<Kind, string> = { quiz: C.cyan, game: C.blue, garden: "#a8ecff", band: C.amber, map: C.lime, shop: C.cyan, club: C.green, any: C.cyan };
const action: Record<Kind, string> = { quiz: "Play", game: "Launch", garden: "Water", band: "Tickets", map: "Go", shop: "Order", club: "Join", any: "Open" };

const star = (x: X, cx: number, cy: number, r: number, fill: string, turn = 0) => {
  x.fillStyle = fill;
  x.beginPath();
  for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2 + turn, q = i % 2 ? r * 0.46 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
  x.fill();
};

/** The moving picture in the middle of an app. `live` is the seconds since the app went live. */
export function picture(x: X, kind: Kind, w: number, h: number, t: number, live: number) {
  const on = live > 0, s = Math.min(w, h);
  if (kind === "quiz") {
    box(x, 0, 0, w, h, 0, C.violet);
    const at = on ? Math.floor(live * 1.6) : -1;
    circle(x, w * 0.27, h * 0.5, s * 0.34, C.yellow);
    x.save(); x.translate(w * 0.27, h * 0.5); x.rotate(Math.sin(t * 3) * 0.14); text(x, "?", 0, s * 0.03, s * 0.56, C.ink); x.restore();
    for (let i = 0; i < 4; i++) {
      const y = h * (0.1 + i * 0.21), hit = on && (at * 3) % 4 === i;
      box(x, w * 0.54, y, w * 0.4, h * 0.165, h * 0.08, hit ? C.green : [C.pink, C.cyan, C.amber, C.white][i]);
      text(x, "ABCD"[i], w * 0.54 + h * 0.1, y + h * 0.088, h * 0.12, C.ink);
      box(x, w * 0.54 + h * 0.2, y + h * 0.06, w * (hit ? 0.2 : 0.14), h * 0.045, h * 0.02, C.ink);
      if (hit) star(x, w * 0.89, y + h * 0.083, h * 0.075, C.yellow, t * 4);
    }
  } else if (kind === "game") {
    box(x, 0, 0, w, h, 0, NIGHT);
    const go = on ? live : 0, r = dice(31);
    for (let i = 0; i < 24; i++) { const a = r(), b = r(), v = 0.05 + r() * 0.2; circle(x, w * (1 - ((a + go * v + t * 0.02) % 1)), h * b, s * (0.006 + v * 0.05), C.white); }
    const dodge = (z: number) => 0.5 + Math.sin(z * 1.9) * 0.26;
    for (let i = 0; i < 5; i++) {
      const phase = (go * 0.42 + i / 5) % 1, px = w * (1.12 - phase * 1.3), z = go - (px / w - 0.24) * -2.4;
      const py = h * (dodge(z) > 0.5 ? 0.2 : 0.8);
      circle(x, px, py, s * 0.13, C.amber); circle(x, px - s * 0.04, py - s * 0.03, s * 0.035, WOOD); circle(x, px + s * 0.05, py + s * 0.04, s * 0.025, WOOD);
      star(x, px - w * 0.1, h * (1 - py / h), s * 0.07, C.yellow, t * 3);
    }
    const sy = h * (on ? dodge(go) : 0.5 + Math.sin(t * 2) * 0.03), tilt = on ? Math.cos(go * 1.9) * 0.3 : 0;
    x.save(); x.translate(w * 0.24, sy); x.rotate(tilt);
    x.fillStyle = C.yellow; x.beginPath(); x.moveTo(-s * 0.13, -s * 0.05); x.lineTo(-s * (0.24 + Math.sin(t * 40) * 0.05), 0); x.lineTo(-s * 0.13, s * 0.05); x.fill();
    x.fillStyle = C.pink; x.beginPath(); x.moveTo(-s * 0.05, -s * 0.06); x.lineTo(-s * 0.17, -s * 0.17); x.lineTo(-s * 0.13, 0); x.lineTo(-s * 0.17, s * 0.17); x.lineTo(-s * 0.05, s * 0.06); x.fill();
    x.fillStyle = C.white; x.beginPath(); x.moveTo(-s * 0.15, -s * 0.09); x.quadraticCurveTo(s * 0.1, -s * 0.12, s * 0.23, 0); x.quadraticCurveTo(s * 0.1, s * 0.12, -s * 0.15, s * 0.09); x.fill();
    circle(x, s * 0.05, 0, s * 0.05, C.cyan); x.restore();
  } else if (kind === "garden") {
    box(x, 0, 0, w, h, 0, C.blue);
    for (let i = 0; i < 8; i++) { x.save(); x.translate(w * 0.84, h * 0.24); x.rotate(t * 0.6 + (i * Math.PI) / 4); box(x, s * 0.18, -s * 0.018, s * 0.09, s * 0.036, s * 0.018, C.yellow); x.restore(); }
    circle(x, w * 0.84, h * 0.24, s * 0.15, C.yellow);
    box(x, 0, h * 0.78, w, h * 0.22, 0, "#6b3417");
    for (let i = 0; i < 5; i++) {
      const g = on ? spring(clamp((live - i * 0.22) / 0.8)) : 0.28, px = w * (0.13 + i * 0.185), tall = h * [0.42, 0.56, 0.36, 0.6, 0.4][i] * g, sway = Math.sin(t * 2 + i) * w * 0.012;
      line(x, [[px, h * 0.8], [px + sway, h * 0.8 - tall]], s * 0.035, C.green);
      for (const m of [-1, 1]) { x.fillStyle = C.lime; x.beginPath(); x.ellipse(px + m * s * 0.07 * g + sway * 0.5, h * 0.8 - tall * 0.45, s * 0.075 * g, s * 0.035 * g, m * -0.5, 0, 7); x.fill(); }
      if (i % 2) { for (let q = 0; q < 6; q++) circle(x, px + sway + Math.cos(q * 1.05 + t) * s * 0.075 * g, h * 0.8 - tall + Math.sin(q * 1.05 + t) * s * 0.075 * g, s * 0.055 * g, i === 1 ? C.pink : C.white); circle(x, px + sway, h * 0.8 - tall, s * 0.05 * g, C.yellow); }
      else { circle(x, px + sway, h * 0.8 - tall, s * 0.085 * g, i === 2 ? C.amber : "#e8321f"); x.fillStyle = C.green; x.fillRect(px + sway - s * 0.05 * g, h * 0.8 - tall - s * 0.09 * g, s * 0.1 * g, s * 0.03 * g); }
    }
  } else if (kind === "band") {
    box(x, 0, 0, w, h, 0, C.violet);
    for (let i = 0; i < 12; i++) { const q = (0.16 + (on ? 0.62 : 0.14) * Math.abs(Math.sin(t * 5 + i * 1.7) * Math.cos(t * 2.3 + i))) * h; box(x, w * (0.02 + i * 0.0815), h - q, w * 0.062, q + 4, w * 0.012, [C.pink, C.amber, C.cyan][i % 3]); }
    for (let i = 0; i < 3; i++) person(x, w * (0.24 + i * 0.26), h * 0.99 - (on ? Math.abs(Math.sin(t * 6.3 + i)) * h * 0.07 : 0), h * 0.29, [CROWD[1], CROWD[6], CROWD[8]][i], { left: on ? 0.5 + 0.4 * Math.sin(t * 6 + i) : 0.2, right: 0.35, joy: 1 });
    if (on) for (let i = 0; i < 4; i++) { const a = (live * 0.5 + i / 4) % 1; x.save(); x.globalAlpha *= 1 - a; text(x, "♪", w * (0.2 + i * 0.2) + Math.sin(a * 9 + i) * w * 0.04, h * (0.4 - a * 0.36), s * 0.2, C.yellow); x.restore(); }
  } else if (kind === "map") {
    box(x, 0, 0, w, h, 0, "#c8efff");
    for (const [a, b, r, c] of [[0.08, 0.96, 0.44, C.green], [0.62, 1.12, 0.5, C.lime], [1.0, 0.1, 0.36, C.green], [0.36, -0.06, 0.24, C.lime]] as const) circle(x, a * w, b * h, r * s * 1.2, c);
    const at = (a: number) => [w * (0.08 + a * 0.84), h * (0.52 + Math.sin(a * 7.4) * 0.26)];
    const path = (to: number) => Array.from({ length: 30 }, (_, i) => at((i / 29) * to));
    line(x, path(1), s * 0.1, C.white);
    const go = on ? clamp(live / 3.4) : 0.02;
    line(x, path(go), s * 0.05, C.pink);
    for (let i = 0; i < 4; i++) {
      const z = spring(clamp((go - (0.14 + i * 0.25)) * 9)), [a, b] = at(0.14 + i * 0.25);
      if (z <= 0) continue;
      x.fillStyle = [C.pink, C.amber, C.violet, C.blue][i]; x.beginPath(); x.moveTo(a, b); x.lineTo(a - s * 0.1 * z, b - s * 0.17 * z); x.lineTo(a + s * 0.1 * z, b - s * 0.17 * z); x.fill();
      circle(x, a, b - s * 0.22 * z, s * 0.115 * z, [C.pink, C.amber, C.violet, C.blue][i]); circle(x, a, b - s * 0.22 * z, s * 0.05 * z, C.white);
    }
    const [vx, vy] = at(go);
    box(x, vx - s * 0.12, vy - s * 0.15, s * 0.24, s * 0.13, s * 0.04, C.amber); box(x, vx - s * 0.08, vy - s * 0.12, s * 0.13, s * 0.05, s * 0.015, C.white);
    for (const m of [-1, 1]) circle(x, vx + m * s * 0.06, vy - s * 0.015, s * 0.035, C.ink);
  } else if (kind === "shop") {
    box(x, 0, 0, w, h, 0, "#fff3da");
    for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? C.white : C.pink; x.beginPath(); x.moveTo((i * w) / 9, 0); x.lineTo(((i + 1) * w) / 9, 0); x.lineTo(((i + 1) * w) / 9, h * 0.14); x.arc(((i + 0.5) * w) / 9, h * 0.14, w / 18, 0, Math.PI); x.fill(); }
    box(x, w * 0.04, h * 0.82, w * 0.92, h * 0.07, h * 0.02, WOOD);
    for (let i = 0; i < 4; i++) {
      const cx = w * (0.16 + i * 0.225), hop = on ? Math.abs(Math.sin(live * 4 - i * 0.8)) * h * 0.12 : 0, y = h * 0.82 - hop, q = s * 0.17;
      if (i % 2) { x.fillStyle = C.amber; x.beginPath(); x.ellipse(cx, y - q * 0.62, q * 1.05, q * 0.62, 0, 0, 7); x.fill(); for (const m of [-0.4, 0, 0.4]) line(x, [[cx + m * q - q * 0.12, y - q * 0.9], [cx + m * q + q * 0.12, y - q * 0.5]], q * 0.12, WOOD); }
      else { x.fillStyle = i ? C.cyan : C.violet; x.beginPath(); x.moveTo(cx - q * 0.7, y - q * 0.8); x.lineTo(cx + q * 0.7, y - q * 0.8); x.lineTo(cx + q * 0.48, y); x.lineTo(cx - q * 0.48, y); x.fill(); for (const [a, b, r] of [[-0.4, -0.95, 0.42], [0.4, -0.95, 0.42], [0, -1.25, 0.46]]) circle(x, cx + a * q, y + b * q, r * q, i ? C.yellow : C.pink); circle(x, cx, y - q * 1.72, q * 0.17, "#e8321f"); }
    }
  } else if (kind === "club") {
    box(x, 0, 0, w, h, 0, C.blue);
    circle(x, w * 0.5, h * 1.25, s * 0.95, C.pink);
    for (let i = 0; i < 5; i++) {
      const z = i === 2 || on ? spring(clamp(on ? (live - Math.abs(i - 2) * 0.35) / 0.5 + (i === 2 ? 1 : 0) : 1)) : 0;
      if (z > 0) person(x, w * (0.14 + i * 0.18), h * (0.97 - (i % 2 ? 0.08 : 0)) - (on ? Math.abs(Math.sin(t * 6 + i)) * h * 0.05 : 0), h * 0.29 * z, CROWD[[1, 3, 0, 8, 7][i]], { left: on ? 0.9 : 0.1, right: 0.5 + Math.sin(t * 8 + i) * 0.4, joy: 1 });
    }
  } else {
    box(x, 0, 0, w, h, 0, C.violet);
    const z = 1 + (on ? Math.abs(Math.sin(t * 5)) * 0.14 : 0);
    for (let i = 0; i < 9; i++) { const a = i * 0.698 + t * (on ? 1.4 : 0.3); circle(x, w / 2 + Math.cos(a) * w * 0.36, h / 2 + Math.sin(a) * h * 0.36, s * (0.05 + (i % 3) * 0.012), [C.pink, C.cyan, C.white][i % 3]); }
    star(x, w / 2, h / 2, s * 0.3 * z, C.yellow, Math.sin(t * 2) * 0.2);
  }
}

/** A painted flat on wheels, with a white rim. */
function flat(x: X, l: number, t: number, w: number, h: number, floor: number, fill: string, turn: number) {
  const rim = Math.max(3, h * 0.028);
  for (const a of [0.16, 0.84]) {
    x.fillStyle = PLANK; x.fillRect(l + w * a - rim, t + h, rim * 2, Math.max(0, floor - t - h));
    circle(x, l + w * a, floor - rim, rim * 1.9, C.ink); circle(x, l + w * a + Math.cos(turn) * rim, floor - rim + Math.sin(turn) * rim, rim * 0.5, C.white);
  }
  box(x, l - rim, t - rim, w + rim * 2, h + rim * 2, rim * 3.2, C.white);
  box(x, l, t, w, h, rim * 2.3, fill);
}

/**
 * Builds an app on a stage. `now` runs from 0: the cloth drops, the title
 * flies in on ropes, stagehands push in the rest, and the button pops up at
 * 3.2. The app goes live at `BUILT`.
 */
export const BUILT = 4.6;
export function buildShow(x: X, show: Show, l: number, top: number, w: number, h: number, now: number, t: number) {
  const { kind, title } = show, floor = top + h, live = now - BUILT, deck = h * 0.12, s = h * 0.15;
  // painted cloth
  const drop = spring(clamp(now / 0.7));
  if (now > 0) { x.fillStyle = cloth[kind]; x.fillRect(l, top - h * (1 - Math.min(1, drop)), w, h); }
  x.fillStyle = WOOD; x.fillRect(l, floor - deck, w, deck);
  for (let i = 1; i < 12; i++) { x.fillStyle = PLANK; x.fillRect(l + (i * w) / 12, floor - deck, Math.max(1, w * 0.002), deck); }

  // the picture comes from the left, the list from the right
  const a = during(now, 1.1, 2.4), pw = w * 0.5, ph = h * 0.48, pl = l + w * 0.07 - (1 - a) * w * 0.75, pt = top + h * 0.335;
  if (a > 0) {
    flat(x, pl, pt, pw, ph, floor - deck * 0.5, C.white, a * 14);
    x.save(); x.beginPath(); x.roundRect(pl, pt, pw, ph, h * 0.06); x.clip(); x.translate(pl, pt); picture(x, kind, pw, ph, t, live); x.restore();
    if (a < 1) person(x, pl - s * 0.55, floor - deck * 0.3, s, HANDS[0], { walk: now * 13, left: 0.42, right: 0.42, lean: 0.2 });
  }
  const b = during(now, 1.9, 3.1), cw = w * 0.27, cl = l + w * 0.65 + (1 - b) * w * 0.6, ch = h * 0.27;
  if (b > 0) {
    flat(x, cl, pt, cw, ch, floor - deck * 0.5, C.white, -b * 12);
    for (let i = 0; i < 3; i++) {
      const y = pt + ch * (0.2 + i * 0.3), grow = live > 0 ? spring(clamp((live - i * 0.15) / 0.6)) : 0.35;
      circle(x, cl + ch * 0.2, y, ch * 0.105, [C.pink, C.cyan, C.amber][i]);
      box(x, cl + ch * 0.38, y - ch * 0.07, (cw - ch * 0.55) * [0.95, 0.72, 0.5][i] * grow, ch * 0.14, ch * 0.07, [C.violet, C.blue, C.green][i]);
    }
    if (b < 1) person(x, cl + cw + s * 0.55, floor - deck * 0.3, s, HANDS[1], { walk: now * 13, left: 0.42, right: 0.42, lean: 0.2, flip: true });
  }
  // the title flies in on ropes
  const c = now < 0.5 ? 0 : spring(clamp((now - 0.5) / 0.9)), bh = h * 0.17, by = top + h * 0.115 - (1 - c) * h * 0.45;
  if (c > 0) {
    for (const m of [0.2, 0.8]) { x.fillStyle = PLANK; x.fillRect(l + w * m, top, Math.max(1.5, h * 0.008), Math.max(0, by - top)); }
    box(x, l + w * 0.07, by, w * 0.85, bh, bh * 0.36, C.ink);
    for (let i = 0; i < 3; i++) circle(x, l + w * 0.89 - i * bh * 0.42, by + bh / 2, bh * 0.12, [C.pink, C.yellow, C.green][i]);
    fitText(x, title, l + w * 0.07 + bh * 0.45, by + bh * 0.54, bh * 0.62, w * 0.85 - bh * 2.2, C.white, "left");
  }
  // the button springs up through a trapdoor
  const d = spring(clamp((now - 3.2) / 0.45)), press = live > -0.12 && live < 0.16 ? 1 : 0, gh = h * 0.17;
  if (d > 0) {
    x.save(); x.translate(l + w * 0.785, pt + ph - gh / 2 + press * gh * 0.1); x.scale(d, d);
    box(x, -cw / 2, -gh / 2 + gh * 0.12, cw, gh, gh * 0.42, C.ink);
    box(x, -cw / 2, -gh / 2 + press * gh * 0.08, cw, gh, gh * 0.42, live > 0 ? C.yellow : C.pink);
    fitText(x, action[kind], 0, gh * 0.04 + press * gh * 0.08, gh * 0.52, cw * 0.8, C.ink);
    x.restore();
  }
  return { button: [l + w * 0.785, pt + ph - gh / 2] as const, live };
}

/** A visitor's pointer. */
export function pointer(x: X, px: number, py: number, s: number) {
  x.fillStyle = C.ink; x.strokeStyle = C.white; x.lineWidth = s * 0.16; x.lineJoin = "round";
  x.beginPath(); x.moveTo(px, py);
  for (const [a, b] of [[0, 1], [0.26, 0.76], [0.44, 1.16], [0.64, 1.07], [0.46, 0.68], [0.8, 0.66]]) x.lineTo(px + a * s, py + b * s);
  x.closePath(); x.stroke(); x.fill();
}
