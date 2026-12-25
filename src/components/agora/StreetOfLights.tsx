import { useCallback, useRef, useState } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring } from "@/components/scene/draw";
import { AGORA, CAST, curve, figure, gift, tag } from "./people";

/* A dark street. Each small gift lights one window, until the whole street is awake and dancing. */

interface Pane { l: number; t: number; s: number; house: number }

const WALLS = [C.pink, C.cyan, C.amber, C.green, C.blue, C.yellow, C.pink, C.lime];
/** Blend two hex colors. */
function mix(a: string, b: string, k: number) {
  const n = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * k)).join(",")})`;
}

export function StreetOfLights() {
  const presses = useRef(0);
  const [given, setGiven] = useState(0);
  const give = () => {
    presses.current++;
    setGiven((n) => n + 1);
  };

  const start = useCallback(() => {
    const paper = confetti(5), r = dice(41);
    const order = Array.from({ length: 200 }, () => r());
    let lit: number[] = [], flights: Array<{ pane: number; at: number; mine: boolean; side: number }> = [], next = 0.8, full = -1, size = "", panes: Pane[] = [], queue: number[] = [];
    const stars = Array.from({ length: 40 }, () => [r(), r() * 0.5, r()]);
    const reset = (n: number, at: number) => {
      lit = Array.from({ length: n }, () => -1);
      queue = Array.from({ length: n }, (_, i) => i).sort((a, b) => order[a] - order[b]);
      flights = []; full = -1; next = at + 0.8;
    };

    return ({ x, w, h, t, dt }: Frame) => {
      const u = Math.min(h, w * 0.9), px1 = w / Math.max(1, x.canvas.clientWidth), tall = w < h * 1.2, houses = tall ? 4 : w > h * 2.3 ? 8 : 6, floor = h * 0.73;
      const hw = (w * 1.02) / houses, body = (i: number) => h * ((tall ? 0.28 : 0.3) + [0.08, 0, 0.14, 0.04, 0.1, 0.02, 0.12, 0.05][i]);
      // lay the windows out again when the drawing changes shape
      if (size !== `${w}x${h}`) {
        size = `${w}x${h}`;
        panes = [];
        for (let i = 0; i < houses; i++) {
          const cols = 2, s = hw * 0.25, rows = Math.max(2, Math.floor((body(i) - hw * 0.15) / (s * 1.32)));
          for (let q = 0; q < rows; q++) for (let c = 0; c < cols; c++) {
            if (q === rows - 1 && c === 1) continue; // the door goes here
            panes.push({ l: i * hw - w * 0.01 + hw * (0.17 + c * 0.4), t: floor - body(i) + hw * 0.1 + q * s * 1.32, s, house: i });
          }
        }
        reset(panes.length, t);
      }
      const on = lit.filter((l) => l >= 0).length, k = on / panes.length, party = full >= 0, day = ease(k * 0.75 + (party ? 0.25 * clamp((t - full) * 1.5) : 0));

      // send a light: the reader's right away, the neighbors' on their own
      const send = (mine: boolean) => {
        const pane = queue.shift();
        if (pane !== undefined) flights.push({ pane, at: t, mine, side: flights.length % 2 ? 1 : -1 });
      };
      while (presses.current > 0) { presses.current--; send(true); }
      if (t > next && !party) { send(false); next = t + Math.max(0.2, 0.75 - k * 0.6); }

      // the sky warms up as windows come on
      x.fillStyle = day < 0.5 ? mix("#2b1250", "#c93a86", day * 2) : mix("#c93a86", "#ff8a4c", day * 2 - 1);
      x.fillRect(0, 0, w, h);
      for (const [a, b, c] of stars) { x.globalAlpha = (1 - day) * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + c * 9))); circle(x, a * w, b * h, u * 0.003 + c * u * 0.003, C.white); }
      x.globalAlpha = 1;
      const sy = floor - day * h * 0.56;
      x.save(); x.translate(w * 0.5, sy); x.rotate(t * 0.1); x.fillStyle = mix("#ff8a4c", "#ffd234", day);
      if (day > 0.5) for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(u * 0.2, -u * 0.016); x.lineTo(u * (0.2 + 0.055 * day), 0); x.lineTo(u * 0.2, u * 0.016); x.fill(); }
      x.restore();
      if (day > 0.1) circle(x, w * 0.5, sy, u * 0.175, mix("#ff8a4c", "#ffd234", day));

      // the houses
      for (let i = 0; i < houses; i++) {
        const l = i * hw - w * 0.01, mine = panes.map((p, n) => [p, n] as const).filter(([p]) => p.house === i), awake = mine.filter(([, n]) => lit[n] >= 0).length / mine.length;
        const wall = mix("#3d2470", WALLS[i % 8], ease(awake)), roof = mix("#28124d", i % 2 ? AGORA : "#7c52e0", ease(awake)), top = floor - body(i);
        x.fillStyle = roof;
        x.beginPath();
        if (i % 3 === 0) { x.moveTo(l - hw * 0.03, top + 1); x.lineTo(l + hw / 2, top - hw * 0.36); x.lineTo(l + hw * 1.0, top + 1); }
        else if (i % 3 === 1) x.roundRect(l - hw * 0.01, top - hw * 0.1, hw * 0.99, hw * 0.16, hw * 0.04);
        else x.arc(l + hw * 0.485, top + 1, hw * 0.4, Math.PI, 0);
        x.fill();
        box(x, l + hw * 0.02, top, hw * 0.93, body(i), 0, wall);
        const s = hw * 0.25;
        box(x, l + hw * 0.57, floor - s * 1.55, s, s * 1.55, s * 0.2, mix("#1d0f30", "#ffffff", ease(awake)));
        circle(x, l + hw * 0.57 + s * 0.78, floor - s * 0.7, s * 0.07, C.ink);
      }
      panes.forEach((p, n) => {
        const a = lit[n] >= 0 ? clamp((t - lit[n]) / 0.5) : 0;
        if (a > 0 && a < 1) { x.globalAlpha = 1 - a; circle(x, p.l + p.s / 2, p.t + p.s / 2, p.s * (0.6 + a * 1.4), C.yellow); x.globalAlpha = 1; }
        box(x, p.l - p.s * 0.08, p.t - p.s * 0.08, p.s * 1.16, p.s * 1.16, p.s * 0.16, a > 0 ? C.white : "#28124d");
        box(x, p.l, p.t, p.s, p.s, p.s * 0.1, a > 0 ? C.yellow : "#1d0f30");
        if (a > 0) {
          x.fillStyle = C.white; x.fillRect(p.l + p.s * 0.46, p.t, p.s * 0.08, p.s); x.fillRect(p.l, p.t + p.s * 0.46, p.s, p.s * 0.08);
        }
      });

      // lights strung across the street
      const strung = ease((k - 0.35) / 0.65), bulbs = tall ? 14 : 30;
      if (strung > 0) {
        const ly = (q: number) => h * 0.33 + Math.sin(((q * (tall ? 2 : 4)) % 1) * Math.PI) * h * 0.06 + Math.sin(t * 1.2 + q * 9) * h * 0.004;
        x.strokeStyle = C.white; x.lineWidth = Math.max(2, u * 0.005); x.beginPath();
        for (let q = 0; q <= strung; q += 0.01) { if (q) x.lineTo(q * w, ly(q)); else x.moveTo(0, ly(0)); }
        x.stroke();
        for (let i = 0; i < bulbs * strung; i++) { const q = (i + 0.5) / bulbs; circle(x, q * w, ly(q) + u * 0.016, u * 0.014, [C.yellow, C.pink, C.cyan, C.white, C.green][(i + (party ? Math.floor(t * 4) : 0)) % 5]); }
      }

      // the street, and neighbors who come outside
      box(x, 0, floor, w, h - floor + 4, 0, mix("#1d0f30", "#7a2b52", day));
      box(x, 0, floor, w, h * 0.014, 0, mix("#3d2470", "#ffd234", day));
      const crowd = tall ? 6 : w > h * 2.3 ? 15 : 11;
      for (let i = 0; i < crowd; i++) {
        const come = ease((k * crowd * 1.12 - i * 0.92) / 1.4);
        if (come <= 0) continue;
        const slot = (i * 7) % crowd, px = ((slot + 0.5) / crowd) * w, s = h * (0.2 + ((i * 3) % 4) * 0.012) * (i % 5 === 4 ? 0.68 : 1), py = h * 0.835 - (i % 2) * h * 0.03, beat = t * (party ? 8 : 3.4) + i * 1.7;
        const hop = Math.abs(Math.sin(beat)) * s * (party ? 0.09 : 0.02), wv = Math.sin(beat) * 0.16;
        x.globalAlpha = Math.min(1, come * 2);
        figure(x, px, py + (1 - come) * h * 0.1 - hop, s, CAST[i % CAST.length], party ? { left: [-0.62 - wv, -0.8], right: [0.62 - wv, -0.8], look: wv * 3 } : { right: [0.6, -0.55 + wv * 0.4], look: i % 2 ? -1 : 1 });
        x.globalAlpha = 1;
      }

      // gifts on their way up from the street
      flights = flights.filter((f) => {
        const p = panes[f.pane], q = (t - f.at) / 0.75, bx = p.l + p.s / 2, by = p.t + p.s / 2, ax = f.mine ? w / 2 : w * order[f.pane + 60], ay = h * 1.04;
        if (q >= 1) { lit[f.pane] = t; paper.burst(bx, by, f.mine ? 10 : 4, u * 0.28); return false; }
        const e = ease(q), mx = (ax + bx) / 2 + f.side * w * 0.05, my = Math.min(ay, by) - h * 0.12;
        gift(x, curve(ax, mx, bx, e), curve(ay, my, by, e), u * (f.mine ? 0.03 : 0.019));
        return true;
      });
      if (!party && on === panes.length) { full = t; for (let i = 0; i < 7; i++) paper.burst(w * (0.07 + i * 0.143), h * 0.3, 18, u * 0.75); }
      if (party && t - full > 1.6 && t - full < 4.5 && r() < 0.05) paper.burst(w * r(), h * 0.25, 14, u * 0.5);
      paper.draw(x, dt, u * 0.0105, h * 0.7);

      // how far the street has come
      const f = Math.max(u * 0.05, 19 * px1);
      if (party) {
        const z = spring(clamp((t - full) * 2.6));
        x.save(); x.translate(w / 2, h * 0.15); x.rotate(-0.025); x.scale(z, z); tag(x, "Whole street lit", 0, 0, f * (tall ? 1.4 : 1.7), C.white, C.ink); x.restore();
        if (t - full > 6.5) reset(panes.length, t);
      } else {
        tag(x, `${on} of ${panes.length} windows lit`, w / 2, h * 0.12, f, C.white, C.ink);
      }
    };
  }, []);

  return (
    <div className="relative">
      <div onClick={give} className="cursor-pointer">
        <Scene
          start={start}
          still={15}
          label="Small gifts float up from a dark street, and each one lights a window. Neighbors come outside, lights are strung between the houses, the sky turns from night to morning, and the whole street dances."
          className="h-[540px] sm:h-[600px]"
        />
      </div>
      <button
        type="button"
        onClick={give}
        className="absolute bottom-5 left-1/2 inline-flex min-h-[56px] -translate-x-1/2 whitespace-nowrap items-center rounded-full border-[3px] border-soap-yellow bg-soap-yellow px-8 font-display text-xl font-extrabold text-soap-ink outline-none transition-colors hover:border-white hover:bg-white focus-visible:ring-4 focus-visible:ring-white"
      >
        Light a window
      </button>
      <p className="sr-only" role="status">{given > 0 ? `You lit ${given} ${given === 1 ? "window" : "windows"}` : ""}</p>
    </div>
  );
}
