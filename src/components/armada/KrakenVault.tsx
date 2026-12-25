import { useCallback, useMemo, useRef, useState } from "react";
import { nip44 } from "nostr-tools";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { bubble, CREW, DECK, sailor, ship, swell, wave, type Ship } from "./fleet";

/* A message goes into a chest and across the sea. A kraken made of trackers gets hold of the chest and learns nothing. */

const LOOP = 13;
const YOURS: Ship = { hull: C.pink, trim: C.white, sail: C.white, ink: C.ink, mark: "armada" };
const THEIRS: Ship = { hull: C.amber, trim: C.white, sail: C.yellow, ink: C.ink, mark: "armada" };
const ARMS = [
  { side: -1, at: "low", name: "Nosy admin", color: C.amber },
  { side: 1, at: "low", name: "AI scraper", color: C.lime },
  { side: -1, at: "high", name: "Data broker", color: C.pink },
  { side: 1, at: "high", name: "Ad tracker", color: C.yellow },
  { side: -1, at: "chest", name: "", color: "" },
  { side: 1, at: "chest", name: "", color: "" },
] as const;
const SAMPLE = "Surprise party for Alex, Saturday at 7";

function chest(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, turn: number, open = 0) {
  x.save();
  x.translate(cx, cy);
  x.rotate(turn);
  x.scale(s, s);
  if (open > 0) { x.save(); x.globalAlpha = open; x.fillStyle = "#fff3b8"; x.beginPath(); x.moveTo(-13, -8); x.lineTo(-24, -42); x.lineTo(24, -42); x.lineTo(13, -8); x.fill(); x.restore(); }
  box(x, -16, -8, 32, 20, 3, "#7a3f10");
  box(x, -16, -1, 32, 3, 0, C.yellow);
  for (const e of [-12, 9]) box(x, e, -8, 3.4, 20, 0, C.yellow);
  x.save();
  x.translate(-16, -8); x.rotate(-open * 0.95); x.translate(16, 0);
  x.fillStyle = "#94521c"; x.beginPath(); x.moveTo(-16, 0.5); x.lineTo(-16, -5); x.quadraticCurveTo(-15, -14, -6, -14); x.lineTo(6, -14); x.quadraticCurveTo(15, -14, 16, -5); x.lineTo(16, 0.5); x.fill();
  for (const e of [-12, 9]) box(x, e, -13.4, 3.4, 13.8, 0, C.yellow);
  x.restore();
  if (open < 0.1) {
    x.strokeStyle = C.white; x.lineWidth = 2.2; x.beginPath(); x.arc(0, -4.4, 3.6, Math.PI, 0); x.stroke();
    box(x, -5.6, -4.6, 11.2, 9.4, 2, C.white); circle(x, 0, -0.8, 1.6, C.ink); box(x, -0.7, -0.8, 1.4, 3.4, 0.6, C.ink);
  }
  x.restore();
}

