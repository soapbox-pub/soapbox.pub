import { useCallback, useEffect, useRef, useState } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, dice, ease, text } from "@/components/scene/draw";
import { AGORA, badge, CAST, curve, gift, heart, tag } from "./people";

/* Switch Agora off, and gifts keep moving from donors to campaigns. The first flick happens by itself. */

type X = CanvasRenderingContext2D;
const CAUSES = ["School", "Clinic", "Kitchen", "Newsroom"];
const COLORS = [C.pink, C.cyan, C.green, C.amber];

/** A small screen with four campaigns on it. */
function app(x: X, cx: number, cy: number, w: number, name: string, color: string, on: number, t: number) {
  const h = w * 0.72, l = cx - w / 2, top = cy - h / 2;
  box(x, l - w * 0.035, top - w * 0.035, w * 1.07, h + w * 0.07, w * 0.09, C.white);
  box(x, l, top, w, h, w * 0.06, on > 0.5 ? color : "#2a1a40");
  x.save(); x.globalAlpha = Math.max(0.0, on);
  text(x, name, cx, top + h * 0.2, w * 0.15, C.white);
  for (let i = 0; i < 3; i++) {
    const bl = l + w * (0.08 + i * 0.29);
    box(x, bl, top + h * 0.38, w * 0.26, h * 0.5, w * 0.035, C.white);
    box(x, bl + w * 0.03, top + h * 0.43, w * 0.2, h * 0.2, w * 0.02, COLORS[i]);
    box(x, bl + w * 0.03, top + h * 0.72, w * 0.2, h * 0.07, w * 0.02, "#ddd3ea");
    box(x, bl + w * 0.03, top + h * 0.72, w * 0.2 * (0.45 + 0.35 * Math.abs(Math.sin(t * 0.5 + i))), h * 0.07, w * 0.02, AGORA);
  }
  x.restore();
  if (on < 0.5) text(x, "Off", cx, cy, w * 0.24, "#8a7fa0");
}

function icon(x: X, i: number, cx: number, cy: number, r: number) {
  circle(x, cx, cy, r * 1.15, C.white);
  circle(x, cx, cy, r, COLORS[i]);
  const b = (l: number, t: number, w: number, h: number, c: string, q = 0) => box(x, cx + l * r, cy + t * r, w * r, h * r, q * r, c);
  if (i === 0) { b(-0.52, -0.1, 1.04, 0.62, C.white); x.fillStyle = C.ink; x.beginPath(); x.moveTo(cx - 0.66 * r, cy - 0.06 * r); x.lineTo(cx, cy - 0.62 * r); x.lineTo(cx + 0.66 * r, cy - 0.06 * r); x.fill(); b(-0.12, 0.14, 0.24, 0.38, C.ink); }
  if (i === 1) { b(-0.16, -0.55, 0.32, 1.1, C.white, 0.06); b(-0.55, -0.16, 1.1, 0.32, C.white, 0.06); }
  if (i === 2) { x.fillStyle = C.white; x.beginPath(); x.arc(cx, cy + 0.02 * r, 0.58 * r, 0, Math.PI); x.fill(); b(-0.66, -0.08, 1.32, 0.16, C.ink, 0.08); x.strokeStyle = C.white; x.lineWidth = r * 0.1; x.lineCap = "round"; for (const q of [-0.26, 0, 0.26]) { x.beginPath(); x.moveTo(cx + q * r, cy - 0.24 * r); x.quadraticCurveTo(cx + (q + 0.12) * r, cy - 0.38 * r, cx + q * r, cy - 0.54 * r); x.stroke(); } }
  if (i === 3) { b(-0.5, -0.52, 1, 1.04, C.white, 0.06); b(-0.36, -0.38, 0.72, 0.2, C.ink); for (const q of [-0.06, 0.12, 0.3]) b(-0.36, q, q > 0.2 ? 0.44 : 0.72, 0.08, C.ink); }
}

