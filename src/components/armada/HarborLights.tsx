import { useCallback, useRef, useState, type PointerEvent } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { cn } from "@/lib/utils";
import { bubble, cloud, CREW, DECK, hammer, pow, sailor, ship, swell, wave, type Ship } from "./fleet";

/* A community anchored between five servers. Hammer any of them, and the party goes on. */

interface Port {
  name: string;
  color: string;
  /** Place on wide screens, then on phones, as shares of the width and height. */
  wide: [number, number, number];
  tall: [number, number, number];
  own?: boolean;
}
/** The four relays a new Armada community starts on, and one more anybody can add. */
const ports: Port[] = [
  { name: "relay.ditto.pub", color: C.violet, wide: [0.075, 0.83, 1], tall: [0.16, 0.315, 0.62] },
  { name: "relay.dreamith.to", color: C.pink, wide: [0.185, 0.57, 0.72], tall: [0.5, 0.275, 0.56] },
  { name: "jskitty.com", color: C.amber, wide: [0.685, 0.56, 0.66], tall: [0.84, 0.315, 0.62] },
  { name: "asia.vectorapp.io", color: C.lime, wide: [0.795, 0.72, 0.84], tall: [0.24, 0.94, 0.7] },
  { name: "your own server", color: C.yellow, wide: [0.925, 0.83, 1.06], tall: [0.77, 0.94, 0.7], own: true },
];
const SHIP: Ship = { hull: C.pink, trim: C.ink, sail: C.white, ink: C.ink, mark: "armada" };
const DOWN = 5.2, SWING = 0.62;
const lines = ["Who just joined?", "This song rules", "Same time tomorrow?", "One more round", "Drop the clip", "gg"];

interface World {
  /** When each port was last hit, in scene seconds. */
  hits: number[];
  now: number;
  /** The reader is playing until then, so the hammer waits. */
  busy: number;
}

