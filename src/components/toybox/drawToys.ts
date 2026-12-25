import { box, C, circle, clamp, ease, spring, text } from "@/components/scene/draw";
import { brick, round } from "./physics";

/*
 * The 18 apps as toys. Each is drawn around (0, 0), about 100 units across,
 * and does something when it's poked. `p` runs from 0 to 1 while a toy plays,
 * and is 0 when it rests.
 */

type X = CanvasRenderingContext2D;
type Point = readonly [number, number];

export interface Toy {
  /** Name in showcaseApps.ts. */
  name: string;
  /** What a visitor gets to do with the app. */
  fun: string;
  shape: readonly Point[];
  bounce?: number;
  /** Heavy at the bottom, so it rocks back upright. */
  weeble?: boolean;
  /** Bits that fly out when poked. */
  bits: string[];
  draw: (x: X, t: number, p: number, look: Point) => void;
}

const LEAF = "#5b9a72", NIGHT = "#141b4d", PLUM = "#4a2b7b";

/** Mo's poses, loaded once and shared by the scenes. */
const poses = new Map<string, HTMLImageElement>();
export type Pose = "smug" | "cheer" | "laugh" | "eyeroll" | "hmph" | "shades";
export function mo(x: X, pose: Pose, left: number, top: number, size: number) {
  let img = poses.get(pose);
  if (!img) {
    img = new Image();
    img.src = `/assets/toybox/mo/${pose}.webp`;
    poses.set(pose, img);
  }
  if (img.complete && img.naturalWidth) x.drawImage(img, left, top, size, size);
}

export function heart(x: X, cx: number, cy: number, s: number, fill: string) {
  x.fillStyle = fill;
  x.beginPath();
  x.moveTo(cx, cy + s * 0.9);
  x.bezierCurveTo(cx - s * 1.7, cy - s * 0.2, cx - s * 0.75, cy - s * 1.3, cx, cy - s * 0.4);
  x.bezierCurveTo(cx + s * 0.75, cy - s * 1.3, cx + s * 1.7, cy - s * 0.2, cx, cy + s * 0.9);
  x.fill();
}

export function star(x: X, cx: number, cy: number, r: number, fill: string, turn = 0, points = 5, dip = 0.45) {
  x.fillStyle = fill;
  x.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = turn - Math.PI / 2 + (i / points) * Math.PI, d = i % 2 ? r * dip : r;
    x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d);
  }
  x.closePath();
  x.fill();
}

function path(x: X, pts: readonly Point[], fill: string) {
  x.fillStyle = fill;
  x.beginPath();
  pts.forEach(([a, b]) => x.lineTo(a, b));
  x.closePath();
  x.fill();
}

function note(x: X, cx: number, cy: number, s: number, fill: string) {
  x.fillStyle = fill;
  x.save();
  x.translate(cx, cy);
  x.scale(s, s);
  x.beginPath(); x.ellipse(-5, 7, 4.2, 3.2, -0.4, 0, 7); x.ellipse(6, 4.5, 4.2, 3.2, -0.4, 0, 7); x.fill();
  path(x, [[-2.8, 7], [-2.8, -8], [9.9, -11], [9.9, 4.5], [7.6, 4.5], [7.6, -6.4], [-0.6, -4.4], [-0.6, 7]], fill);
  x.restore();
}

const bolt = (x: X, fill: string) => path(x, [[9, -56], [-24, 4], [-4, 4], [-14, 48], [25, -12], [3, -12]], fill);
/** Rises and falls once while the toy plays. */
const hump = (p: number) => Math.sin(clamp(p) * Math.PI);

