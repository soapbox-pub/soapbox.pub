import { useCallback } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { CROWD, person } from "@/components/ditto/cast";
import { box, C, circle, clamp, confetti, spring, text } from "@/components/scene/draw";
import { drawTool, preload } from "./art";

/*
 * An idea is a marble. It rolls down ramps through four tools, comes out of
 * each one with something new, and lands in a website that lights up.
 */

const LOOP = 17;
type P = [number, number];
interface Stop { tool: string; gets: string; at: P }
interface Plan { w: number; h: number; stops: Stop[]; ramps: Array<[P, P]>; site: { l: number; t: number; w: number; h: number }; from: P }

const TOOLS: Array<[string, string]> = [["Nostrbook", "Know-how"], ["MKStack", "Login and profiles"], ["Nostrify", "A connection"], ["npanel", "Your own domain"]];

/** Across on wide screens, zigzagging down on phones. */
const wide: Plan = {
  w: 1440, h: 500, from: [100, 96],
  stops: TOOLS.map(([tool, gets], i) => ({ tool, gets, at: [312 + i * 222, 196 + i * 42] as P })),
  ramps: [[[52, 128], [228, 160]], ...[0, 1, 2].map((i) => [[392 + i * 222, 184 + i * 42], [454 + i * 222, 200 + i * 42]] as [P, P]), [[1054, 312], [1096, 324]]],
  site: { l: 1086, t: 52, w: 324, h: 392 },
};
const tall: Plan = {
  w: 390, h: 812, from: [48, 58],
  stops: TOOLS.map(([tool, gets], i) => ({ tool, gets, at: [i % 2 ? 100 : 290, 134 + i * 122] as P })),
  ramps: [[[16, 84], [212, 104]], [[222, 196], [172, 210]], [[168, 318], [218, 332]], [[222, 440], [172, 454]], [[44, 588], [112, 606]]],
  site: { l: 104, t: 576, w: 266, h: 220 },
};
const R = 25;

/** The marble's way through a plan, as one line of points with a time for each. */
function route(p: Plan) {
  const pts: Array<{ x: number; y: number; at: number; spin: number }> = [];
  let at = 1.2, spin = 0;
  const add = (x: number, y: number, dt: number, turn = 0) => { at += dt; spin += turn; pts.push({ x, y, at, spin }); };
  const line = (a: P, b: P, v: number) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.ceil(d / 6)), dir = Math.sign(b[0] - a[0]); for (let i = 0; i <= n; i++) add(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n - R, i ? d / n / v : 0, i ? (dir * d) / n / R : 0); };
  const hop = (a: P, b: P, up: number, time: number) => { const dir = Math.sign(b[0] - a[0]) || 1; for (let i = 1; i <= 18; i++) { const k = i / 18; add(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - 4 * up * k * (1 - k), time / 18, dir * 0.12); } };
  const inside: Array<[number, number]> = [];
  line(p.ramps[0][0], p.ramps[0][1], 165);
  p.stops.forEach((s, i) => {
    const last = pts[pts.length - 1];
    hop([last.x, last.y], [s.at[0], s.at[1] - 12], 34, 0.42);
    const t0 = at; add(s.at[0], s.at[1] - 6, 1.05); inside.push([t0, at]);
    const next = p.ramps[i + 1];
    hop([s.at[0], s.at[1] - 6], [next[0][0], next[0][1] - R], 58, 0.55);
    line(next[0], next[1], 190);
  });
  const l = pts[pts.length - 1], goal: P = [p.site.l + p.site.w / 2, p.site.t + p.site.h * (p === wide ? 0.54 : 0.6)];
  hop([l.x, l.y], goal, p === wide ? 110 : 60, 0.8);
  return { pts, inside, end: at, goal };
}
const routes = { wide: route(wide), tall: route(tall) };

