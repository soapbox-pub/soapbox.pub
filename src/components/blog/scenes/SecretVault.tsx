import { useCallback, useRef } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { useCalm } from "@/components/scene/useCalm";

/* A vault swings open, light fills the section, and hints about the secret proposal fly out. One hint is still blacked out. */

type X = CanvasRenderingContext2D;
type Point = [number, number];

const DARK = "#14091f", STEEL = "#e6ddf5", SHADE = "#c3b3e2";

const HINTS: Array<{ name: string; fill: string; icon: (x: X, r: number, t: number) => void }> = [
  { name: "Quantum-proof!", fill: C.cyan, icon: atom },
  { name: "New key hierarchy!", fill: C.yellow, icon: tree },
  { name: "Key rotation!", fill: C.pink, icon: rotate },
  { name: "Upgraded queries!", fill: C.green, icon: lens },
  { name: "HTTP!", fill: C.amber, icon: globe },
  { name: "", fill: C.white, icon: question },
];

function pen(x: X, width: number) {
  x.strokeStyle = C.ink;
  x.lineWidth = width;
  x.lineCap = "round";
  x.lineJoin = "round";
}

function atom(x: X, r: number, t: number) {
  pen(x, r * 0.13);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + t * 0.5;
    x.beginPath();
    x.ellipse(0, 0, r * 0.74, r * 0.28, a, 0, 7);
    x.stroke();
  }
  circle(x, 0, 0, r * 0.17, C.pink);
}

function tree(x: X, r: number) {
  pen(x, r * 0.14);
  x.beginPath();
  for (const q of [-0.5, 0, 0.5]) { x.moveTo(0, -r * 0.4); x.lineTo(q * r, r * 0.42); }
  x.stroke();
  circle(x, 0, -r * 0.42, r * 0.26, C.violet);
  [C.pink, C.green, C.blue].forEach((c, i) => circle(x, (i - 1) * r * 0.52, r * 0.44, r * 0.19, c));
}

function rotate(x: X, r: number, t: number) {
  x.save();
  x.rotate(t * 1.6);
  pen(x, r * 0.13);
  for (const a of [0, Math.PI]) {
    x.save();
    x.rotate(a);
    x.beginPath();
    x.arc(0, 0, r * 0.68, 0.25, 2.5);
    x.stroke();
    x.beginPath();
    x.moveTo(r * 0.86, r * 0.32); x.lineTo(r * 0.67, r * 0.1); x.lineTo(r * 0.46, r * 0.3);
    x.stroke();
    x.restore();
  }
  x.restore();
  circle(x, -r * 0.17, 0, r * 0.2, C.amber);
  box(x, -r * 0.05, -r * 0.07, r * 0.46, r * 0.14, 0, C.amber);
  box(x, r * 0.2, 0, r * 0.12, r * 0.2, 0, C.amber);
}

function lens(x: X, r: number, t: number) {
  const q = Math.sin(t * 2.4) * r * 0.09;
  pen(x, r * 0.2);
  x.beginPath();
  x.moveTo(r * 0.24 + q, r * 0.24); x.lineTo(r * 0.58 + q, r * 0.58);
  x.stroke();
  circle(x, -r * 0.1 + q, -r * 0.1, r * 0.5, C.ink);
  circle(x, -r * 0.1 + q, -r * 0.1, r * 0.33, C.cyan);
}

function globe(x: X, r: number, t: number) {
  circle(x, 0, 0, r * 0.7, C.blue);
  pen(x, r * 0.1);
  x.beginPath();
  x.arc(0, 0, r * 0.7, 0, 7);
  x.moveTo(-r * 0.7, 0); x.lineTo(r * 0.7, 0);
  x.stroke();
  x.beginPath();
  x.ellipse(0, 0, Math.abs(Math.cos(t)) * r * 0.7, r * 0.7, 0, 0, 7);
  x.stroke();
}

function question(x: X, r: number, t: number) {
  text(x, "?", 0, r * 0.06 + Math.sin(t * 4) * r * 0.06, r * 1.35, C.violet);
}

