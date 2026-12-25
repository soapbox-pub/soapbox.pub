import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { person, type Person } from "@/components/ditto/cast";
import { density, fitText, line, picture as load } from "@/components/npanel/cast";
import { during, HANDS } from "./cast";

/* The true story of Inkwell: a writing app built on a phone while a car got new tires. */

const DEREK: Person = { skin: "#f3c9a5", top: C.violet, legs: C.ink, hair: "#6b4326", hat: "cap" };
/** When each new tire goes on. A quarter of the app arrives with each. */
const tires = [2.9, 4.4, 5.9, 7.4];
const DONE = 8.3, LOWER = 8.6, DRIVE = 11, LOOP = 14;

function start() {
  const paper = confetti(61), app = load("/assets/shakespeare/inkwell-phone.webp");
  let round = -1, party = false;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, k = density(x), wide = w > 900 * k;
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); party = false; }
    x.clearRect(0, 0, w, h);
    // On a phone, the shop goes under the screen being built.
    const tall = wide && h > 640 * k, u = wide ? h * (tall ? 0.62 : 1) : h * 0.62, floor = h * 0.9, fitted = tires.filter((a) => now >= a).length;
    x.fillStyle = C.ink; x.fillRect(0, floor, w, h - floor + 2);

    // garage wall
    const gw = wide ? Math.min(w * 0.42, h * 1.12, 600 * k) : Math.min(w * 0.62, u * 0.95), gl = wide ? Math.max(w * 0.04, w / 2 - 640 * k) : w > 600 * k ? w * 0.08 : -w * 0.06, gt = floor - u * (wide ? 0.72 : 0.56);
    box(x, gl, gt, gw, floor - gt, u * 0.03, C.cyan);
    x.fillStyle = C.white; for (let i = 0; i < 8; i += 2) x.fillRect(gl + (i * gw) / 8, gt, gw / 8, u * 0.075);
    x.fillStyle = C.pink; for (let i = 1; i < 8; i += 2) x.fillRect(gl + (i * gw) / 8, gt, gw / 8, u * 0.075);
    if (wide) { const cx = gl + gw * 0.86, cy = gt + u * 0.18, r = u * 0.062, a = now < DONE ? now / DONE : 1; circle(x, cx, cy, r * 1.18, C.ink); circle(x, cx, cy, r, C.white); line(x, [[cx, cy], [cx + Math.sin(a * 6.28) * r * 0.75, cy - Math.cos(a * 6.28) * r * 0.75]], r * 0.13, C.ink); line(x, [[cx, cy], [cx + Math.sin(0.6 + a * 0.5) * r * 0.5, cy - Math.cos(0.6 + a * 0.5) * r * 0.5]], r * 0.17, C.pink); }

    // the lift and the car
    const up = u * (tall ? 0.13 : 0.17) * (1 - during(now, LOWER, LOWER + 0.9)), off = now > DRIVE ? ((now - DRIVE) / 1.6) ** 2 * w * 1.25 : 0;
    const cl = gw * (tall ? 0.62 : 0.7), cx = gl + gw * 0.46 + off, r = cl * 0.115, bump = now > DRIVE ? Math.sin(t * 40) * u * 0.004 : 0, base = floor - up - r * 0.95 + bump;
    if (now < DRIVE) { const px = gl + gw * 0.46; box(x, px - cl * 0.06, floor - up - r * 0.5, cl * 0.12, up + r * 0.5, 0, C.white); box(x, px - cl * 0.24, floor - up - r * 0.72, cl * 0.48, u * 0.03, u * 0.012, C.ink); }
    const wheel = (px: number, py: number, s: number, turn: number) => { circle(x, px, py, s, C.ink); circle(x, px, py, s * 0.56, C.white); for (let i = 0; i < 5; i++) circle(x, px + Math.cos(turn + i * 1.257) * s * 0.34, py + Math.sin(turn + i * 1.257) * s * 0.34, s * 0.1, C.ink); };
    const spots = [[0.29, 0], [-0.29, 0]], roll = now > DRIVE ? off / r : 0;
    // body
    x.fillStyle = C.yellow; x.beginPath();
    x.moveTo(cx - cl * 0.5, base); x.lineTo(cx - cl * 0.5, base - cl * 0.15); x.quadraticCurveTo(cx - cl * 0.49, base - cl * 0.21, cx - cl * 0.38, base - cl * 0.22); x.lineTo(cx - cl * 0.24, base - cl * 0.39); x.quadraticCurveTo(cx - cl * 0.21, base - cl * 0.42, cx - cl * 0.15, base - cl * 0.42); x.lineTo(cx + cl * 0.1, base - cl * 0.42); x.quadraticCurveTo(cx + cl * 0.16, base - cl * 0.42, cx + cl * 0.21, base - cl * 0.36); x.lineTo(cx + cl * 0.31, base - cl * 0.23); x.quadraticCurveTo(cx + cl * 0.5, base - cl * 0.21, cx + cl * 0.52, base - cl * 0.1); x.lineTo(cx + cl * 0.52, base); x.fill();
    x.fillStyle = "#cfeeff"; x.beginPath(); x.moveTo(cx - cl * 0.27, base - cl * 0.23); x.lineTo(cx - cl * 0.18, base - cl * 0.36); x.lineTo(cx - cl * 0.03, base - cl * 0.36); x.lineTo(cx - cl * 0.03, base - cl * 0.23); x.fill();
    x.beginPath(); x.moveTo(cx + cl * 0.01, base - cl * 0.23); x.lineTo(cx + cl * 0.01, base - cl * 0.36); x.lineTo(cx + cl * 0.11, base - cl * 0.36); x.lineTo(cx + cl * 0.21, base - cl * 0.23); x.fill();
    circle(x, cx + cl * 0.48, base - cl * 0.12, cl * 0.035, C.white); box(x, cx - cl * 0.52, base - cl * 0.03, cl * 1.06, cl * 0.05, cl * 0.02, C.ink);
    spots.forEach(([a], i) => {
      const bx = cx + a * cl; circle(x, bx, base, r * 1.16, "#c98f00"); circle(x, bx, base, r * 0.34, C.white);
      if (now >= tires[i + 2]) wheel(bx, base, r, roll);
      else if (now >= tires[i]) { circle(x, bx, base, r, C.ink); circle(x, bx, base, r * 0.5, "#a99bc9"); }
    });
    if (now > DRIVE - 0.2) { const s2 = cl * 0.055; x.save(); x.translate(cx + cl * 0.09, base - cl * 0.29); circle(x, 0, 0, s2, DEREK.skin); x.fillStyle = C.pink; x.beginPath(); x.arc(0, -s2 * 0.1, s2 * 1.06, Math.PI, 0); x.fill(); box(x, 0, -s2 * 0.35, s2 * 1.6, s2 * 0.3, s2 * 0.1, C.pink); circle(x, s2 * 0.4, s2 * 0.15, s2 * 0.13, C.ink); x.restore(); for (let i = 0; i < 6; i++) { const q = (t * 2 + i / 6) % 1; circle(x, cx - cl * 0.55 - q * cl * 0.4, floor - r * 0.4 - q * r, r * 0.5 * (1 - q), C.white); } }
    // tires roll in along the floor, then hop on
    tires.forEach((on, i) => {
      const f = clamp((now - on + 1.15) / 0.8), g = clamp((now - on + 0.35) / 0.35);
      if (f <= 0 || now >= on) return;
      const tx = cx + spots[i % 2][0] * cl, from = gl - gw * 0.2 - r, px = from + (tx - from) * ease(f), py = floor - r + (base - floor + r) * g - Math.sin(g * Math.PI) * u * 0.06;
      wheel(px, py, r, px / r);
    });
    const stack = tires.length - fitted;
    // the mechanic
    if (now < DRIVE - 0.3) {
      const busy = tires.some((a) => now > a - 0.3 && now < a + 0.45), side = fitted % 2 && busy ? 1 : tires.filter((a) => now > a - 0.5).length % 2 ? 1 : -1;
      const mx = cx + side * cl * 0.29 - r * 1.75, s = u * 0.095;
      person(x, mx, floor, s, HANDS[0], { left: 0.1, right: busy ? 0.55 + Math.sin(t * 30) * 0.12 : now > DONE ? 0.95 : 0.3, joy: 1 });
      if (busy) for (let q = 0; q < 5; q++) { const b = q * 1.26 + Math.floor(t * 12); line(x, [[cx + side * cl * 0.29 + Math.cos(b) * r * 1.3, base + Math.sin(b) * r * 1.3], [cx + side * cl * 0.29 + Math.cos(b) * r * 1.65, base + Math.sin(b) * r * 1.65]], r * 0.12, C.white); }
    }
    if (wide) for (let i = 0; i < 4; i++) if (now < tires[3 - i] - 1.15 || i < stack - 1) { /* spare tires wait by the door */ box(x, gl + gw * 0.015, floor - r * 0.56 * (i + 1), r * 1.7, r * 0.5, r * 0.22, C.ink); box(x, gl + gw * 0.015 + r * 0.3, floor - r * 0.56 * (i + 1) + r * 0.2, r * 1.1, r * 0.09, r * 0.04, "#4a3566"); }

    // the phone, as tall as the shop
    const ph = wide ? h * 0.94 : h * 0.54, pw = ph * 0.52, pl = wide ? Math.min(w * 0.93, w / 2 + 600 * k) - pw : (w - pw) * 0.5, pt = wide ? h * 0.02 : h * 0.012, rim = pw * 0.045, joy = now > DONE ? Math.sin(clamp((now - DONE) / 0.5) * Math.PI) * 0.05 : 0;
    x.save(); x.translate(pl + pw / 2, pt + ph / 2); x.rotate(joy); x.translate(-pl - pw / 2, -pt - ph / 2);
    box(x, pl, pt, pw, ph, pw * 0.14, C.ink);
    const sl = pl + rim, st = pt + rim, sw = pw - rim * 2, sh = ph - rim * 2;
    x.save(); x.beginPath(); x.roundRect(sl, st, sw, sh, pw * 0.1); x.clip();
    x.fillStyle = C.white; x.fillRect(sl, st, sw, sh);
    if (app.complete && app.naturalWidth) {
      // Crop to the phone's shape, then slide in one quarter with each tire.
      const iw = app.naturalWidth, ih = Math.min(app.naturalHeight, (iw * sh) / sw);
      for (let i = 0; i < 4; i++) {
        const z = now >= tires[i] - 0.1 ? spring(clamp((now - tires[i] + 0.1) / 0.5)) : 0;
        if (z > 0) x.drawImage(app, 0, (ih * i) / 4, iw, ih / 4, sl + (i % 2 ? 1 : -1) * (1 - z) * sw, st + (sh * i) / 4, sw, sh / 4 + 1);
      }
    }
    if (!fitted && now > 0.4) {
      const f = sw * 0.1, bw = sw * 0.84, z = spring(clamp((now - 0.4) / 0.35));
      x.save(); x.translate(sl + sw / 2, st + sh * 0.3); x.scale(z, z); box(x, -bw / 2, -f * 2.3, bw, f * 4.6, f * 0.9, C.violet);
      ["“A simple", "writing app.”"].forEach((s, i) => text(x, s, 0, (i - 0.5) * f * 1.45, f * 1.12, C.white)); x.restore();
      for (let i = 0; i < 3; i++) circle(x, sl + sw * (0.38 + i * 0.12), st + sh * 0.55 - Math.max(0, Math.sin(t * 7 - i * 0.8)) * f * 0.5, f * 0.32, C.pink);
    }
    x.restore();
    if (now > DONE) { const z = spring(clamp((now - DONE) / 0.35)), f = pw * 0.12; x.save(); x.translate(pl + pw / 2, pt + ph * 0.86); x.scale(z, z); x.rotate(-0.05); box(x, -pw * 0.46, -f, pw * 0.92, f * 2, f, C.green); text(x, "Published!", 0, f * 0.08, f * 1.12, C.ink); x.restore(); }
    x.restore();

    // the waiting room: a chair, a plant, and Derek with a phone
    const dx = wide ? (gl + gw + pl) / 2 : w * 0.8, s = tall ? h * 0.095 : u * (wide ? 0.125 : 0.115), stand = now > DONE, gone = now > DRIVE - 0.2;
    if (wide) {
      box(x, dx - s * 2.1, floor - s * 0.72, s * 0.62, s * 0.72, s * 0.1, C.pink);
      for (const a of [-0.6, 0, 0.6]) { x.save(); x.translate(dx - s * 1.79, floor - s * 0.7); x.rotate(a + Math.sin(t * 1.6) * 0.03); x.fillStyle = "#12813d"; x.beginPath(); x.ellipse(0, -s * 0.72, s * 0.2, s * 0.75, 0, 0, 7); x.fill(); x.restore(); }
    }
    box(x, dx - s * 0.62, floor - s * 1.75, s * 0.24, s * 1.75, s * 0.08, C.blue); box(x, dx - s * 0.62, floor - s * 0.86, s * 1.35, s * 0.26, s * 0.1, C.blue); for (const m of [-0.52, 0.62]) line(x, [[dx + m * s, floor - s * 0.7], [dx + m * s, floor - s * 0.06]], s * 0.12, C.blue);
    if (!gone) {
      if (stand) person(x, dx + s * 0.2, floor - Math.abs(Math.sin(t * 7)) * s * 0.3, s, DEREK, { left: 0.95, right: 0.95, joy: 1 });
      else {
        // seated: legs forward
        line(x, [[dx + s * 0.02, floor - s * 0.98], [dx + s * 0.72, floor - s * 0.96], [dx + s * 0.76, floor - s * 0.12 - Math.max(0, Math.sin(t * 5)) * s * 0.1]], s * 0.23, DEREK.legs);
        x.save(); x.beginPath(); x.rect(dx - s * 2, 0, s * 4, floor - s * 0.86); x.clip(); person(x, dx + s * 0.02, floor - s * 0.08, s, DEREK, { left: 0.3, right: 0.42, joy: 1 }); x.restore();
        box(x, dx + s * 0.62, floor - s * 1.92, s * 0.26, s * 0.46, s * 0.06, C.ink); box(x, dx + s * 0.66, floor - s * 1.88, s * 0.18, s * 0.38, s * 0.03, C.yellow);
      }
    }
    // the bill
    const cost = clamp((now - 0.8) / (DONE - 0.8)) * 3, f = tall ? h * 0.09 : wide ? h * 0.115 : h * 0.06, cy = tall ? h * 0.5 : wide ? h * 0.3 : h * 0.6;
    if (!wide) { box(x, w - w * 0.33 - 12 * k, h * 0.545 + h * 0.01, w * 0.33, h * 0.125, h * 0.03, C.white); text(x, `$${cost.toFixed(2)}`, w - w * 0.165 - 12 * k, h * 0.602, f * 0.9, C.ink); text(x, "spent on AI", w - w * 0.165 - 12 * k, h * 0.648, 13.5 * k, C.ink, "center", 700); }
    else { const bw = Math.min((pl - gl - gw) * 0.9, h * 0.46), bump2 = now > DONE && now < DONE + 0.4 ? 1.12 : 1; x.save(); x.translate(dx, cy); x.scale(bump2, bump2); box(x, -bw / 2, -f * 1.05, bw, f * 2.3, f * 0.4, C.white); fitText(x, `$${cost.toFixed(2)}`, 0, -f * 0.18, f * 1.1, bw * 0.86, C.ink); text(x, "spent on AI", 0, f * 0.72, f * 0.34, C.ink, "center", 700); x.restore(); }

    if (now > DONE && !party) { party = true; for (let i = 0; i < 4; i++) paper.burst(pl + pw * (0.1 + i * 0.27), pt + ph * 0.25, 18, h * 0.5); }
    paper.draw(x, dt, h * 0.011, h * 0.75);
  };
}

export function TireShop() {
  return <Scene start={start} still={8.95} label="A true story. Derek sits in a tire shop and asks a phone for a simple writing app. As each new tire goes on the car, another part of the app appears. When the car is ready, the app is published, and the AI has cost three dollars." className="h-[620px] sm:h-[560px] xl:h-[680px]" />;
}
