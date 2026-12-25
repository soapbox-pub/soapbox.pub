import { useCallback, useEffect, useRef } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, spring, text } from "@/components/scene/draw";
import { useCalm } from "@/components/scene/useCalm";
import { usePointer } from "@/components/scene/usePointer";
import { Pill } from "@/components/site";
import { useNear, useRelay } from "./useRelay";

/* Two color toys: a sliding puzzle to play, and a wall of palettes shared on Espy. */

const BALLS = ["#ff4d4d", "#ffd21f", "#22cfe6", "#8bd31c"], SHINE = ["#ff8f8f", "#ffe884", "#8beaf5", "#c0ee6e"];
const N = 4;
type Grid = number[][];
type Slide = { row: boolean; at: number; by: number };

const slid = (g: Grid, { row, at, by }: Slide): Grid => g.map((line, r) => line.map((v, c) => (row ? (r === at ? line[(((c - by) % N) + N) % N] : v) : c === at ? g[(((r - by) % N) + N) % N][c] : v)));
/** Cells in a full line of one color. */
function lines(g: Grid): Array<[number, number]> {
  const hit: Array<[number, number]> = [];
  for (let i = 0; i < N; i++) {
    if (g[i][0] >= 0 && g[i].every((v) => v === g[i][0])) for (let c = 0; c < N; c++) hit.push([i, c]);
    if (g[0][i] >= 0 && g.every((l) => l[i] === g[0][i])) for (let r = 0; r < N; r++) hit.push([r, i]);
  }
  return hit;
}

/** A mixed-up board, and the slides that solve it. */
function mix(r: () => number): { grid: Grid; answer: Slide[] } {
  for (;;) {
    const order = [0, 1, 2, 3].sort(() => r() - 0.5);
    let grid: Grid = order.map((c) => Array(N).fill(c) as number[]);
    const moves: Slide[] = Array.from({ length: 4 }, (_, i) => ({ row: i % 2 === 1, at: Math.floor(r() * N), by: 1 + Math.floor(r() * 3) }));
    for (const m of moves) grid = slid(grid, m);
    const answer = [...moves].reverse().map((m) => ({ ...m, by: m.by === 3 ? 1 : -m.by }));
    if (lines(grid).length) continue;
    // Play the answer through, since a line that pops early would change the rest.
    let test = grid;
    const early = answer.slice(0, -1).some((m) => { test = slid(test, m); return lines(test).length > 0; });
    if (!early) return { grid, answer };
  }
}

