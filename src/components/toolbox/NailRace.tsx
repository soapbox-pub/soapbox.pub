import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";

/*
 * Two hammers, one second of work in slow motion. Each nail is 1,000 answered
 * queries, from the benchmark in Ditto Relay's README: 19,200 a second for
 * Ditto Relay and 3,700 for strfry, on the same machine with 16 connections.
 */

const DITTO = 19200, STRFRY = 3700, RUN = 6.4, HOLD = 4.4, LOOP = RUN + HOLD + 0.8;
const NAILS = 20;

function start() {
  const paper = confetti(29);
  let round = -1, won = false, hits = 0;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, go = clamp((now - 0.8) / RUN);
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); won = false; hits = 0; }
    const wide = w > h * 1.3, u = wide ? h / 540 : w / 390;
    x.clearRect(0, 0, w, h);
    const lane = (y: number, total: number, name: string, color: string, dark: string, mine: boolean) => {
      const count = go * total, nails = count / 1000, L = wide ? w * 0.05 : 16 * u, W = w - L * 2, gap = W / NAILS, plank = 54 * u;
      // the board
      box(x, L - 8 * u, y, W + 16 * u, plank, 8 * u, "#a65a1c"); box(x, L - 8 * u, y, W + 16 * u, 9 * u, 6 * u, "#c9782f");
      for (let i = 0; i < 4; i++) box(x, L + W * (0.42 + i * 0.15), y + (20 + (i % 2) * 14) * u, W * 0.09, 3 * u, 2, "#7a3f10");
      const size = Math.min(gap * 0.34, 12 * u);
      for (let i = 0; i < NAILS; i++) {
        const px = L + gap * (i + 0.5), into = clamp(nails - i), up = (1 - into) * 46 * u;
        if (i >= Math.ceil(total / 1000)) { x.globalAlpha = 0.38; }
        x.fillStyle = "#e7ecf5"; x.fillRect(px - size * 0.28, y - up - 2 * u, size * 0.56, up + 5 * u); box(x, px - size, y - up - 7 * u, size * 2, 7 * u, 3 * u, into >= 1 ? color : "#e7ecf5"); x.globalAlpha = 1;
      }
      // the hammer
      const at = Math.min(nails, total / 1000 - 0.001), on = Math.floor(at), beat = (at - on) * 3 % 1, working = go > 0 && go < 1, swing = working ? Math.abs(Math.sin(beat * Math.PI)) : go >= 1 ? (mine ? 0.1 + Math.sin(t * 9) * 0.1 : 0.5 + Math.sin(t * 2) * 0.06) : 0.5;
      // the winner hops back over its finished nails to celebrate
      const party = mine && go >= 1, hx = L + gap * (party ? NAILS - 5.5 : on + 0.5), hy = y - (party ? Math.abs(Math.sin(t * 6)) * 16 * u : (1 - (at - on)) * 46 * u) - 7 * u, z = wide ? 1.35 * u : 0.92 * u;
      x.save(); x.translate(hx + 74 * z, hy - 6 * z); x.rotate(swing * 0.95); x.translate(-74 * z, 0); x.scale(z, z);
      x.save(); x.translate(4, -17); box(x, 0, -7, 92, 14, 7, "#7a3f10"); box(x, 62, -9, 34, 18, 8, dark); x.restore();
      box(x, -17, -36, 34, 38, 7, color); box(x, -21, -5, 42, 11, 4, dark); x.fillStyle = color; x.beginPath(); x.moveTo(-15, -34); x.lineTo(-9, -52); x.lineTo(2, -35); x.lineTo(10, -52); x.lineTo(16, -34); x.fill();
      circle(x, -6, -21, 3.2, C.ink); circle(x, 7, -21, 3.2, C.ink); x.strokeStyle = C.ink; x.lineWidth = 2.6; x.lineCap = "round"; x.beginPath(); if (mine || go < 1) x.arc(0.5, -14, 5, 0.2, Math.PI - 0.2); else { x.moveTo(-4, -10); x.lineTo(5, -10); } x.stroke();
      if (!mine && working) { const q = (t * 1.6) % 1; x.globalAlpha = 1 - q; circle(x, 24, -44 - q * 14, 4.4, "#7fe9ff"); x.globalAlpha = 1; }
      x.restore();
      if (working && beat < 0.16) for (let i = 0; i < 5; i++) { const a = -0.3 - i * 0.62; x.strokeStyle = C.yellow; x.lineWidth = 4 * u; x.lineCap = "round"; x.beginPath(); x.moveTo(hx + Math.cos(a) * 24 * u, hy + Math.sin(a) * 20 * u); x.lineTo(hx + Math.cos(a) * 42 * u, hy + Math.sin(a) * 36 * u); x.stroke(); }
      // the count
      const f = (wide ? 56 : 38) * u, ty = y - (wide ? 146 : 132) * u; 
      text(x, name, L + 6 * u, y + 32 * u, (wide ? 32 : 27) * u, C.white, "left"); text(x, Math.round(count).toLocaleString("en-US"), w - L, ty, f * (mine && go >= 1 ? 1.25 + 0.05 * Math.sin(t * 8) : 1), C.ink, "right");
      if (mine && nails - hits > 1 && dt > 0) { hits = Math.floor(nails); paper.burst(L + gap * hits, y - 4 * u, 5, h * 0.24); }
    };
    const top = h * (wide ? 0.39 : 0.4);
    lane(top, DITTO, "Ditto Relay", "#b79cf2", "#4a2ba6", true);
    lane(h * 0.89, STRFRY, "strfry", "#e4e8f0", "#7d7d8a", false);
    if (go >= 1) {
      if (!won) { won = true; for (let i = 0; i < 6; i++) paper.burst(w * (0.08 + i * 0.17), h * 0.3, 24, h * 0.8); }
      const z = spring(clamp((now - RUN - 0.95) * 2.6)) * (1 - ease((now - LOOP + 0.35) / 0.3)), f = (wide ? 38 : 27) * u;
      x.save(); x.translate(w * (wide ? 0.42 : 0.4), top - 44 * u); x.rotate(-0.035); x.scale(z, z); x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const s = "5 times faster", lw = x.measureText(s).width + f * 1.5; box(x, -lw / 2, -f * 0.95, lw, f * 1.9, f * 0.6, C.yellow); text(x, s, 0, f * 0.05, f, C.ink); x.restore();
    }
    paper.draw(x, dt, 6 * u, h * 0.9);
  };
}

export function NailRace() {
  return <Scene start={start} still={8.6} label="Two hammers race to drive nails, one for each thousand queries answered in a second. Ditto Relay's hammer finishes 19,200 while strfry's finishes 3,700, so Ditto Relay is 5 times faster." className="h-[450px] sm:h-[500px]" />;
}
