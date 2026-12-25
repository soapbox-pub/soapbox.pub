import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, din, ease, spring, text } from "@/components/scene/draw";

/* A snowboarder runs a business from a phone. The messages arrive while the ride goes on. */

const LOOP = 11;
const chat: Array<{ at: number; me: boolean; s: string }> = [
  { at: 0.7, me: true, s: "Send the proposal to Ridge Records." },
  { at: 2.3, me: false, s: "Sent, with your new prices." },
  { at: 4.9, me: false, s: "They signed! $12,000." },
  { at: 6.7, me: true, s: "Yes! Book the studio and send the invoice." },
  { at: 8.4, me: false, s: "Studio booked. Invoice sent." },
];
const JUMPS = [1.9, 4.6, 8.0], AIR = 1.35;

function start() {
  const paper = confetti(4);
  let party = -1;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, run = t * 0.42, wide = w > h * 1.2;
    const u = Math.min(h, w * 0.75);
    x.clearRect(0, 0, w, h);

    // sun and far mountains
    circle(x, w * 0.62, h * 0.24, u * 0.13, C.yellow);
    const peaks = (speed: number, base: number, tall: number, step: number, fill: string, snow?: string) => {
      const off = (run * speed * u) % step;
      for (let i = -1; i * step - off < w + step; i++) {
        const n = i + Math.floor((run * speed * u) / step), v = Math.abs(Math.sin(n * 12.9)) * 0.45 + 0.75, cx = i * step - off + step / 2, top = base - tall * v;
        x.fillStyle = fill;
        x.beginPath(); x.moveTo(cx - step * 0.85, base); x.lineTo(cx, top); x.lineTo(cx + step * 0.85, base); x.fill();
        if (snow) {
          x.fillStyle = snow;
          const k = 0.3;
          x.beginPath(); x.moveTo(cx, top); x.lineTo(cx + step * 0.85 * k, top + tall * v * k); x.lineTo(cx + step * 0.1, top + tall * v * k * 0.72); x.lineTo(cx - step * 0.06, top + tall * v * k * 1.08); x.lineTo(cx - step * 0.85 * k, top + tall * v * k); x.fill();
        }
      }
      x.fillStyle = fill;
      x.fillRect(0, base - 1, w, h - base);
    };
    peaks(0.1, h * 0.74, u * 0.46, u * 0.62, "#0668c4", "#e9f4ff");
    peaks(0.24, h * 0.82, u * 0.26, u * 0.4, "#0a55a3", "#cfe6ff");

    // the slope
    const ground = (px: number) => h * 0.8 + (px / w) * u * 0.1 + Math.sin(px / (u * 0.42) + run * 5.2) * u * 0.018;
    const trees = u * 0.52, off = (run * 1.05 * u) % trees;
    for (let i = -1; i * trees - off < w + trees; i++) {
      const n = i + Math.floor((run * 1.05 * u) / trees), px = i * trees - off + Math.abs(Math.sin(n * 7.7)) * trees * 0.5, s = u * (0.12 + Math.abs(Math.sin(n * 3.1)) * 0.08), y = ground(px) + u * 0.01;
      x.fillStyle = C.ink;
      x.fillRect(px - s * 0.06, y - s * 0.25, s * 0.12, s * 0.3);
      for (let j = 0; j < 3; j++) {
        x.fillStyle = j % 2 ? "#23c258" : C.green;
        x.beginPath(); x.moveTo(px, y - s * (1.5 - j * 0.32)); x.lineTo(px + s * (0.28 + j * 0.12), y - s * (0.86 - j * 0.32)); x.lineTo(px - s * (0.28 + j * 0.12), y - s * (0.86 - j * 0.32)); x.fill();
      }
    }
    x.fillStyle = C.white;
    x.beginPath(); x.moveTo(0, h);
    for (let px = 0; px <= w; px += 12) x.lineTo(px, ground(px));
    x.lineTo(w, h); x.fill();

    // the rider
    const jump = JUMPS.find((j) => now >= j && now < j + AIR);
    const k = jump === undefined ? 0 : (now - jump) / AIR, up = jump === undefined ? 0 : Math.sin(k * Math.PI) * u * 0.3;
    const rx = wide ? w * 0.6 : w * 0.34, ry = ground(rx) - up, s = u * 0.155;
    const spin = jump === JUMPS[1] ? -ease(k) * Math.PI * 2 : jump === undefined ? 0 : Math.sin(k * Math.PI * 2) * 0.35;
    for (let i = 0; i < 9 && !up; i++) circle(x, rx - s * (0.75 + i * 0.32), ground(rx - s * (0.75 + i * 0.32)) - s * 0.09 * i * Math.abs(Math.sin(t * 21 + i * 2)), s * (0.17 - i * 0.012), "#cfe6ff");
    x.save();
    x.translate(rx, ry - s * 0.62);
    x.rotate(0.16 + spin + (up ? 0 : Math.sin(t * 5) * 0.06));
    x.translate(0, s * 0.62);
    x.lineCap = "round";
    x.lineJoin = "round";
    const limb = (pts: number[][], lw: number, col: string) => {
      x.strokeStyle = col; x.lineWidth = s * lw; x.beginPath();
      pts.forEach(([a, b], i) => (i ? x.lineTo(a * s, b * s) : x.moveTo(a * s, b * s)));
      x.stroke();
    };
    limb([[-0.95, -0.12], [-0.72, 0], [0.72, 0], [0.95, -0.12]], 0.15, C.pink); // board
    limb([[-0.4, -0.12], [-0.42, -0.55], [-0.02, -0.82]], 0.27, C.ink); // legs
    limb([[0.42, -0.12], [0.46, -0.58], [0.02, -0.82]], 0.27, C.ink);
    limb([[0, -0.86], [0.12, -1.42]], 0.5, C.amber); // jacket
    limb([[0.04, -1.4], [-0.52, -1.24], [-0.85, -1.52]], 0.2, C.amber); // back arm
    limb([[0.2, -1.4], [0.56, -1.16], [0.76, -1.5]], 0.2, C.amber); // arm with the phone
    x.save(); x.translate(s * 0.8, -s * 1.68); x.rotate(0.2); box(x, -s * 0.13, -s * 0.22, s * 0.26, s * 0.44, s * 0.06, C.ink); box(x, -s * 0.09, -s * 0.18, s * 0.18, s * 0.36, s * 0.03, C.green); x.restore();
    circle(x, s * 0.22, -s * 1.94, s * 0.3, "#e8a87c");
    x.fillStyle = C.violet; x.beginPath(); x.arc(s * 0.2, -s * 1.98, s * 0.34, Math.PI * 0.94, Math.PI * 2.02); x.fill(); // helmet
    limb([[0.3, -1.93], [0.5, -1.92]], 0.16, C.cyan); // goggles
    x.restore();

    if (now > chat[2].at && now < chat[2].at + 0.3 && party !== Math.floor(t / LOOP)) {
      party = Math.floor(t / LOOP);
      for (let i = 0; i < 5; i++) paper.burst(w * (0.1 + i * 0.2), h * 0.42, 24, u * 0.75);
    }
    paper.draw(x, dt, u * 0.011, h * 0.9);

    // the phone
    const ph = wide ? h * 0.8 : h * 0.5, pw = wide ? ph * 0.62 : Math.min(w * 0.9, ph * 0.95), pl = wide ? w - pw - w * 0.035 : (w - pw) / 2, pt = wide ? h * 0.07 : h * 0.02;
    box(x, pl, pt, pw, ph, pw * 0.12, C.ink);
    box(x, pl + pw * 0.035, pt + pw * 0.035, pw * 0.93, ph - pw * 0.07, pw * 0.09, "#e9f4ff");
    const f = pw * (wide ? 0.066 : 0.058);
    din(x, pl + pw * 0.14, pt + pw * 0.155, pw * 0.062, 1);
    text(x, "Din", pl + pw * 0.235, pt + pw * 0.158, f * 1.25, C.ink, "left");
    x.save();
    x.beginPath(); x.rect(pl + pw * 0.035, pt + pw * 0.25, pw * 0.93, ph - pw * 0.31); x.clip();
    const lines = (s: string) => {
      x.font = `600 ${f}px "Outfit Variable", Outfit, sans-serif`;
      const out: string[] = [];
      let row = "";
      for (const word of s.split(" ")) {
        if (row && x.measureText(`${row} ${word}`).width > pw * 0.62) { out.push(row); row = word; } else row = row ? `${row} ${word}` : word;
      }
      return [...out, row];
    };
    // newest at the bottom, older ones pushed up as each arrives
    let y = pt + ph - pw * 0.09;
    for (let i = chat.length - 1; i >= 0; i--) {
      const m = chat[i], a = clamp((now - m.at) / 0.32);
      if (a <= 0) continue;
      const rows = lines(m.s), bh = rows.length * f * 1.25 + f * 1.05, bw = Math.max(...rows.map((r) => x.measureText(r).width)) + f * 1.5;
      y -= (bh + f * 0.55) * ease(a);
      x.save();
      const bx = m.me ? pl + pw * 0.92 - bw : pl + pw * 0.08, z = spring(a);
      x.translate(m.me ? bx + bw : bx, y + bh); x.scale(z, z); x.translate(m.me ? -bw : 0, -bh);
      box(x, 0, 0, bw, bh, f * 0.85, m.me ? C.blue : i === 2 ? C.green : C.white);
      rows.forEach((r, j) => text(x, r, f * 0.75, f * 1.15 + j * f * 1.25, f, m.me ? C.white : C.ink, "left", i === 2 ? 800 : 600));
      x.restore();
    }
    x.restore();
  };
}

export function RemoteRide() {
  return <Scene start={start} still={5.6} label="A snowboarder jumps down a mountain while Din sends a proposal, reports a signed $12,000 deal, and books a studio, all from a phone." className="aspect-[3/4] sm:aspect-[16/8]" />;
}
