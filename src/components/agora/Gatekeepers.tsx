import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { AGORA, CAST, figure, gift, heart, tag, type Look } from "./people";

/* A donor tries three doors. Each one shuts. Then the gift goes around them all and a home lights up. */

const LOOP = 13.5;
const DOORS = [
  { name: "Bank", short: "Bank", no: "Account frozen", c: C.violet, at: 0.9 },
  { name: "Card company", short: "Cards", no: "Payment declined", c: C.blue, at: 2.9 },
  { name: "Platform", short: "Platform", no: "Campaign removed", c: C.pink, at: 4.9 },
];
const FLY = 0.72, GO = 7.2, LAND = 9.3;
const DONOR: Look = { ...CAST[1], shirt: C.yellow, legs: C.ink };
const FAMILY: Array<[Look, number]> = [[CAST[3], 1], [CAST[2], 0.94], [CAST[7], 0.62], [CAST[4], 0.5]];

type X = CanvasRenderingContext2D;
type P = [number, number];

function bank(x: X, i: number, l: number, b: number, bw: number, bh: number, shut: number, u: number) {
  const { c } = DOORS[i], t = b - bh, dark = [ "#5a35b8", "#0668c4", "#d42f77" ][i];
  if (i === 0) {
    // columns and a pediment
    x.fillStyle = dark; x.beginPath(); x.moveTo(l - bw * 0.07, t + bh * 0.2); x.lineTo(l + bw / 2, t - bh * 0.05); x.lineTo(l + bw * 1.07, t + bh * 0.2); x.fill();
    box(x, l, t + bh * 0.19, bw, bh * 0.81, 0, c);
    for (const k of [0.05, 0.21, 0.7, 0.86]) box(x, l + bw * k, t + bh * 0.4, bw * 0.09, bh * 0.52, bw * 0.02, C.white);
    box(x, l - bw * 0.05, b - bh * 0.08, bw * 1.1, bh * 0.08, 0, dark);
  } else if (i === 1) {
    box(x, l, t, bw, bh, bw * 0.06, c);
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) box(x, l + bw * (0.09 + q * 0.22), t + bh * (0.3 + r * 0.13), bw * 0.15, bh * 0.075, bw * 0.02, (r + q) % 3 ? dark : C.yellow);
    // a card on the roof
    box(x, l + bw * 0.23, t - bh * 0.16, bw * 0.54, bh * 0.2, bw * 0.04, C.white); box(x, l + bw * 0.23, t - bh * 0.115, bw * 0.54, bh * 0.045, 0, C.ink);
  } else {
    box(x, l, t + bh * 0.05, bw, bh * 0.95, bw * 0.06, c);
    box(x, l + bw * 0.08, t + bh * 0.31, bw * 0.84, bh * 0.24, bw * 0.04, C.white);
    for (let q = 0; q < 3; q++) box(x, l + bw * (0.14 + q * 0.27), t + bh * 0.35, bw * 0.19, bh * 0.16, bw * 0.03, [C.yellow, C.cyan, C.green][q]);
  }
  // the door, and the shutter that drops over it
  const dw = bw * 0.36, dh = bh * 0.36, dl = l + (bw - dw) / 2, dt = b - dh;
  box(x, dl - bw * 0.025, dt - bw * 0.025, dw + bw * 0.05, dh + bw * 0.025, bw * 0.03, dark);
  x.fillStyle = "#fff3c4"; x.fillRect(dl, dt, dw, dh);
  if (shut > 0) {
    const s = dh * shut;
    x.fillStyle = C.ink; x.fillRect(dl, dt, dw, s);
    x.fillStyle = "#3b2164"; for (let y = dt + u * 0.012; y < dt + s - u * 0.004; y += u * 0.02) x.fillRect(dl, y, dw, u * 0.005);
  }
}

