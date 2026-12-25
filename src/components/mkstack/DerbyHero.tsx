import { Scene, type Frame } from "@/components/scene/Scene";
import { CROWD, person } from "@/components/ditto/cast";
import { box, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { cart, CARTS, cloud, DRIVERS, plate, tree } from "./derby";

/* A kit drops onto the start ramp and snaps into a derby cart. The driver jumps the pile of setup work, loops the loop, and lands among friends. */

const LOOP = 15.5, GO = 4.6;
/** What the kit comes with, and when each part lands. */
const parts = [
  { name: "Login", key: "frame", at: 0.35 },
  { name: "Relays", key: "wheels", at: 0.95 },
  { name: "Profiles", key: "body", at: 1.5 },
  { name: "Uploads", key: "lamp", at: 2.05 },
  { name: "Themes", key: "paint", at: 2.55 },
  { name: "Your idea", key: "flag", at: 3.15 },
] as const;
const SEAT = 3.7;

/* The track, as a list of points with a time for each. Drawn in units; the cart is 130 units long. */
type P = { x: number; y: number; a: number; at: number; air: boolean };
const DROP = 420, LAND = 1390, LOOP_X = 1790, LOOP_R = 112, FLOOR = 430, FINISH = 2560;
const lane = (px: number): number => {
  if (px < 130) return 0;
  if (px < 700) return (DROP * (1 - Math.cos(((px - 130) / 570) * Math.PI))) / 2;
  if (px <= 985) { const k = (px - 700) / 285; return DROP - 118 * k * k; }
  return FLOOR;
};
const track: P[] = (() => {
  const list: Array<[number, number, boolean]> = [];
  for (let px = 60; px <= 985; px += 5) list.push([px, lane(px), false]);
  // the jump: off the lip, over the pile, and down on the landing
  const y0 = lane(985), len = LAND + 60 - 985;
  for (let k = 0.02; k <= 1; k += 0.02) list.push([985 + len * k, y0 - 300 * k + (FLOOR - y0 + 300) * k * k, true]);
  for (let px = LAND + 65; px < LOOP_X; px += 5) list.push([px, FLOOR, false]);
  for (let a = 0; a <= Math.PI * 2; a += 0.05) list.push([LOOP_X + Math.sin(a) * LOOP_R + (a / 6.283) * 46, FLOOR - LOOP_R + Math.cos(a) * LOOP_R, false]);
  for (let px = LOOP_X + 50; px <= FINISH + 330; px += 5) list.push([px, FLOOR, false]);
  let at = 0;
  return list.map(([px, py, air], i) => {
    const [qx, qy] = list[Math.max(0, i - 1)], d = Math.hypot(px - qx, py - qy);
    const past = px - FINISH + 40, v = (190 + Math.sqrt(Math.max(0, py)) * 21) * (past > 0 ? Math.max(0.12, 1 - past / 330) : 1) * (px < 180 ? 0.45 : 1);
    at += d / v;
    const [nx, ny] = list[Math.min(list.length - 1, i + 2)], [bx, by] = list[Math.max(0, i - 2)];
    // the nose comes up before the cart touches down
    const level = air ? 1 - 0.9 * clamp((px - 1290) / 160) : 1;
    return { x: px, y: py, a: Math.atan2(ny - by, nx - bx) * level, at, air };
  });
})();
const where = (s: number): P => {
  if (s <= 0) return track[0];
  let lo = 0, hi = track.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (track[m].at < s) lo = m; else hi = m; }
  const p = track[lo], q = track[hi], k = clamp((s - p.at) / (q.at - p.at || 1));
  let turn = q.a - p.a; if (turn > Math.PI) turn -= Math.PI * 2; if (turn < -Math.PI) turn += Math.PI * 2;
  return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, a: p.a + turn * k, at: s, air: p.air };
};
const CROSS = track.find((p) => p.x >= FINISH - 40)!.at;

/** Setup work that piles up in the gap. */
const chores = ["Log in", "Relays", "Uploads", "Keys", "Avatars", "Themes", "Forms"];

