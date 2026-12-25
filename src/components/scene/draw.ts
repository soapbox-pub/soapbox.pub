/* Shapes shared by the DinOS page's moving scenes. */

export const C = { ink: "#1d0f30", white: "#ffffff", green: "#2ee66b", yellow: "#ffd234", pink: "#ff4f98", cyan: "#19e0ea", amber: "#ff8a1f", violet: "#7c52e0", blue: "#0a8cf0", lime: "#a6db3c" };
export const BRIGHT = [C.pink, C.yellow, C.cyan, C.amber, C.green];

type X = CanvasRenderingContext2D;

/** The same "random" numbers each time, so a scene always plays the same way. */
export function dice(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function circle(x: X, cx: number, cy: number, r: number, fill: string) {
  x.fillStyle = fill;
  x.beginPath();
  x.arc(cx, cy, Math.max(0, r), 0, 7);
  x.fill();
}

export function box(x: X, l: number, t: number, w: number, h: number, r: number, fill: string) {
  x.fillStyle = fill;
  x.beginPath();
  x.roundRect(l, t, w, h, r);
  x.fill();
}

export function text(x: X, s: string, px: number, py: number, size: number, fill: string, align: CanvasTextAlign = "center", weight = 800) {
  x.font = `${weight} ${size}px "Outfit Variable", Outfit, sans-serif`;
  x.textAlign = align;
  x.textBaseline = "middle";
  x.fillStyle = fill;
  x.fillText(s, px, py);
}

/** Din's face. `open` is the mouth, from 0 to 1. */
export function din(x: X, cx: number, cy: number, r: number, open = 1) {
  x.save();
  x.translate(cx, cy);
  circle(x, 0, 0, r * 1.13, C.white);
  circle(x, 0, 0, r, C.green);
  circle(x, -r * 0.32, -r * 0.36, r * 0.17, C.ink);
  circle(x, r * 0.32, -r * 0.36, r * 0.17, C.ink);
  const h = r * (0.12 + 0.56 * open);
  x.beginPath();
  x.moveTo(-r * 0.6, 0);
  x.lineTo(r * 0.6, 0);
  x.bezierCurveTo(r * 0.58, h * 1.25, -r * 0.58, h * 1.25, -r * 0.6, 0);
  x.fill();
  if (open > 0.4) {
    x.fillStyle = C.yellow;
    x.beginPath();
    x.ellipse(0, h * 0.74, r * 0.27, h * 0.18, 0, 0, 7);
    x.fill();
  }
  x.restore();
}

/** Bits of paper thrown in the air. */
export function confetti(seed: number) {
  const r = dice(seed);
  const bits: Array<{ x: number; y: number; vx: number; vy: number; l: number; c: string; s: number; a: number }> = [];
  return {
    burst(px: number, py: number, n: number, v: number) {
      for (let i = 0; i < n; i++) {
        const a = r() * 7, s = v * (0.3 + r());
        bits.push({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * 0.4, l: 0.7 + r() * 0.9, c: BRIGHT[Math.floor(r() * 5)], s: 0.6 + r(), a: r() * 6 });
      }
    },
    draw(x: X, dt: number, size: number, gravity: number) {
      for (let i = bits.length; i--; ) {
        const b = bits[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy += gravity * dt;
        b.l -= dt;
        b.a += dt * 8;
        if (b.l <= 0) {
          bits.splice(i, 1);
          continue;
        }
        x.save();
        x.globalAlpha = Math.min(1, b.l * 3);
        x.translate(b.x, b.y);
        x.rotate(b.a);
        x.fillStyle = b.c;
        x.fillRect(-size * b.s, -size * b.s * 0.6, size * b.s * 2, size * b.s * 1.2);
        x.restore();
      }
    },
  };
}

export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
/** Goes past the mark and settles back. */
export const spring = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2));
export const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