/** A hint's round picture and name, centred on 0, 0. `f` is the size of the letters. */
function hint(x: X, i: number, f: number, t: number) {
  const { name, fill, icon } = HINTS[i];
  x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
  const words = name ? x.measureText(name).width : f * 5.4;
  const h = f * 2, w = words + h * 1.45;
  box(x, -w / 2, -h / 2, w, h, h / 2, fill);
  x.save();
  x.translate(-w / 2 + h / 2, 0);
  circle(x, 0, 0, h * 0.41, name ? C.white : C.yellow);
  icon(x, h * 0.41, t);
  x.restore();
  const l = -w / 2 + h * 1.08;
  if (name) text(x, name, l, f * 0.05, f, C.ink, "left");
  else {
    box(x, l, -f * 0.42, f * 2.1, f * 0.84, f * 0.08, C.ink);
    box(x, l + f * 2.4, -f * 0.42, f * 2.6, f * 0.84, f * 0.08, C.ink);
    text(x, "!", l + f * 5.25, f * 0.05, f, C.ink);
  }
}

/** The proposal, stamped so that nobody reads the rest. */
function proposal(x: X, r: number, t: number) {
  x.save();
  x.rotate(-0.08 + Math.sin(t * 1.7) * 0.03);
  box(x, -r * 0.44, -r * 0.58, r * 0.88, r * 1.16, r * 0.06, C.white);
  [0.62, 0.74, 0.5, 0.68, 0.4].forEach((q, i) => box(x, -r * 0.34, r * (-0.45 + i * 0.2 + (i > 1 ? 0.16 : 0)), r * q * 0.9, r * 0.09, r * 0.02, C.ink));
  x.rotate(-0.16);
  box(x, -r * 0.56, -r * 0.18, r * 1.12, r * 0.32, r * 0.05, C.pink);
  text(x, "Top secret", 0, -r * 0.01, r * 0.2, C.white);
  x.restore();
}

/** The round door, drawn around its centre. */
function door(x: X, r: number, wheel: number, light: number) {
  circle(x, 0, 0, r, STEEL);
  circle(x, 0, 0, r * 0.84, SHADE);
  circle(x, 0, 0, r * 0.78, STEEL);
  for (let i = 0; i < 12; i++) circle(x, Math.cos((i * Math.PI) / 6) * r * 0.92, Math.sin((i * Math.PI) / 6) * r * 0.92, r * 0.035, C.violet);
  x.save();
  x.rotate(wheel);
  for (let i = 0; i < 5; i++) {
    x.rotate((Math.PI * 2) / 5);
    box(x, -r * 0.05, -r * 0.56, r * 0.1, r * 0.56, r * 0.05, C.ink);
    circle(x, 0, -r * 0.56, r * 0.1, C.pink);
  }
  x.strokeStyle = C.ink;
  x.lineWidth = r * 0.08;
  x.beginPath();
  x.arc(0, 0, r * 0.36, 0, 7);
  x.stroke();
  x.restore();
  circle(x, 0, 0, r * 0.19, C.ink);
  circle(x, 0, 0, r * 0.11, light > 0.5 ? C.green : C.amber);
}

const LAP = 13, OPEN = 1.7, FLY = 2.1, SHUT = 11.6;