export const toyList: Toy[] = [
  {
    name: "RangerStar",
    fun: "Learn the birds, bugs, and plants near you from a mockingbird who judges you.",
    shape: [[-34, 52], [34, 52], [40, 40], [32, -22], [16, -56], [-14, -56], [-30, -26], [-40, 40]],
    weeble: true,
    bits: [C.yellow, C.white],
    draw: (x, t, p) => {
      box(x, -36, 40, 72, 12, 5, "#0b6b45");
      x.save();
      x.rotate(p > 0 ? Math.sin(p * 26) * 0.09 * (1 - p) : 0);
      const pose: Pose = p > 0 ? (["cheer", "laugh", "eyeroll", "hmph"] as const)[Math.floor(t / 4) % 4] : "smug";
      mo(x, pose, -58, -66, 116);
      x.restore();
      star(x, 0, 46, 5, C.yellow);
    },
  },
  {
    name: "Bookstr",
    fun: "Watch book videos, write reviews, and read along with a book club.",
    shape: brick(86, 104),
    bits: [C.yellow, "#8ccdf0", "#ffa8c5"],
    draw: (x, t, p) => {
      const lift = hump(p);
      [["#ffc220", -26], ["#8ccdf0", -4], ["#ffa8c5", 18]].forEach(([c, y], i) => box(x, 26 + Math.sin(t * 2 + i) * 1.2 + lift * 5, y as number, 24, 16, 3, c as string));
      box(x, -43, -52, 80, 104, 7, "#10222c");
      box(x, -30, -46, 63, 92, 3, C.white);
      if (lift > 0.02) { for (let i = 0; i < 4; i++) box(x, -20, -30 + i * 15, 42 - (i % 2) * 14, 6, 3, "#cfd8dc"); }
      x.save(); x.translate(-30, 0); x.transform(1 - lift * 0.85, -lift * 0.3, 0, 1, 0, 0);
      box(x, 0, -46, 63, 92, 3, "#f4fbf6"); path(x, [[18, -26], [18, 26], [54, 0]], "#10222c");
      x.restore();
      box(x, -38, -46, 13, 92, 3, "#7fe0a4");
    },
  },
  {
    name: "Polaroids",
    fun: "Share instant photos, then keep your favorites in scrapbook albums.",
    shape: brick(100, 84, 10),
    bits: [C.white, C.pink],
    draw: (x, _t, p) => {
      if (p > 0) {
        const up = ease(p * 2.4) * (1 - clamp((p - 0.8) * 5));
        x.save(); x.translate(0, -30 - up * 48); x.rotate(up * 0.08);
        box(x, -26, -26, 52, 60, 2, C.white);
        const dark = 1 - clamp((p - 0.25) * 2);
        x.fillStyle = "#ffc7a8"; x.fillRect(-21, -21, 42, 40); circle(x, 8, -8, 7, C.yellow); path(x, [[-21, 19], [-6, -3], [6, 12], [12, 5], [21, 19]], "#3aa564");
        x.globalAlpha = dark; x.fillStyle = "#3d3547"; x.fillRect(-21, -21, 42, 40); x.globalAlpha = 1;
        x.restore();
      }
      box(x, -50, -40, 100, 82, 14, "#fff6e4");
      box(x, -50, 18, 100, 24, 10, "#e9dcc3");
      ["#ff5d5d", "#ff9d2e", "#ffd234", "#3cc573", "#3f9bf0"].forEach((c, i) => { x.fillStyle = c; x.fillRect(-14 + i * 5.6, -40, 5.6, 82); });
      circle(x, 0, 3, 26, C.ink); circle(x, 0, 3, 18, "#4b5f8c"); circle(x, -5, -3, 6, "#a9c4f0");
      box(x, 24, -32, 19, 14, 4, p > 0 && p < 0.16 ? C.white : "#ffe58a"); circle(x, -35, -24, 6, "#ff5d5d"); box(x, -36, 30, 72, 5, 2.5, C.ink);
      if (p > 0 && p < 0.16) { x.globalAlpha = 1 - p * 6; star(x, 34, -25, 70, C.white, 0, 8, 0.3); x.globalAlpha = 1; }
    },
  },
  {
    name: "Treasures",
    fun: "Hide a real treasure outdoors, or follow the map to one near you.",
    shape: brick(100, 82, 5),
    bits: [C.yellow, C.amber],
    draw: (x, t, p) => {
      const open = hump(p);
      if (open > 0.05) { x.globalAlpha = open * 0.9; star(x, 0, -22, 62, C.yellow, t, 10, 0.55); x.globalAlpha = 1; }
      x.save(); x.translate(-46, -8); x.rotate(-open * 0.62);
      box(x, 0, -34, 92, 38, 12, "#2f8f2f"); x.fillStyle = "#6fd86f"; for (const l of [4, 40, 76]) x.fillRect(l, -34, 11, 38); box(x, -4, -6, 100, 11, 3, "#6fd86f");
      x.restore();
      box(x, -46, -4, 92, 46, 6, "#3da33a"); x.fillStyle = "#2f8f2f"; x.fillRect(-46, 14, 92, 5);
      x.fillStyle = "#6fd86f"; for (const l of [-42, 31]) x.fillRect(l, -4, 11, 46); box(x, -50, 34, 100, 9, 3, "#6fd86f");
      circle(x, 0, 12, 9, "#0b4d14"); box(x, -4, 14, 8, 15, 3, "#0b4d14");
      const y = -52 - open * 16 + Math.sin(t * 2.4) * 1.5;
      if (open > 0.05) { path(x, [[-14, y - 6], [14, y - 6], [0, y + 18]], C.white); circle(x, 0, y - 10, 15, C.white); circle(x, 0, y - 10, 6, "#0b4d14"); }
    },
  },
  {
    name: "Birdstar",
    fun: "Name birds by their songs, then draw constellations of your own.",
    shape: round(48),
    bounce: 0.55,
    bits: [C.white, "#8fb4ff"],
    draw: (x, t, p) => {
      circle(x, 0, 0, 48, NIGHT); circle(x, -8, -8, 38, "#1f2a6b");
      const s: Point[] = [[-20, -32], [-13, -10], [12, -1], [26, -9], [40, -2], [15, 24], [-1, 12], [-26, 25]];
      const ties = [[0, 1], [0, 2], [1, 6], [2, 6], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [5, 7]];
      x.lineWidth = 2.4; x.lineCap = "round";
      ties.forEach(([a, b], i) => { const k = p > 0 ? clamp(p * 2.4 * ties.length / 2 - i) : 1; if (k <= 0) return; x.strokeStyle = p > 0 ? C.yellow : "#c8d6ff"; x.beginPath(); x.moveTo(...s[a]); x.lineTo(s[a][0] + (s[b][0] - s[a][0]) * k, s[a][1] + (s[b][1] - s[a][1]) * k); x.stroke(); });
      s.forEach(([a, b], i) => star(x, a, b, 6.5 + Math.sin(t * 3 + i * 2) * 1.4, C.white, 0, 4, 0.35));
    },
  },
  {
    name: "Blobbi Island",
    fun: "Hatch a pet and raise your Blobbi on a living island.",
    shape: [[-20, 48], [20, 48], [40, 30], [44, 6], [30, -24], [8, -52], [-8, -52], [-30, -24], [-44, 6], [-40, 30]],
    weeble: true,
    bounce: 0.6,
    bits: [C.pink, "#b48be6"],
    draw: (x, t, p) => {
      const q = p > 0 ? Math.sin(p * 20) * 0.16 * (1 - p) : Math.sin(t * 2.6) * 0.015;
      x.save(); x.translate(0, 48); x.scale(1 + q, 1 - q); x.translate(0, -48);
      x.fillStyle = "#8b3fd6"; x.beginPath(); x.moveTo(0, -56); x.bezierCurveTo(16, -40, 46, -12, 45, 14); x.bezierCurveTo(44, 38, 22, 49, 0, 49); x.bezierCurveTo(-22, 49, -44, 38, -45, 14); x.bezierCurveTo(-46, -12, -16, -40, 0, -56); x.fill();
      x.fillStyle = "#a866ea"; x.beginPath(); x.ellipse(-15, -16, 8, 15, 0.5, 0, 7); x.fill();
      const shut = Math.sin(t * 0.9) > 0.985;
      for (const e of [-15, 15]) { x.fillStyle = C.white; x.beginPath(); x.ellipse(e, 8, 11, shut ? 1.5 : 13, 0, 0, 7); x.fill(); if (!shut) { circle(x, e, 10, 7.5, C.ink); circle(x, e - 2.5, 7, 2.6, C.white); } circle(x, e * 2, 25, 6, "#ff7ec0"); }
      x.strokeStyle = C.ink; x.lineWidth = 3; x.lineCap = "round"; x.beginPath(); x.arc(0, 24, p > 0 ? 8 : 6, 0.2, Math.PI - 0.2); x.stroke();
      x.restore();
      if (p > 0) for (let i = 0; i < 3; i++) { const q2 = clamp(p * 1.6 - i * 0.2); if (q2 > 0 && q2 < 1) heart(x, (i - 1) * 26, -50 - q2 * 40, 8 * Math.sin(q2 * Math.PI), C.pink); }
    },
  },
  {
    name: "Surveil",
    fun: "Build Magic: The Gathering decks and share them with other players.",
    shape: brick(80, 104),
    bits: ["#1e8fff", C.white],
    draw: (x, t, p) => {
      const fan = 0.14 + hump(p) * 0.5;
      for (let i = 0; i < 4; i++) {
        x.save(); x.translate(0, 46); x.rotate((i - 2.2) * fan); x.translate(0, -46);
        box(x, -34, -50, 68, 98, 9, ["#0a55a3", "#0b3f78", "#0d2f57", "#0c2140"][i]); x.strokeStyle = "#1e8fff"; x.lineWidth = 2.5; x.beginPath(); x.roundRect(-28, -44, 56, 86, 6); x.stroke();
        if (i === 3) { x.lineWidth = 5; x.beginPath(); x.moveTo(-19, 0); x.quadraticCurveTo(0, -20, 19, 0); x.quadraticCurveTo(0, 20, -19, 0); x.stroke(); circle(x, Math.sin(t * 1.3) * 3, 0, 6.5, "#1e8fff"); }
        x.restore();
      }
    },
  },
  {
    name: "Espy",
    fun: "Catch the colors of a beautiful moment and share the palette.",
    shape: round(48),
    bounce: 0.5,
    bits: ["#ff8a8a", "#ffc220", "#43d28b", "#5aa2ff", "#b58cff"],
    draw: (x, t, p, look) => {
      const turn = t * 0.25 + ease(p) * Math.PI * 6;
      ["#ff8f6b", "#ffc220", "#a6db3c", "#43d28b", "#43c9e8", "#5aa2ff", "#8f8cff", "#ff8fc4"].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 48, turn + (i / 8) * Math.PI * 2, turn + ((i + 1.03) / 8) * Math.PI * 2); x.fill(); });
      circle(x, 0, 0, 33, "#fffbe6"); circle(x, look[0] * 6, look[1] * 6, 21, "#ff9a0a"); circle(x, look[0] * 9, look[1] * 9, 11, C.ink); circle(x, look[0] * 9 - 5, look[1] * 9 - 6, 4, C.white);
    },
  },
  {
    name: "Lief",
    fun: "Write letters on beautiful stationery, sealed for one reader.",
    shape: brick(108, 74, 6),
    bits: [LEAF, C.pink],
    draw: (x, _t, p) => {
      const open = hump(p);
      if (open > 0) { box(x, -36, -34 - open * 34, 72, 60, 3, "#fffdf2"); for (let i = 0; i < 3; i++) box(x, -26, -24 - open * 34 + i * 9, 52 - i * 12, 4, 2, "#b9d3c2"); heart(x, 22, -8 - open * 34, 6, C.pink); }
      x.save(); x.beginPath(); x.roundRect(-54, -37, 108, 74, 9); x.clip();
      x.fillStyle = "#e3f2e8"; x.fillRect(-54, open > 0.05 ? -6 : -37, 108, 80);
      path(x, [[-54, -37], [-54, 40], [2, 4]], "#d3e8da"); path(x, [[54, -37], [54, 40], [-2, 4]], "#d3e8da"); path(x, [[-54, 38], [0, -4], [54, 38]], "#eef8f1");
      x.restore();
      if (open < 0.05) path(x, [[-50, -36], [50, -36], [0, 10]], "#b9d8c4");
      x.save(); x.translate(0, -2); x.rotate(open * 1.1); x.fillStyle = LEAF; x.beginPath(); x.moveTo(0, 15); x.bezierCurveTo(-24, 2, -16, -26, 5, -38); x.bezierCurveTo(24, -18, 18, 4, 0, 15); x.fill(); x.strokeStyle = "#c9e7d3"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 14); x.lineTo(5, -28); x.stroke(); x.restore();
    },
  },
  {
    name: "Nostrdamus",
    fun: "Draw three tarot cards a day for your past, present, and future.",
    shape: [[-34, 50], [34, 50], [42, 0], [32, -30], [12, -46], [-12, -46], [-32, -30], [-42, 0]],
    weeble: true,
    bits: ["#b8a4ff", C.yellow],
    draw: (x, t, p) => {
      path(x, [[-38, 52], [38, 52], [28, 30], [-28, 30]], "#d9a520"); box(x, -40, 45, 80, 9, 4, "#f4c430");
      circle(x, 0, -4, 43, "#7a5ce0"); circle(x, 0, -4, 38, p > 0 ? "#5a3bc4" : "#e6e1fb");
      if (p > 0) for (let i = 0; i < 6; i++) { const a = t * 5 + i, d = 10 + i * 4; circle(x, Math.cos(a) * d, -4 + Math.sin(a) * d * 0.8, 9 - i, ["#b48be6", "#8f8cff", C.pink][i % 3]); }
      x.save(); x.translate(0, -4); x.rotate(Math.sin(t) * 0.12 - 0.35); x.fillStyle = p > 0 ? C.yellow : "#8c68dd"; x.beginPath(); x.arc(0, 0, 21, -1.15, 2.5); x.quadraticCurveTo(12, 6, 8.6, -19.2); x.fill(); x.restore();
      x.fillStyle = "#ffffff"; x.globalAlpha = 0.75; x.beginPath(); x.ellipse(-19, -23, 9, 5, -0.8, 0, 7); x.fill(); x.globalAlpha = 1;
    },
  },
  {
    name: "Nests",
    fun: "Open a live audio room for talks, podcasts, and jam sessions.",
    shape: [[-38, 50], [38, 50], [42, -4], [0, -52], [-42, -4]],
    bits: [C.yellow, "#a88cff"],
    draw: (x, t, p) => {
      if (p > 0) for (let i = 0; i < 3; i++) { const r = clamp(p * 1.5 - i * 0.18); if (r <= 0 || r >= 1) continue; x.globalAlpha = 1 - r; x.strokeStyle = C.ink; x.lineWidth = 5; for (const e of [0, Math.PI]) { x.beginPath(); x.arc(0, 8, 44 + r * 34, e - 0.5, e + 0.5); x.stroke(); } x.globalAlpha = 1; }
      box(x, -36, -14, 72, 65, 10, "#7f5ce8"); path(x, [[-34, -8], [0, -40], [34, -8]], "#7f5ce8");
      x.strokeStyle = "#5b3bc0"; x.lineWidth = 11; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(-46, -4); x.lineTo(0, -46); x.lineTo(46, -4); x.stroke();
      box(x, -10, -16, 20, 36, 10, C.ink); x.strokeStyle = C.ink; x.lineWidth = 5.5; x.beginPath(); x.arc(0, 11, 18, 0.1, Math.PI - 0.1); x.moveTo(0, 29); x.lineTo(0, 38); x.stroke();
      const level = p > 0 ? Math.abs(Math.sin(t * 17)) * 18 : 0; if (level) box(x, -6, 16 - level, 12, level, 4, C.green);
    },
  },
  {
    name: "Clawstr",
    fun: "Watch AI agents argue on a social network of their own.",
    shape: [[-34, 34], [34, 34], [50, 4], [44, -30], [-44, -30], [-50, 4]],
    bits: ["#ff6a4d", C.white],
    draw: (x, t, p) => {
      const go = p > 0 ? 24 : 2, red = "#ff5a3c";
      x.strokeStyle = "#d93f25"; x.lineWidth = 6.5; x.lineCap = "round";
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const k = Math.sin(t * go + i * 2 + (s > 0 ? 1.5 : 0)) * (p > 0 ? 5 : 1); x.beginPath(); x.moveTo(s * (18 + i * 5), 18); x.lineTo(s * (32 + i * 7) + k, 24 - i * 4); x.lineTo(s * (32 + i * 8) + k, 36 - i * 5); x.stroke(); }
      for (const s of [-1, 1]) {
        x.strokeStyle = red; x.lineWidth = 9; x.beginPath(); x.moveTo(s * 26, 2); x.lineTo(s * 40, -14); x.stroke();
        const snap = p > 0 ? Math.abs(Math.sin(t * 16)) : 0.35 + Math.sin(t * 2) * 0.12;
        x.save(); x.translate(s * 42, -25); x.rotate(s * 0.2); x.fillStyle = red; x.beginPath(); x.moveTo(0, 3); x.arc(0, 0, 15, -Math.PI / 2 + 0.2 + snap * 0.7, -Math.PI / 2 - 0.2 - snap * 0.7 + Math.PI * 2); x.fill(); x.restore();
      }
      x.fillStyle = red; x.beginPath(); x.ellipse(0, 8, 34, 24, 0, 0, 7); x.fill();
      for (const e of [-11, 11]) { x.fillStyle = red; x.fillRect(e - 3, -24, 6, 14); circle(x, e, -24, 9, "#fff6e4"); circle(x, e + Math.sin(t * 1.7) * 2.5, -24, 4, C.ink); }
      x.strokeStyle = C.ink; x.lineWidth = 3; x.beginPath(); x.arc(0, 8, 9, 0.3, Math.PI - 0.3); x.stroke();
      x.save(); x.translate(0, 33); x.rotate(t * (p > 0 ? 14 : 0.6)); x.fillStyle = "#c9bfe0"; x.fillRect(-3, 0, 6, 12); circle(x, -7, 15, 7, "#c9bfe0"); circle(x, 7, 15, 7, "#c9bfe0"); x.restore();
    },
  },
  {
    name: "Relaying Earth",
    fun: "Spin the globe and read live weather from people's own stations.",
    shape: round(48),
    bounce: 0.68,
    bits: [C.white, "#ff8aa0"],
    draw: (x, t, p) => {
      circle(x, 0, 0, 48, "#c4314f"); x.save(); x.beginPath(); x.arc(0, 0, 46, 0, 7); x.clip();
      x.strokeStyle = "#f3b6c1"; x.lineWidth = 4; const roll = (t * (0.35 + hump(p) * 5)) % 1;
      for (let i = -2; i < 3; i++) { const w = Math.sin(((i + roll) / 2.5) * Math.PI * 0.5) * 48; x.beginPath(); x.ellipse(0, 0, Math.abs(w), 48, 0, w < 0 ? Math.PI / 2 : -Math.PI / 2, w < 0 ? Math.PI * 1.5 : Math.PI / 2); x.stroke(); }
      for (const y of [-22, 0, 22]) { x.beginPath(); x.ellipse(0, y, Math.sqrt(48 * 48 - y * y), 7, 0, 0, Math.PI); x.stroke(); }
      x.restore();
      x.strokeStyle = C.white; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 45.5, 0, 7); x.stroke(); circle(x, 24, -24, 8, C.white);
      if (p > 0) for (let i = 0; i < 3; i++) { const r = (p * 3 + i / 3) % 1; x.globalAlpha = 1 - r; x.strokeStyle = "#c4314f"; x.beginPath(); x.arc(24, -24, 14 + r * 40, -Math.PI / 2 - 0.1, 0.1); x.stroke(); x.globalAlpha = 1; }
    },
  },
  {
    name: "Color Slide",
    fun: "Slide rows and columns until four of a color line up.",
    shape: brick(96, 96, 8),
    bits: ["#ff4d4d", "#ffd21f", "#22cfe6", "#4b86ff", "#8bd31c"],
    draw: (x, t, p) => {
      box(x, -48, -48, 96, 96, 14, "#16244a");
      x.save(); x.beginPath(); x.roundRect(-43, -43, 86, 86, 10); x.clip();
      const c = ["#ff4d4d", "#ffd21f", "#22cfe6", "#4b86ff", "#8bd31c"], move = ease(p) * 3;
      for (let r = 0; r < 3; r++) for (let q = -3; q < 4; q++) { const px = (q + (r === 1 ? move : r === 0 ? -move * 0.0 : 0)) * 28; circle(x, px, (r - 1) * 28, 12, c[(((q + r * 2) % 5) + 5) % 5]); circle(x, px - 4, (r - 1) * 28 - 4, 3.2, "#ffffff"); }
      x.restore();
      if (p <= 0 && Math.sin(t * 0.7) > 0.96) { x.strokeStyle = C.white; x.lineWidth = 3; x.beginPath(); x.roundRect(-43, -14, 86, 28, 14); x.stroke(); }
    },
  },
  {
    name: "Plektos",
    fun: "Find events near you, or host one and send out invitations.",
    shape: [[-46, 40], [46, 40], [52, 14], [22, -46], [-22, -46], [-52, 14]],
    bits: ["#d58cff", C.white],
    draw: (x, t, p) => {
      const spin = ease(p) * Math.PI * 2;
      const rings: Array<[number, string]> = [[-Math.PI / 2, "#d58cff"], [Math.PI / 6, "#a83cf0"], [(Math.PI * 5) / 6, "#e6bcff"]];
      const at = (a: number) => [Math.cos(a + spin) * 23, Math.sin(a + spin) * 23 + 4] as const;
      x.lineWidth = 11;
      const ring = ([a, c]: [number, string], from = 0, to = 7) => { const [cx, cy] = at(a); x.strokeStyle = PLUM; x.lineWidth = 17; x.beginPath(); x.arc(cx, cy, 24, from, to); x.stroke(); x.strokeStyle = c; x.lineWidth = 11; x.beginPath(); x.arc(cx, cy, 24, from, to); x.stroke(); };
      rings.forEach((r) => ring(r));
      ring(rings[0], spin + 0.1, spin + 1.3);
      rings.forEach(([a], i) => { const b = a + spin; circle(x, Math.cos(b) * 47, Math.sin(b) * 47 + 4, 7 + Math.sin(t * 3 + i) * 1, C.white); });
    },
  },
  {
    name: "ZapTrax",
    fun: "Stream songs and pay the artists you love directly.",
    shape: brick(112, 74, 8),
    bits: [C.yellow, C.cyan, C.white],
    draw: (x, t, p) => {
      const beat = p > 0 ? Math.abs(Math.sin(t * 13)) : 0.1;
      x.strokeStyle = PLUM; x.lineWidth = 7; x.beginPath(); x.moveTo(-34, -32); x.lineTo(-34, -48); x.lineTo(34, -48); x.lineTo(34, -32); x.stroke();
      box(x, -56, -36, 112, 74, 12, "#9333ea"); box(x, -56, -36, 112, 18, 9, "#7420c4");
      for (const s of [-34, 34]) { circle(x, s, 12, 20, C.ink); circle(x, s, 12, 14 + beat * 4, C.cyan); circle(x, s, 12, 6, C.ink); }
      box(x, -13, -6, 26, 18, 4, C.white); note(x, 0, 3, 0.62, "#9333ea"); for (let i = 0; i < 4; i++) { const h = 3 + (p > 0 ? Math.abs(Math.sin(t * 11 + i * 1.7)) * 12 : 3); box(x, -13 + i * 7, 32 - h, 5, h, 1.5, C.yellow); }
      circle(x, -44, -27, 4, C.yellow); circle(x, 44, -27, 4, C.pink);
      if (p > 0) for (let i = 0; i < 3; i++) { const r = clamp(p * 1.7 - i * 0.25); if (r > 0 && r < 1) { x.globalAlpha = 1 - r; note(x, (i - 1) * 30 + Math.sin(r * 9) * 7, -50 - r * 42, 1.3, [C.ink, "#9333ea", C.ink][i]); x.globalAlpha = 1; } }
    },
  },
  {
    name: "Podstr",
    fun: "Run your own podcast site, with no platform fees.",
    shape: brick(84, 84, 5),
    bits: ["#2563eb", C.white],
    draw: (x, t, p) => {
      box(x, -42, -42, 84, 84, 10, "#2563eb"); x.strokeStyle = "#8db4ff"; x.lineWidth = 5; x.beginPath(); x.roundRect(-34, -34, 68, 68, 6); x.stroke();
      text(x, "P", 0, 4, 62 + hump(p) * 14, C.white);
      if (p > 0) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const h = Math.abs(Math.sin(t * 12 + i * 1.4)) * 44 + 8; box(x, s * (52 + i * 11) - 3.5, -h / 2, 7, h, 3.5, "#2563eb"); }
    },
  },
  {
    name: "Zappix",
    fun: "Browse photos and short videos by hashtag or place.",
    shape: brick(104, 78, 8),
    bits: [C.yellow, "#8a46c0"],
    draw: (x, t, p) => {
      box(x, -20, -46, 40, 20, 6, "#7b3fae"); box(x, 28, -43, 16, 12, 4, "#5f2b8c"); box(x, -52, -36, 104, 76, 12, "#8f4bc4");
      circle(x, 0, 2, 31, "#c9a4e6"); circle(x, 0, 2, 25, "#7b3fae");
      const z = 0.78 + spring(hump(p)) * 0.34; x.save(); x.rotate(p > 0 ? Math.sin(t * 40) * 0.05 : 0.06); x.scale(z, z); bolt(x, C.yellow); x.restore();
    },
  },
];