function Puzzle() {
  const { shell, pointer } = usePointer();
  const start = useCallback(() => {
    const r = dice(271), paper = confetti(12);
    let { grid, answer } = mix(r), idle = 0, seen = pointer.current?.presses ?? 0, born = 0, won = -1, score = 0;
    let slide: { row: boolean; at: number; off: number; goal: number; auto: boolean } | null = null, from: { x: number; y: number; r: number; c: number } | null = null, played = false;
    const pops: Array<{ x: number; y: number; c: number; at: number }> = [];

    return ({ x, w, h, t, dt }: Frame) => {
      x.clearRect(0, 0, w, h);
      const size = Math.min(w, h), L = (w - size) / 2, T = (h - size) / 2, pad = size * 0.055, cell = (size - pad * 2) / N, p = pointer.current;
      const mx = ((p?.x ?? 0) * w - L - pad) / cell, my = ((p?.y ?? 0) * h - T - pad) / cell;
      const settle = () => {
        const hit = lines(grid);
        if (hit.length) { for (const [a, b] of hit) { pops.push({ x: b, y: a, c: grid[a][b], at: t }); grid[a][b] = -1; } score += hit.length * 25; grid = grid.map((l) => [...l]); }
        if (grid.every((l) => l.every((v) => v < 0)) && won < 0) { won = t; for (let i = 0; i < 5; i++) paper.burst(w * (0.1 + i * 0.2), h * 0.5, 22, size * 0.9); }
      };
      // the visitor slides
      if (p && won < 0) {
        if (p.presses !== seen) { seen = p.presses; if (!slide) { from = { x: mx, y: my, r: Math.floor(my), c: Math.floor(mx) }; } }
        if (from && p.down) {
          const dx = mx - from.x, dy = my - from.y;
          if (!slide && Math.max(Math.abs(dx), Math.abs(dy)) > 0.14 && from.r >= 0 && from.r < N && from.c >= 0 && from.c < N) { const row = Math.abs(dx) > Math.abs(dy); slide = { row, at: row ? from.r : from.c, off: 0, goal: 0, auto: false }; played = true; }
          if (slide && !slide.auto) slide.off = clamp(slide.row ? dx : dy, -N, N);
          idle = t;
        } else if (from) { from = null; if (slide && !slide.auto) { slide.goal = Math.round(slide.off); slide.auto = true; } }
      }
      // The puzzle solves itself until someone touches the board.
      if (!slide && !from && won < 0 && !played && t - idle > 1.5 && answer.length) { const m = answer.shift()!; slide = { row: m.row, at: m.at, off: 0, goal: m.by, auto: true }; }
      if (slide?.auto) {
        const s = slide; s.off += clamp(s.goal - s.off, -dt * 4.2, dt * 4.2);
        if (Math.abs(s.goal - s.off) < 0.001) { grid = slid(grid, { row: s.row, at: s.at, by: s.goal }); slide = null; idle = t; settle(); }
      }
      if (won >= 0 && t - won > 3) { ({ grid, answer } = mix(r)); won = -1; born = t; idle = t + 0.8; played = false; }

      box(x, L, T, size, size, size * 0.09, C.ink);
      x.save(); x.beginPath(); x.roundRect(L + pad * 0.6, T + pad * 0.6, size - pad * 1.2, size - pad * 1.2, size * 0.065); x.clip();
      if (slide) { x.fillStyle = "#38235a"; if (slide.row) x.fillRect(L, T + pad + slide.at * cell, size, cell); else x.fillRect(L + pad + slide.at * cell, T, cell, size); }
      const ball = (cx: number, cy: number, c: number, z: number) => { circle(x, cx, cy, cell * 0.41 * z, BALLS[c]); x.fillStyle = SHINE[c]; x.beginPath(); x.ellipse(cx - cell * 0.13 * z, cy - cell * 0.17 * z, cell * 0.12 * z, cell * 0.075 * z, -0.6, 0, 7); x.fill(); circle(x, cx - cell * 0.12 * z, cy + cell * 0.02, cell * 0.035 * z, C.ink); circle(x, cx + cell * 0.12 * z, cy + cell * 0.02, cell * 0.035 * z, C.ink); x.strokeStyle = C.ink; x.lineWidth = cell * 0.03; x.lineCap = "round"; x.beginPath(); x.arc(cx, cy + cell * 0.07 * z, cell * 0.075 * z, 0.3, Math.PI - 0.3); x.stroke(); };
      for (let i = 0; i < N * N; i++) circle(x, L + pad + ((i % N) + 0.5) * cell, T + pad + (Math.floor(i / N) + 0.5) * cell, cell * 0.09, "#4a2b7b");
      for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
        const v = grid[a][b]; if (v < 0) continue;
        const on = slide && (slide.row ? slide.at === a : slide.at === b), z = spring(clamp((t - born) * 2.6 - (a + b) * 0.12)) * (1 + Math.sin(t * 2.4 + a + b) * 0.015);
        for (const wrap of on ? [-N, 0, N] : [0]) { const cb = b + (on && slide!.row ? slide!.off + wrap : 0), ca = a + (on && !slide!.row ? slide!.off + wrap : 0); ball(L + pad + (cb + 0.5) * cell, T + pad + (ca + 0.5) * cell, v, z); }
      }
      x.restore();
      for (let i = pops.length; i--; ) { const q = pops[i], a = (t - q.at) * 1.9 - (q.x + q.y) * 0.05; if (a > 1) { pops.splice(i, 1); continue; } const cx = L + pad + (q.x + 0.5) * cell, cy = T + pad + (q.y + 0.5) * cell; if (a < 0.16) ball(cx, cy, q.c, 1 + Math.max(0, a) * 1.6); else { x.strokeStyle = BALLS[q.c]; x.globalAlpha = 1 - a; x.lineWidth = cell * 0.14 * (1 - a); x.beginPath(); x.arc(cx, cy, cell * (0.3 + a * 0.55), 0, 7); x.stroke(); for (let d = 0; d < 7; d++) circle(x, cx + Math.cos(d * 0.9) * cell * a * 0.9, cy + Math.sin(d * 0.9) * cell * a * 0.9, cell * 0.1 * (1 - a), BALLS[q.c]); x.globalAlpha = 1; } }
      if (won >= 0 && t - won > 0.45) { const z = spring(clamp((t - won - 0.45) * 3)); text(x, String(score), w / 2, T + size * 0.38, size * 0.24 * z, C.yellow); text(x, "Board cleared!", w / 2, T + size * 0.6, size * 0.095 * z, C.white); }
      paper.draw(x, dt, size * 0.014, h * 1.2);
      if (shell.current) shell.current.style.cursor = p?.down ? "grabbing" : "grab";
    };
  }, [pointer, shell]);
  return <div ref={shell} className="select-none touch-none"><Scene start={start} still={1.4} label="A board of 16 colorful balls with faces. Rows and columns slide until four of one color line up and pop." className="aspect-square" /></div>;
}

