import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { density, emblem, fitText, line, person, pill, SKINS } from "./cast";

/* A folder becomes a rocket, and the countdown is a real deploy. Then the launches keep coming. */

const LOOP = 15.5;
const apps: Array<[string, string]> = [["Pizza Vote", C.pink], ["Plant Pal", C.lime], ["Quiz Night", C.yellow], ["Band Site", C.cyan], ["Trip Map", C.amber], ["Lift Log", C.green]];
const steps = ["Files uploaded", "Update signed", "Copied to your server", "Certificate installed"];
const lights = [1.7, 2.6, 3.5, 4.4];
const lifts = [5.3, 7.8, 9.2, 10.3, 11.1, 11.8];
const FLY = 1.5, WIN = lifts[5] + FLY + 0.1;

function start() {
  const paper = confetti(23), r = dice(71);
  const stars = Array.from({ length: 34 }, () => [r(), r(), r()]);
  let party = -1, landed = 0, round = -1;

  return ({ x, w, h, t, dt }: Frame) => {
    // Wide drawings reach up beside the heading.
    const now = t % LOOP, k = density(x), wide = w > 1000 * k, u = wide ? h * 0.8 : Math.min(h, w * 0.95);
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); landed = 0; }
    x.clearRect(0, 0, w, h);
    const ground = h * (wide ? 0.86 : 0.9), pad = w * (wide ? 0.47 : 0.25), size = u * (wide ? 0.27 : 0.23);

    // stars and hills
    stars.forEach(([a, b, c], i) => circle(x, (wide ? 0.5 + a * 0.5 : a) * w, b * h * 0.6, (1.6 + c * 2.4) * k * (0.7 + 0.3 * Math.sin(t * 2 + i)), "#8fcdff"));
    x.fillStyle = C.blue;
    for (const [cx, r, c] of [[0.08, 0.34, "#0668c4"], [0.42, 0.26, "#0668c4"], [0.78, 0.36, "#0668c4"], [1.02, 0.28, "#0668c4"]] as const) circle(x, cx * w, ground + u * r * 0.62, u * r, c);
    x.fillStyle = C.ink;
    x.fillRect(0, ground, w, h - ground + 4);
    x.fillStyle = C.yellow;
    for (let i = 0; i < 9; i++) x.fillRect(pad - size * 0.72 + i * size * 0.16, ground + u * 0.012, size * 0.09, u * 0.02);
    box(x, pad - size * 0.62, ground - u * 0.026, size * 1.24, u * 0.03, u * 0.012, C.white);
    // launch tower
    const tx = pad - size * 0.74;
    line(x, [[tx, ground], [tx, ground - size * 1.75]], size * 0.05, C.pink);
    line(x, [[tx - size * 0.2, ground], [tx - size * 0.2, ground - size * 1.75]], size * 0.05, C.pink);
    for (let i = 0; i < 6; i++) line(x, [[tx - (i % 2 ? 0 : size * 0.2), ground - size * i * 0.29], [tx - (i % 2 ? size * 0.2 : 0), ground - size * (i + 1) * 0.29]], size * 0.035, C.pink);
    circle(x, tx - size * 0.1, ground - size * 1.83, size * 0.06, Math.sin(t * 6) > 0 ? C.yellow : C.white);

    // worlds: one for each app that made the trip
    const spots = wide
      ? [[0.77, 0.08], [0.91, 0.14], [0.7, 0.32], [0.56, 0.4], [0.62, 0.12], [0.84, 0.35]].map(([a, b]) => [a * w, b * h + h * 0.03])
      : [[0.17, 0.1], [0.5, 0.095], [0.83, 0.1], [0.3, 0.235], [0.64, 0.225], [0.87, 0.32]].map(([a, b]) => [a * w, b * h]);
    const live = lifts.filter((l) => now >= l + FLY).length;
    apps.forEach(([name, color], i) => {
      const a = clamp((now - lifts[i] - FLY) / 0.45);
      if (a <= 0) return;
      const [px, py] = spots[i], s = u * (wide ? 0.078 : 0.07) * spring(a), bob = Math.sin(t * 1.6 + i) * u * 0.006;
      circle(x, px, py + bob, s * 1.16, C.white);
      circle(x, px, py + bob, s, color);
      emblem(x, name, px, py + bob - s * 0.08, s * 1.05);
      x.save(); x.translate(px, py + bob); x.rotate(-0.35); x.strokeStyle = C.white; x.lineWidth = s * 0.13; x.beginPath(); x.ellipse(0, 0, s * 1.6, s * 0.42, 0, 0.15, Math.PI - 0.15); x.stroke(); x.restore();
      if (a >= 1) pill(x, name, px, py + bob + s * 1.72, Math.max(13 * k, u * 0.027), C.white, C.ink);
    });

    // the big countdown
    const next = lights.findIndex((l) => now < l), since = next < 0 ? now - lights[3] : now - (next ? lights[next - 1] : 0.6);
    if (since > 0 && now < lifts[0] + 0.5) {
      const z = spring(clamp(since / 0.3)), size2 = h * (wide ? 0.42 : 0.34), out = 1 - clamp((now - lifts[0]) / 0.4);
      x.save(); x.translate(w * (wide ? 0.79 : 0.5), h * 0.27); x.scale(z * out, z * out); x.rotate((1 - z) * 0.4);
      if (next < 0) fitText(x, "Go!", 0, 0, size2 * 0.8, w * (wide ? 0.36 : 0.8), C.yellow); else text(x, String(4 - next), 0, 0, size2, C.white);
      x.restore();
    }

    // rockets
    const rocket = (px: number, py: number, s: number, tilt: number, color: string, fire: number, name: string) => {
      x.save();
      x.translate(px, py);
      x.rotate(tilt);
      if (fire) {
        const f = s * (0.42 + Math.sin(t * 47) * 0.1) * fire;
        for (const [ww, l, c] of [[0.19, 1, C.amber], [0.12, 0.66, C.yellow]] as const) { x.fillStyle = c; x.beginPath(); x.moveTo(-s * ww, -s * 0.06); x.quadraticCurveTo(-s * ww * 0.7, f * l, 0, f * l * 1.4); x.quadraticCurveTo(s * ww * 0.7, f * l, s * ww, -s * 0.06); x.fill(); }
      }
      x.fillStyle = color;
      for (const a of [-1, 1]) { x.beginPath(); x.moveTo(a * s * 0.2, -s * 0.52); x.lineTo(a * s * 0.45, -s * 0.08); x.lineTo(a * s * 0.45, s * 0.05); x.lineTo(a * s * 0.18, -s * 0.08); x.fill(); }
      x.fillStyle = C.white;
      x.beginPath(); x.moveTo(-s * 0.23, 0); x.lineTo(-s * 0.27, -s * 0.72); x.quadraticCurveTo(-s * 0.24, -s * 1.2, 0, -s * 1.48); x.quadraticCurveTo(s * 0.24, -s * 1.2, s * 0.27, -s * 0.72); x.lineTo(s * 0.23, 0); x.fill();
      x.fillStyle = color;
      x.beginPath(); x.moveTo(-s * 0.205, -s * 1.12); x.quadraticCurveTo(-s * 0.13, -s * 1.34, 0, -s * 1.48); x.quadraticCurveTo(s * 0.13, -s * 1.34, s * 0.205, -s * 1.12); x.fill();
      circle(x, 0, -s * 0.8, s * 0.175, C.ink);
      circle(x, 0, -s * 0.8, s * 0.135, color);
      emblem(x, name, 0, -s * 0.8, s * 0.19);
      box(x, -s * 0.2, -s * 0.1, s * 0.4, s * 0.1, s * 0.03, C.ink);
      x.restore();
    };
    apps.forEach(([name, color], i) => {
      const lift = lifts[i], fly = (now - lift) / FLY, wake = i ? lift - 0.55 : 1.1;
      if (now < wake || fly >= 1) return;
      const base = ground - u * 0.03;
      if (fly <= 0) {
        const z = spring(clamp((now - wake) / 0.4)), warm = clamp((now - lift + (i ? 0.3 : 0.8)) / 0.3);
        rocket(pad + (warm ? Math.sin(t * 80) * size * 0.012 : 0), base, size * z, 0, color, warm * 0.45, name);
        if (warm) for (let q = 0; q < 8; q++) circle(x, pad + (q - 3.5) * size * 0.2, ground - u * 0.01, size * 0.1 * (1 + Math.sin(t * 20 + q * 2) * 0.4) * warm, C.white);
        return;
      }
      const [tx2, ty] = spots[i], e = fly * fly * (3 - 2 * fly), q = fly * fly;
      const at = (f: number, g: number) => [pad + (tx2 - pad) * f * f, base + (ty - base) * (1 - (1 - g) * (1 - g))];
      const [px, py] = at(e, q + (1 - q) * e * 0.6), [ax, ay] = at(Math.min(1, e + 0.02), Math.min(1, q + (1 - q) * e * 0.6 + 0.02));
      for (let j = 0; j < 12; j++) { const b = fly - j * 0.028; if (b > 0) { const eb = b * b * (3 - 2 * b), qb = b * b, [cx, cy] = at(eb, qb + (1 - qb) * eb * 0.6); circle(x, cx, cy + size * 0.1, size * (0.05 + j * 0.013) * (1 - fly * 0.5), j < 4 ? C.yellow : C.white); } }
      rocket(px, py, size * (1 - e * 0.72), Math.atan2(ax - px, -(ay - py)), color, 1, name);
      for (let j = 0; j < 9; j++) circle(x, pad + (j - 4) * size * 0.24 * (1 + fly), ground - u * 0.012, size * 0.17 * (1 - fly), C.white);
    });
    if (live > landed) { landed = live; const [px, py] = spots[live - 1]; paper.burst(px, py, 16, u * 0.34); }

    // the folder rolls up to the pad
    if (now < 1.35) {
      const a = ease(now / 0.9), fx = pad - (1 - a) * w * 0.35 - 0, z = now > 1.1 ? 1 - (now - 1.1) / 0.25 : 1, s = size * 0.62 * z, fy = ground - u * 0.03 - (now > 0.9 ? Math.sin(clamp((now - 0.9) / 0.4) * Math.PI) * size * 0.25 : 0);
      box(x, fx - s * 0.62, fy - s * 0.94, s * 0.5, s * 0.3, s * 0.08, C.amber);
      box(x, fx - s * 0.62, fy - s * 0.82, s * 1.24, s * 0.82, s * 0.1, C.yellow);
      if (z > 0.6) fitText(x, apps[0][0], fx, fy - s * 0.4, s * 0.21, s * 1.1, C.ink);
    }

    // the person at the big button
    const mine = lifts.find((l) => now > l - 0.35 && now < l + 0.5), ux = w * (wide ? 0.25 : 0.075), us = u * (wide ? 0.27 : 0.19);
    if (wide) {
      const joy = now > WIN;
      person(x, ux, ground - (joy ? Math.abs(Math.sin(t * 7)) * us * 0.14 : 0), us, { shirt: C.pink, skin: SKINS[0], arms: joy || mine ? 1 : 0.35, face: joy || mine ? "joy" : "smile", pants: C.white });
      const bx = ux + us * 0.6;
      box(x, bx - us * 0.2, ground - us * 0.42, us * 0.4, us * 0.42, us * 0.06, C.white);
      box(x, bx - us * 0.13, ground - us * (mine ? 0.46 : 0.52), us * 0.26, us * 0.14, us * 0.05, C.pink);
    }

    // mission board
    const f = wide ? Math.max(15 * k, u * 0.031) : Math.min(19 * k, w * 0.037), bw = wide ? f * 15 : Math.min(w * 0.53, f * 16), bh = f * 10.4, bl = wide ? w / 2 + Math.min(640 * k, w / 2 - 24 * k) - bw - f * 0.3 : w - bw - 12 * k, bt = ground - bh - u * (wide ? 0.035 : 0.04);
    x.fillStyle = C.white;
    for (const a of [0.2, 0.8]) x.fillRect(bl + bw * a - f * 0.2, bt + bh - 2, f * 0.4, ground - bt - bh + 2);
    box(x, bl - f * 0.3, bt - f * 0.3, bw + f * 0.6, bh + f * 0.6, f * 1.1, C.white);
    box(x, bl, bt, bw, bh, f * 0.85, C.ink);
    const turn = now < lifts[0] + 0.6 ? 0 : Math.max(1, lifts.findIndex((l) => now < l + 0.35)), won = now > WIN;
    steps.forEach((s, i) => {
      const y = bt + f * (1.55 + i * 1.62), on = won || (turn === 0 ? now >= lights[i] : now >= lifts[turn] - 0.55 + i * 0.12);
      const z = turn === 0 ? spring(clamp((now - lights[i]) / 0.3)) : 1;
      circle(x, bl + f * 1.35, y, f * 0.48 * (on ? Math.max(0.3, z) : 1), on ? C.green : "#4b3b60");
      fitText(x, s, bl + f * 2.3, y + f * 0.05, f, bw - f * 2.9, on ? C.white : "#a99bc9", "left", 700);
    });
    const left = lights.filter((l) => now < l).length;
    box(x, bl + f * 0.6, bt + f * 7.45, bw - f * 1.2, f * 2.35, f * 0.55, now >= lifts[0] ? C.yellow : C.pink);
    const say = won ? "6 apps live" : now >= lifts[0] ? (live ? `${live} ${live === 1 ? "app" : "apps"} live` : "Liftoff!") : left ? `Launch in ${left}` : "Launch!";
    fitText(x, say, bl + bw / 2, bt + f * 8.68, f * 1.5, bw - f * 2, C.ink);

    if (now > WIN && party !== round) { party = round; for (let i = 0; i < 6; i++) paper.burst(w * (wide ? 0.5 + i * 0.09 : 0.1 + i * 0.16), h * (wide ? 0.5 : 0.4), 20, u * 0.6); }
    paper.draw(x, dt, u * 0.011, h * 0.8);
  };
}

export function LaunchPad() {
  return <Scene start={start} still={14} label="A folder turns into a rocket. Four lights count down: files uploaded, update signed, copied to your server, certificate installed. Six apps lift off, one after another, and each becomes a world in the sky." className="h-[600px] sm:h-[640px] lg:h-[820px]" />;
}
