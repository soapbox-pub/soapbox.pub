import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { CROWD, HOMES, person } from "./cast";

/* A platform locks the gate. You turn your key, and your home takes off with your friends in tow. */

const LOOP = 14.5, SLAM = 1.3, KEY = 3.2, LIFT = 4.3, LAND = 9.1;
/** Homes in line, yours first: which design, and who lives there. */
const row = [{ home: 0, who: 1 }, { home: 3, who: 4 }, { home: 5, who: 2 }, { home: 2, who: 9 }];
type X = CanvasRenderingContext2D;

function star(x: X, px: number, py: number, r: number, fill: string) {
  x.fillStyle = fill; x.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? r * 0.36 : r; x.lineTo(px + Math.cos(a) * q, py + Math.sin(a) * q); }
  x.fill();
}
function key(x: X, s: number) {
  x.strokeStyle = C.yellow; x.lineWidth = s * 0.2; x.beginPath(); x.arc(-s * 0.55, 0, s * 0.3, 0, 7); x.stroke();
  x.fillStyle = C.yellow; x.fillRect(-s * 0.26, -s * 0.1, s * 1.02, s * 0.2); x.fillRect(s * 0.4, 0, s * 0.15, s * 0.32); x.fillRect(s * 0.63, 0, s * 0.14, s * 0.26);
}