/** Made-up palettes for when the relay is out of reach. */
const SPARE = [["#ff9ac4", "#ff5d8f", "#c22a6b", "#7a1f4c"], ["#fff6d8", "#ffd234", "#ff8a1f", "#c4581c"], ["#cfe6ff", "#47aaf7", "#0a55a3", "#141b4d"], ["#e6f7ea", "#7fe0a4", "#1f9a4d", "#0b4d14"], ["#f1ecff", "#b48be6", "#7c52e0", "#3b2164"], ["#fff3dd", "#c98a4a", "#7a3f10", "#1d0f30"], ["#d9fbff", "#19e0ea", "#0fb5a3", "#0b5c63"], ["#ffe58a", "#a6db3c", "#23c258", "#17803c"], ["#ffd9a8", "#ff6a4d", "#d8264f", "#4a2b7b"]];

function Palettes() {
  const { shell, pointer } = usePointer();
  const [near, isNear] = useNear<HTMLDivElement>();
  const notes = useRelay(3367, isNear);
  const wall = useRef<string[][]>(SPARE);
  useEffect(() => {
    // Colors only. Nobody's words or pictures are shown.
    const real = notes.map((n) => n.tags.filter((t) => t[0] === "c" && /^#[0-9a-f]{6}$/i.test(t[1] ?? "")).map((t) => t[1])).filter((c) => c.length >= 3 && c.length <= 6);
    if (real.length > 40) wall.current = real;
  }, [notes]);

  const start = useCallback(() => {
    const tiles: Array<{ now: string[]; next: string[]; at: number }> = [];
    const r = dice(88);
    let turn = 0, due = 0.6, lead = 0, ring = SPARE[0];
    return ({ x, w, h, t }: Frame) => {
      const list = wall.current, cols = 6, rows = Math.max(3, Math.round((h / w) * cols)), cw = w / cols, ch = h / rows, p = pointer.current;
      x.clearRect(0, 0, w, h);
      x.save(); x.beginPath(); x.roundRect(0, 0, w, h, w * 0.055); x.clip();
      while (tiles.length < cols * rows) { const c = list[tiles.length % list.length]; tiles.push({ now: c, next: c, at: -9 }); }
      if (t > due) { due = t + 0.12; const i = Math.floor(r() * cols * rows); if (t - tiles[i].at > 1) tiles[i] = { now: tiles[i].next, next: list[turn++ % list.length], at: t }; }
      const at = p?.over ? Math.floor(clamp(p.y, 0, 0.999) * rows) * cols + Math.floor(clamp(p.x, 0, 0.999) * cols) : -1;
      if (at >= 0) { ring = tiles[at].next; lead = t + 1.2; } else if (t > lead) { ring = list[(turn * 7) % list.length]; lead = t + 1.6; }
      tiles.slice(0, cols * rows).forEach((tile, i) => {
        const q = clamp((t - tile.at) / 0.55), c = q < 0.5 ? tile.now : tile.next, s = Math.abs(Math.cos(q * Math.PI)), px = (i % cols) * cw, py = Math.floor(i / cols) * ch;
        x.fillStyle = C.ink; x.fillRect(px, py, cw + 1, ch + 1);
        c.forEach((color, k) => { x.fillStyle = color; x.fillRect(px + (cw * (1 - s)) / 2, py + (k * ch) / c.length, cw * s + 0.7, ch / c.length + 0.7); });
      });
      if (at >= 0) { const px = (at % cols) * cw, py = Math.floor(at / cols) * ch; x.strokeStyle = C.white; x.lineWidth = w * 0.014; x.strokeRect(px + x.lineWidth / 2, py + x.lineWidth / 2, cw - x.lineWidth, ch - x.lineWidth); }
      // the eye takes in the colors
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.27, dx = p?.over ? p.x * w - cx : Math.sin(t * 0.9) * w * 0.3, dy = p?.over ? p.y * h - cy : Math.cos(t * 1.3) * h * 0.22, far = Math.max(R * 1.4, Math.hypot(dx, dy)), ex = dx / far, ey = dy / far;
      circle(x, cx, cy, R * 1.09, C.ink);
      ring.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, t * 0.6 + (i / ring.length) * Math.PI * 2, t * 0.6 + ((i + 1.02) / ring.length) * Math.PI * 2); x.fill(); });
      circle(x, cx, cy, R * 0.7, "#fffbe6"); circle(x, cx + ex * R * 0.2, cy + ey * R * 0.2, R * 0.44, "#ff9a0a"); circle(x, cx + ex * R * 0.27, cy + ey * R * 0.27, R * 0.24, C.ink); circle(x, cx + ex * R * 0.27 - R * 0.1, cy + ey * R * 0.27 - R * 0.11, R * 0.085, C.white);
      const blink = Math.sin(t * 0.8) > 0.985 ? 1 : 0; if (blink) { x.fillStyle = "#ffb35c"; x.beginPath(); x.arc(cx, cy, R * 0.7, 0, 7); x.fill(); x.strokeStyle = C.ink; x.lineWidth = R * 0.05; x.beginPath(); x.arc(cx, cy - R * 0.1, R * 0.4, 0.4, Math.PI - 0.4); x.stroke(); }
      x.restore();
    };
  }, [pointer]);

  return (
    <div ref={near}>
      <div ref={shell} className="select-none [touch-action:pan-y]"><Scene start={start} still={3} label="A big round eye looks around a wall of color palettes. The palettes flip over to show new ones, and the ring around the eye takes on their colors." className="aspect-square" /></div>
      <p className="mt-3 font-display text-lg font-bold">{notes.length > 40 ? "Real palettes, live from Espy" : "Palettes like the ones on Espy"}</p>
    </div>
  );
}

export function ColorToys() {
  const calm = useCalm();
  return (
    <div className="grid gap-x-14 gap-y-16 md:grid-cols-2">
      <div>
        <Puzzle />
        <p className="mt-3 font-display text-lg font-bold">{calm ? "Four of a color clears the line" : "Drag a row or a column to play"}</p>
        <h3 className="mt-6 font-display text-4xl font-extrabold leading-none tracking-tight">Color Slide</h3>
        <p className="mb-5 mt-3 max-w-md text-xl leading-snug">Slide the rows and columns until four of a color line up. The game rots your brain and stimulates your brain at the same time.</p>
        <Pill to="https://colorsli.de" size="sm">Play Color Slide</Pill>
      </div>
      <div>
        <Palettes />
        <h3 className="mt-6 font-display text-4xl font-extrabold leading-none tracking-tight">Espy</h3>
        <p className="mb-5 mt-3 max-w-md text-xl leading-snug">Point your camera at a sunset, a wall, or a soup. Espy pulls out the colors, and you share the palette with a feeling instead of a caption.</p>
        <Pill to="https://espy.you/" size="sm">Open Espy</Pill>
      </div>
    </div>
  );
}