/** Put this in a Band with the `isolate` class, so the rays stay behind the words. */
export function SecretVault() {
  const calm = useCalm();
  const again = useRef(false);
  const rays = useRef<HTMLDivElement>(null);

  const start = useCallback(() => {
    const paper = confetti(29);
    let clock = 0, burst = false;
    return ({ x, w, h, t, dt }: Frame) => {
      clock += dt;
      if (again.current) { again.current = false; clock = 0.5; burst = false; }
      if (clock > LAP) { clock = 0; burst = false; }
      const px1 = w / Math.max(1, x.canvas.clientWidth);
      const tall = w < h * 1.15;
      const r = tall ? Math.min(w * 0.33, h * 0.2) : Math.min(h * 0.36, w * 0.17);
      const cx = w / 2, cy = h * 0.5;
      const open = clock < SHUT ? ease((clock - OPEN) / 0.7) : 1 - ease((clock - SHUT) / 0.5);
      x.clearRect(0, 0, w, h);

      // rays of light fill the section while the door is open
      if (rays.current) {
        rays.current.style.opacity = String(clamp(open));
        rays.current.style.rotate = t * 7 + "deg";
        rays.current.style.scale = String(0.4 + 0.6 * clamp(open));
      }

      // the wheel spins, and the vault shakes harder until the lock gives
      const strain = clock < OPEN ? clamp((clock - 0.6) / (OPEN - 0.6)) : 0;
      const jolt = Math.sin(clock * 62) * strain * r * 0.025;
      x.save();
      x.translate(cx + jolt, cy);
      circle(x, 0, 0, r * 1.24, C.ink);
      circle(x, 0, 0, r * 1.06, DARK);
      if (open > 0) {
        x.save();
        x.beginPath();
        x.arc(0, 0, r * 1.02, 0, 7);
        x.clip();
        circle(x, 0, 0, r * 1.02 * Math.min(1, open * 1.4), C.yellow);
        x.save();
        const z = spring((clock - OPEN - 0.1) / 0.7);
        x.scale(z, z);
        proposal(x, r * 0.98, t);
        x.restore();
        x.restore();
      }
      const wide = 1 - open * 0.8;
      x.save();
      x.translate(-r * 1.02 - open * r * 0.24, 0);
      box(x, -r * 0.14, -r * 0.42, r * 0.28, r * 0.26, r * 0.06, C.pink);
      box(x, -r * 0.14, r * 0.16, r * 0.28, r * 0.26, r * 0.06, C.pink);
      x.scale(wide, 1 + open * 0.06);
      x.translate(r * 1.02 * (1 - open * 0.1), 0);
      door(x, r * 1.02, clock < OPEN ? -ease(clock / OPEN) * 9 : -9, open);
      x.restore();
      x.restore();

      if (clock > FLY && !burst) { burst = true; paper.burst(cx, cy, 60, h * 0.9); }
      paper.draw(x, dt, Math.max(4 * px1, r * 0.035), h * 1.1);

      // the hints fly out one after another, float, and go back in before the door shuts
      const f = tall ? Math.min(w * 0.05, 21 * px1) : Math.min(h * 0.058, w * 0.0235);
      const spots: Point[] = tall
        ? [[0.31, 0.08], [0.6, 0.165], [0.3, 0.245], [0.67, 0.76], [0.25, 0.835], [0.62, 0.92]]
        : [[0.17, 0.2], [0.155, 0.52], [0.2, 0.83], [0.82, 0.19], [0.85, 0.5], [0.81, 0.82]];
      HINTS.forEach((_, i) => {
        const out = (clock - FLY - i * 0.34) / 0.75, back = clamp((clock - SHUT + 0.75 - i * 0.05) / 0.45);
        if (out <= 0 || back >= 1) return;
        const go = (tall ? ease(out) : spring(out)) * (1 - back * back);
        const sx = spots[i][0] * w, sy = spots[i][1] * h + Math.sin(t * 1.5 + i * 1.3) * h * 0.011;
        x.save();
        x.translate(cx + (sx - cx) * go, cy + (sy - cy) * go - Math.sin(clamp(out) * Math.PI) * h * 0.02);
        x.rotate((i % 2 ? 0.045 : -0.045) + (1 - clamp(out)) * (i % 2 ? 0.7 : -0.7));
        const z = Math.max(0.05, 0.25 + 0.75 * go);
        x.scale(z, z);
        hint(x, i, f, t);
        x.restore();
      });
    };
  }, []);

  return (
    <div className="relative">
      <div
        ref={rays}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[320px] -z-10 -ml-[1500px] -mt-[1500px] h-[3000px] w-[3000px] rounded-full opacity-0 sm:top-[290px]"
        style={{ background: "repeating-conic-gradient(#8a66e6 0deg 15deg, transparent 15deg 30deg)" }}
      />
      <Scene
        start={start}
        still={7}
        label="A round vault swings open to show a proposal stamped Top secret. Hints fly out: Quantum-proof! New key hierarchy! Key rotation! Upgraded queries! HTTP! The last hint is blacked out."
        className="h-[640px] sm:h-[580px]"
      />
      {!calm && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => { again.current = true; }}
            className="rounded-full bg-white px-8 py-4 font-display text-xl font-extrabold text-soap-ink outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow"
          >
            Crack the vault again
          </button>
        </div>
      )}
    </div>
  );
}
