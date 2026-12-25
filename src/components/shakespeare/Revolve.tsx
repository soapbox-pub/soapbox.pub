import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Undo2 } from "lucide-react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, spring, text } from "@/components/scene/draw";
import { person } from "@/components/ditto/cast";
import { density, fitText, line } from "@/components/npanel/cast";
import { cn } from "@/lib/utils";
import { flower, HANDS, NIGHT, PLANK, PLUM, WOOD } from "./cast";

/* A turntable with an app on top. Requests spin in a new version, and undo spins back to the last one. */

type X = CanvasRenderingContext2D;
const requests = ["Make the title huge", "Add a disco ball", "Set the page in space", "Plant flowers all over", "Send in the robots"];
const HUGE = 0, DISCO = 1, SPACE = 2, FLOWERS = 3, ROBOTS = 4;

interface Turn { from: number[]; to: number[]; back: boolean; id: number }

function robot(x: X, cx: number, foot: number, s: number, t: number, i: number) {
  const b = Math.sin(t * 6.3 + i * 1.6), tint = [C.cyan, C.pink, C.amber][i % 3];
  x.save(); x.translate(cx, foot - Math.abs(b) * s * 0.12); x.rotate(b * 0.08);
  for (const m of [-1, 1]) { box(x, m * s * 0.2 - s * 0.1, -s * 0.3, s * 0.2, s * 0.3, s * 0.05, C.ink); line(x, [[m * s * 0.36, -s * 0.72], [m * s * 0.6, -s * (0.72 + m * b * 0.4)]], s * 0.1, C.ink); circle(x, m * s * 0.62, -s * (0.72 + m * b * 0.42), s * 0.1, tint); }
  box(x, -s * 0.36, -s * 0.92, s * 0.72, s * 0.66, s * 0.12, tint); box(x, -s * 0.2, -s * 0.72, s * 0.4, s * 0.24, s * 0.05, C.white);
  for (let q = 0; q < 3; q++) circle(x, (q - 1) * s * 0.12, -s * 0.6, s * 0.04, [C.pink, C.green, C.blue][(q + Math.floor(t * 5)) % 3]);
  line(x, [[0, -s * 1.42], [0, -s * 1.62]], s * 0.05, C.ink); circle(x, 0, -s * 1.66, s * 0.08, b > 0 ? "#e8321f" : C.yellow);
  box(x, -s * 0.42, -s * 1.44, s * 0.84, s * 0.48, s * 0.14, C.white);
  for (const m of [-1, 1]) circle(x, m * s * 0.17, -s * 1.22, s * 0.09, C.ink);
  box(x, -s * 0.16, -s * 1.07, s * 0.32, s * 0.05, s * 0.02, C.ink);
  x.restore();
}

