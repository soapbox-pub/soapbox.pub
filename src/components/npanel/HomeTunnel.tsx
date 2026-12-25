import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { density, fitText, line, person, pill, server, SKINS } from "./cast";

/* A laptop on a bed runs a shop. The tunnel brings orders in and sends pages out. */

const LOOP = 11, OPEN = 2.1, WIN = 7.6;
const COMMAND = "npanel tunnel";

function start() {
  const paper = confetti(44), r0 = dice(9);
  const stars = Array.from({ length: 22 }, () => [r0(), r0(), r0()]);
  let party = -1;
  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, k = density(x), wide = w > h * 1.05;
    x.clearRect(0, 0, w, h);
    const floor = h * 0.62, open = ease((now - OPEN) / 0.9), on = now > OPEN + 0.9;
    // night sky and hill
    box(x, 0, 0, w, h, h * 0.05, C.blue);
    x.save();
    x.beginPath(); x.roundRect(0, 0, w, h, h * 0.05); x.clip();
    circle(x, w * 0.52, h * 0.16, h * 0.07, C.yellow);
    circle(x, w * 0.545, h * 0.145, h * 0.06, C.blue);
    stars.forEach(([a, b, c], i) => circle(x, a * w, b * h * 0.4, (1.2 + c * 1.8) * k * (0.6 + 0.4 * Math.sin(t * 2 + i * 2)), C.white));
    x.fillStyle = C.ink;
    x.fillRect(0, floor, w, h);
    x.fillStyle = "#23c258";
    x.fillRect(0, floor, w, h * 0.03);

    // home
    const hl = w * 0.05, hw = w * (wide ? 0.38 : 0.44), ht = floor - h * 0.4;
    x.fillStyle = C.pink;
    x.beginPath(); x.moveTo(hl - w * 0.03, ht); x.lineTo(hl + hw / 2, ht - h * 0.17); x.lineTo(hl + hw + w * 0.03, ht); x.fill();
    box(x, hl, ht - 1, hw, floor - ht + 1, h * 0.012, C.white);
    box(x, hl + hw * 0.05, ht + h * 0.03, hw * 0.9, floor - ht - h * 0.03, h * 0.012, "#ffe9a8");
    // desk, laptop, and somebody very comfortable
    const dy = floor - h * 0.11, sl = hl + hw * 0.36, sw = hw * 0.54, sh = h * 0.18;
    box(x, hl + hw * 0.3, dy, hw * 0.65, h * 0.02, h * 0.008, C.violet);
    for (const a of [0.35, 0.88]) x.fillRect(hl + hw * a, dy + h * 0.015, hw * 0.03, h * 0.1);
    const joy = now > WIN;
    person(x, hl + hw * 0.18, floor - (joy ? Math.abs(Math.sin(t * 7)) * h * 0.03 : 0), h * 0.27, { shirt: C.green, skin: SKINS[4], hair: "#7a3f10", arms: joy ? 1 : 0.2, face: joy ? "joy" : "smile" });
    box(x, sl, dy - sh, sw, sh - h * 0.008, h * 0.014, C.ink);
    box(x, sl - sw * 0.05, dy - h * 0.014, sw * 1.1, h * 0.016, h * 0.006, "#8f96a5");
    const f = Math.min(sw * 0.115, 19 * k);
    if (!on) fitText(x, `$ ${COMMAND.slice(0, Math.floor(clamp((now - 0.4) / 1.3) * COMMAND.length))}${Math.floor(t * 3) % 2 ? "_" : ""}`, sl + sw * 0.07, dy - sh * 0.55, f, sw * 0.88, C.green, "left", 700);
    else { fitText(x, "Orders", sl + sw / 2, dy - sh * 0.77, f, sw * 0.8, C.white); text(x, String(Math.min(48, Math.floor(clamp((now - OPEN - 1.7) / (WIN - OPEN - 1.7)) * 48))), sl + sw / 2, dy - sh * 0.36, sh * 0.44, C.yellow); }

    // your server, with the shop sign
    const vx = w * (wide ? 0.76 : 0.78), vs = h * 0.17;
    server(x, vx, floor, vs, t, { look: -1, squash: now > OPEN + 0.85 && now < OPEN + 1.1 ? 0.6 : 0 });
    const signY = floor - vs * 1.5;
    if (on) { const z = spring(clamp((now - OPEN - 0.9) / 0.35)); pill(x, "shop.example.com", wide ? vx : w * 0.75, signY, Math.max(14 * k, h * 0.04) * z, C.yellow, C.ink); }
    else pill(x, "Your server", vx, signY, Math.max(15 * k, h * 0.036), C.white, C.ink);
    // customers around it
    for (let i = 0; i < 5; i++) { const a = clamp((now - OPEN - 1.3 - i * 0.6) / 0.4); if (a <= 0) continue; const px = vx + (wide ? w * 0.075 : w * 0.05) * (i - 2) + (i < 2 ? -1 : 1) * vs * 0.55, hop = Math.abs(Math.sin(t * 5 + i)) * h * 0.012; if (px > w - 14 * k || px < hl + hw + w * 0.05) continue; person(x, px, floor + h * 0.03 - hop + (1 - ease(a)) * h * 0.02, h * 0.15 * ease(a), { shirt: [C.cyan, C.pink, C.violet, C.yellow, C.white][i], skin: SKINS[i], arms: now > WIN ? 1 : 0.1, pants: C.violet }); }

    // the tunnel underground
    const ax = sl + sw / 2, ty = h * 0.83, r = h * 0.055, path = [[ax, dy], [ax, ty], [vx, ty], [vx, floor]];
    const lens = [ty - dy, vx - ax, ty - floor], total = lens.reduce((a, b) => a + b, 0);
    const point = (d: number) => { let left = d; for (let i = 0; i < 3; i++) { if (left <= lens[i] || i === 2) { const q = clamp(left / lens[i]); return [path[i][0] + (path[i + 1][0] - path[i][0]) * q, path[i][1] + (path[i + 1][1] - path[i][1]) * q]; } left -= lens[i]; } return path[3]; };
    if (open > 0) {
      const pts = Array.from({ length: 60 }, (_, i) => point((i / 59) * total * open));
      x.save();
      x.beginPath(); x.rect(0, floor + h * 0.03, w, h); x.rect(ax - r * 0.6, dy + h * 0.02, r * 1.2, h * 0.16); x.clip();
      line(x, pts, r * 1.5, C.white);
      line(x, pts, r * 1.05, C.cyan);
      if (on) for (let i = 0; i < 9; i++) {
        const p = ((now - OPEN) * 0.24 + i / 9) % 1, east = i % 2 === 0, [px, py] = point((east ? p : 1 - p) * total);
        if (east) box(x, px - r * 0.36, py - r * 0.36, r * 0.72, r * 0.72, r * 0.16, C.pink); else circle(x, px, py, r * 0.38, C.yellow);
      }
      x.restore();
      if (open < 1) { const [px, py] = point(total * open); circle(x, px, py, r * (0.8 + Math.sin(t * 40) * 0.15), C.yellow); }
    }
    if (on) {
      const g = Math.max(15 * k, h * 0.034), mx = (ax + vx) / 2;
      circle(x, mx - g * 6.4, h * 0.945, g * 0.42, C.yellow); text(x, "Orders in", mx - g * 5.6, h * 0.947, g, C.white, "left", 700);
      box(x, mx + g * 0.9, h * 0.945 - g * 0.4, g * 0.8, g * 0.8, g * 0.18, C.pink); text(x, "Pages out", mx + g * 2.1, h * 0.947, g, C.white, "left", 700);
    }
    if (joy && party !== Math.floor(t / LOOP)) { party = Math.floor(t / LOOP); for (let i = 0; i < 4; i++) paper.burst(w * (0.15 + i * 0.23), h * 0.35, 24, h * 0.7); }
    if (joy) { const z = spring(clamp((now - WIN) * 3)); pill(x, "Open for business", w * (wide ? 0.72 : 0.7), h * (wide ? 0.235 : 0.13), Math.max(16 * k, h * 0.052) * z, C.yellow, C.ink); }
    paper.draw(x, dt, h * 0.012, h * 0.8);
    x.restore();
  };
}

export function HomeTunnel() {
  return <Scene start={start} still={8.6} label="Somebody at home types one command. A tunnel opens from their laptop to their server, and orders for an online shop start to pour in." className="aspect-square sm:aspect-[7/6]" />;
}
