import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { CROWD, person } from "./cast";

/* One host, an empty room, and three doors. Friends walk in from Mastodon, Bluesky, and Nostr until the floor is full. */

const LOOP = 14, OPEN = 1.7, DROP = 7.6, OUT = 13.3;
const DOORS = [
  { name: "Mastodon", color: "#6364ff", at: 0.17 },
  { name: "Bluesky", color: C.blue, at: 0.5 },
  { name: "Nostr", color: C.violet, at: 0.83 },
];
type X = CanvasRenderingContext2D;

/** A small mammoth who came with the Mastodon crowd. */
function mammoth(x: X, px: number, py: number, s: number, t: number) {
  const nod = Math.sin(t * 6.28) * 0.07;
  x.save(); x.translate(px, py); x.rotate(nod * 0.5);
  for (const a of [-0.55, -0.2, 0.25, 0.55]) box(x, (a - 0.15) * s, -s * 0.5 - Math.max(0, Math.sin(t * 6.28 + a * 6)) * s * 0.12, s * 0.3, s * 0.5, s * 0.12, "#6b3417");
  x.fillStyle = "#8f4a22"; x.beginPath(); x.ellipse(0, -s * 0.95, s * 0.88, s * 0.62, 0, 0, 7); x.fill();
  x.translate(s * 0.66, -s * 1.4); x.rotate(nod);
  circle(x, 0, 0, s * 0.5, "#a85a2c"); circle(x, s * 0.02, -s * 0.38, s * 0.27, "#6b3417");
  x.fillStyle = "#7a3f1c"; x.beginPath(); x.ellipse(-s * 0.36, s * 0.06, s * 0.2, s * 0.33, 0.25, 0, 7); x.fill();
  x.lineCap = "round"; x.strokeStyle = "#a85a2c"; x.lineWidth = s * 0.22; x.beginPath(); x.moveTo(s * 0.36, s * 0.14); x.bezierCurveTo(s * 0.62, s * 0.62, s * 1.02, s * 0.42, s * 0.94, -s * 0.06 + Math.sin(t * 6.28) * s * 0.14); x.stroke();
  x.strokeStyle = C.white; x.lineWidth = s * 0.1; x.beginPath(); x.moveTo(s * 0.22, s * 0.3); x.quadraticCurveTo(s * 0.4, s * 0.74, s * 0.76, s * 0.62); x.stroke();
  circle(x, s * 0.16, -s * 0.05, s * 0.07, C.ink);
  x.fillStyle = C.cyan; x.beginPath(); x.moveTo(-s * 0.24, -s * 0.54); x.lineTo(s * 0.04, -s * 1.16); x.lineTo(s * 0.28, -s * 0.52); x.fill(); circle(x, s * 0.04, -s * 1.16, s * 0.09, C.yellow);
  x.restore();
}

/** An ostrich who came with the Nostr crowd. */
function ostrich(x: X, px: number, py: number, s: number, t: number) {
  const k = Math.sin(t * 6.28);
  x.save(); x.translate(px, py); x.lineCap = x.lineJoin = "round";
  x.strokeStyle = C.amber; x.lineWidth = s * 0.1;
  for (const m of [-1, 1]) { x.beginPath(); x.moveTo(m * s * 0.12, -s * 0.95); x.lineTo(m * s * 0.24, -s * 0.5 - (m * k > 0 ? s * 0.12 : 0)); x.lineTo(m * s * 0.12, -(m * k > 0 ? s * 0.16 : 0)); x.lineTo(m * s * 0.12 + s * 0.16, -(m * k > 0 ? s * 0.16 : 0)); x.stroke(); }
  for (let i = -2; i < 3; i++) { x.fillStyle = C.white; x.beginPath(); x.ellipse(-s * 0.56, -s * 1.3 + i * s * 0.12, s * 0.3, s * 0.1, i * 0.35 + k * 0.1, 0, 7); x.fill(); }
  x.fillStyle = C.ink; x.beginPath(); x.ellipse(0, -s * 1.2, s * 0.6, s * 0.44, -0.12, 0, 7); x.fill();
  x.strokeStyle = "#ffb3d2"; x.lineWidth = s * 0.16; x.beginPath(); x.moveTo(s * 0.4, -s * 1.36); x.quadraticCurveTo(s * (0.86 + k * 0.12), -s * 1.7, s * (0.5 + k * 0.16), -s * 2.2); x.stroke();
  const hx = s * (0.5 + k * 0.16), hy = -s * 2.3;
  circle(x, hx, hy, s * 0.21, "#ffb3d2"); x.fillStyle = C.yellow; x.beginPath(); x.moveTo(hx + s * 0.14, hy - s * 0.1); x.lineTo(hx + s * 0.5, hy + s * 0.03); x.lineTo(hx + s * 0.14, hy + s * 0.13); x.fill();
  box(x, hx - s * 0.12, hy - s * 0.12, s * 0.36, s * 0.13, s * 0.05, C.ink);
  x.restore();
}