/** One version of the page, `w` by `h`, centered over (0, 0) at its foot. */
function page(x: X, w: number, h: number, on: number[], t: number, settle: number) {
  const has = (n: number) => on.includes(n), r = dice(77), dark = has(SPACE), rim = w * 0.022;
  box(x, -w / 2 - rim, -h - rim, w + rim * 2, h + rim * 2, w * 0.06, C.ink);
  x.save();
  x.beginPath(); x.roundRect(-w / 2, -h, w, h, w * 0.045); x.clip();
  x.fillStyle = dark ? NIGHT : C.cyan; x.fillRect(-w / 2, -h, w, h);
  if (dark) {
    for (let i = 0; i < 40; i++) circle(x, (r() - 0.5) * w, -r() * h, w * (0.003 + r() * 0.005) * (0.7 + 0.4 * Math.sin(t * 3 + i)), C.white);
    circle(x, w * 0.36, -h * 0.5, w * 0.1, C.amber); x.save(); x.translate(w * 0.36, -h * 0.5); x.rotate(-0.4); x.strokeStyle = C.yellow; x.lineWidth = w * 0.016; x.beginPath(); x.ellipse(0, 0, w * 0.16, w * 0.04, 0, 0.12, Math.PI - 0.12); x.stroke(); x.restore();
    circle(x, -w * 0.42, -h * 0.4, w * 0.055, C.pink);
  }
  const ink = dark ? C.white : C.ink, huge = has(HUGE), wob = huge ? 1 + Math.sin(t * 4) * 0.02 : 1;
  if (has(DISCO)) {
    const by = -h * 0.86 + (1 - settle) * -h * 0.3;
    for (let i = 0; i < 6; i++) { x.save(); x.translate(0, by); x.rotate(Math.sin(t * 1.2 + i) * 0.25 + (i - 2.5) * 0.62); x.globalAlpha *= 0.4; x.fillStyle = [C.pink, C.yellow, C.green, C.white, C.amber, C.pink][i]; x.beginPath(); x.moveTo(-w * 0.01, 0); x.lineTo(w * 0.01, 0); x.lineTo(w * 0.1, h * 1.1); x.lineTo(-w * 0.1, h * 1.1); x.fill(); x.restore(); }
    line(x, [[0, -h], [0, by]], w * 0.01, C.white); const br = w * 0.095; circle(x, 0, by, br, "#dfe7ff");
    x.save(); x.beginPath(); x.arc(0, by, br, 0, 7); x.clip(); for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) if ((i + j + 20 + Math.floor(t * 5)) % 3 === 0) box(x, i * br * 0.25 - br * 0.1, by + j * br * 0.25 - br * 0.1, br * 0.2, br * 0.2, br * 0.03, [C.cyan, C.pink, C.white, C.violet][(i * i + j + 20) % 4]); x.restore();
  }
  // title
  x.save(); x.translate(0, -h * (huge ? 0.74 : 0.86)); x.scale(wob, wob);
  if (huge) { fitText(x, "PLANT", 0, -h * 0.095, h * 0.24, w * 0.86, dark ? C.yellow : C.ink); fitText(x, "SWAP", 0, h * 0.115, h * 0.24, w * 0.86, dark ? C.pink : C.violet); }
  else text(x, "Plant Swap", 0, 0, h * 0.1, ink);
  x.restore();
  // three plants to trade
  const top = -h * (huge ? 0.5 : 0.72), ch = h * (huge ? 0.27 : 0.42), cw = w * 0.27;
  for (let i = 0; i < 3; i++) {
    const cx = (i - 1) * w * 0.31, hop = Math.sin(t * 3 + i * 2) * h * 0.008;
    box(x, cx - cw / 2, top + hop, cw, ch, w * 0.03, C.white);
    const s = ch * 0.3, py = top + hop + ch * 0.86;
    x.fillStyle = [C.pink, C.amber, C.violet][i]; x.beginPath(); x.moveTo(cx - s * 0.55, py - s * 0.8); x.lineTo(cx + s * 0.55, py - s * 0.8); x.lineTo(cx + s * 0.38, py); x.lineTo(cx - s * 0.38, py); x.fill();
    if (i === 1) { box(x, cx - s * 0.28, py - s * 2.1, s * 0.56, s * 1.35, s * 0.28, "#19b552"); for (const m of [-1, 1]) line(x, [[cx + m * s * 0.2, py - s * 1.3], [cx + m * s * 0.6, py - s * 1.35], [cx + m * s * 0.6, py - s * (1.7 + m * 0.1)]], s * 0.24, "#19b552"); }
    else for (const [a, len] of [[-0.75, 1.1], [0, 1.45], [0.75, 1.1]]) { x.save(); x.translate(cx, py - s * 0.75); x.rotate(a + Math.sin(t * 2 + i) * 0.06); x.fillStyle = i ? "#19b552" : C.lime; x.beginPath(); x.ellipse(0, -s * len * 0.52, s * 0.24, s * len * 0.52, 0, 0, 7); x.fill(); x.restore(); }
  }
  box(x, -w * 0.2, -h * 0.175, w * 0.4, h * 0.115, h * 0.057, C.yellow); text(x, "Swap a plant", 0, -h * 0.114, h * 0.05, C.ink);
  if (has(FLOWERS)) for (let i = 0; i < 26; i++) { const edge = i % 4, a = r(), b = r(); const px = edge < 2 ? (edge ? 1 : -1) * w * (0.36 + b * 0.14) : (a - 0.5) * w, py = edge < 2 ? -h * a * 0.95 : -h * (edge === 2 ? b * 0.07 : 0.94 + b * 0.06); flower(x, px, py, w * (0.03 + b * 0.016) * spring(clamp(settle * 1.8 - a * 0.7)), Math.sin(t * 2 + i) * 0.3, [C.pink, C.white, C.amber, "#ff9ecb"][i % 4]); }
  x.restore();
  if (has(ROBOTS)) for (let i = 0; i < 3; i++) robot(x, (i - 1) * w * 0.4, i === 1 ? -h - rim : h * 0.035, h * (i === 1 ? 0.085 : 0.2) * spring(clamp(settle * 1.7 - i * 0.2)), t, i);
}