/** Cuts a long line so it fits. */
function fit(x: CanvasRenderingContext2D, s: string, size: number, width: number) {
  x.font = `700 ${size}px "Outfit Variable", Outfit, sans-serif`;
  if (x.measureText(s).width <= width) return s;
  let cut = s;
  while (cut.length > 1 && x.measureText(`${cut}...`).width > width) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}...`;
}

export function KrakenVault() {
  const [words, setWords] = useState(SAMPLE);
  const key = useMemo(() => crypto.getRandomValues(new Uint8Array(32)), []);
  const said = words.trim() || SAMPLE;
  // NIP-44, the same encryption Armada's messages use.
  const sealed = useMemo(() => nip44.v2.encrypt(said, key), [said, key]);
  const story = useRef({ said, sealed });
  story.current = { said, sealed };

  const start = useCallback(() => {
    const paper = confetti(31);
    let round = -1, won = false;

    return ({ x, w, h, t, dt }: Frame) => {
      const now = t % LOOP, wide = w > h * 1.1, u = Math.min(h, w * (wide ? 0.62 : 1.45));
      if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); won = false; }
      const { said: plain, sealed: cipher } = story.current;
      const top = h * (wide ? 0.4 : 0.31), s = u * (wide ? 0.0039 : 0.00228);
      x.clearRect(0, 0, w, h);

      // the two ships, up on the surface
      const ax = w * (wide ? 0.15 : 0.24), bx = w * (wide ? 0.85 : 0.76);
      const float = (px: number) => swell(px, top, u * 0.008, u * 0.15, t * 1.1) + s * 3;
      const got = now > 9.7;
      ship(x, ax, float(ax), s, t, YOURS, { tilt: Math.sin(t * 1.1) * 0.025, aboard: () => sailor(x, -12, DECK, 1.6, CREW[1], { right: now < 2 ? 0.75 : 0.2 + Math.max(0, Math.sin(t * 5)) * 0.2, left: 0.2, mood: now < 1.8 ? "talk" : "smile" }) });
      ship(x, bx, float(bx), s, t + 2, THEIRS, {
        flip: true, tilt: Math.sin(t * 1.1 + 2) * 0.025,
        aboard: () => [2, 9, 8].forEach((c, i) => sailor(x, -38 + i * 21, DECK - (got ? Math.abs(Math.sin(t * 7 + i)) * 5 : 0), 1.5, CREW[c], { left: got ? 0.95 : 0.15, right: got ? 0.95 : 0.15, mood: got ? "cheer" : "smile" })),
      });
      wave(x, w, h, top + s * 5, u * 0.008, u * 0.15, t * 1.1, "#4a2ba6");
      wave(x, w, h, top + h * 0.2, u * 0.012, u * 0.2, -t * 0.7, "#3f2393");
      wave(x, w, h, top + h * 0.42, u * 0.012, u * 0.24, t * 0.5, "#341c7d");
      for (let i = 0; i < 16; i++) { const r = (t * (0.05 + (i % 4) * 0.012) + i * 0.139) % 1; circle(x, ((i * 0.618) % 1) * w + Math.sin(t + i) * u * 0.01, h - r * (h - top - u * 0.06), u * (0.004 + (i % 3) * 0.003), "#7c52e0"); }

      // the kraken
      const grab = clamp((now - 3.1) / 0.7), done = clamp((now - 7.9) / 0.8), rise = ease((now - 1.5) / 1.4) * (1 - 0.32 * ease((now - 8.4) / 1.6));
      const kx = w / 2, ky = h * (wide ? 1.0 : 0.96) - rise * h * (wide ? 0.25 : 0.24) + Math.sin(t * 1.7) * u * 0.008, r = u * (wide ? 0.145 : 0.135);
      const mad = now > 4.4 && now < 7.9, sad = now >= 7.9;
      const shake = mad ? Math.sin(t * 34) * u * 0.006 * clamp((now - 4.4) / 1.5) : 0;
      const cx0 = ax + s * 26, cx1 = bx - s * 26, sink = top + (h - top) * (wide ? 0.2 : 0.17), hold = [kx + shake * 1.5, ky - r * (wide ? 1.62 : 1.75)] as const;
      const skin = "#19b9a4", dim = "#12998a";
      const ends: number[][] = [];
      ARMS.forEach((a, i) => {
        const inner = a.at === "chest", low = a.at === "low", wig = Math.sin(t * 2.2 + i * 1.7) * r * 0.16;
        const bx0 = kx + a.side * r * (inner ? 0.42 : 0.8), by0 = ky + r * 0.72;
        const hx = inner ? kx + a.side * (r * (1.25 - grab * (1 - done) * 0.8)) + (mad ? shake : 0) : kx + a.side * r * (low ? (wide ? 3.1 : 1.75) : wide ? 2.6 : 1.72) + wig;
        const hy = inner ? hold[1] + r * (1 - grab * (1 - done)) * 0.6 + r * 0.12 : ky + r * (low ? (wide ? 0.62 : 1.1) : wide ? -0.55 : -0.2) - Math.cos(t * 1.9 + i) * r * 0.16 + done * r * (low ? 0.12 : 0.45);
        x.strokeStyle = i % 2 ? skin : dim; x.lineCap = "round";
        const mx = kx + a.side * r * (inner ? 1.75 : wide ? 2.05 : 1.6), my = ky + r * (low ? 1.35 : 1);
        for (let q = 0; q < 22; q++) {
          const k = q / 22, k2 = (q + 1) / 22, at = (z: number) => [(1 - z) ** 2 * bx0 + 2 * z * (1 - z) * mx + z * z * hx, (1 - z) ** 2 * by0 + 2 * z * (1 - z) * my + z * z * hy];
          const [p0, q0] = at(k), [p1, q1] = at(k2);
          x.lineWidth = r * (0.36 - k * 0.22); x.beginPath(); x.moveTo(p0, q0); x.lineTo(p1, q1); x.stroke();
          if (q % 3 === 2) circle(x, p1, q1, r * (0.075 - k * 0.04), "#8ff0e2");
        }
        ends.push([hx, hy]);
      });
      const squash = 1 + Math.sin(t * 2.2) * 0.02;
      x.save(); x.translate(kx + shake, ky); x.scale(squash, 2 - squash);
      x.fillStyle = skin;
      x.beginPath(); x.moveTo(-r * 0.98, r * 0.95); x.bezierCurveTo(-r * 1.05, r * 0.2, -r * 1.28, -r * 1.2, 0, -r * 1.24); x.bezierCurveTo(r * 1.28, -r * 1.2, r * 1.05, r * 0.2, r * 0.98, r * 0.95); x.quadraticCurveTo(0, r * 1.35, -r * 0.98, r * 0.95); x.fill();
      for (const [a, b, z] of [[-0.55, -0.78, 0.11], [-0.28, -0.98, 0.07], [0.62, -0.7, 0.09]]) circle(x, a * r, b * r, z * r, dim);
      const lookX = sad ? 0 : now < 3.6 ? clamp((now - 1.8) / 1.8) * 0.5 - 0.35 : 0, lookY = sad ? 0.35 : now < 4 ? -0.35 : -0.6;
      for (const e of [-1, 1]) {
        circle(x, e * r * 0.4, -r * 0.16, r * 0.29, C.white);
        if (mad && now > 6.2) { x.strokeStyle = C.ink; x.lineWidth = r * 0.055; x.beginPath(); for (let q = 0; q < 26; q++) { const a = q * 0.55 + t * 9 * e, d = r * 0.0085 * q; x.lineTo(e * r * 0.4 + Math.cos(a) * d, -r * 0.16 + Math.sin(a) * d); } x.stroke(); }
        else circle(x, e * r * 0.4 + lookX * r * 0.3, -r * 0.16 + lookY * r * 0.22, r * 0.13, C.ink);
        x.save(); x.translate(e * r * 0.4, -r * 0.5); x.rotate(e * (mad ? 0.35 : sad ? 0.42 : -0.28)); box(x, -r * 0.25, -r * 0.05, r * 0.5, r * 0.1, r * 0.05, C.ink); x.restore();
      }
      x.fillStyle = x.strokeStyle = C.ink; x.lineWidth = r * 0.09; x.lineCap = "round"; x.beginPath();
      if (sad) { x.arc(0, r * 0.66, r * 0.26, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
      else if (mad) { x.moveTo(-r * 0.36, r * 0.42); for (let q = 1; q < 7; q++) x.lineTo(-r * 0.36 + q * r * 0.12, r * (q % 2 ? 0.54 : 0.42)); x.stroke(); }
      else { x.arc(0, r * 0.28, r * 0.34, 0.1, Math.PI - 0.1); x.fill(); }
      x.restore();
      if (sad) { const q = (t * 0.8) % 1; circle(x, kx - r * 0.42, ky + r * (0.12 + q * 0.6), r * 0.075 * (1 - q * 0.5), "#cfe6ff"); }

      ARMS.forEach((a, i) => {
        // what each arm works for
        if (a.at !== "chest") {
          const f = Math.max(wide ? 15 : 12.5 * (w / 390), r * 0.19), flop = done * a.side * 0.35 + Math.sin(t * 2 + i) * 0.05;
          x.save(); x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
          const lw = x.measureText(a.name).width + f * 1.3; x.translate(clamp(ends[i][0], lw / 2 + 6, w - lw / 2 - 6), ends[i][1]); x.rotate(flop); box(x, -lw / 2, -f * 1.75, lw, f * 1.8, f * 0.4, a.color); text(x, a.name, 0, -f * 0.82, f, C.ink); x.restore();
        }
      });

      // the chest: down, across, caught, shaken, let go, and home
      const z = s * 1.05;
      let px = cx0, py = float(ax) - s * 30, turn = 0;
      if (now < 1.8) { py = float(ax) - s * 26; }
      else if (now < 2.5) { const k = (now - 1.8) / 0.7; py = float(ax) - s * 26 + (sink - float(ax) + s * 26) * k * k; turn = k * 0.35; }
      else if (now < 3.8) { const k = ease((now - 2.5) / 1.3); px = cx0 + (hold[0] - cx0) * k; py = sink + (hold[1] - sink) * k + Math.sin(k * Math.PI) * -u * 0.02; turn = 0.35 * (1 - k); }
      else if (now < 7.9) { px = hold[0]; py = hold[1] + (mad ? Math.cos(t * 29) * u * 0.006 : 0); turn = mad ? Math.sin(t * 31) * 0.24 : 0; }
      else if (now < 9.4) { const k = ease((now - 7.9) / 1.5), e = float(bx) - s * 26; px = hold[0] + (cx1 - hold[0]) * k; py = hold[1] + (e - hold[1]) * k * k; turn = k * Math.PI * 2; }
      else { px = cx1; py = float(bx) - s * 26; }
      const lid = now < 1.35 ? 1 - clamp((now - 0.9) / 0.4) : now > 9.5 ? spring(clamp((now - 9.5) * 2.6)) : 0;
      if (now < 1.35 && now > 0.35) { const k = clamp((now - 0.35) / 0.6), n = z * 7; x.save(); x.translate(px, py - z * 46 + k * z * 40); x.rotate(0.12 - k * 0.12); x.globalAlpha = 1 - clamp((k - 0.8) * 5); box(x, -n, -n * 0.7, n * 2, n * 1.4, n * 0.2, C.white); x.fillStyle = C.ink; for (const q of [-0.35, 0, 0.35]) x.fillRect(-n * 0.7, q * n - n * 0.06, n * (q === 0.35 ? 0.8 : 1.4), n * 0.12); x.restore(); }
      chest(x, px, py, z * (now > 1.35 && now < 1.6 ? 1.12 : 1), turn, lid);

      // words
      const f = wide ? Math.max(17, u * 0.034) : 15 * (w / 390), room = w * (wide ? 0.4 : 0.8);
      const show = (from: number, to: number) => spring(clamp((now - from) * 4)) * clamp((to - now) * 7);
      if (now < 2.1) bubble(x, fit(x, plain, f, room), ax, float(ax) - s * (wide ? 66 : 96), f, { fill: C.white, ink: C.ink, grow: show(0.1, 2.1), lo: 10, hi: w - 10 });
      if (now > 4 && now < 7.9) {
        const chars = Math.floor(clamp((now - 4.2) / 1.1) * 72), g = wide ? f * 1.08 : f, wideBox = Math.min(w * 0.92, g * 24), y0 = hold[1] - z * 21, a = show(4, 7.8);
        const rows = wide ? 3 : 4, per = Math.floor(wideBox / (g * 0.72)) - 2;
        x.save(); x.translate(w / 2, y0); x.scale(a, a);
        const bh = rows * g * 1.35 + g * 1.1;
        box(x, -wideBox / 2, -bh - g * 0.7, wideBox, bh, g * 0.7, C.ink);
        x.fillStyle = C.ink; x.beginPath(); x.moveTo(-g * 0.7, -g * 0.8); x.lineTo(g * 0.7, -g * 0.8); x.lineTo(0, 0); x.fill();
        x.font = `600 ${g}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; x.textAlign = "left"; x.textBaseline = "middle"; x.fillStyle = "#8ff0e2";
        // Skips the start, which is the version byte.
        for (let q = 0; q < rows; q++) x.fillText(cipher.slice(4 + q * per, 4 + (q + 1) * per).slice(0, Math.max(0, chars * 2 - q * per)), -wideBox / 2 + g * 0.8, -bh - g * 0.7 + g * 1.22 + q * g * 1.35);
        x.restore();
      }
      if (now > 6.3 && now < 7.9) { const q = clamp((now - 6.3) / 1.6); [-1, 1].forEach((e) => text(x, "?", kx + e * r * (1.1 + q * 0.4), ky - r * (0.9 + q * 0.5), r * 0.62, C.yellow)); }
      if (got) {
        if (!won) { won = true; for (let i = 0; i < 4; i++) paper.burst(bx + (i - 1.5) * u * 0.07, float(bx) - s * 50, 18, u * 0.5); }
        bubble(x, fit(x, plain, f, room), bx, float(bx) - s * (wide ? 66 : 96), f, { fill: C.yellow, ink: C.ink, grow: show(9.7, LOOP), lo: 10, hi: w - 10 });
      }
      paper.draw(x, dt, u * 0.012, h * 0.8);
    };
  }, []);

  return (
    <div>
      <div className="px-5 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-x-6 gap-y-3 md:grid-cols-2">
          <div className="rounded-[2rem] bg-white p-5 text-soap-ink sm:p-6">
            <label htmlFor="armada-secret" className="font-display text-xl font-bold">Write a secret</label>
            <input
              id="armada-secret"
              value={words}
              maxLength={80}
              autoComplete="off"
              onChange={(e) => setWords(e.target.value)}
              placeholder={SAMPLE}
              className="mt-3 h-14 w-full rounded-full border-[3px] border-soap-ink bg-white px-5 text-lg font-medium outline-none placeholder:text-soap-ink/70 focus-visible:ring-4 focus-visible:ring-soap-yellow"
            />
          </div>
          <div className="min-w-0 rounded-[2rem] bg-soap-ink p-5 sm:p-6">
            <p className="font-display text-xl font-bold">What servers receive</p>
            <p className="mt-3 h-14 overflow-hidden break-all font-mono text-base leading-7 text-soap-cyan">{sealed}</p>
          </div>
        </div>
      </div>
      <Scene
        start={start}
        still={6.6}
        label="A sailor locks a message in a treasure chest. A kraken with arms labeled Data broker, Ad tracker, AI scraper, and Nosy admin grabs the chest, and sees only scrambled characters. The chest reaches friends on another ship, who read the words inside."
        className="mt-4 h-[600px] sm:h-[min(720px,82svh)] sm:min-h-[560px]"
      />
    </div>
  );
}
