import { useCallback, useEffect, useRef, useState } from "react";
import { Shuffle } from "lucide-react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring } from "@/components/scene/draw";
import { adSign, CROWD, GRAY, grayHome, HOMES, person } from "./cast";
import { useThemeColors } from "./useThemeColors";

/* A street of identical gray boxes. One neighbor with a bucket of paint gives each its own personality. */

const LOOP = 14, RUN = 0.9, RUN_TIME = 6.6, WASH = 12.7;
const COUNT = 7;

export function HomeStreet() {
  const shell = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const { colors, wearing } = useThemeColors(near);
  const flags = useRef(colors);
  const clicks = useRef<number[]>([]);
  const remodel = useRef(false);

  useEffect(() => {
    flags.current = colors;
  }, [colors]);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "400px" });
    if (shell.current) watch.observe(shell.current);
    return () => watch.disconnect();
  }, []);

  const start = useCallback(() => {
    const paper = confetti(17), r = dice(5);
    const blobs = Array.from({ length: 11 }, () => ({ a: r() * 7, d: 0.35 + r() * 0.55, s: 0.12 + r() * 0.2 }));
    const style = Array.from({ length: COUNT }, (_, i) => i);
    const born = Array.from({ length: COUNT }, () => -9);
    let round = -1, party = false, clock = 0;

    return ({ x, w, h, t, dt }: Frame) => {
      // A press during the gray part skips straight to the color.
      clock += dt;
      if ((remodel.current || clicks.current.length) && clock % LOOP < RUN + RUN_TIME) clock = Math.floor(clock / LOOP) * LOOP + RUN + RUN_TIME;
      if ((remodel.current || clicks.current.length) && clock % LOOP > RUN + RUN_TIME + 1) clock = Math.floor(clock / LOOP) * LOOP + RUN + RUN_TIME + 1;
      const now = clock % LOOP;
      if (Math.floor(clock / LOOP) !== round) {
        round = Math.floor(clock / LOOP);
        party = false;
        born.fill(-9);
      }
      const wide = w > h * 1.25;
      const step = wide ? Math.max(w / (COUNT + 0.15), h * 0.3) : w * 0.52;
      const world = step * (COUNT + 0.15), unit = Math.min(step * 0.84, h * 0.44);
      const ground = h * (wide ? 0.8 : 0.69);

      // where the painter is, and the camera behind them
      const go = clamp((now - RUN) / RUN_TIME), painter = -step * 0.5 + go * (world + step);
      const follow = clamp(painter - w * 0.5, 0, Math.max(0, world - w));
      const back = world > w ? ease((now - RUN - RUN_TIME - 0.4) / 4) : 0;
      const cam = now > RUN + RUN_TIME ? (world - w) * (1 - back) : follow;
      const wash = clamp((now - WASH) / (LOOP - WASH));
      const edge = painter - step * 0.12; // everything left of this is in color
      const homeX = (i: number) => step * (i + 0.575);

      if (clicks.current.length) {
        for (const c of clicks.current) {
          const i = clamp(Math.round((c * w + cam) / step - 0.575), 0, COUNT - 1);
          const taken = [style[i], style[i - 1], style[i + 1]], free = HOMES.map((_, k) => k).filter((k) => !taken.includes(k));
          style[i] = free[Math.floor(r() * free.length)];
          born[i] = t;
          paper.burst(homeX(i) - cam, ground - unit * 0.6, 26, unit * 1.3);
        }
        clicks.current = [];
      }
      if (remodel.current) {
        remodel.current = false;
        const shift = 1 + Math.floor(r() * (HOMES.length - 1));
        for (let i = 0; i < COUNT; i++) {
          style[i] = (style[i] + shift) % HOMES.length;
          born[i] = t + i * 0.09;
          if (homeX(i) - cam > 0 && homeX(i) - cam < w) paper.burst(homeX(i) - cam, ground - unit * 0.6, 12, unit * 1.2);
        }
      }

      const scenery = (gray: boolean) => {
        x.fillStyle = gray ? "#cfcfd8" : C.cyan;
        x.fillRect(0, 0, w, h);
        // sun
        const sx = w * 0.12, sy = h * 0.19, sr = unit * 0.24;
        if (!gray) {
          x.save(); x.translate(sx, sy); x.rotate(t * 0.15); x.fillStyle = C.yellow;
          for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(sr * 1.18, -sr * 0.14); x.lineTo(sr * 1.55, 0); x.lineTo(sr * 1.18, sr * 0.14); x.fill(); }
          x.restore();
        }
        circle(x, sx, sy, sr, gray ? "#dedee5" : C.yellow);
        for (let i = 0; i < 4; i++) {
          const cx = ((i * 0.31 * w + t * unit * 0.05 * (1 + (i % 2))) % (w * 1.3)) - w * 0.15, cy = h * (0.13 + (i % 2) * 0.11), s = unit * (0.085 + (i % 2) * 0.03);
          for (const [a, b, z] of [[-1.3, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, cx + a * s, cy + b * s, z * s, gray ? "#dedee5" : C.white);
          box(x, cx - 2.1 * s, cy + 0.2 * s, 4.2 * s, 0.85 * s, 0.42 * s, gray ? "#dedee5" : C.white);
        }
        // hills
        for (let i = -1; i < 9; i++) circle(x, i * unit * 1.15 - ((cam * 0.35) % (unit * 1.15)), ground + unit * 0.5, unit * 0.85, gray ? "#bdbdc8" : i % 2 ? "#12c0ca" : "#0fb3c4");
        // lawn, sidewalk, road
        x.fillStyle = gray ? "#a5a5b1" : "#23c258"; x.fillRect(0, ground - unit * 0.05, w, h);
        x.fillStyle = gray ? "#c3c3cd" : "#fff3b8"; x.fillRect(0, ground + unit * 0.05, w, unit * 0.13);
        x.fillStyle = gray ? "#7a7a88" : "#3b2164"; x.fillRect(0, ground + unit * 0.18, w, h);
        x.fillStyle = gray ? "#c3c3cd" : C.yellow;
        const dash = unit * 0.34;
        for (let px = -((cam) % (dash * 2)); px < w; px += dash * 2) x.fillRect(px, ground + unit * 0.4, dash, Math.max(3, unit * 0.03));
        for (let i = 0; i < COUNT; i++) {
          const px = homeX(i) - cam;
          if (px < -unit || px > w + unit) continue;
          x.save(); x.translate(px, ground);
          if (gray) {
            grayHome(x, unit * 0.92, t);
            person(x, unit * 0.5, unit * 0.09, unit * 0.19, GRAY, { joy: 0, lean: 0.06 });
            x.translate(-unit * 0.5, unit * 0.02); adSign(x, unit, 0);
          } else {
            const age = Math.min(edge - homeX(i) + unit * 0.4, 1e9) / (step * 0.6), since = t - born[i];
            const pop = since < 3 ? spring(clamp(since * 1.9)) : spring(clamp(age));
            x.save(); x.scale(0.82 + 0.18 * pop, pop); HOMES[style[i]](x, unit * 0.98, t + i * 0.37); x.restore();
            const lively = go >= 1 || age > 1, up = lively ? 0.5 + 0.5 * Math.sin(t * 7 + i) : 0.2, jump = lively ? Math.abs(Math.sin(t * 5 + i * 1.7)) * unit * 0.15 : 0;
            person(x, unit * 0.52, unit * 0.12 - jump, unit * 0.205, CROWD[(i * 3 + 1) % CROWD.length], { left: up, right: 1 - up * 0.4, lean: Math.sin(t * 5 + i) * 0.09 });
            const fall = clamp(age - 0.4);
            if (fall < 1) { x.globalAlpha = 1 - fall; x.translate(-unit * 0.5, unit * 0.02); adSign(x, unit, ease(fall)); x.globalAlpha = 1; }
          }
          x.restore();
        }
        if (gray) return;
        // Bunting over the street. Each flag has the color of a theme somebody published on Ditto.
        const n = Math.ceil(world / (unit * 0.24)), list = flags.current;
        x.lineWidth = Math.max(2, unit * 0.012);
        for (const [row, y0, sag] of [[0, 0.07, 0.17], [1, 0.02, 0.1]] as const) {
          const span = step * 2.1, hang = (px: number) => { const k = ((px + row * span * 0.5) % span) / span; return h * y0 + 4 * k * (1 - k) * h * sag; };
          x.strokeStyle = C.white; x.beginPath();
          for (let px = 0; px <= world; px += unit * 0.08) { const sx = px - cam; if (px) x.lineTo(sx, hang(px)); else x.moveTo(sx, hang(px)); }
          x.stroke();
          for (let i = 0; i < n; i++) {
            const px = (i + 0.5) * unit * 0.24, sx = px - cam;
            if (sx < -unit * 0.2 || sx > w + unit * 0.2) continue;
            x.save(); x.translate(sx, hang(px)); x.rotate(Math.sin(t * 3 + i * 0.8) * 0.16);
            x.fillStyle = list[(i * 2 + row) % list.length]; x.beginPath(); x.moveTo(-unit * 0.08, 0); x.lineTo(unit * 0.08, 0); x.lineTo(0, unit * 0.19); x.fill(); x.restore();
          }
        }
      };

      const wavy = (px: number, side: number) => {
        x.beginPath(); x.moveTo(side < 0 ? -10 : w + 10, -10); x.lineTo(px, -10);
        for (let y = 0; y <= h + 12; y += 12) x.lineTo(px + Math.sin(y / (unit * 0.13) + t * 5) * unit * 0.07 + Math.sin(y / (unit * 0.31) - t * 3) * unit * 0.09, y);
        x.lineTo(side < 0 ? -10 : w + 10, h + 10); x.closePath();
      };
      if (go < 1) scenery(true);
      if (go > 0) {
        x.save();
        if (go < 1) { wavy(edge - cam, -1); x.clip(); }
        scenery(false);
        x.restore();
        if (go < 1) {
          // the wet edge of the paint
          const px = edge - cam;
          for (let i = 0; i < 9; i++) { const y = (i + 0.5) * (h / 9); circle(x, px + Math.sin(y / (unit * 0.13) + t * 5) * unit * 0.07 + Math.sin(y / (unit * 0.31) - t * 3) * unit * 0.09, y, unit * (0.045 + 0.03 * Math.sin(i * 7)), [C.pink, C.yellow, C.violet, C.green, C.amber][i % 5]); }
          for (const b of blobs) { const k = (t * 1.6 + b.a) % 1; circle(x, px + Math.cos(b.a) * unit * b.d * k + unit * 0.1, ground - unit * 0.55 + Math.sin(b.a) * unit * b.d * k, unit * b.s * 0.34 * (1 - k), [C.pink, C.yellow, C.violet, C.green, C.amber][Math.floor(b.a) % 5]); }
        }
      }
      if (go > 0 && go < 1) {
        // the painter, skipping down the road with a dripping brush
        const s = unit * 0.29, hop = Math.abs(Math.sin(t * 9)) * unit * 0.09, px = painter - cam, py = ground + unit * 0.36 - hop, swing = Math.sin(t * 9);
        x.save(); x.translate(px, py); x.lineCap = "round";
        person(x, 0, 0, s, CROWD[1], { walk: t * 9, left: 0.05, right: 0.72 + swing * 0.18, lean: 0.12 });
        x.save(); x.translate(s * 0.62, -s * 1.95 - swing * s * 0.16); x.rotate(0.5 + swing * 0.35);
        box(x, -s * 0.05, -s * 0.7, s * 0.1, s * 0.8, s * 0.05, "#7a3f10"); box(x, -s * 0.27, -s * 1.12, s * 0.54, s * 0.46, s * 0.1, C.pink); box(x, -s * 0.27, -s * 0.76, s * 0.54, s * 0.12, s * 0.04, C.ink); x.restore();
        x.save(); x.translate(-s * 0.55, -s * 0.86); x.rotate(swing * 0.2); box(x, -s * 0.26, 0, s * 0.52, s * 0.48, s * 0.06, C.white); box(x, -s * 0.28, -s * 0.04, s * 0.56, s * 0.14, s * 0.06, C.yellow); x.strokeStyle = C.ink; x.lineWidth = s * 0.05; x.beginPath(); x.arc(0, 0, s * 0.25, Math.PI, 0); x.stroke(); x.restore();
        x.restore();
      }
      if (go >= 1 && !party) {
        party = true;
        for (let i = 0; i < 7; i++) paper.burst(w * (0.05 + i * 0.15), h * 0.45, 26, unit * 1.5);
      }
      // fireworks, for as long as the party lasts
      if (go >= 1 && now < WASH - 0.6) for (let i = 0; i < (wide ? 5 : 3); i++) {
        const k = ((now - RUN - RUN_TIME) * 0.72 + i * 0.37) % 1, turn = Math.floor((now - RUN - RUN_TIME) * 0.72 + i * 0.37), fx = w * ((i * 0.21 + turn * 0.13 + 0.09) % 1), fy = h * (0.24 + ((i * 3 + turn) % 4) * 0.055);
        if (k < 0.3) { circle(x, fx, h * 0.62 + (fy - h * 0.62) * (k / 0.3), unit * 0.028, C.white); continue; }
        const q = (k - 0.3) / 0.7, reach = unit * 0.42 * ease(q);
        for (let j = 0; j < 14; j++) { const a = (j * Math.PI) / 7; circle(x, fx + Math.cos(a) * reach, fy + Math.sin(a) * reach + q * q * unit * 0.12, unit * 0.036 * (1 - q), [C.pink, C.yellow, C.white, C.violet, C.amber][(i + turn) % 5]); circle(x, fx + Math.cos(a + 0.2) * reach * 0.58, fy + Math.sin(a + 0.2) * reach * 0.58 + q * q * unit * 0.12, unit * 0.026 * (1 - q), C.white); }
      }
      paper.draw(x, dt, unit * 0.028, h * 0.8);
      // back to gray, until the next painter
      if (wash > 0) { x.save(); wavy((1 - wash) * (w + unit * 0.6) - unit * 0.3, 1); x.clip(); const keep = cam; x.save(); if (keep >= 0) scenery(true); x.restore(); x.restore(); }
    };
  }, []);

  return (
    <div ref={shell} className="relative">
      <div className="cursor-pointer" onClick={(e) => { const f = e.currentTarget.getBoundingClientRect(); clicks.current.push((e.clientX - f.left) / f.width); }}>
        <Scene start={start} still={8.4} label="A neighbor runs down a street of identical gray houses with a dripping paintbrush. The ads fall over, and each house turns into something different: a boombox, a castle, a treehouse, a cat, a rocket, a mushroom, and a disco." className="h-[510px] sm:h-[560px]" />
      </div>
      <div className="absolute inset-x-5 bottom-4 flex flex-wrap items-end justify-between gap-3 sm:inset-x-8 sm:bottom-6">
        <button
          type="button"
          onClick={() => { remodel.current = true; }}
          className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-white px-6 font-display text-lg font-bold text-soap-ink outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow"
        >
          <Shuffle className="h-5 w-5" strokeWidth={2.75} aria-hidden="true" /> Remodel the street
        </button>
        {wearing !== null && (
          <p className="rounded-full bg-white px-6 py-3 font-display text-lg font-bold leading-tight text-soap-ink">
            <span className="tabular-nums">{wearing.toLocaleString("en-US")}</span> profiles wear their own theme
          </p>
        )}
      </div>
    </div>
  );
}