function makeStart(live: { current: Turn }) {
  return () => {
    const paper = confetti(5);
    let seen = live.current.id, at = -9, clock = 0, angle = 0;
    return ({ x, w, h, t, dt }: Frame) => {
      const turn = live.current, k = density(x);
      if (turn.id !== seen) { seen = turn.id; at = t; clock = 0; }
      clock += dt;
      const p = clamp((t - at) / 0.75), e = p * p * (3 - 2 * p), swing = Math.cos(e * Math.PI), dir = turn.back ? -1 : 1;
      if (p < 1) angle += dir * dt * 4.2;
      x.clearRect(0, 0, w, h);
      const s = Math.min(w, h * 1.12), cx = w * 0.5, foot = h * 0.84, pw = s * 0.66, ph = Math.min(h * 0.72, pw * 1.12), dw = Math.min(w * 0.47, s * 0.48);
      // turntable
      x.fillStyle = PLANK; x.beginPath(); x.ellipse(cx, foot + h * 0.075, dw, h * 0.095, 0, 0, 7); x.fill();
      x.fillStyle = WOOD; x.beginPath(); x.ellipse(cx, foot + h * 0.035, dw, h * 0.095, 0, 0, 7); x.fill();
      for (let i = 0; i < 10; i++) { const a = angle + (i * Math.PI) / 5; x.fillStyle = i % 2 ? C.yellow : C.white; x.beginPath(); x.ellipse(cx + Math.cos(a) * dw * 0.88, foot + h * 0.035 + Math.sin(a) * h * 0.08, s * 0.014, s * 0.008, 0, 0, 7); x.fill(); }
      // the page turns edge-on, and comes around as the next version
      x.save(); x.translate(cx, foot + h * 0.03); x.scale(Math.max(0.03, Math.abs(swing)), 1); x.rotate((p < 1 ? Math.sin(p * Math.PI) : 0) * 0.03 * dir);
      page(x, pw, ph, swing > 0 ? turn.from : turn.to, t, clamp((t - at - 0.35) / 0.8));
      x.restore();
      // two stagehands push the turntable around
      const hs = s * 0.066, push = p < 1;
      person(x, cx - dw * 0.92, foot + h * 0.13, hs, HANDS[0], { walk: push ? t * 14 : undefined, left: 0.45, right: 0.45, lean: push ? 0.25 : 0, flip: turn.back });
      person(x, cx + dw * 0.92, foot + h * 0.13, hs, HANDS[1], { walk: push ? t * 14 : undefined, left: push ? 0.45 : 0.2, right: push ? 0.45 : 0.9, lean: push ? 0.25 : 0, flip: !turn.back });
      const label = `Version ${turn.to.length + 1}`, f = Math.max(17 * k, h * 0.034);
      x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
      const lw = x.measureText(label).width + f * 1.6;
      box(x, cx - lw / 2, h - f * 1.9, lw, f * 1.8, f * 0.9, PLUM); text(x, label, cx, h - f * 0.96, f, C.white);
      if (!turn.back && turn.id && clock > 0.55 && clock - dt <= 0.55) paper.burst(cx, foot - ph * 0.6, 26, h * 0.6);
      paper.draw(x, dt, h * 0.011, h * 0.8);
    };
  };
}

/** `children` is the heading, which shares a column with the buttons. */
export function Revolve({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<number[]>([]);
  const [touched, setTouched] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const live = useRef<Turn>({ from: [], to: [], back: false, id: 0 });
  const calm = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [start] = useState(() => makeStart(live));

  const go = useCallback((next: number[], back: boolean) => {
    live.current = { from: calm ? next : live.current.to, to: next, back, id: live.current.id + 1 };
    setStack(next);
  }, [calm]);
  const press = (next: number[], back: boolean) => { setTouched(true); go(next, back); };

  // Until someone takes over, the page tries the ideas by itself.
  useEffect(() => {
    if (touched || calm || !box.current) return;
    let seen = false;
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.4 });
    watch.observe(box.current);
    const timer = window.setTimeout(function tick() {
      if (seen) { if (stack.length < 3) go([...stack, [HUGE, DISCO, SPACE, FLOWERS, ROBOTS].filter((n) => !stack.includes(n))[stack.length % 2]], false); else go([], true); }
      else retry = window.setTimeout(tick, 700);
    }, stack.length === 3 ? 3400 : 2300);
    let retry = 0;
    return () => { watch.disconnect(); window.clearTimeout(timer); window.clearTimeout(retry); };
  }, [stack, touched, calm, go]);

  return (
    <div ref={box} className="grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_1fr]">
      <div className="lg:self-end">{children}</div>
      <div className="order-3 lg:order-none lg:col-start-1">
        <div role="group" aria-label="Requests" className="flex flex-wrap gap-3">
          {requests.map((r, i) => {
            const used = stack.includes(i);
            return (
              <button
                key={r}
                type="button"
                aria-pressed={used}
                onClick={() => press(used ? stack.filter((n) => n !== i) : [...stack, i], used)}
                className={cn("min-h-[52px] rounded-full border-[3px] border-soap-ink px-5 text-left font-display text-lg font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-magenta", used ? "bg-soap-ink text-white" : "bg-white hover:bg-soap-yellow")}
              >
                {r}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          disabled={!stack.length}
          onClick={() => press(stack.slice(0, -1), true)}
          className="mt-6 inline-flex min-h-[64px] items-center gap-3 rounded-full border-[3px] border-soap-magenta bg-soap-magenta px-8 font-display text-2xl font-extrabold text-white outline-none transition-colors hover:border-soap-ink hover:bg-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow disabled:border-soap-mist disabled:bg-soap-mist disabled:text-soap-ink"
        >
          <Undo2 className="h-7 w-7" strokeWidth={2.75} aria-hidden="true" /> Undo
        </button>
      </div>
      <Scene
        // Readers who ask for less motion get a new still for each version.
        key={calm ? stack.join() : undefined}
        start={start}
        still={1}
        label={`A web page for a plant swap stands on a turntable. ${stack.length ? `Version ${stack.length + 1}: ${stack.map((n) => requests[n].toLowerCase()).join(", ")}.` : "This is the first version."}`}
        className="h-[380px] sm:h-[600px] lg:col-start-2 lg:row-span-2 lg:row-start-1"
      />
    </div>
  );
}
