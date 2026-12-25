import { box, C, circle } from "@/components/scene/draw";

/* Characters and small shapes shared by the Ecosystem page's scenes. */

export type X = CanvasRenderingContext2D;

export const poly = (x: X, pts: number[][], fill: string) => { x.fillStyle = fill; x.beginPath(); pts.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill(); };
export const oval = (x: X, cx: number, cy: number, rx: number, ry: number, fill: string, turn = 0) => { x.fillStyle = fill; x.beginPath(); x.ellipse(cx, cy, rx, ry, turn, 0, 7); x.fill(); };

/** Kay, the golden key: 100 units tall, standing on (0, 0). `run` moves the legs. */
export function key(x: X, { run = 0, cheer = 0, blink = false, turn = 0 }: { run?: number; cheer?: number; blink?: boolean; turn?: number } = {}) {
  x.save();
  x.rotate(turn);
  x.lineCap = x.lineJoin = "round";
  x.strokeStyle = C.ink; x.lineWidth = 6;
  const s = Math.sin(run) * 13;
  x.beginPath(); x.moveTo(-4, -20); x.lineTo(-5 + s, -2 - Math.max(0, Math.cos(run)) * 8); x.lineTo(3 + s, -2 - Math.max(0, Math.cos(run)) * 8); x.moveTo(5, -20); x.lineTo(6 - s, -2 - Math.max(0, -Math.cos(run)) * 8); x.lineTo(14 - s, -2 - Math.max(0, -Math.cos(run)) * 8); x.stroke();
  box(x, -7, -56, 14, 40, 5, "#ffc21a"); box(x, 4, -30, 17, 8, 3, "#ffc21a"); box(x, 4, -43, 12, 8, 3, "#ffc21a");
  for (const side of [-1, 1]) { const up = cheer ? -20 - cheer * 14 : 9 + Math.sin(run + side) * 6; x.beginPath(); x.moveTo(side * 7, -50); x.lineTo(side * (20 + cheer * 2), -50 + up); x.stroke(); circle(x, side * (20 + cheer * 2), -50 + up, 5, C.white); }
  circle(x, 0, -78, 28, "#ffc21a"); circle(x, 0, -78, 20, "#fff3c4");
  for (const e of [-7, 9]) { if (blink) box(x, e - 4, -81, 8, 2.6, 1.3, C.ink); else { circle(x, e, -80, 4, C.ink); circle(x, e + 1.3, -81.4, 1.4, C.white); } }
  x.fillStyle = C.ink; x.beginPath(); x.arc(1, -73, cheer ? 7 : 5, 0, Math.PI); x.fill();
  x.restore();
}

export interface Person { skin: string; shirt: string; hair: string; style: "bun" | "afro" | "short" | "long" | "cap" }
export const FRIENDS: Person[] = [
  { skin: "#a86c45", shirt: C.yellow, hair: "#2a1838", style: "bun" },
  { skin: "#f0b48c", shirt: C.cyan, hair: "#c4581c", style: "long" },
  { skin: "#6b4226", shirt: C.lime, hair: "#120a1f", style: "afro" },
  { skin: "#f6c9a6", shirt: C.violet, hair: "#120a1f", style: "short" },
  { skin: "#c98a5e", shirt: C.white, hair: C.blue, style: "cap" },
];

/** A person, 100 units tall, standing on (0, 0). Arms go from 0 (down) to 1 (up). */
export function person(x: X, p: Person, { walk = 0, left = 0, right = 0, open = 0, sit = false, legs = C.ink }: { walk?: number; left?: number; right?: number; open?: number; sit?: boolean; legs?: string } = {}) {
  x.save();
  x.lineCap = x.lineJoin = "round";
  x.strokeStyle = legs; x.lineWidth = 10;
  const s = Math.sin(walk) * 13;
  x.beginPath();
  if (sit) { x.moveTo(-6, -26); x.lineTo(-10, -20); x.lineTo(14, -18); x.moveTo(8, -26); x.lineTo(20, -16); }
  else { x.moveTo(-6, -30); x.lineTo(-7 + s, -4); x.moveTo(6, -30); x.lineTo(7 - s, -4); }
  x.stroke();
  const arm = (side: number, up: number) => { const a = 0.3 + up * 2.4; x.strokeStyle = p.shirt; x.lineWidth = 9; x.beginPath(); x.moveTo(side * 12, -56); x.lineTo(side * (12 + Math.sin(a) * 23), -56 + Math.cos(a) * 23); x.stroke(); circle(x, side * (12 + Math.sin(a) * 26), -56 + Math.cos(a) * 26, 5.4, p.skin); };
  if (p.style === "long") box(x, -20, -96, 40, 46, 14, p.hair);
  arm(-1, left);
  box(x, -16, -64, 32, 40, 12, p.shirt);
  arm(1, right);
  if (p.style === "afro") circle(x, 0, -87, 25, p.hair);
  if (p.style === "bun") circle(x, -4, -106, 9, p.hair);
  circle(x, 0, -80, 18, p.skin);
  x.fillStyle = p.hair; x.beginPath(); x.arc(0, -82, 19, Math.PI * 0.98, Math.PI * 2.02); x.quadraticCurveTo(4, -92, -19, -80); x.fill();
  if (p.style === "cap") box(x, 0, -88, 30, 6, 3, p.hair);
  circle(x, -3, -79, 2.6, C.ink); circle(x, 9, -79, 2.6, C.ink);
  x.fillStyle = x.strokeStyle = C.ink; x.lineWidth = 2.6; x.beginPath(); x.arc(3, -74, 4 + open * 2, open ? 0 : 0.3, open ? Math.PI : Math.PI - 0.3); if (open) x.fill(); else x.stroke();
  x.restore();
}

/** A speech bubble with its tail at (0, 0), drawn in the current units. */
export function say(x: X, words: string, f: number, fill: string = C.white, ink: string = C.ink) {
  x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
  const w = x.measureText(words).width + f * 1.3;
  box(x, -w / 2, -f * 2.2, w, f * 1.75, f * 0.6, fill);
  poly(x, [[-f * 0.35, -f * 0.5], [f * 0.35, -f * 0.5], [0, 0]], fill);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = ink; x.fillText(words, 0, -f * 1.29);
}