function start() {
  const paper = confetti(17);
  let party = -1;
  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, tall = h > w * 0.9, u = tall ? w * 0.95 : Math.min(h * 1.12, w * 0.5), px1 = w / Math.max(1, x.canvas.clientWidth);
    const lit = now > LAND ? clamp((now - LAND) / 0.5) : 0;
    x.clearRect(0, 0, w, h);

    // where everybody stands
    const floor = tall ? h * 0.945 : h * 0.86, mid = tall ? h * 0.66 : floor;
    const bw = tall ? w * 0.245 : u * 0.3, gap = tall ? w * 0.034 : u * 0.075, all = bw * 3 + gap * 2, bh = tall ? h * 0.225 : h * 0.52;
    const L = tall ? w * 0.035 : w * 0.5 - all / 2 - w * 0.045;
    const me: P = tall ? [w * 0.5, floor] : [Math.max(u * 0.17, L * 0.5), floor], size = tall ? h * 0.215 : h * 0.41;
    const hand: P = [me[0] + size * 0.24, me[1] - size * 0.72];
    const hs = tall ? h * 0.155 : Math.min(h * 0.34, (w - L - all) * 0.62), home: P = tall ? [w * 0.47, h * 0.29] : [L + all + (w - L - all) * 0.53, floor];

    // sun behind the home, once the gift lands
    const sun = ease(lit);
    if (sun > 0) {
      const sy = home[1] - hs * 0.9, sr = hs * (tall ? 0.7 : 1.0) * sun;
      x.save(); x.translate(home[0], sy); x.rotate(t * 0.14); x.fillStyle = C.yellow;
      for (let i = 0; i < 14; i++) { x.rotate(Math.PI / 7); x.beginPath(); x.moveTo(sr * 1.12, -sr * 0.09); x.lineTo(sr * 1.36, 0); x.lineTo(sr * 1.12, sr * 0.09); x.fill(); }
      x.restore(); circle(x, home[0], sy, sr, C.yellow);
    }

    // ground
    const ground = (l: number, y: number, gw: number) => box(x, l, y, gw, h - y + 10, 0, "#0e8f9a");
    if (tall) { box(x, w * 0.05, home[1], w * 0.9, h * 0.022, h * 0.011, "#0e8f9a"); box(x, L - w * 0.02, mid, all + w * 0.04, h * 0.02, h * 0.01, "#0e8f9a"); ground(0, floor, w); }
    else ground(0, floor, w);

    // the three gatekeepers
    DOORS.forEach((d, i) => {
      const l = L + i * (bw + gap), hit = d.at + FLY, shut = now > hit ? clamp((now - hit + 0.12) / 0.12) : clamp((now - hit + 0.12) / 0.12), quake = now > hit && now < hit + 0.35 ? Math.sin(now * 80) * u * 0.006 * (1 - (now - hit) / 0.35) : 0;
      const open = now > LOOP - 0.5 ? 1 - (now - LOOP + 0.5) / 0.5 : 1;
      x.save(); x.translate(quake, 0);
      bank(x, i, l, mid, bw, bh, shut * open, u);
      const f = Math.max(bw * 0.135, 14 * px1), label = tall ? d.short : d.name;
      const ly = i === 0 ? mid - bh * 0.72 : mid - bh * (i === 1 ? 0.84 : 0.8);
      text(x, label, l + bw / 2, ly, Math.min(f, bw * 0.15), C.white);
      x.restore();
      // refused
      const z = now > hit + 0.1 ? spring(clamp((now - hit - 0.1) / 0.28)) : 0, bye = clamp((GO + 0.3 - now) / 0.3);
      if (z > 0 && bye > 0) {
        const sf = tall ? Math.max(w * 0.042, 15 * px1) : Math.max(bw * 0.112, 15 * px1);
        x.save(); x.globalAlpha = bye; x.translate(l + bw / 2, tall ? mid - bh - h * (0.03 + 0.036 * (i === 1 ? 1 : 0)) : mid - bh * 0.52); x.rotate(tall ? 0 : [-0.09, 0.07, -0.06][i]); x.scale(z, z);
        x.font = `800 ${sf}px "Outfit Variable", Outfit, sans-serif`;
        const tw = x.measureText(d.no).width + sf * 1.1, off = clamp(l + bw / 2, tw / 2 + 6, w - tw / 2 - 6) - (l + bw / 2);
        box(x, off - tw / 2 - sf * 0.16, -sf * 1.06, tw + sf * 0.32, sf * 2.12, sf * 0.45, C.white);
        box(x, off - tw / 2, -sf * 0.9, tw, sf * 1.8, sf * 0.34, C.ink);
        text(x, d.no, off, sf * 0.04, sf, C.white);
        x.restore();
      }
    });

    // the home: a small house, dark until the gift arrives
    const [hx, hy] = home, warm = lit > 0;
    box(x, hx - hs * 0.5, hy - hs * 0.72, hs, hs * 0.72, 0, warm ? C.white : "#3f7f9a");
    x.fillStyle = warm ? AGORA : "#24526b"; x.beginPath(); x.moveTo(hx - hs * 0.64, hy - hs * 0.68); x.lineTo(hx, hy - hs * 1.18); x.lineTo(hx + hs * 0.64, hy - hs * 0.68); x.fill();
    box(x, hx + hs * 0.24, hy - hs * 1.12, hs * 0.13, hs * 0.3, 0, warm ? AGORA : "#24526b");
    const glow = warm ? C.yellow : "#1d3f55";
    box(x, hx - hs * 0.37, hy - hs * 0.53, hs * 0.25, hs * 0.25, hs * 0.03, glow); box(x, hx + hs * 0.12, hy - hs * 0.53, hs * 0.25, hs * 0.25, hs * 0.03, glow);
    x.fillStyle = warm ? C.white : "#3f7f9a"; for (const k of [-0.25, 0.235]) { x.fillRect(hx + hs * k, hy - hs * 0.53, hs * 0.02, hs * 0.25); x.fillRect(hx + hs * (k - 0.12), hy - hs * 0.415, hs * 0.25, hs * 0.02); }
    box(x, hx - hs * 0.1, hy - hs * 0.3, hs * 0.2, hs * 0.3, hs * 0.03, warm ? "#ffe9a3" : "#1d3f55");
    if (warm) FAMILY.forEach(([p, k], i) => {
      const out = ease((now - LAND - 0.35 - i * 0.12) / 0.6);
      if (out <= 0) return;
      const fx = hx + [-0.52, 0.55, -0.86, 0.86][i] * hs * out, hop = Math.abs(Math.sin(t * 7 + i * 1.3)) * hs * 0.05, wave = Math.sin(t * 9 + i) * 0.12;
      figure(x, fx, hy - hop, hs * (tall ? 0.74 : 0.72) * k, p, { left: [-0.7 - wave, -0.75], right: [0.7 + wave, -0.75], joy: 1 });
    });

    // the donor
    const trying = DOORS.findIndex((d) => now >= d.at - 0.25 && now < d.at + 1.75), sad = DOORS.some((d) => now > d.at + FLY && now < d.at + 1.7);
    const phone = now > GO - 0.75 && now < LAND + 0.3, glad = now > LAND;
    figure(x, me[0], me[1] - (glad ? Math.abs(Math.sin(t * 7)) * size * 0.04 : 0), size, DONOR, {
      right: glad ? [0.72, -0.8 + Math.sin(t * 9) * 0.1] : phone ? [0.62, -0.1] : trying >= 0 && !sad ? [0.72, -0.5] : [0.7, 0.05],
      left: glad ? [-0.72, -0.8] : phone ? [-0.1, 0.42] : undefined, look: tall ? 0.2 : 1, joy: sad ? -1 : now < GO - 0.75 ? 0.4 : 1,
    });
    if (phone) { const k = size / 3.1, p: P = [me[0] + 0.66 * k, me[1] - 2.12 * k]; x.save(); x.translate(...p); x.rotate(0.12); box(x, -0.2 * k, -0.36 * k, 0.4 * k, 0.7 * k, 0.08 * k, C.ink); box(x, -0.15 * k, -0.3 * k, 0.3 * k, 0.56 * k, 0.05 * k, AGORA); heart(x, 0, -0.02 * k, 0.1 * k, C.white); x.restore(); }

    // the gift
    const r = u * (tall ? 0.034 : 0.036);
    let g: P | undefined = now < GO ? [hand[0] + size * 0.02, hand[1] - r * 0.4] : undefined;
    DOORS.forEach((d, i) => {
      const k = (now - d.at) / FLY, tx = L + i * (bw + gap) + bw / 2, ty = mid - bh * 0.16;
      if (k >= 0 && k < 1) { const e = k; g = [hand[0] + (tx - hand[0]) * e, hand[1] + (ty - hand[1]) * e - Math.sin(e * Math.PI) * h * (tall ? 0.02 : 0.14)]; }
      const b = (now - d.at - FLY) / 0.85;
      if (b >= 0 && b < 1) { const e = 1 - ease(b); g = [hand[0] + (tx - hand[0]) * e, hand[1] + (ty - hand[1]) * e - Math.sin(e * Math.PI) * h * (tall ? 0.05 : 0.24)]; }
    });

    // Around them all. A road of light stays behind it.
    const road = (k: number): P => {
      const pts: P[] = tall ? [hand, [w * 1.09, h * 0.7], [w * 1.09, h * 0.34], [hx + hs * 0.2, hy - hs * 1.05]] : [hand, [L + all * 0.02, -h * 0.09], [L + all * 0.98, -h * 0.09], [hx, hy - hs * 1.2]], q = 1 - k;
      return [0, 1].map((n) => q * q * q * pts[0][n] + 3 * q * q * k * pts[1][n] + 3 * q * k * k * pts[2][n] + k * k * k * pts[3][n]) as P;
    };
    if (now > GO) {
      const k = clamp((now - GO) / (LAND - GO)), e = k * k * (3 - 2 * k), fade = clamp((LOOP - now) / 0.4);
      x.globalAlpha = fade;
      x.lineCap = "round"; x.lineJoin = "round";
      for (const [lw, col] of [[0.032, C.white], [0.017, AGORA]] as const) {
        x.strokeStyle = col; x.lineWidth = u * lw; x.beginPath();
        for (let i = 0; i <= 50; i++) { const p = road((e * i) / 50); if (i) x.lineTo(...p); else x.moveTo(...p); }
        x.stroke();
      }
      // later gifts follow the same road
      if (now > LAND + 0.4) for (let i = 0; i < 4; i++) { const q = (now - LAND - 0.4) * 0.42 - i * 0.24; if (q > 0 && q < 1) gift(x, ...road(q), r * 0.72); }
      x.globalAlpha = 1;
      if (k < 1) g = road(e);
    }
    if (g && now < LAND) gift(x, g[0], g[1], r);

    if (now > LAND && party !== Math.floor(t / LOOP)) { party = Math.floor(t / LOOP); for (let i = 0; i < 4; i++) paper.burst(hx + (i - 1.5) * hs * 0.4, hy - hs * 0.9, 20, u * 0.55); }
    paper.draw(x, dt, u * 0.01, h * 0.7);
    if (lit > 0) {
      const z = spring(clamp((now - LAND - 0.15) * 3)), f = tall ? Math.max(w * 0.06, 20 * px1) : Math.max(u * 0.058, 18 * px1);
      x.save(); x.translate(clamp(hx, f * 4.4, w - f * 4.4), hy - hs * (tall ? 1.5 : 1.46)); x.rotate(-0.04); x.scale(z, z); tag(x, "$50 arrived", 0, 0, f, C.ink, C.white); x.restore();
    }
  };
}

export function Gatekeepers() {
  return (
    <Scene
      start={start}
      still={11.2}
      label="A donor offers a gift at a bank, a card company, and a fundraising platform. Each door slams: account frozen, payment declined, campaign removed. The donor sends the gift from a phone, the light arcs around all three buildings, and a dark home lights up as a family runs out to wave."
      className="aspect-[3/5] sm:aspect-auto sm:h-[480px] lg:h-[540px]"
    />
  );
}