export function MarbleRun() {
  const start = useCallback(() => {
    preload(TOOLS.map(([n]) => n));
    const paper = confetti(61);
    let round = -1, won = false;
    const popped = [false, false, false, false];

    return ({ x, w, h, t, dt }: Frame) => {
      const big = w > h * 1.2, p = big ? wide : tall, r = big ? routes.wide : routes.tall, now = t % LOOP;
      if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); won = false; popped.fill(false); }
      const s = Math.min(w / p.w, h / p.h), ox = (w - p.w * s) / 2, oy = (h - p.h * s) / 2;
      x.clearRect(0, 0, w, h); x.save(); x.translate(ox, oy); x.scale(s, s);

      // where the marble is
      let i = r.pts.findIndex((q) => q.at > now); if (i < 0) i = r.pts.length - 1;
      const b = r.pts[i], a = r.pts[Math.max(0, i - 1)], k = clamp((now - a.at) / (b.at - a.at || 1));
      const mx = now < 1.2 ? p.from[0] : a.x + (b.x - a.x) * k, my = now < 1.2 ? r.pts[0].y - 190 * (1 - Math.min(1, (now / 0.85) ** 2)) - Math.abs(Math.sin(clamp((now - 0.85) / 0.35) * Math.PI)) * 14 : a.y + (b.y - a.y) * k, spin = a.spin + (b.spin - a.spin) * k;
      const through = r.inside.filter(([, out]) => now >= out - 0.5).length, busy = r.inside.findIndex(([t0, t1]) => now >= t0 - 0.05 && now < t1), done = now >= r.end;

      // the wall of the workshop
      for (let gy = 0; gy < p.h; gy += 40) for (let gx = (gy / 40) % 2 ? 20 : 0; gx < p.w; gx += 40) circle(x, gx, gy, 2.6, "#6a43cc");
      // ramps, held by brackets
      for (const [m, n] of p.ramps) {
        x.lineCap = "round"; x.strokeStyle = C.ink; x.lineWidth = 15; x.beginPath(); x.moveTo(m[0], m[1] + 7); x.lineTo(n[0], n[1] + 7); x.stroke();
        x.strokeStyle = C.yellow; x.lineWidth = 7; x.beginPath(); x.moveTo(m[0], m[1] + 5); x.lineTo(n[0], n[1] + 5); x.stroke();
        for (const q of [0.12, 0.88]) circle(x, m[0] + (n[0] - m[0]) * q, m[1] + (n[1] - m[1]) * q + 7, 3.4, C.white);
      }
      // the browser window at the end
      const { l, t: top, w: sw, h: sh } = p.site, lit = done ? spring(clamp((now - r.end) * 2.4)) : 0, open = done ? 1 + 0.05 * Math.sin(clamp((now - r.end) * 2) * Math.PI) : 1;
      x.save(); x.translate(l + sw / 2, top + sh / 2); x.scale(open, open); x.translate(-sw / 2, -sh / 2);
      box(x, -9, -9, sw + 18, sh + 18, 26, C.ink); box(x, 0, 0, sw, sh, 18, done ? C.cyan : "#4a3566");
      box(x, 0, 0, sw, 38, 18, done ? C.white : "#5f487f"); x.fillStyle = done ? C.white : "#5f487f"; x.fillRect(0, 20, sw, 18);
      [C.pink, C.yellow, C.green].forEach((c, q) => circle(x, 20 + q * 19, 19, 6, done ? c : "#7d66a0"));
      box(x, 78, 9, sw - 94, 20, 10, done ? "#e9f4ff" : "#4a3566"); if (done) text(x, "yourapp.com", 78 + (sw - 94) / 2, 19.5, 14, C.ink);
      if (done) { x.save(); x.beginPath(); x.roundRect(0, 38, sw, sh - 38, [0, 0, 18, 18]); x.clip(); x.translate(sw / 2, sh * 0.54); x.rotate(t * 0.25); x.fillStyle = "#7ff2f7"; for (let q = 0; q < 10; q++) { x.rotate(Math.PI / 5); x.beginPath(); x.moveTo(0, 0); x.lineTo(420, -66); x.lineTo(420, 66); x.fill(); } x.restore(); x.save(); x.beginPath(); x.roundRect(0, 38, sw, sh - 38, [0, 0, 18, 18]); x.clip(); x.fillStyle = "#23c258"; x.beginPath(); x.ellipse(sw / 2, sh + 22, sw * 0.7, big ? 84 : 60, 0, 0, 7); x.fill();
        const n = 6; for (let q = 0; q < n; q++) { const come = spring(clamp((now - r.end - 0.35 - q * 0.13) * 2.2)); if (come > 0) person(x, (sw * (q + 0.5)) / n, sh - (big ? 6 : -14) + (1 - come) * 110 - Math.abs(Math.sin(t * 7 + q * 1.9)) * 13, big ? 35 : 22, CROWD[(q * 3 + 1) % CROWD.length], { left: 0.95, right: 0.6 + 0.4 * Math.sin(t * 8 + q) }); } x.restore(); }
      else { x.globalAlpha = 0.5; text(x, "?", sw / 2, sh * 0.58, 92, "#7d66a0"); x.globalAlpha = 1; }
      x.restore();

      // the tools
      const face = (px: number, py: number, rr: number, turn: number) => {
        x.save(); x.translate(px, py); x.rotate(turn);
        circle(x, 0, 0, rr + 3.4, C.ink); circle(x, 0, 0, rr, C.yellow); circle(x, -rr * 0.36, -rr * 0.42, rr * 0.2, "#fff3b8");
        circle(x, -rr * 0.32, -rr * 0.06, rr * 0.13, C.ink); circle(x, rr * 0.32, -rr * 0.06, rr * 0.13, C.ink); x.fillStyle = C.ink; x.beginPath(); x.arc(0, rr * 0.16, rr * 0.36, 0, Math.PI); x.fill();
        // what the marble has picked up so far
        if (through > 0) { x.strokeStyle = C.pink; x.lineWidth = rr * 0.13; for (const m of [-1, 1]) { x.beginPath(); x.arc(m * rr * 0.34, -rr * 0.06, rr * 0.27, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(-rr * 0.08, -rr * 0.06); x.lineTo(rr * 0.08, -rr * 0.06); x.stroke(); }
        if (through > 1) { x.fillStyle = "#0a8cf0"; x.beginPath(); x.arc(0, -rr * 0.36, rr * 0.86, Math.PI, 0); x.fill(); box(x, -rr * 1.08, -rr * 0.46, rr * 2.16, rr * 0.22, rr * 0.1, "#0a8cf0"); }
        if (through > 2) { x.strokeStyle = C.ink; x.lineWidth = rr * 0.12; x.beginPath(); x.moveTo(0, -rr * 1.2); x.lineTo(0, -rr * 1.75); x.stroke(); circle(x, 0, -rr * 1.8, rr * 0.2, C.pink); for (let q = 1; q < 3; q++) { x.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 6 + q)); x.strokeStyle = C.pink; x.beginPath(); x.arc(0, -rr * 1.8, rr * (0.2 + q * 0.27), -0.7, 0.7); x.stroke(); x.beginPath(); x.arc(0, -rr * 1.8, rr * (0.2 + q * 0.27), Math.PI - 0.7, Math.PI + 0.7); x.stroke(); x.globalAlpha = 1; } }
        x.restore();
      };
      const hidden = busy >= 0 && now > r.inside[busy][0] + 0.12 && now < r.inside[busy][1] - 0.1;
      // ribbons on the marble turn as it rolls, while the face stays readable
      if (!hidden && !done) face(mx, my, R, Math.sin(spin * 0.9) * 0.42);
      p.stops.forEach((q, j) => {
        const on = busy === j, size = big ? 196 : 112, sq = on ? 1 + Math.sin(t * 34) * 0.05 : 1, turn = on ? Math.sin(t * 27) * 0.09 : Math.sin(t * 1.6 + j) * 0.02;
        x.save(); x.translate(q.at[0], q.at[1] - size * 0.46); x.rotate(turn); x.scale(sq, 2 - sq); drawTool(x, q.tool, 0, size * 0.067, size); x.restore();
        if (on) for (let n = 0; n < 9; n++) { const z = (t * 2.2 + n / 9) % 1, ang = n * 2.4 + j; circle(x, q.at[0] + Math.cos(ang) * size * (0.32 + z * 0.4), q.at[1] + Math.sin(ang) * size * (0.32 + z * 0.4), 6 * (1 - z), [C.pink, C.yellow, C.white][n % 3]); }
        // its name, and what the marble got there
        const lx = q.at[0], ly = big ? q.at[1] + size * 0.6 : q.at[1] + 16, side = q.at[0] > p.w / 2 ? -1 : 1, z = big ? 26 : 23, tx = big ? lx : lx + side * 66;
        const al: CanvasTextAlign = big ? "center" : side < 0 ? "right" : "left";
        text(x, q.tool, tx, ly, z, C.white, al);
        const got = spring(clamp((now - r.inside[j][1] + 0.5) * 3)); if (got > 0) { x.save(); x.translate(tx, ly + z * 1.28); x.scale(got, got); text(x, `+ ${q.gets}`, 0, 0, big ? 22 : 18, C.yellow, al, 700); x.restore(); }
        if (now >= r.inside[j][1] - 0.1 && !popped[j] && now < r.inside[j][1] + 0.5) { popped[j] = true; paper.burst(ox + q.at[0] * s, oy + (q.at[1] - 30) * s, 16, 330 * s); }
      });
      // the marble, big and proud on its own site
      if (done) { const z = 1 + lit * (big ? 1.15 : 0.3), y = r.goal[1] - (big ? 6 : 0) - Math.abs(Math.sin((now - r.end) * 4)) * 10; face(r.goal[0], y, R * z, Math.sin(t * 5) * 0.12); }
      // whoever had the idea
      const push = clamp(now / 0.4); if (big) person(x, 40, 124, 36, CROWD[1], { left: done ? 0.9 : 0.2, right: now < 0.9 ? push : done ? 0.6 + Math.sin(t * 9) * 0.35 : 0.5 });
      x.restore();

      if (done && !won) { won = true; for (let q = 0; q < 6; q++) paper.burst(w * (0.1 + q * 0.16), h * 0.4, 26, h * 0.8); }
      paper.draw(x, dt, Math.max(4, 6 * s), 700 * s);
    };
  }, []);

  return (
    <Scene
      start={start}
      still={15}
      label="A yellow marble with a face drops onto a ramp and rolls through four tools. The marble gets glasses from Nostrbook, a hard hat from MKStack, and an antenna from Nostrify. Then npanel sends the marble to a website named yourapp.com, which lights up and fills with cheering visitors."
      className="aspect-[390/812] sm:aspect-[1440/500]"
    />
  );
}