function start() {
  const paper = confetti(77), r = dice(19);
  const pile = Array.from({ length: 34 }, (_, i) => ({ x: 1030 + r() * 330, y: r(), a: (r() - 0.5) * 0.9, c: ["#ffffff", "#fff3b8", "#ffd9e8", "#d8f7fa"][i % 4] }));
  // three rows of friends on the bleachers
  const fans = Array.from({ length: 30 }, (_, i) => ({ x: FINISH + 112 + (i % 10) * 47 + (Math.floor(i / 10) % 2) * 22, tier: 2 - Math.floor(i / 10), who: (i * 5 + 2) % CROWD.length, o: r() * 6 }));
  let round = -1, landed = 0, won = false, camX = 0, camY = 0, jolt = 0;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, fresh = Math.floor(t / LOOP) !== round;
    if (fresh) { round = Math.floor(t / LOOP); landed = 0; won = false; }
    const wide = w > h * 1.25, s = h / (wide ? 420 : 600), vw = w / s, vh = h / s;
    const p = where(now - GO), done = now - GO > CROSS;
    // the camera runs a little ahead of the cart
    const goalX = clamp(p.x - vw * (now < GO ? (wide ? 0.42 : 0.36) : wide ? 0.38 : 0.34), -vw * 0.22, wide ? FINISH + 480 - vw : FINISH - 92), goalY = clamp(p.y - vh * 0.62, -vh * 0.66, FLOOR - vh + (wide ? 56 : 90));
    if (fresh || dt === 0) { camX = goalX; camY = goalY; } else { camX += (goalX - camX) * Math.min(1, dt * 7); camY += (goalY - camY) * Math.min(1, dt * 6); }
    x.clearRect(0, 0, w, h);
    x.save(); x.scale(s, s);
    if (jolt > 0) { x.translate(Math.sin(t * 80) * jolt * 5, Math.cos(t * 95) * jolt * 4); jolt -= dt * 4; }

    // sky, sun, far hills
    x.globalAlpha = 1 - clamp((now - GO - CROSS) * 3);
    for (let i = 0; i < 7; i++) { const span = vw + 260; cloud(x, ((i * 251 + t * 9 - camX * 0.16) % span + span) % span - 130, vh * 0.1 + (i % 3) * 46 - camY * 0.12, 15 + (i % 3) * 5); }
    x.globalAlpha = 1;
    const sunX = vw * (wide ? 0.84 : 0.87), sunY = vh * (wide ? 0.2 : 0.12), sunR = wide ? 44 : 36;
    x.save(); x.translate(sunX, sunY); x.rotate(t * 0.12); x.fillStyle = C.yellow;
    for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(sunR * 1.18, -6); x.lineTo(sunR * 1.55, 0); x.lineTo(sunR * 1.18, 6); x.fill(); }
    x.restore(); circle(x, sunX, sunY, sunR, C.yellow);
    const range = (k: number, base: number, rad: number, c: string) => { const step = rad * 1.35, off = (camX * k) % step; for (let i = -1; i < vw / step + 2; i++) circle(x, i * step - off, base + rad * 0.7 - camY * k * 0.5, rad, c); };
    range(0.18, vh * 0.72 + 60, 250, "#3aa5f8"); range(0.36, vh * 0.86 + 60, 185, "#0668c4");

    x.translate(-camX, -camY);
    // the hill the ramp stands on, and the meadow
    x.fillStyle = "#23c258"; x.beginPath(); x.moveTo(camX - 40, camY + vh + 40); x.lineTo(camX - 40, 96);
    for (let px = camX - 40; px <= camX + vw + 40; px += 14) x.lineTo(px, px < 1000 ? Math.min(FLOOR + 14, lane(Math.min(px, 700)) + 96 * (1 - clamp((px - 300) / 330)) + 14) : FLOOR + 14);
    x.lineTo(camX + vw + 40, camY + vh + 40); x.fill();
    x.fillStyle = "#1ba34b"; for (let i = Math.floor(camX / 170) - 1; i < (camX + vw) / 170 + 1; i++) { const px = i * 170 + ((i * 53) % 60); if (px > 640) { x.beginPath(); x.ellipse(px, FLOOR + 44 + ((i * 31) % 26), 58, 7, 0, 0, 7); x.fill(); } }
    for (const [px, z] of [[760, 84], [905, 62], [1480, 92], [1600, 70], [2030, 96], [2150, 74], [2255, 88]] as const) tree(x, px, FLOOR + 16, z);

    // the pile of setup work, in the gap
    x.fillStyle = "#1ba34b"; x.beginPath(); x.ellipse(1200, FLOOR + 18, 220, 14, 0, 0, 7); x.fill();
    pile.sort((a, b) => a.y - b.y).forEach((c) => { const heap = 118 * (1 - Math.pow((c.x - 1195) / 190, 2)); x.save(); x.translate(c.x, FLOOR + 12 - c.y * Math.max(8, heap)); x.rotate(c.a); box(x, -34, -13, 68, 26, 4, C.ink); box(x, -32, -11, 64, 22, 3, c.c); x.restore(); });
    chores.forEach((c, i) => { const px = [1068, 1132, 1208, 1286, 1322, 1168, 1250][i], py = FLOOR - [2, 44, 4, 38, 0, 88, 82][i]; x.save(); x.translate(px, py); x.rotate([-0.2, 0.12, -0.05, 0.2, 0.3, -0.14, 0.1][i]); box(x, -40, -15, 80, 30, 5, C.ink); box(x, -37, -12, 74, 24, 3, ["#fff3b8", "#ffffff", "#ffd9e8"][i % 3]); text(x, c, 0, 1, 16, C.ink); x.restore(); });
    plate(x, "Setup work", 1210, FLOOR - 146, 24, C.ink, C.white);
    box(x, 1207, FLOOR - 126, 6, 30, 2, C.ink);

    // the track
    const board = (from: number, to: number, y: (px: number) => number) => {
      x.strokeStyle = "#7a3f10"; x.lineWidth = 7; x.lineCap = "butt";
      for (let px = Math.ceil(from / 62) * 62; px < to; px += 62) { const top = y(px), base = px < 700 ? Math.min(FLOOR + 14, lane(px) + 96 * (1 - clamp((px - 300) / 330)) + 20) : FLOOR + 16; if (base - top > 16) { x.beginPath(); x.moveTo(px, top + 6); x.lineTo(px, base); x.stroke(); } }
      for (const [lw, c, dy] of [[17, C.ink, 7], [11, C.white, 6]] as const) { x.strokeStyle = c; x.lineWidth = lw; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); for (let px = from; px <= to; px += 8) x.lineTo(px, y(px) + dy); x.stroke(); }
      x.strokeStyle = C.pink; x.lineWidth = 11; x.setLineDash([26, 26]); x.lineCap = "butt"; x.beginPath(); for (let px = from; px <= to; px += 8) x.lineTo(px, y(px) + 6); x.stroke(); x.setLineDash([]);
    };
    board(-60, 985, lane); board(LAND, FINISH + 420, () => FLOOR);
    const hoop = (front: boolean) => { for (const [lw, c] of [[17, C.ink], [11, C.white]] as const) { x.strokeStyle = c; x.lineWidth = lw; x.lineCap = "round"; x.beginPath(); for (let a = front ? Math.PI : 0; a <= (front ? Math.PI * 2 : Math.PI) + 0.01; a += 0.08) x.lineTo(LOOP_X + Math.sin(a) * (LOOP_R + 7) + (a / 6.283) * 46, FLOOR - LOOP_R + Math.cos(a) * (LOOP_R + 7)); x.stroke(); } x.strokeStyle = C.yellow; x.lineWidth = 11; x.setLineDash([26, 26]); x.lineCap = "butt"; x.beginPath(); for (let a = front ? Math.PI : 0; a <= (front ? Math.PI * 2 : Math.PI); a += 0.05) x.lineTo(LOOP_X + Math.sin(a) * (LOOP_R + 7) + (a / 6.283) * 46, FLOOR - LOOP_R + Math.cos(a) * (LOOP_R + 7)); x.stroke(); x.setLineDash([]); };
    hoop(false);

    // the start gate
    for (const px of [-8, 150]) box(x, px, -142, 9, 148, 3, C.ink);
    box(x, -22, -166, 194, 42, 12, C.yellow); text(x, "MKStack", 75, -144, 30, C.ink);
    const bar = clamp((now - GO + 0.12) * 5); x.save(); x.translate(154, -4); x.rotate(bar * 1.5); box(x, -4, -46, 8, 50, 3, C.pink); x.restore();

    // the finish, and the friends waiting there
    const cheer = done ? 1 : clamp((p.x - LOOP_X) / 300);
    for (let q = 2; q >= 0; q--) {
      const top = FLOOR - 58 - q * 46; box(x, FINISH + 84, top, 506, 70 + q * 46, 6, ["#5b3f8c", "#4a2b7b", "#3b2164"][q]); box(x, FINISH + 78, top, 518, 9, 4, C.yellow);
      fans.filter((f) => f.tier === q).forEach((f) => { const hop = cheer * Math.abs(Math.sin(t * 7 + f.o)) * 15; person(x, f.x, top + 2 - hop, 27, CROWD[f.who], { left: 0.1 + cheer * 0.8, right: 0.1 + cheer * 0.85 * Math.abs(Math.sin(t * 5 + f.o)), flip: f.x > FINISH + 330 }); });
    }
    for (const px of [FINISH - 60, FINISH + 52]) box(x, px, FLOOR - 176, 10, 182, 3, C.ink);
    box(x, FINISH - 80, FLOOR - 226, 162, 58, 14, C.ink);
    for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) box(x, FINISH - 79 + i * 16, FLOOR - 172 + j * 9, 16, 9, 0, C.white); else box(x, FINISH - 79 + i * 16, FLOOR - 172 + j * 9, 16, 9, 0, C.ink);
    text(x, "Live!", FINISH + 1, FLOOR - 198, 38, done ? C.lime : C.white);

    // the cart
    const k = (at: number) => clamp((now - at) * 2.2), ride = now > GO, up = p.air ? 1 : done ? 1 : ride && p.x > 260 && p.x < 640 ? 0.9 : 0;
    if (p.air) for (let i = 0; i < 4; i++) { x.strokeStyle = C.white; x.lineWidth = 4; x.lineCap = "round"; const y = p.y - 14 - i * 15, l = 40 + ((i * 37 + t * 300) % 60); x.beginPath(); x.moveTo(p.x - 90 - l, y); x.lineTo(p.x - 84, y); x.stroke(); }
    x.save(); x.translate(p.x + (now < GO ? 14 : 14 * (1 - clamp((now - GO) * 3))), p.y); x.rotate(p.a);
    cart(x, t, (p.x / 14.5) % 6.283, CARTS[0], { frame: k(parts[0].at), wheels: k(parts[1].at), body: k(parts[2].at), lamp: k(parts[3].at), paint: k(parts[4].at), flag: k(parts[5].at), seat: k(SEAT), who: DRIVERS[0], copilot: true, up: now > SEAT + 0.4 && !ride ? 0.6 + Math.sin(t * 12) * 0.2 : up });
    x.restore();
    hoop(true);

    // the name of each part as it lands
    const n = parts.filter((q) => now > q.at + 0.36).length;
    if (n > landed && now < GO) { landed = n; jolt = 0.7; paper.burst((75 - camX) * s, (-28 - camY) * s, n === parts.length ? 40 : 11, h * 0.34); }
    parts.forEach((q, i) => {
      const a = now - q.at; if (a < 0 || now > GO + 0.5) return;
      const last = i === parts.length - 1, fade = 1 - clamp((now - GO) * 3), px = wide ? 226 + (i % 2) * 150 : 60 + (i % 2) * 112, py = wide ? -122 + Math.floor(i / 2) * 46 : -320 + Math.floor(i / 2) * 50;
      x.globalAlpha = fade; plate(x, q.name, last && wide ? px : px, py, wide ? 25 : 23, last ? C.yellow : C.white, C.ink, spring(clamp(a * 3))); x.globalAlpha = 1;
    });
    x.restore();

    if (done && !won) { won = true; for (let i = 0; i < 7; i++) paper.burst(w * (0.08 + i * 0.14), h * 0.42, 26, h * 0.85); }
    paper.draw(x, dt, h * 0.011, h * 0.9);
    // the score at the finish
    const over = now - GO - CROSS;
    if (over > 0.25) {
      const z = spring(clamp((over - 0.25) * 2.6)), f = wide ? h * 0.135 : w * 0.15, cx = wide ? w * 0.27 : w * 0.5, cy = wide ? h * 0.33 : h * 0.29;
      x.save(); x.translate(cx, cy); x.scale(z, z); x.rotate(-0.03);
      text(x, Math.round(ease((over - 0.3) / 2.4) * 412).toLocaleString("en-US"), 0, 0, f * 1.35, C.white); text(x, "friends on day one", 0, f * 0.95, f * 0.46, C.yellow); x.restore();
    }
  };
}

export function DerbyHero() {
  return (
    <Scene
      start={start}
      still={14.4}
      label="Six parts drop onto a start ramp and snap into a soapbox derby cart: login, relays, profiles, uploads, themes, and your idea. The driver and a robot named Dork ride down the hill, jump over a pile of setup work, loop the loop, and cross a finish line marked Live into a crowd of cheering friends."
      className="h-[500px] sm:h-[max(430px,calc(100svh-330px))] sm:max-h-[720px]"
    />
  );
}