export function HarborLights() {
  const world = useRef<World>({ hits: ports.map(() => -99), now: 0, busy: 0 });
  const [dark, setDark] = useState<boolean[]>(() => ports.map(() => false));
  const shown = useRef("");
  const report = useRef(setDark);

  const strike = (i: number) => {
    const g = world.current;
    if (g.now - g.hits[i] < 1.2) return;
    g.hits[i] = g.now;
    g.busy = g.now + 6;
  };

  const start = useCallback(() => {
    const paper = confetti(14);
    const g = world.current;
    const fired = ports.map(() => -99);
    g.hits = ports.map(() => -99);
    let next = 1.6, turn = 0, sent = 1204, tick = 0;

    return ({ x, w, h, t, dt }: Frame) => {
      g.now = t;
      if (t > next && t > g.busy) { g.hits[[0, 2, 4, 1, 3][turn++ % 5]] = t; next = t + 2.9; }
      tick += dt;
      if (tick > 0.42) { tick = 0; sent += 1 + (sent % 3); }
      const wide = w > h, u = Math.min(h, w * (wide ? 0.62 : 1.25)), sea = h * (wide ? 0.7 : 0.665), s = u * (wide ? 0.0056 : 0.0039);
      x.fillStyle = C.cyan;
      x.fillRect(0, 0, w, h);
      for (let i = 0; wide && i < 4; i++) cloud(x, ((i * 0.31 * w + t * u * 0.018) % (w * 1.3)) - w * 0.15, h * (0.1 + (i % 2) * 0.09), u * (0.03 + (i % 2) * 0.012));
      const horizon = h * (wide ? 0.55 : 0.3);
      wave(x, w, h, horizon, u * 0.005, u * 0.14, t * 0.5, "#5fb9ff");
      wave(x, w, h, (horizon + sea) / 2, u * 0.007, u * 0.12, -t * 0.7, "#3fa8f6");

      const px = w * (wide ? 0.43 : 0.5), py = swell(px, sea, u * 0.009, u * 0.14, t * 1.2) + s * 3;
      const off = ports.map((p, i) => !p.own && t - g.hits[i] > SWING && t - g.hits[i] < DOWN);
      const online = off.filter((d) => !d).length;
      const key = off.join();
      if (key !== shown.current) { shown.current = key; report.current(off); }

      // beams first, so nothing hides behind them
      const spot = (p: Port) => { const [a, b, k] = wide ? p.wide : p.tall; return [a * w, b * h, k * u * 0.0052] as const; };
      const lamp = (p: Port) => { const [a, b, k] = spot(p); return [a, b - 60 * k] as const; };
      ports.forEach((p, i) => {
        if (off[i]) return;
        const [lx, ly] = lamp(p), ax = px + s * 6, ay = py - s * 46, a = Math.atan2(ay - ly, ax - lx), wide0 = 0.13 + Math.sin(t * 2 + i) * 0.015, len = Math.hypot(ax - lx, ay - ly) * 1.02;
        x.save(); x.globalAlpha = 0.5; x.fillStyle = "#fff3b8"; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + Math.cos(a - wide0) * len, ly + Math.sin(a - wide0) * len); x.lineTo(lx + Math.cos(a + wide0) * len, ly + Math.sin(a + wide0) * len); x.fill(); x.restore();
      });

      const tower = (p: Port, i: number) => {
        const [a, b, k] = spot(p), since = t - g.hits[i], dead = off[i], shake = since > SWING && since < SWING + 0.4 ? Math.sin(since * 80) * 1.6 : 0;
        x.save(); x.translate(a, b); x.scale(k, k);
        // rock
        x.fillStyle = "#3b2164"; x.beginPath(); x.moveTo(-31, 9); x.lineTo(-22, -6); x.lineTo(-7, -12); x.lineTo(10, -11); x.lineTo(24, -5); x.lineTo(32, 9); x.fill();
        x.translate(shake, -8);
        const coat = dead ? "#8f86a3" : p.color;
        x.fillStyle = C.white; x.beginPath(); x.moveTo(-10.5, 0); x.lineTo(-7, -42); x.lineTo(7, -42); x.lineTo(10.5, 0); x.fill();
        for (const [y0, y1] of [[-6, -15], [-24, -33]]) { const at = (y: number) => 10.5 - (-y / 42) * 3.5; x.fillStyle = coat; x.beginPath(); x.moveTo(-at(y0), y0); x.lineTo(-at(y1), y1); x.lineTo(at(y1), y1); x.lineTo(at(y0), y0); x.fill(); }
        box(x, -11, -45, 22, 4, 2, C.ink);
        box(x, -6.5, -57, 13, 12, 1.5, dead ? "#4c4459" : C.yellow);
        if (!dead) circle(x, 0, -51.5, 3.6 + Math.sin(t * 6 + i) * 0.5, C.white);
        x.fillStyle = coat; x.beginPath(); x.moveTo(-9.5, -56.5); x.lineTo(0, -66); x.lineTo(9.5, -56.5); x.fill();
        if (p.own) { x.save(); x.translate(0, -66); box(x, -0.8, -13, 1.6, 14, 0.8, C.ink); x.fillStyle = C.pink; x.beginPath(); x.moveTo(0, -13); x.quadraticCurveTo(7, -14 + Math.sin(t * 5), 13, -10); x.quadraticCurveTo(7, -7 + Math.sin(t * 5), 0, -5); x.fill(); x.restore(); }
        if (dead) for (let q = 0; q < 3; q++) { const r = (t * 0.6 + q / 3) % 1; x.globalAlpha = 1 - r; circle(x, Math.sin(r * 6 + q) * 5, -58 - r * 26, 3 + r * 5, "#6d6580"); x.globalAlpha = 1; }
        x.restore();
      };
      const swingAt = (p: Port, i: number) => {
        const [a, b, k] = spot(p), since = t - g.hits[i];
        if (since < 0 || since > 1.5) return;
        const side = a > w * 0.5 ? -1 : 1;
        x.save(); x.translate(a, b); x.scale(k * side, k);
        if (since < SWING) {
          const q = since / SWING, wind = ease(q / 0.5), blow = clamp((q - 0.6) / 0.4);
          hammer(x, 52, -26 - (1 - wind) * 60, 0.78, 0.7 * wind - blow * blow * 1.75);
        } else {
          const q = since - SWING;
          if (q < 0.45) pow(x, 0, -56, 24 * spring(clamp(q * 8)) * (1 - clamp((q - 0.25) * 5)), 0.3, p.own ? C.yellow : C.white);
          if (!p.own) hammer(x, 52, -26 + q * q * 160, 0.78, -1.05 + q * 1.4);
          else for (const [dx, dy, r] of [[-1, 1, 9], [1.3, 1.2, 11], [0.3, 1.7, 7]]) { x.save(); x.translate(4 + dx * q * 70, -56 - dy * q * 70 + q * q * 130); x.rotate(q * 9 * dx); box(x, -r, -r * 0.75, r * 2, r * 1.5, 2.5, C.ink); x.restore(); }
        }
        x.restore();
        if (since > SWING && fired[i] !== g.hits[i]) {
          fired[i] = g.hits[i];
          if (p.own) for (let q = 0; q < 4; q++) paper.burst(a + (q - 1.5) * k * 16, b - 60 * k, 16, u * 0.5);
        }
      };
      const sign = (p: Port, i: number) => {
        const [a, b, k] = spot(p), f = Math.max(wide ? 15 : 12 * (w / 390), k * 7.6), label = off[i] ? "Offline" : p.name;
        x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
        const lw = x.measureText(label).width + f * 1.3, cx = clamp(a, lw / 2 + 6, w - lw / 2 - 6);
        box(x, cx - lw / 2, b + 4 * k, lw, f * 1.75, f * 0.5, off[i] ? C.ink : C.white);
        text(x, label, cx, b + 4 * k + f * 0.92, f, off[i] ? C.white : C.ink);
      };
      const order = ports.map((p, i) => ({ p, i, y: spot(p)[1] })).sort((a, b) => a.y - b.y);
      const front = (y: number) => y > sea;
      for (const { p, i, y } of order) if (!front(y)) { tower(p, i); sign(p, i); }

      // the party
      const lately = Math.min(...g.hits.map((q) => { const d = t - q - SWING; return d > 0 ? d : 99; }));
      const jolt = Math.exp(-lately * 4) * Math.sin(lately * 18), cheer = lately < 1.3, tilt = Math.sin(t * 1.2) * 0.02 + jolt * 0.03;
      const beat = Math.abs(Math.sin(t * Math.PI * 1.9));
      ship(x, px, py, s, t, SHIP, {
        tilt,
        aboard: () => {
          // speakers and a mirror ball
          for (const sx of [-43, 37]) { box(x, sx - 5.5, DECK - 21, 11, 21, 2, C.ink); circle(x, sx, DECK - 15.5, 2.6, C.cyan); circle(x, sx, DECK - 6.5, 3.6 + beat * 0.8, C.pink); }
          [0, 1, 4, 6, 9].forEach((c, i) => {
            const a = 0.65 + Math.sin(t * 12 + i * 1.6) * 0.35;
            sailor(x, -29 + i * 14, DECK - Math.abs(Math.sin(t * Math.PI * 1.9 + i * 0.5)) * 5, 1.15, CREW[c], { left: cheer ? 1 : a, right: cheer ? 1 : 1 - a * 0.7, mood: "cheer", lean: Math.sin(t * 6 + i) * 0.09 });
          });
        },
      });
      for (let i = 0; i < 5; i++) { const r = (t * 0.34 + i / 5) % 1, nx = px + s * (-40 + ((i * 37) % 80)) + Math.sin(r * 8 + i) * s * 5; x.save(); x.globalAlpha = Math.min(1, (1 - r) * 2.5); x.translate(nx, py - s * (42 + r * 72)); x.rotate(Math.sin(r * 7 + i) * 0.3); x.strokeStyle = C.ink; x.lineWidth = s * 1.3; x.lineCap = "round"; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -s * 9); x.lineTo(s * 5, -s * 7); x.stroke(); circle(x, -s * 1.7, 0, s * 2.5, C.ink); x.restore(); }
      const said = Math.floor(t / 1.9), age = t % 1.9;
      const f = Math.max(wide ? 17 : 14 * (w / 390), s * 7);
      bubble(x, cheer && online < 5 ? "Still going!" : lines[said % lines.length], px + s * (said % 2 ? -29 : 13), py - s * 42, f, { grow: spring(clamp(age * 5)) * clamp((1.9 - age) * 8), fill: cheer && online < 5 ? C.yellow : C.ink, ink: cheer && online < 5 ? C.ink : C.white, lo: 6, hi: w - 6 });

      wave(x, w, h, sea + s * 5, u * 0.01, u * 0.14, t * 1.2, C.blue);
      for (const { p, i, y } of order) if (front(y)) { tower(p, i); sign(p, i); }
      ports.forEach(swingAt);
      paper.draw(x, dt, u * 0.012, h * 0.8);

      // the score
      const z = Math.max(wide ? 24 : 21 * (w / 390), u * 0.052), nx = wide ? w * 0.43 : w * 0.5, ny = wide ? h - z * 2.1 : h * 0.065;
      const stat = (cx: number, big: string, small: string) => { text(x, big, cx, ny, z * 1.7, wide ? C.white : C.ink); text(x, small, cx, ny + z * 1.25, z * 0.66, wide ? C.white : C.ink, "center", 700); };
      const gap = wide ? z * 5.2 : w * 0.24;
      stat(nx - gap, `${online} of 5`, "servers online");
      stat(nx + gap, sent.toLocaleString("en-US"), "messages delivered");
    };
  }, []);

  const press = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), wide = r.width > r.height;
    const px = e.clientX - r.left, py = e.clientY - r.top, u = Math.min(r.height, r.width * (wide ? 0.62 : 1.25));
    let best = -1, near = u * 0.2;
    ports.forEach((p, i) => {
      const [a, b, k] = wide ? p.wide : p.tall, d = Math.hypot(px - a * r.width, py - (b * r.height - 32 * k * u * 0.0052));
      if (d < near) { near = d; best = i; }
    });
    if (best >= 0) strike(best);
  };

  return (
    <div>
      <div onPointerDown={press} className="cursor-pointer">
        <Scene
          start={start}
          still={4.4}
          label='A ship full of dancing friends sails between five lighthouses, each one a server. A ban hammer knocks lighthouses dark, and the party keeps going on the rest. The hammer breaks on the lighthouse marked "your own server".'
          className="h-[640px] sm:h-[min(720px,78svh)] sm:min-h-[560px]"
        />
      </div>
      <div className="bg-soap-blue px-5 pb-14 pt-2 sm:px-8">
        <ul aria-label="Knock out a server" className="mx-auto grid max-w-7xl grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:justify-center sm:gap-3">
          {ports.map((p, i) => (
            <li key={p.name} className="last:col-span-2">
              <button
                type="button"
                onClick={() => strike(i)}
                aria-label={p.own ? `Swing the ban hammer at ${p.name}` : `Ban the community from ${p.name}`}
                className={cn("flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border-[3px] px-2 font-display text-[15px] font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-yellow sm:px-5 sm:text-lg", dark[i] ? "border-soap-ink bg-soap-ink text-white" : "border-white bg-white text-soap-ink hover:border-soap-yellow hover:bg-soap-yellow")}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 shrink-0"><g transform="rotate(38 12 12)"><rect x="10.6" y="9" width="2.8" height="14" rx="1.4" fill={dark[i] ? "#b9a7d6" : "#5a3210"} /><rect x="4" y="2" width="16" height="8.5" rx="1.8" fill={dark[i] ? "#ffffff" : p.color} stroke={dark[i] ? "#ffffff" : "#1d0f30"} strokeWidth="1.6" /></g></svg>
                {/* Both labels hold the space, so the row stays put. */}
                <span className="grid"><span className={cn("col-start-1 row-start-1", dark[i] && "invisible")}>{p.name}</span><span className={cn("col-start-1 row-start-1 text-left", !dark[i] && "invisible")}>Offline</span></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
