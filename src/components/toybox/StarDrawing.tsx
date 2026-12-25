import { useCallback } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, dice, ease, spring, text } from "@/components/scene/draw";
import { usePointer } from "@/components/scene/usePointer";
import { star } from "./drawToys";

/* Connect the stars, and the finished constellation wakes up. A guide traces them when nobody else does. */

type X = CanvasRenderingContext2D;

interface Figure {
  name: string;
  color: string;
  /** Stars in the order they're joined, in a box from -100 to 100. The last joins the first. */
  stars: number[][];
  eye: [number, number, number];
  /** What the creature does once awake. `a` counts seconds. */
  alive: (x: X, a: number, t: number) => void;
}

const figures: Figure[] = [
  {
    name: "The Shy Whale", color: "#3f9bf0", eye: [52, 14, 7],
    stars: [[-60, 6], [-10, -34], [48, -34], [88, 0], [76, 36], [10, 50], [-46, 32], [-84, -14], [-108, -48], [-72, -40]],
    alive: (x, a) => { for (let i = 0; i < 14; i++) { const q = (a * 0.7 + i / 14) % 1, s = i % 2 ? 1 : -1; star(x, 30 + s * q * (14 + (i % 5) * 9), -38 - Math.sin(q * 2.6) * 62, 6 * (1 - q * 0.6), i % 3 ? C.white : C.cyan, a, 4, 0.4); } x.strokeStyle = C.ink; x.lineWidth = 3.5; x.lineCap = "round"; x.beginPath(); x.arc(70, 18, 10, 0.4, 2.4); x.stroke(); circle(x, 44, 28, 6, C.pink); },
  },
  {
    name: "The Grumpy Mockingbird", color: "#c9c3d6", eye: [44, -46, 7],
    stars: [[-104, 34], [-46, 6], [-14, -30], [22, -70], [62, -60], [94, -38], [60, -26], [48, 20], [8, 50], [-40, 42]],
    alive: (x, a) => { const f = Math.sin(a * 11) * 34; x.fillStyle = "#4a4458"; x.beginPath(); x.moveTo(-10, 4); x.quadraticCurveTo(-44, -40 - f, -70, -34 - f); x.quadraticCurveTo(-44, 14, 14, 26); x.fill(); x.fillStyle = "#b8803f"; x.beginPath(); x.ellipse(40, -66, 40, 8, 0.12, 0, 7); x.fill(); box(x, 22, -92, 38, 27, 9, "#d59b52"); star(x, 41, -78, 7, C.yellow); x.strokeStyle = C.ink; x.lineWidth = 5; x.lineCap = "round"; x.beginPath(); x.moveTo(32, -55); x.lineTo(54, -52); x.stroke(); },
  },
  {
    name: "The Midnight Teapot", color: C.pink, eye: [-6, 4, 7],
    stars: [[-30, -46], [30, -46], [46, -14], [92, -44], [106, -34], [64, 34], [40, 54], [-40, 54], [-62, 28], [-100, 12], [-98, -26], [-54, -18]],
    alive: (x, a, t) => { circle(x, 0, -56, 10, C.yellow); circle(x, 16, 4, 7, C.ink); x.strokeStyle = C.ink; x.lineWidth = 3.5; x.beginPath(); x.arc(5, 14, 9, 0.2, Math.PI - 0.2); x.stroke(); x.fillStyle = "#121b45"; x.beginPath(); x.ellipse(-80, -5, 11, 14, 0.2, 0, 7); x.fill(); for (let i = 0; i < 16; i++) { const q = (a * 0.8 + i / 16) % 1; star(x, 102 + q * 26 + Math.sin(i * 3) * 4, -34 + q * q * 150, 6 - q * 2, i % 3 ? C.yellow : C.white, t, 4, 0.4); } },
  },
];