function butterfly(x: X, px: number, py: number, s: number, t: number) {
  const f = 0.35 + 0.65 * Math.abs(Math.sin(t * 9));
  x.save(); x.translate(px, py); x.rotate(Math.sin(t * 2) * 0.3); x.scale(f, 1); x.fillStyle = C.white;
  for (const m of [-1, 1]) { x.beginPath(); x.ellipse(m * s * 0.5, -s * 0.22, s * 0.5, s * 0.36, m * -0.6, 0, 7); x.fill(); x.beginPath(); x.ellipse(m * s * 0.34, s * 0.32, s * 0.32, s * 0.24, m * 0.5, 0, 7); x.fill(); }
  x.restore(); box(x, px - s * 0.06, py - s * 0.4, s * 0.12, s * 0.8, s * 0.06, C.ink);
}

function start() {
  const paper = confetti(41), r = dice(19);
  // Pink clothes would vanish into the pink room, and purple ones into the floor.
  const people = CROWD.filter((p) => p.top !== C.pink).map((p) => (p.legs === "#7c52e0" ? { ...p, legs: "#ed4c18" } : p.legs === "#3b2164" ? { ...p, legs: "#1d0f30" } : p));
  const spots = Array.from({ length: 26 }, (_, i) => ({ a: r(), b: r(), look: people[(i * 5 + 2) % people.length], beat: r() * 0.6, kind: i % 4 }));
  let boom = -1, last = 0;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, wide = w > h * 1.2, u = wide ? h : Math.min(h, w * 1.25);
    const floor = h * (wide ? 0.625 : 0.58), n = wide ? 24 : 13, rows = wide ? 3 : 4;
    const beat = Math.abs(Math.sin(t * Math.PI * 2)), wild = now > DROP, lit = ease((now - 4.4) / 1.2);
    x.fillStyle = C.pink; x.fillRect(0, 0, w, h);

    // light beams, once the ball is down
    const ballY = -u * 0.2 + spring(clamp((now - 4.3) / 1.1)) * u * 0.34, bx = w * (wide ? 0.335 : 0.11);
    const balls = [bx, w - bx], beam = Math.hypot(w, h);
    if (lit > 0) for (const cx of balls) for (let i = 0; i < 7; i++) {
      x.save(); x.translate(cx, ballY); x.rotate(t * (wild ? 0.9 : 0.4) + (i * Math.PI * 2) / 7); x.globalAlpha = lit * (0.3 + (wild ? beat * 0.35 : 0.08)); x.fillStyle = [C.yellow, C.white, "#ffb3d2"][i % 3];
      x.beginPath(); x.moveTo(0, 0); x.lineTo(beam, -beam * 0.076); x.lineTo(beam, beam * 0.076); x.fill(); x.restore();
    }

    // the dance floor
    x.fillStyle = "#5b36bd"; x.fillRect(0, floor, w, h - floor);
    const cols = wide ? 12 : 6, vx = w / 2, deep = 5;
    for (let j = 0; j < deep; j++) {
      const y0 = floor + (h - floor) * (j / deep) ** 1.35, y1 = floor + (h - floor) * ((j + 1) / deep) ** 1.35;
      const s0 = 0.86 + 0.5 * (j / deep), s1 = 0.86 + 0.5 * ((j + 1) / deep);
      for (let i = 0; i < cols; i++) {
        const seed = (i * 7 + j * 11 + Math.floor(t * (wild ? 4 : 2)) * 5) % 9;
        if (lit <= 0 || seed > (wild ? 6 : 4)) continue;
        const at = (k: number, s: number) => vx + (k / cols - 0.5) * w * s;
        x.globalAlpha = lit * 0.92; x.fillStyle = [C.violet, C.cyan, C.yellow, C.green, C.amber, C.pink, C.blue][seed];
        x.beginPath(); x.moveTo(at(i + 0.05, s0), y0 + 2); x.lineTo(at(i + 0.95, s0), y0 + 2); x.lineTo(at(i + 0.95, s1), y1 - 2); x.lineTo(at(i + 0.05, s1), y1 - 2); x.fill(); x.globalAlpha = 1;
      }
    }

    // three doors
    const dw = wide ? u * 0.2 : w * 0.215, dh = wide ? u * 0.36 : u * 0.31;
    DOORS.forEach((d, i) => {
      const cx = w * d.at, open = ease((now - OPEN - i * 0.35) / 0.5) * (1 - ease((now - OUT) / 0.4));
      const knock = now > OPEN - 0.8 && open <= 0 ? Math.sin(t * 40) * u * 0.004 : 0;
      x.save(); x.translate(cx + knock, floor);
      box(x, -dw * 0.6, -dh * 1.08, dw * 1.2, dh * 1.08 + 2, dw * 0.12, C.white);
      x.fillStyle = "#fff3b8"; x.fillRect(-dw * 0.48, -dh, dw * 0.96, dh);
      // outside: a sky for each network
      x.fillStyle = d.color; x.fillRect(-dw * 0.48, -dh, dw * 0.96, dh * 0.82);
      circle(x, dw * 0.18, -dh * 0.74, dw * 0.11, C.yellow);
      x.save(); x.scale(1 - open * 0.8, 1); x.translate(-dw * 0.48 * (open * 0.8) / (1 - open * 0.8 || 1), 0);
      box(x, -dw * 0.48, -dh, dw * 0.96, dh, dw * 0.03, C.ink); box(x, -dw * 0.34, -dh * 0.88, dw * 0.68, dh * 0.32, dw * 0.05, "#4a2b7b"); box(x, -dw * 0.34, -dh * 0.46, dw * 0.68, dh * 0.34, dw * 0.05, "#4a2b7b"); circle(x, dw * 0.36, -dh * 0.5, dw * 0.055, C.yellow); x.restore();
      const f = wide ? u * 0.044 : clamp(w * 0.043, 14, 26);
      x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
      const lw = x.measureText(d.name).width + f * 1.5;
      box(x, -lw / 2, -dh * 1.08 - f * 1.35, lw, f * 1.95, f * 0.97, d.color); text(x, d.name, 0, -dh * 1.08 - f * 0.34, f, C.white);
      x.restore();
    });

    // speakers
    for (const m of wide ? [0.035, 0.965] : []) { const cx = w * m, s = u * 0.13 * (1 + beat * lit * 0.04); box(x, cx - s, floor - s * 2.1, s * 2, s * 2.2, s * 0.15, C.ink); for (const [a, q] of [[-1.5, 0.42], [-0.6, 0.7]]) { circle(x, cx, floor + a * s, q * s, "#4a2b7b"); circle(x, cx, floor + a * s, q * s * (0.55 + beat * lit * 0.22), C.yellow); } }

    // everyone on the floor, back rows first
    const actors: Array<{ y: number; draw: () => void }> = [];
    let inside = 0;
    for (let i = 0; i < n; i++) {
      const g = spots[i], door = DOORS[i % 3], row = i % rows, lane = Math.floor(i / rows), lanes = Math.ceil(n / rows);
      const gx = w * (0.07 + 0.86 * ((lane + 0.5 + (g.a - 0.5) * 0.5 + (row % 2 ? 0.25 : -0.25)) / lanes)), gy = floor + (h - floor) * (0.26 + 0.78 * ((row + g.b * 0.3) / rows));
      const leave = OPEN + 0.55 + i * (wide ? 0.19 : 0.33) + (i % 3) * 0.12, walk = clamp((now - leave) / 1.35);
      if (walk <= 0) continue;
      if (walk > 0.08) inside++;
      const dx = w * door.at, px = dx + (gx - dx) * ease(walk), py = floor + (gy - floor) * Math.min(1, walk * 1.25);
      const size = u * (0.068 + 0.05 * ((py - floor) / (h - floor))) * (wide ? 1 : 0.88), there = walk >= 1;
      const animal = i === (wide ? 9 : 6) ? "mammoth" : i === (wide ? 14 : 8) ? "ostrich" : "";
      const hop = there ? Math.abs(Math.sin(t * Math.PI * 2 + (wild ? 0 : g.beat))) * size * (wild ? 0.85 : 0.25) : 0;
      actors.push({ y: py, draw: () => {
        if (animal === "mammoth") return mammoth(x, px, py - hop * 0.5, size * 1.15, t);
        if (animal === "ostrich") return ostrich(x, px, py - hop * 0.6, size * 1.15, t);
        const s = Math.sin(t * Math.PI * 2 + g.beat);
        const move = !there ? { walk: t * 13 + i, left: 0.1 + s * 0.1, right: 0.1 - s * 0.1 }
          : wild ? { left: 0.95 + s * 0.05, right: 0.95 - s * 0.05, lean: s * 0.06 }
          : g.kind === 0 ? { left: 0.5 + s * 0.45, right: 0.5 - s * 0.45, lean: s * 0.12 }
          : g.kind === 1 ? { walk: t * Math.PI * 2, left: 0.35, right: 0.35, lean: s * 0.08 }
          : g.kind === 2 ? { left: 0.05, right: 0.6 + s * 0.4, lean: -s * 0.1 }
          : { left: 0.7 + s * 0.2, right: 0.7 + s * 0.2, lean: s * 0.18 };
        person(x, px, py - hop, size, g.look, { ...move, flip: !there ? gx < dx : i % 2 === 0 });
      } });
    }
    // the host, waiting, then waving friends in
    const hostY = floor + (h - floor) * (wide ? 0.62 : 0.56), hs = u * (wide ? 0.105 : 0.088), wait = now < OPEN;
    actors.push({ y: hostY, draw: () => {
      const hop = wait ? 0 : Math.abs(Math.sin(t * Math.PI * 2)) * hs * (wild ? 0.95 : 0.3);
      person(x, w / 2, hostY - hop, hs, CROWD[6].top === C.pink ? { ...CROWD[6], top: C.yellow } : CROWD[6], wait ? { left: 0, right: 0.05, joy: 0.2, lean: 0.03 } : { left: wild ? 1 : 0.4, right: 0.75 + Math.sin(t * 9) * 0.2, lean: Math.sin(t * 6.28) * 0.06 });
    } });
    actors.sort((a, b) => a.y - b.y).forEach((a) => a.draw());

    for (let i = 0; i < 5; i++) { const k = clamp((now - OPEN - 1 - i * 0.4) / 1.4); if (k > 0) butterfly(x, w * 0.5 + (Math.sin(t * 0.7 + i * 2.1) * w * 0.4) * k, floor - u * 0.1 - u * (0.12 + 0.1 * Math.sin(t * 1.3 + i * 1.7)) * k, u * 0.026, t + i); }

    // the ball
    if (now > 4.2) for (const cx of balls) {
      const R = u * (wide ? 0.085 : 0.075); x.fillStyle = C.ink; x.fillRect(cx - 1.5, -10, 3, Math.max(0, ballY + 10 - R));
      circle(x, cx, ballY, R, "#dfe7ff"); x.save(); x.beginPath(); x.arc(cx, ballY, R, 0, 7); x.clip();
      for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) if ((i + j + Math.floor(t * 6) + 20) % 3 === 0) box(x, cx + i * R * 0.27 - R * 0.11, ballY + j * R * 0.27 - R * 0.11, R * 0.22, R * 0.22, R * 0.04, [C.cyan, C.white, "#a9b8ff", C.yellow][(i * i + j * 3 + 20) % 4]);
      x.restore();
    }

    if (wild && (boom !== Math.floor(t / LOOP) || (t - last > 1 && now < OUT - 1.4))) { boom = Math.floor(t / LOOP); last = t; for (let i = 0; i < 5; i++) paper.burst(w * (0.1 + i * 0.2), h * 0.22, 20, u * 0.62); }
    paper.draw(x, dt, u * 0.0095, h * 0.75);

    // how many made it
    const f = wide ? u * 0.062 : clamp(w * 0.062, 20, 34), label = inside < 1 ? "Just you" : `You and ${inside} friend${inside > 1 ? "s" : ""}`;
    if (now < OUT) {
      x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
      const lw = x.measureText(label).width + f * 1.5, z = wild ? 1 + beat * 0.07 : 1;
      x.save(); x.translate(w / 2, f * 1.22); x.scale(z, z); box(x, -lw / 2, -f, lw, f * 2, f, wild ? C.yellow : C.white); text(x, label, 0, f * 0.06, f, C.ink); x.restore();
    }
    // lights out before the next party
    const shut = clamp((now - OUT) / (LOOP - OUT)), back = 1 - clamp(now / 0.45), dark = Math.max(ease(shut), back);
    if (dark > 0 && t > 0.5) { x.fillStyle = C.ink; x.beginPath(); x.rect(0, 0, w, h); x.arc(w / 2, hostY - hs, Math.max(0, (1 - dark) * Math.hypot(w, h) * 0.62), 0, Math.PI * 2, true); x.fill("evenodd"); }
  };
}

export function FriendParty() {
  return <Scene start={start} still={10.2} label="A host stands alone in an empty room with three doors marked Mastodon, Bluesky, and Nostr. The doors open, friends pour in, a mirror ball drops, and the whole crowd dances, joined by a mammoth, an ostrich, and butterflies." className="h-[560px] sm:h-[640px]" />;
}