export function PowerSwitch() {
  const [on, setOn] = useState(true);
  const live = useRef(true), touched = useRef(false), shell = useRef<HTMLDivElement>(null);
  const flick = (v: boolean) => { live.current = v; setOn(v); };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { live.current = false; setOn(false); return; }
    // Off after a few seconds on screen, then back on, until the reader takes over.
    let timer = 0;
    const watch = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => { if (!touched.current) flick(!live.current); }, 5200);
    }, { threshold: 0.5 });
    if (shell.current) watch.observe(shell.current);
    return () => { window.clearInterval(timer); watch.disconnect(); };
  }, []);

  const start = useCallback(() => {
    const r = dice(63);
    let glow = 1, next = 0.2, count = 0, turn = 0, wait = 0;
    let flights: Array<{ a: number; b: number; at: number }> = [];
    const pulse = [-9, -9, -9, -9];
    return ({ x, w, h, t, dt }: Frame) => {
      const tall = w < h * 1.15, u = Math.min(h, w), px1 = w / Math.max(1, x.canvas.clientWidth);
      glow += ((live.current ? 1 : 0) - glow) * Math.min(1, dt * 7);
      wait = live.current ? 0 : wait + dt;
      x.clearRect(0, 0, w, h);

      const donors = Array.from({ length: 4 }, (_, i): [number, number] => (tall ? [w * (0.14 + i * 0.24), h * 0.89] : [w * 0.095, h * (0.2 + i * 0.212)]));
      const homes = Array.from({ length: 4 }, (_, i): [number, number] => (tall ? [w * (0.14 + i * 0.24), h * 0.4] : [w * 0.9, h * (0.19 + i * 0.212)]));
      const face = tall ? w * 0.076 : h * 0.076, hr = tall ? w * 0.085 : h * 0.069;
      // two windows onto the same campaigns
      const aw = tall ? w * 0.4 : Math.min(w * 0.2, h * 0.37), A: [number, number] = tall ? [w * 0.27, h * 0.15] : [w * 0.5 - aw * 0.66, h * 0.17], D: [number, number] = tall ? [w * 0.73, h * 0.15] : [w * 0.5 + aw * 0.66, h * 0.17];

      // the direct lines
      x.lineCap = "round";
      const via = (a: [number, number], b: [number, number]): [number, number] => (tall ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : [w / 2, ((a[1] + b[1]) / 2) * 0.45 + h * 0.5]);
      donors.forEach((a, i) => { for (const j of [i, (i + 1) % 4]) { const b = homes[j], m = via(a, b); x.strokeStyle = "#5cb8ff"; x.lineWidth = u * 0.012; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(m[0], m[1], b[0], b[1]); x.stroke(); } });

      if (t > next) { const a = Math.floor(r() * 4); flights.push({ a, b: turn++ % 3 ? a : (a + 1) % 4, at: t }); next = t + 0.34; }
      flights = flights.filter((f) => {
        const a = donors[f.a], b = homes[f.b], m = via(a, b), q = (t - f.at) / 1.7;
        if (q >= 1) { count++; pulse[f.b] = t; return false; }
        const p = (k: number): [number, number] => [curve(a[0], m[0], b[0], k), curve(a[1], m[1], b[1], k)];
        x.strokeStyle = C.yellow; x.lineWidth = u * 0.014; x.beginPath(); x.moveTo(...p(Math.max(0, q - 0.14))); for (let k = 1; k <= 4; k++) x.lineTo(...p(Math.max(0, q - 0.14 + 0.035 * k))); x.stroke();
        gift(x, ...p(q), u * 0.023);
        return true;
      });

      donors.forEach(([px, py], i) => badge(x, px, py, face, CAST[[0, 8, 4, 5][i]], [C.pink, C.white, C.cyan, C.yellow][i], tall ? 0 : 1, 1));
      homes.forEach(([px, py], i) => {
        const a = clamp((t - pulse[i]) / 0.5), z = 1 + Math.sin(a * Math.PI) * 0.1;
        if (a < 1) { x.globalAlpha = 1 - a; circle(x, px, py, hr * (1.1 + 0.55 * a), C.yellow); x.globalAlpha = 1; }
        icon(x, i, px, py, hr * z);
        const f = Math.max(hr * 0.36, 14 * px1);
        tag(x, CAUSES[i], px, py + hr * 1.32, f, C.white, C.ink, w);
      });

      app(x, ...A, aw, "Agora", AGORA, glow, t);
      app(x, ...D, aw, "Ditto", C.violet, 1, t);
      if (glow < 0.5) { const z = ease((wait - 0.1) * 3); heart(x, D[0] + aw * 0.5, D[1] - aw * 0.36, aw * 0.1 * z * (1 + Math.sin(t * 5) * 0.08), C.pink); }

      const f = Math.max(u * 0.058, 21 * px1);
      if (tall) tag(x, `${count} gifts delivered`, w / 2, h * 0.655, f, C.ink, C.white, w);
      else { tag(x, `${count} gifts delivered`, w / 2, h * 0.935, f, C.ink, C.white, w); }
    };
  }, []);

  return (
    <div ref={shell}>
      <Scene
        start={start}
        still={5}
        label="Four donors send gifts straight to a school, a clinic, a kitchen, and a newsroom. When the Agora screen switches off, the gifts keep arriving, and the same campaigns stay open in another app called Ditto."
        className="h-[620px] sm:h-[560px]"
      />
      <div className="mt-6 flex justify-center">
        <button
          type="button"
          role="switch"
          aria-checked={on}
          onClick={() => { touched.current = true; flick(!on); }}
          className="group inline-flex items-center gap-4 rounded-full bg-white py-3 pl-7 pr-3 font-display text-xl font-extrabold text-soap-ink outline-none focus-visible:ring-4 focus-visible:ring-soap-yellow sm:text-2xl"
        >
          <span className="min-w-[6.6em] text-left">{on ? "Agora is on" : "Agora is off"}</span>
          <span aria-hidden="true" className={`flex h-14 w-24 items-center rounded-full p-1.5 transition-colors ${on ? "justify-end bg-soap-orange" : "justify-start bg-soap-ink"}`}>
            <span className="block h-11 w-11 rounded-full bg-white transition-transform group-hover:scale-105" />
          </span>
        </button>
      </div>
    </div>
  );
}