export function StarDrawing() {
  const { shell, pointer } = usePointer();
  const start = useCallback(() => {
    const r = dice(42), field = Array.from({ length: 130 }, () => [r(), r() ** 1.3, 0.6 + r() * 1.7, r() * 7]);
    const sparks: Array<{ x: number; y: number; vx: number; vy: number; l: number }> = [];
    const kept: number[] = [];
    let which = 0, joined = 0, woke = -1, idle = -9, born = 0, gx = 0.5, gy = 0.5;

    return ({ x, w, h, t, dt }: Frame) => {
      const wide = w > h * 1.1, k = w / Math.max(1, x.canvas.clientWidth), s = wide ? Math.min(h * 0.0033, w * 0.0028) : w * 0.0036, cx = w * (wide ? 0.63 : 0.5), cy = h * (wide ? 0.4 : 0.36), fig = figures[which], p = pointer.current;
      x.clearRect(0, 0, w, h); x.lineCap = x.lineJoin = "round";
      for (const [a, b, z, o] of field) circle(x, a * w, b * h * 0.86, z * k * (0.75 + Math.sin(t * 2 + o) * 0.35), o > 5 ? "#ffe9a8" : "#9fb2ff");
      const shoot = (t * 0.16) % 1; if (shoot < 0.12) { const q = shoot / 0.12; x.strokeStyle = C.white; x.lineWidth = 3 * k; x.globalAlpha = 1 - q; x.beginPath(); x.moveTo(w * (0.1 + q * 0.3), h * (0.06 + q * 0.13)); x.lineTo(w * (0.04 + q * 0.3), h * (0.035 + q * 0.13)); x.stroke(); x.globalAlpha = 1; }

      const n = fig.stars.length, spot = (i: number) => { const [a, b] = fig.stars[i % n]; return [cx + a * s * 1.12, cy + b * s * 1.12] as const; };
      const asleep = woke < 0, appear = clamp((t - born) * 1.6);
      if (asleep && appear >= 1) {
        const mine = Boolean(p?.over); if (mine) idle = t;
        const auto = !mine && t - idle > 1.6, [tx, ty] = spot(joined);
        if (auto) { const go = 1 - Math.pow(0.0009, dt); gx += (tx / w - gx) * go; gy += (ty / h - gy) * go; } else if (mine && p) { gx = p.x; gy = p.y; }
        if (Math.hypot(gx * w - tx, gy * h - ty) < (auto ? 9 : 34) * k * (auto ? 1 : 1.1)) {
          joined++;
          for (let i = 0; i < 9; i++) { const a = i * 0.7; sparks.push({ x: tx, y: ty, vx: Math.cos(a) * 130 * k, vy: Math.sin(a) * 130 * k, l: 0.5 }); }
          if (joined > n) { woke = t; joined = n + 1; }
        }
      }
      const awake = asleep ? 0 : t - woke, body = ease(clamp(awake * 1.7));
      if (awake > 5.2) { kept.push(which); if (kept.length > 3) kept.shift(); which = (which + 1) % figures.length; joined = 0; woke = -1; born = t; }

      // finished ones stay in the sky
      kept.forEach((f, i) => { const g = figures[f], px = w * (wide ? [0.09, 0.9, 0.31][i % 3] : [0.16, 0.82, 0.5][i % 3]), py = h * (wide ? [0.56, 0.12, 0.13][i % 3] : [0.09, 0.07, 0.68][i % 3]), z = s * 0.4; x.strokeStyle = "#8fa3f0"; x.lineWidth = 2 * k; x.beginPath(); g.stars.forEach(([a, b]) => x.lineTo(px + a * z, py + b * z)); x.closePath(); x.stroke(); g.stars.forEach(([a, b]) => circle(x, px + a * z, py + b * z, 2.7 * k, C.white)); });

      // the drawing
      const drift = awake > 0 ? Math.sin(awake * 1.7) * 9 * s : 0, tilt = awake > 0 ? Math.sin(awake * 1.3) * 0.07 : 0;
      x.save(); x.translate(cx, cy + drift); x.rotate(tilt); x.scale(s * 1.12, s * 1.12);
      const outline = () => { x.beginPath(); fig.stars.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); };
      if (body > 0) { x.globalAlpha = body * 0.95; outline(); x.fillStyle = fig.color; x.strokeStyle = fig.color; x.lineWidth = 14; x.fill(); x.stroke(); x.globalAlpha = 1; if (awake > 0.5) { fig.alive(x, awake - 0.5, t); const [ex, ey, er] = fig.eye, shut = awake < 0.8 || Math.sin(awake * 2.2) > 0.985; if (shut) box(x, ex - er, ey - 1.5, er * 2, 3, 1.5, C.ink); else { circle(x, ex, ey, er, C.ink); circle(x, ex + 2, ey - 2.4, er * 0.34, C.white); } } }
      x.strokeStyle = awake > 0 ? C.white : C.yellow; x.lineWidth = 3.1; x.beginPath();
      for (let i = 0; i < Math.min(joined, n + 1); i++) x.lineTo(fig.stars[i % n][0], fig.stars[i % n][1]);
      x.stroke();
      x.restore();
      if (asleep && joined > 0) { const [a, b] = spot(joined - 1); x.strokeStyle = C.yellow; x.globalAlpha = 0.75; x.lineWidth = 2.6 * k; x.setLineDash([2 * k, 9 * k]); x.beginPath(); x.moveTo(a, b); x.lineTo(gx * w, gy * h); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }
      if (body < 0.6) fig.stars.forEach((_, i) => { const [a, b] = spot(i), next = i === joined % n && joined <= n, done = i < joined, z = spring(clamp((t - born) * 2.4 - i * 0.1)); if (next && asleep) { const q = (t * 1.2) % 1; x.strokeStyle = C.yellow; x.globalAlpha = 1 - q; x.lineWidth = 3 * k; x.beginPath(); x.arc(a, b, (10 + q * 24) * k, 0, 7); x.stroke(); x.globalAlpha = 1; } star(x, a, b, (next ? 15 : done ? 13 : 11) * k * z, done || next ? C.yellow : C.white, done ? t : 0, 4, 0.36); });
      for (let i = sparks.length; i--; ) { const q = sparks[i]; q.x += q.vx * dt; q.y += q.vy * dt; if ((q.l -= dt) <= 0) { sparks.splice(i, 1); continue; } star(x, q.x, q.y, 8 * k * q.l * 2, C.white, t * 4, 4, 0.4); }
      if (asleep && appear >= 1) { star(x, gx * w, gy * h, 13 * k, C.white, t * 2, 8, 0.4); circle(x, gx * w, gy * h, 5 * k, C.yellow); }

      // hills, a tent, and the stargazers
      const g = h * 0.9, m = Math.min(w / 900, h / 560) * (wide ? 1 : 1.5);
      x.fillStyle = "#24407a"; x.beginPath(); x.moveTo(0, h * 0.87); x.quadraticCurveTo(w * 0.3, h * 0.72, w * 0.62, h * 0.88); x.quadraticCurveTo(w * 0.84, h * 0.78, w, h * 0.85); x.lineTo(w, h); x.lineTo(0, h); x.fill();
      x.fillStyle = "#17803c"; x.beginPath(); x.moveTo(0, g); x.quadraticCurveTo(w * 0.35, h * 0.83, w, h * 0.95); x.lineTo(w, h); x.lineTo(0, h); x.fill();
      const tx = w * (wide ? 0.16 : 0.2), ty = h * 0.915; x.fillStyle = C.amber; x.beginPath(); x.moveTo(tx - 82 * m, ty); x.lineTo(tx, ty - 98 * m); x.lineTo(tx + 82 * m, ty); x.fill(); x.fillStyle = C.yellow; x.beginPath(); x.moveTo(tx - 26 * m, ty); x.lineTo(tx, ty - 74 * m); x.lineTo(tx + 26 * m, ty); x.fill();
      [["#8a5a3c", C.cyan, 0], ["#f0b48c", C.pink, 46]].forEach(([skin, shirt, off], i) => { const px = tx + (118 + (off as number)) * m, joy = awake > 0.4 ? Math.abs(Math.sin(t * 8 + i)) * 12 * m : 0, py = ty + 4 * m - joy; box(x, px - 13 * m, py - 34 * m, 26 * m, 36 * m, 11 * m, shirt as string); circle(x, px, py - 47 * m, 15 * m, skin as string); x.fillStyle = i ? "#7a3f10" : "#120a1f"; x.beginPath(); x.arc(px, py - 49 * m, 16 * m, Math.PI * 0.9, Math.PI * 1.95); x.fill(); x.strokeStyle = shirt as string; x.lineWidth = 8 * m; const up = awake > 0.4 ? 1 : 0.55 + Math.sin(t * 2 + i) * 0.1; x.beginPath(); x.moveTo(px + 9 * m, py - 26 * m); x.lineTo(px + 30 * m, py - (26 + 32 * up) * m); x.stroke(); });

      if (awake > 0.6) { const f = Math.max(22 * k, 11 * s), z = spring(clamp((awake - 0.6) * 3)); x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const tw = x.measureText(fig.name).width + f * 1.4; x.save(); x.translate(cx, Math.min(h * 0.75, cy + 90 * s)); x.scale(z, z); box(x, -tw / 2, -f * 0.9, tw, f * 1.8, f * 0.9, C.yellow); text(x, fig.name, 0, f * 0.05, f, C.ink); x.restore(); }
    };
  }, [pointer]);

  return (
    <div ref={shell} className="cursor-crosshair select-none [touch-action:pan-y]">
      <Scene start={start} still={7} label="Two campers trace glowing stars until they join into a constellation. The finished shape turns into a whale, a mockingbird, or a teapot and moves across the sky." className="h-[600px] sm:h-[min(720px,82svh)] sm:min-h-[520px]" />
    </div>
  );
}