function start() {
  const paper = confetti(27);
  let slam = -1, freed = -1, landed = -1, shake = 0;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, round = Math.floor(t / LOOP), wide = w > h * 1.2;
    const u = wide ? Math.min(h * 0.3, w * 0.15) : w * 0.215;
    x.fillStyle = C.blue; x.fillRect(0, 0, w, h);
    x.save();
    if (shake > 0) { x.translate(Math.sin(t * 95) * shake * u * 0.05, Math.cos(t * 80) * shake * u * 0.05); shake -= dt * 2.6; }

    const rise = ease((now - LIFT) / 4.4);
    const gone = clamp((now - LOOP + 0.6) / 0.6);
    // high up: stars and little planets slide down into view
    for (let i = 0; i < 26; i++) { const px = ((i * 71) % 101) / 101 * w, py = ((i * 43) % 89) / 89 * h * 0.86 - (1 - rise) * h * 1.15; star(x, px, py, u * (0.035 + (i % 3) * 0.018) * (0.75 + 0.25 * Math.sin(t * 4 + i)), i % 4 ? C.white : C.yellow); }
    const little = (px: number, py: number, r: number, c: string) => { circle(x, px, py - (1 - rise) * h * 1.3, r, c); circle(x, px - r * 0.3, py - (1 - rise) * h * 1.3 - r * 0.25, r * 0.22, "rgba(255,255,255,.55)"); };
    little(w * 0.1, h * 0.24, u * 0.24, C.pink); little(w * 0.91, h * 0.17, u * 0.17, C.amber);
    // low down: clouds slide away
    for (let i = 0; i < 6; i++) { const cx = ((i * 0.23 * w + t * u * 0.12) % (w * 1.25)) - w * 0.12, cy = h * (0.1 + (i % 3) * 0.12) + rise * h * (1.2 + (i % 2) * 0.5), s = u * (0.1 + (i % 2) * 0.05); for (const [a, b, z] of [[-1.3, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, cx + a * s, cy + b * s, z * s, C.white); box(x, cx - 2.1 * s, cy + 0.2 * s, 4.2 * s, 0.85 * s, 0.42 * s, C.white); }

    // the new place: Ditto's ringed planet
    const R = wide ? Math.min(h * 0.52, w * 0.34) : w * 0.5, pcx = w / 2, pcy = -R * 1.4 + (h * 0.87 + R * 1.4) * ease((now - LIFT - 1.6) / 3.2);
    const ring = (front: boolean) => { x.save(); x.translate(pcx, pcy); x.rotate(-0.1); x.strokeStyle = C.white; x.lineWidth = R * 0.075; x.beginPath(); x.ellipse(0, 0, R * 1.45, R * 0.24, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); x.stroke(); x.restore(); };
    if (now > LIFT + 1.4) {
      ring(false);
      circle(x, pcx, pcy, R, C.violet);
      x.save(); x.beginPath(); x.arc(pcx, pcy, R, 0, 7); x.clip(); for (const [a, b, r, c] of [[-0.5, -0.2, 0.2, "#9674ee"], [0.4, -0.5, 0.13, "#9674ee"], [0.12, -0.12, 0.1, "#6439cf"], [0.72, -0.1, 0.16, "#6439cf"], [-0.82, 0.1, 0.12, "#6439cf"]] as const) circle(x, pcx + a * R, pcy + b * R, r * R, c); x.restore();
    }

    // the old place: a gray yard with a tower that watches
    const yard = h * 0.86 + rise * h * 1.5;
    if (yard < h * 2) {
      x.fillStyle = "#a5a5b1"; x.fillRect(0, yard, w, h);
      x.fillStyle = "#8b8b99"; x.fillRect(0, yard, w, u * 0.07);
      const tx = wide ? w * 0.09 : w * 0.12, tw = u * (wide ? 0.95 : 0.92), th = u * (wide ? 2.6 : 3), angry = now > SLAM - 0.3;
      box(x, tx - tw / 2, yard - th, tw, th + 4, u * 0.05, "#6d6d7a");
      for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) box(x, tx - tw * 0.4 + i * tw * 0.215, yard - th * 0.58 + j * th * 0.11, tw * 0.15, th * 0.055, 2, "#8b8b99");
      for (const m of [-1, 1]) { circle(x, tx + m * tw * 0.2, yard - th * 0.82, tw * 0.14, C.white); circle(x, tx + m * tw * 0.2 + tw * 0.05, yard - th * 0.81, tw * 0.06, C.ink); x.fillStyle = "#6d6d7a"; x.beginPath(); x.moveTo(tx + m * tw * 0.4, yard - th * (angry ? 0.92 : 0.9)); x.lineTo(tx + m * tw * 0.02, yard - th * (angry ? 0.92 : 0.9)); x.lineTo(tx + m * tw * 0.02, yard - th * (angry ? 0.81 : 0.865)); x.lineTo(tx + m * tw * 0.4, yard - th * (angry ? 0.87 : 0.875)); x.fill(); }
      x.strokeStyle = C.ink; x.lineWidth = tw * 0.05; x.lineCap = "round"; x.beginPath(); x.arc(tx, yard - th * (angry ? 0.65 : 0.71), tw * 0.13, angry ? Math.PI * 1.15 : 0.3, angry ? Math.PI * 1.85 : Math.PI - 0.3); x.stroke();
    }

    // the homes: in the yard, then strung through the sky, then on the planet
    const first = wide ? w * 0.27 : w * 0.335, gap = wide ? Math.min(u * 1.28, w * 0.195) : w * 0.19;
    const size = u * (wide ? 0.92 : 0.86);
    const spots = row.map((_, i) => {
      const gx = first + (3 - i) * gap, delay = i * 0.3, up = ease((now - LIFT - delay) / 2.1), land = ease((now - LAND + 1.9 - i * 0.1 - (3 - i) * 0.32) / 1.7);
      const sway = Math.sin(t * 2.2 - i * 0.8);
      const fx = w * (wide ? 0.8 - i * 0.185 : 0.8 - i * 0.2), fy = h * (0.42 + i * 0.075) + sway * u * 0.11;
      // your home leads, so it lands at the far right
      const a = [0.72, 0.24, -0.24, -0.72][i], lx = pcx + Math.sin(a) * R, ly = pcy - Math.cos(a) * R;
      const ax = gx + (fx - gx) * up, ay = h * 0.86 + (fy - h * 0.86) * up;
      const px = ax + (lx - ax) * land, py = ay + (ly - ay) * land;
      const tilt = (up > 0 && land < 1 ? Math.sin(t * 3 - i) * 0.09 * up : 0) * (1 - land) + a * land;
      return { px, py, tilt, up, land, a };
    });
    // the ropes that keep friends together
    if (now > LIFT - 0.3) for (let i = 0; i < 3; i++) {
      const a = spots[i], b = spots[i + 1], tie = clamp((now - LIFT + 0.3 - i * 0.12) / 0.3) * (1 - clamp((now - LAND - 0.6) / 0.4)), k = size * 0.42;
      if (tie <= 0) continue;
      x.strokeStyle = C.yellow; x.lineWidth = u * 0.055 * tie; x.lineCap = "round"; x.beginPath(); x.moveTo(a.px - k * 0.6, a.py - k); x.quadraticCurveTo((a.px + b.px) / 2, (a.py + b.py) / 2 - k * 0.2, b.px + k * 0.6, b.py - k); x.stroke();
    }
    spots.forEach((s, i) => {
      x.save(); x.translate(s.px, s.py); x.rotate(s.tilt);
      const flying = s.up > 0.02 && s.land < 0.97;
      if (flying) for (const m of [-0.24, 0.24]) { const f = size * (0.34 + Math.abs(Math.sin(t * 31 + i + m)) * 0.16); x.fillStyle = C.yellow; x.beginPath(); x.moveTo((m - 0.09) * size, -2); x.lineTo(m * size, f); x.lineTo((m + 0.09) * size, -2); x.fill(); x.fillStyle = C.amber; x.beginPath(); x.moveTo((m - 0.05) * size, -2); x.lineTo(m * size, f * 0.6); x.lineTo((m + 0.05) * size, -2); x.fill(); }
      const thud = clamp((now - LAND - 0.1 - (3 - i) * 0.32) * 3), sq = thud > 0 && thud < 1 ? 1 - Math.sin(thud * Math.PI) * 0.13 : 1;
      x.scale((2 - sq) * (1 - s.land * 0.14), sq * (1 - s.land * 0.14));
      HOMES[row[i].home](x, size, t + i * 0.3);
      const party = now > LAND + 1.1, sc = size * 0.155, joy = now > SLAM && now < KEY && i ? 0 : 1;
      if (i || now > LIFT) { const hop = party ? Math.abs(Math.sin(t * 6 + i)) * size * 0.12 : 0; person(x, size * (flying ? 0.04 : 0.5), flying ? -size * 0.98 : -hop, sc, CROWD[row[i].who], { left: party ? 0.9 : flying ? 0.7 + Math.sin(t * 8) * 0.25 : 0.05, right: party ? 0.9 : flying ? 0.9 : 0.05, joy, lean: Math.sin(t * 5 + i) * 0.07 }); }
      x.restore();
    });
    if (now > LIFT + 1.4) ring(true);

    // the gate
    const drop = clamp((now - SLAM) / 0.16), open = clamp((now - KEY - 0.55) / 0.5);
    if (drop > 0 && open < 1) {
      const gl = first - gap * 0.6, gr = Math.min(w * 1.02, first + gap * 3.62), gh = u * 1.5, top = yard - gh - (1 - drop) * h + u * 0.12;
      if (slam !== round && drop >= 1) { slam = round; shake = 1.1; }
      x.save(); x.globalAlpha = 1 - open;
      const bars = 15;
      for (let i = 0; i <= bars; i++) { const px = gl + ((gr - gl) * i) / bars; x.save(); x.translate(px, top + gh / 2 - open * u * (0.3 + (i % 3) * 0.3)); x.rotate(open * (i % 2 ? 1.6 : -1.4)); box(x, -u * 0.027, -gh / 2, u * 0.054, gh, u * 0.02, C.ink); x.restore(); }
      if (open <= 0) {
        for (const a of [0.07, 0.86]) box(x, gl - u * 0.05, top + gh * a, gr - gl + u * 0.1, u * 0.075, u * 0.02, C.ink);
        const z = spring(clamp((now - SLAM - 0.25) * 3.4)), f = wide ? u * 0.2 : w * 0.052;
        if (z > 0) { x.save(); x.translate((Math.max(gl, 0) + Math.min(gr, w)) / 2, top + gh * 0.42); x.rotate(-0.06); x.scale(z, z); x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const lw = x.measureText("Account suspended").width + f * 1.6; box(x, -lw / 2, -f * 1.05, lw, f * 2.1, f * 0.4, C.white); box(x, -lw / 2 + f * 0.16, -f * 0.89, lw - f * 0.32, f * 1.78, f * 0.3, "#d4232b"); text(x, "Account suspended", 0, f * 0.05, f, C.white); x.restore(); }
      }
      x.restore();
    }
    // you, in front of the gate, with your key
    if (now <= LIFT) {
      const s = u * 0.3, px = first + gap * 2.66, py = yard + u * (wide ? 0.26 : 0.3), up = ease((now - SLAM - 0.9) / 0.6), turn = ease((now - KEY + 0.1) / 0.5);
      person(x, px, py, s, CROWD[1], { left: 0.05, right: 0.05 + up * 0.9, joy: now < SLAM + 0.9 && now > SLAM ? 0 : 1, lean: now > SLAM && now < SLAM + 0.6 ? -0.14 : 0 });
      if (up > 0) { x.save(); x.translate(px + s * 0.55, py - s * 2.75); if (turn > 0) for (let i = 0; i < 12; i++) { x.save(); x.rotate((i * Math.PI) / 6 + t); box(x, s * 0.95, -s * 0.045, s * 0.35 * turn, s * 0.09, s * 0.04, C.yellow); x.restore(); } x.scale(up, up); x.rotate(-0.9 + turn * 1.6); key(x, s * 0.95); x.restore(); }
    }
    if (now > KEY + 0.5 && freed !== round) { freed = round; shake = 0.9; paper.burst(first + gap * 1.5, yard - u * 0.7, 60, u * 3.4); }
    if (now > LAND + 1.1 && landed !== round) { landed = round; for (let i = 0; i < 6; i++) paper.burst(w * (0.08 + i * 0.17), h * 0.34, 24, u * 2.6); }
    paper.draw(x, dt, u * 0.036, h * 0.75);

    // what came along
    const count = ease((now - LIFT - 0.4) / 3.6), done = now > LAND + 1.1, f = wide ? u * 0.25 : w * 0.062;
    if (count > 0) {
      const label = done ? "Same name, same friends" : `${Math.round(count * 1204).toLocaleString("en-US")} friends on board`, z = done ? spring(clamp((now - LAND - 1.1) * 3)) : 1;
      x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const lw = x.measureText(label).width + f * 1.6;
      x.save(); x.translate(w / 2, h * 0.9); x.scale(z, z); box(x, -lw / 2, -f, lw, f * 2, f, done ? C.yellow : C.white); text(x, label, 0, f * 0.06, f, C.ink); x.restore();
    }
    x.restore();
    // dip to blue before starting over
    const veil = Math.max(gone, 1 - clamp(now / 0.4));
    if (veil > 0 && t > 0.5) { x.globalAlpha = veil; x.fillStyle = C.blue; x.fillRect(0, 0, w, h); x.globalAlpha = 1; }
  };
}

export function MovingDay() {
  return <Scene start={start} still={11.6} label="A gray tower drops a gate in front of four colorful homes and stamps them Account suspended. Somebody turns a golden key, the gate breaks, and the homes fly off tied together with rope. They land on a violet planet with a ring, and everybody celebrates." className="h-[470px] sm:h-[660px]" />;
}
