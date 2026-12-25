import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { badge, density, fitText, pill, person, server, SKINS } from "./cast";

/* Somebody carries a growing tower of monthly bills, until a small server kicks the whole stack away. */

const LOOP = 12;
// Made-up bills. The page lists real prices under the drawing.
const bills: Array<[string, number, string]> = [
  ["App hosting", 20, C.white], ["A second seat", 20, C.cyan], ["Visitor stats", 19, C.white], ["Crash reports", 26, C.pink],
  ["Extra traffic", 14, C.white], ["A third seat", 20, C.cyan], ["More deploys", 10, C.white], ["Another project", 25, C.pink], ["Surprise fees", 31, C.white],
];
const drops = bills.map((_, i) => 0.7 + i * 0.52 - i * i * 0.012);
const KICK = 6.3;

const APPS: Array<[string, string]> = [["Pizza Vote", C.pink], ["Plant Pal", C.lime], ["Lift Log", C.cyan], ["Band Site", C.violet], ["Quiz Night", C.green], ["Tip Jar", C.blue], ["Pixel Pets", C.pink], ["Star Map", C.cyan]];

function start() {
  const paper = confetti(31), r = dice(12);
  const throwAt = bills.map(() => ({ vx: 0.15 + r() * 0.5, vy: -0.8 - r() * 0.6, spin: (r() - 0.3) * 9 }));
  let party = -1;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, k = density(x), wide = w > h * 1.05;
    x.clearRect(0, 0, w, h);
    const ground = h * 0.93, cx = w * (wide ? 0.62 : 0.56), ps = h * 0.32;
    circle(x, cx, h * 0.5, Math.min(w * (wide ? 0.375 : 0.42), h * 0.46), "#ffdf6b");
    box(x, w * 0.03, ground, w * 0.94, h * 0.035, h * 0.018, C.ink);

    const count = drops.filter((d) => now >= d + 0.28).length, gone = now - KICK, free = gone > 0;
    const heavy = free ? 0 : count / bills.length, sway = Math.sin(t * 2.6) * heavy * 0.035;
    const bw = Math.min(w * 0.62, h * 0.74), bh = h * 0.06, hands = ground - ps * (0.96 - heavy * 0.13);

    // the person under the load
    const last = drops.filter((d) => now >= d + 0.28).pop() ?? -9, thump = free ? 0 : Math.max(0, 1 - (now - last - 0.28) * 5) * 0.06;
    const jump = free && gone > 0.5 ? Math.abs(Math.sin((now - KICK) * 5.2)) * ps * 0.2 : 0;
    x.save();
    x.translate(cx, ground - jump);
    x.scale(1 + heavy * 0.09 + thump, 1 - heavy * 0.12 - thump);
    person(x, Math.sin(t * 19) * heavy * ps * 0.012, 0, ps, { shirt: C.violet, skin: SKINS[1], hair: "#7a3f10", arms: 1, face: free ? "joy" : count > 3 ? "worried" : "smile", pants: C.ink });
    x.restore();
    if (!free && count > 4) for (let i = 0; i < 3; i++) { const p = (t * 1.1 + i / 3) % 1; circle(x, cx + (i - 1) * ps * 0.42, ground - ps * 0.85 - p * ps * 0.2, ps * 0.03 * (1 - p), C.blue); }

    // the tower
    bills.forEach(([name, price, color], i) => {
      const age = now - drops[i];
      if (age < 0) return;
      const land = clamp(age / 0.28), rest = hands - bh * (i + 1) * 1.04;
      let shrink = 1;
      let px = cx + sway * h * i * 0.32 + Math.sin(i * 7.3) * w * 0.012, py = rest - (1 - land * land) * h * 0.9, a = sway * 0.8 + Math.sin(i * 3.1) * 0.012;
      if (free) {
        const v = throwAt[i], g = Math.max(0, gone);
        px += v.vx * g * w * 0.95;
        py += v.vy * g * h * 0.8 + g * g * h * 1.1;
        a += v.spin * g;
        shrink = 1 - clamp((g - 0.15) / 0.75);
        if (!shrink) return;
      }
      x.save();
      x.translate(px, py + bh / 2);
      x.rotate(a);
      x.scale(shrink, shrink);
      box(x, -bw / 2, -bh * 0.47, bw, bh * 0.94, bh * 0.2, C.ink);
      box(x, -bw / 2 + 2 * k, -bh * 0.47 + 2 * k, bw - 4 * k, bh * 0.94 - 4 * k, bh * 0.16, color);
      const f = Math.min(bh * 0.58, 21 * k);
      text(x, name, -bw / 2 + bh * 0.45, bh * 0.03, f, C.ink, "left", 700);
      text(x, `$${price}`, bw / 2 - bh * 0.45, bh * 0.03, f, C.ink, "right");
      x.restore();
    });

    // the running total
    const sum = bills.slice(0, count).reduce((a, b) => a + b[1], 0);
    const total = free ? Math.round(sum + (6 - sum) * ease((gone - 0.15) / 0.9)) : sum;
    const f = wide ? h * 0.12 : h * 0.105, dx = w * (wide ? 0.15 : 0.2), dy = h * (wide ? 0.15 : 0.075), grow = free ? 1 + 0.16 * spring(clamp((gone - 0.8) * 3)) : 1 + thump;
    x.save();
    x.translate(dx, dy);
    x.scale(grow, grow);
    text(x, `$${total}`, 0, 0, f, C.ink);
    text(x, "a month", 0, f * 0.72, Math.max(16 * k, f * 0.27), C.ink, "center", 700);
    x.restore();

    // the server to the rescue
    if (now > KICK - 0.75) {
      const p = clamp((now - KICK + 0.75) / 0.75), back = clamp((gone - 0.1) / 0.5), s = h * (wide ? 0.2 : 0.165);
      const homeX = w * (wide ? 0.27 : 0.18), hitX = cx - bw * 0.42;
      const px = gone < 0.1 ? -s + (hitX + s) * p : hitX + (homeX - hitX) * ease(back);
      const top = hands - bh * 4, py = gone < 0.1 ? ground + (top - ground) * Math.sin((p * Math.PI) / 2) : top + (ground - top) * back * back;
      const celebrate = gone > 0.7 ? Math.abs(Math.sin(gone * 5.2 + 1)) * s * 0.22 : 0;
      x.save();
      x.translate(px, py - celebrate);
      x.rotate(gone < 0.1 ? p * 0.5 : (1 - back) * 0.5 - (1 - back) * back * 3);
      server(x, 0, 0, s, t, { look: 1, squash: back >= 1 ? Math.max(0, 1 - (gone - 0.6) * 4) * 0.8 : 0 });
      x.restore();
      if (gone > 0 && gone < 0.28) { const z = 1 - gone / 0.28; x.save(); x.translate(hitX + s * 0.6, top - s * 0.5); x.rotate(0.3); x.fillStyle = C.white; for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(-s * 0.1, 0); x.lineTo(0, -s * (0.6 + z * 0.4)); x.lineTo(s * 0.1, 0); x.fill(); } x.restore(); }
    }
    if (free && party !== Math.floor(t / LOOP)) { party = Math.floor(t / LOOP); for (let i = 0; i < 4; i++) paper.burst(cx + (i - 1.5) * bw * 0.22, h * 0.45, 26, h * 0.75); }

    // the apps move in
    if (gone > 1.5) APPS.forEach(([name, color], i) => {
      const a = clamp((gone - 1.5 - i * 0.13) / 0.35);
      if (a <= 0) return;
      const angle = Math.PI * (1.08 + (i / (APPS.length - 1)) * 0.84), rx = wide ? Math.min(w * 0.3, h * 0.43) : w * 0.4, ry = h * (wide ? 0.4 : 0.3), bob = Math.sin(t * 2.4 + i) * h * 0.012;
      badge(x, undefined, name, (wide ? cx : w * 0.5) + Math.cos(angle) * rx, h * (wide ? 0.53 : 0.47) + Math.sin(angle) * ry + bob, h * (wide ? 0.056 : 0.044) * spring(a), color);
    });

    // what's left to pay
    if (gone > 1.1) {
      const z = spring(clamp((gone - 1.1) / 0.4)), y = ground - ps * 1.42 - jump * 0.6;
      x.save();
      x.translate(cx, y);
      x.rotate(Math.sin(t * 3) * 0.04);
      x.scale(z, z);
      const cw = bw * 0.72, ch = h * 0.12;
      box(x, -cw / 2, -ch / 2, cw, ch, ch * 0.24, C.ink);
      box(x, -cw / 2 + 3 * k, -ch / 2 + 3 * k, cw - 6 * k, ch - 6 * k, ch * 0.2, C.green);
      fitText(x, "One small server, $6", 0, ch * 0.03, ch * 0.4, cw * 0.88, C.ink);
      x.restore();
      if (gone > 2.8) pill(x, "All the apps you want", wide ? cx : w * 0.5, h * (wide ? 0.33 : 0.35), Math.max(15 * k, h * 0.044) * spring(clamp((gone - 2.8) / 0.35)), C.ink, C.white);
    }
    paper.draw(x, dt, h * 0.012, h * 0.9);
  };
}

export function BillStack() {
  return <Scene start={start} still={10.4} label="Monthly bills for hosting, seats, traffic, and crash reports pile up in somebody's arms. A small server kicks the stack away, and one $6 bill is left." className="aspect-[4/5] sm:aspect-[6/5]" />;
}
