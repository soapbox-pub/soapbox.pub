/* The characters and props that npanel's scenes share. */
import { box, C, circle, text } from "@/components/scene/draw";

type X = CanvasRenderingContext2D;

export const SKINS = ["#8a5a3c", "#e8a87c", "#5c3a26", "#f2c39b", "#b97a50"];

/** Canvas pixels for each CSS pixel, so labels can keep a readable size. */
export const density = (x: X) => x.canvas.width / Math.max(1, x.canvas.clientWidth);

/** Text shrunk to fit a width. */
export function fitText(x: X, s: string, px: number, py: number, size: number, max: number, fill: string, align: CanvasTextAlign = "center", weight = 800) {
  x.font = `${weight} ${size}px "Outfit Variable", Outfit, sans-serif`;
  const w = x.measureText(s).width;
  text(x, s, px, py, w > max ? (size * max) / w : size, fill, align, weight);
}

/** A label in a rounded pill, centred on a point. Returns its width. */
export function pill(x: X, s: string, cx: number, cy: number, size: number, bg: string, fg: string) {
  x.font = `800 ${size}px "Outfit Variable", Outfit, sans-serif`;
  const w = x.measureText(s).width + size * 1.4;
  box(x, cx - w / 2, cy - size * 0.85, w, size * 1.7, size * 0.85, bg);
  text(x, s, cx, cy + size * 0.06, size, fg);
  return w;
}

export function line(x: X, pts: number[][], width: number, color: string) {
  x.strokeStyle = color;
  x.lineWidth = width;
  x.lineCap = x.lineJoin = "round";
  x.beginPath();
  pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.stroke();
}

/**
 * Your server: a small amber box with a face. `s` is its height, and the
 * point is the middle of its feet. `shades` drops sunglasses on, from 0 to 1.
 */
export function server(x: X, cx: number, foot: number, s: number, t: number, { look = 0, smile = 1, shades = 0, squash = 0 }: { look?: number; smile?: number; shades?: number; squash?: number } = {}) {
  const w = s * 1.36;
  x.save();
  x.translate(cx, foot);
  x.scale(1 + squash * 0.25, 1 - squash * 0.25);
  for (const f of [-1, 1]) box(x, f * w * 0.27 - s * 0.13, -s * 0.12, s * 0.26, s * 0.12, s * 0.05, C.ink);
  box(x, -w / 2 - s * 0.05, -s * 1.03, w + s * 0.1, s * 1.0, s * 0.25, C.white);
  box(x, -w / 2, -s * 0.98, w, s * 0.9, s * 0.2, C.amber);
  // drive bay and lights
  box(x, -w * 0.4, -s * 0.3, w * 0.5, s * 0.09, s * 0.045, C.ink);
  for (let i = 0; i < 3; i++) circle(x, w * (0.2 + i * 0.1), -s * 0.255, s * 0.045, Math.sin(t * (7 + i * 3) + i * 2) > -0.2 ? [C.green, C.yellow, C.cyan][i] : C.white);
  // face
  const blink = t % 3.7 < 0.13 ? 0.12 : 1;
  for (const e of [-1, 1]) {
    x.fillStyle = C.ink;
    x.beginPath();
    x.ellipse(e * w * 0.17 + look * s * 0.05, -s * 0.73, s * 0.075, s * 0.095 * blink, 0, 0, 7);
    x.fill();
    if (blink === 1) circle(x, e * w * 0.17 + look * s * 0.05 + s * 0.025, -s * 0.765, s * 0.026, C.white);
  }
  x.fillStyle = C.ink;
  x.beginPath();
  x.moveTo(-s * 0.17, -s * 0.56);
  x.lineTo(s * 0.17, -s * 0.56);
  x.quadraticCurveTo(s * 0.13, -s * (0.56 - 0.2 * smile), 0, -s * (0.56 - 0.2 * smile));
  x.quadraticCurveTo(-s * 0.13, -s * (0.56 - 0.2 * smile), -s * 0.17, -s * 0.56);
  x.fill();
  if (shades > 0) {
    const y = -s * 0.75 - (1 - shades) * s * 1.5;
    box(x, -w * 0.36, y - s * 0.12, w * 0.72, s * 0.07, s * 0.03, C.ink);
    for (const e of [-1, 1]) {
      box(x, e * w * 0.18 - s * 0.19, y - s * 0.11, s * 0.38, s * 0.23, s * 0.08, C.ink);
      line(x, [[e * w * 0.18 - s * 0.08, y + s * 0.04], [e * w * 0.18 + s * 0.01, y - s * 0.05]], s * 0.03, C.cyan);
    }
  }
  x.restore();
}

/** Someone, standing on `foot`. `s` is their height. `arms` goes from down (0) to up (1). */
export function person(x: X, cx: number, foot: number, s: number, { shirt = C.pink, skin = SKINS[0], hair = C.ink, arms = 0, walk = 0, face = "smile", pants = C.ink }: { shirt?: string; skin?: string; hair?: string; arms?: number; walk?: number; face?: "smile" | "worried" | "joy" | "none"; pants?: string } = {}) {
  x.save();
  x.translate(cx, foot);
  const step = Math.sin(walk) * s * 0.12;
  line(x, [[-s * 0.07, -s * 0.34], [-s * 0.08 + step, -s * 0.03]], s * 0.11, pants);
  line(x, [[s * 0.07, -s * 0.34], [s * 0.08 - step, -s * 0.03]], s * 0.11, pants);
  for (const a of [-1, 1]) {
    const up = arms * s * 0.42;
    line(x, [[a * s * 0.13, -s * 0.6], [a * s * (0.25 + arms * 0.02), -s * 0.45 - up * 0.45], [a * s * (0.22 + arms * 0.05), -s * 0.32 - up * 1.25]], s * 0.085, shirt);
    circle(x, a * s * (0.22 + arms * 0.05), -s * 0.32 - up * 1.25, s * 0.052, skin);
  }
  box(x, -s * 0.16, -s * 0.67, s * 0.32, s * 0.37, s * 0.1, shirt);
  circle(x, 0, -s * 0.82, s * 0.155, skin);
  x.fillStyle = hair;
  x.beginPath();
  x.arc(0, -s * 0.85, s * 0.17, Math.PI * 0.96, Math.PI * 2.04);
  x.fill();
  if (face !== "none") {
    circle(x, -s * 0.055, -s * 0.81, s * 0.019, C.ink);
    circle(x, s * 0.055, -s * 0.81, s * 0.019, C.ink);
    x.fillStyle = x.strokeStyle = C.ink;
    x.lineWidth = s * 0.02;
    x.beginPath();
    if (face === "worried") { x.arc(0, -s * 0.71, s * 0.045, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
    else if (face === "joy") { x.arc(0, -s * 0.765, s * 0.06, 0, Math.PI); x.fill(); }
    else { x.arc(0, -s * 0.775, s * 0.05, 0.2, Math.PI - 0.2); x.stroke(); }
  }
  x.restore();
}

/** Pictures for a canvas. Ones that fail to load are left out. */
export function picture(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  return img;
}

/** A picture cropped to a circle with a rim, or a letter until it has loaded. */
export function badge(x: X, img: HTMLImageElement | undefined, name: string, cx: number, cy: number, r: number, color: string, scale = 1) {
  circle(x, cx, cy, r * 1.16, C.white);
  circle(x, cx, cy, r, img ? C.white : color);
  if (img?.complete && img.naturalWidth) {
    x.save();
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.clip();
    x.drawImage(img, cx - r * scale, cy - r * scale, r * 2 * scale, r * 2 * scale);
    x.restore();
  } else if (img) text(x, name[0].toUpperCase(), cx, cy + r * 0.08, r * 1.2, C.ink);
  else emblem(x, name, cx, cy, r * 1.15);
}

/** Logos for the made-up apps, drawn about `s` tall. */
export function emblem(x: X, name: string, cx: number, cy: number, s: number, fill: string = C.ink) {
  const p = (pts: number[][]) => { x.fillStyle = fill; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fill(); };
  const star = (px: number, py: number, r: number) => p(Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return [px + Math.cos(a) * q, py + Math.sin(a) * q]; }));
  x.save();
  x.translate(cx, cy);
  if (name === "Pizza Vote") {
    x.fillStyle = fill; x.beginPath(); x.moveTo(0, s * 0.5); x.lineTo(-s * 0.42, -s * 0.28); x.quadraticCurveTo(0, -s * 0.52, s * 0.42, -s * 0.28); x.fill();
    for (const [a, b] of [[-0.14, -0.18], [0.16, -0.12], [0, 0.12]]) circle(x, a * s, b * s, s * 0.08, C.white);
  } else if (name === "Plant Pal") {
    line(x, [[0, s * 0.48], [0, -s * 0.05]], s * 0.09, fill);
    x.fillStyle = fill;
    for (const d of [-1, 1]) { x.beginPath(); x.moveTo(0, s * 0.12); x.quadraticCurveTo(d * s * 0.02, -s * 0.42, d * s * 0.46, -s * 0.4); x.quadraticCurveTo(d * s * 0.46, s * 0.08, 0, s * 0.12); x.fill(); }
  } else if (name === "Lift Log") {
    line(x, [[-s * 0.4, 0], [s * 0.4, 0]], s * 0.1, fill);
    for (const d of [-1, 1]) { box(x, d * s * 0.29 - s * 0.075, -s * 0.34, s * 0.15, s * 0.68, s * 0.05, fill); box(x, d * s * 0.46 - s * 0.06, -s * 0.2, s * 0.12, s * 0.4, s * 0.05, fill); }
  } else if (name === "Band Site" || name === "Beat Box") {
    line(x, [[-s * 0.18, s * 0.28], [-s * 0.18, -s * 0.36], [s * 0.28, -s * 0.46], [s * 0.28, s * 0.18]], s * 0.1, fill);
    circle(x, -s * 0.29, s * 0.3, s * 0.15, fill); circle(x, s * 0.17, s * 0.2, s * 0.15, fill);
  } else if (name === "Trip Map") {
    circle(x, 0, -s * 0.14, s * 0.32, fill); p([[-s * 0.28, 0], [s * 0.28, 0], [0, s * 0.52]]); circle(x, 0, -s * 0.14, s * 0.12, C.white);
  } else if (name === "Quiz Night") {
    text(x, "?", 0, s * 0.05, s * 1.05, fill);
  } else if (name === "Tip Jar") {
    box(x, -s * 0.3, -s * 0.26, s * 0.6, s * 0.72, s * 0.14, fill); box(x, -s * 0.34, -s * 0.42, s * 0.68, s * 0.12, s * 0.05, fill); circle(x, 0, s * 0.1, s * 0.16, C.yellow);
  } else if (name === "Dream Log") {
    x.fillStyle = fill; x.beginPath(); x.arc(0, 0, s * 0.42, 0.6, 5.0); x.quadraticCurveTo(-s * 0.16, s * 0.02, s * 0.35, s * 0.24); x.fill();
  } else if (name === "Pixel Pets") {
    circle(x, 0, s * 0.18, s * 0.22, fill);
    for (const [a, b] of [[-0.34, -0.02], [-0.13, -0.26], [0.13, -0.26], [0.34, -0.02]]) circle(x, a * s, b * s, s * 0.105, fill);
  } else if (name === "Chore Wars") {
    line(x, [[-s * 0.36, 0], [-s * 0.1, s * 0.28], [s * 0.38, -s * 0.3]], s * 0.17, fill);
  } else star(0, s * 0.02, s * 0.52);
  x.restore();
}
