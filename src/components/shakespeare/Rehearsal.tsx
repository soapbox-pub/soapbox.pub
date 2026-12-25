import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, spring, text } from "@/components/scene/draw";
import { person } from "@/components/ditto/cast";
import { density, fitText, line } from "@/components/npanel/cast";
import { during, HANDS, mask, picture, PLANK, type Kind } from "./cast";

/* Comedy jumps on each button of a new app. One gives way, the crew repairs the button, and the show is ready. */

type X = CanvasRenderingContext2D;
const buttons: Array<[string, Kind, string]> = [["Sign up", "club", C.yellow], ["Save", "garden", C.cyan], ["Play", "game", C.white], ["Share", "map", C.yellow], ["Order", "shop", C.cyan]];
const BAD = 2, SNAP = 3.0, FIXED = 6.0;
/** When Comedy lands on each button. The broken one takes a second try. */
const lands = [1.2, 2.1, 7.1, 8.0, 8.9];
const DONE = 9.5, LOOP = 14;

function legs(x: X, cx: number, foot: number, r: number, tuck: number, step: number) {
  for (const m of [-1, 1]) {
    const fx = cx + m * r * (0.34 + tuck * 0.25), lift = tuck * r * 0.45 + Math.max(0, Math.sin(step + (m > 0 ? Math.PI : 0))) * r * 0.25;
    line(x, [[cx + m * r * 0.3, foot - r * 0.85], [fx, foot - r * 0.12 - lift]], r * 0.17, C.ink);
    box(x, fx - r * 0.18, foot - r * 0.22 - lift, r * 0.42, r * 0.22, r * 0.1, "#f55123");
  }
}

function start() {
  const paper = confetti(29);
  let round = -1, party = false;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, k = density(x), wide = w > 900 * k, side = w >= 1200 * k && h > 640 * k;
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); party = false; }
    x.clearRect(0, 0, w, h);
    const span = side ? Math.min(w * 0.7, 1040 * k) : wide ? Math.min(w * 0.7, h * 1.75) : w * 0.96, l = side ? w / 2 - span * 0.42 : (w - span) / 2, floor = h * 0.86, gap = span / 5;
    const r = Math.min(gap * 0.3, h * 0.085), at = (i: number) => l + gap * (i + 0.5), top = floor - r * 1.75;
    const broken = now > SNAP && now < FIXED, working = lands.filter((a) => now >= a).length, won = now > DONE;

    // the screen behind the buttons shows what the last one did
    // Beside the heading on a big screen, and in the middle on a small one.
    const sh = side ? 330 * k : h * (wide ? 0.5 : 0.44), sw = side ? Math.min(w * 0.45, 620 * k) : Math.min(span * 0.94, sh * (wide ? 2.1 : 1.6)), sl = side ? w / 2 + Math.min(640 * k, w / 2 - 32 * k) - sw - 10 * k : (w - sw) / 2, mid = sl + sw / 2, st = side ? 14 * k : h * 0.035, rim = Math.max(6 * k, h * 0.014);
    for (const m of [0.12, 0.88]) { x.fillStyle = PLANK; x.fillRect(sl + sw * m - rim / 2, st + sh, rim, floor - st - sh); }
    box(x, sl - rim, st - rim, sw + rim * 2, sh + rim * 2, rim * 3.4, C.white);
    x.save();
    x.beginPath(); x.roundRect(sl, st, sw, sh, rim * 2.4); x.clip();
    const big = Math.min(sh * 0.24, sw * 0.13);
    if (broken) {
      const mend = clamp((now - 4.1) / (FIXED - 4.2));
      x.fillStyle = mend > 0 ? C.amber : Math.floor(now * 3) % 2 ? C.yellow : "#ffe07a"; x.fillRect(sl, st, sw, sh);
      text(x, mend > 0 ? "Fixing Play" : "Play is stuck!", mid, st + sh * 0.4, big, C.ink);
      box(x, sl + sw * 0.18, st + sh * 0.63, sw * 0.64, sh * 0.12, sh * 0.06, C.white);
      box(x, sl + sw * 0.18, st + sh * 0.63, Math.max(sh * 0.12, sw * 0.64 * mend), sh * 0.12, sh * 0.06, C.ink);
    } else if (won) {
      x.fillStyle = C.green; x.fillRect(sl, st, sw, sh);
      const z = spring(clamp((now - DONE) / 0.45));
      fitText(x, "Ready for opening night", mid, st + sh * 0.4, big * 1.1 * z, sw * 0.88, C.ink);
      text(x, "5 of 5 buttons work", mid, st + sh * 0.68, big * 0.62 * z, C.ink, "center", 700);
    } else if (working) {
      const i = now > SNAP - 0.9 && now < SNAP ? 1 : working - 1;
      x.translate(sl, st);
      picture(x, buttons[i][1], sw, sh, t, now - lands[i]);
    } else {
      x.fillStyle = C.blue; x.fillRect(sl, st, sw, sh);
      fitText(x, "Dress rehearsal", mid, st + sh * 0.42, big * 1.15, sw * 0.86, C.white);
      text(x, "Testing 5 buttons", mid, st + sh * 0.69, big * 0.6, C.white, "center", 700);
    }
    x.restore();
    // Comedy takes a picture after each try, to check how the page looks
    const flash = [...lands, DONE + 0.3].map((a) => now - a - 0.45).find((a) => a > 0 && a < 0.16);
    if (flash !== undefined) { x.save(); x.globalAlpha = 0.8 * (1 - flash / 0.16); box(x, sl, st, sw, sh, rim * 2.4, C.white); x.restore(); }

    // stage floor
    x.fillStyle = C.ink; x.fillRect(0, floor, w, h - floor + 2);
    x.fillStyle = "#3b2164"; for (let i = 0; i < 24; i++) x.fillRect((i * w) / 24, floor, Math.max(2, 1.5 * k), h - floor);

    // the big buttons
    const hop = (from: number, to: number) => clamp((now - from) / (to - from));
    buttons.forEach(([name, , color], i) => {
      const cx = at(i), ok = now >= lands[i], hit = now - lands[i], bad = i === BAD && broken;
      const push = i === BAD && now > SNAP && now < FIXED ? 1 : hit > 0 && hit < 0.5 ? Math.exp(-hit * 9) * Math.cos(hit * 24) : 0;
      box(x, cx - r * 1.12, floor - r * 1.05, r * 2.24, r * 1.05, r * 0.22, C.ink);
      const cap = i === BAD && now > FIXED && now < FIXED + 0.25 ? -0.5 : clamp(push, -0.4, 1);
      const cy = floor - r * 1.32 + cap * r * 0.42;
      if (bad) for (const m of [-1, 1]) line(x, Array.from({ length: 6 }, (_, q) => [cx + m * r * 0.55 + (q % 2 ? 1 : -1) * r * 0.14, floor - r * 1.05 - q * r * 0.11 * (1 + Math.sin(t * 14) * 0.2)]), r * 0.07, C.white);
      x.save(); x.translate(cx, cy); if (bad) x.rotate(0.32);
      box(x, -r * 0.98, -r * 0.42, r * 1.96, r * 0.76, r * 0.36, ok ? C.green : bad ? "#e8321f" : color);
      x.restore();
      box(x, cx - r * 1.12, floor - r * 0.92, r * 2.24, r * 0.92, r * 0.2, C.ink);
      fitText(x, name, cx, floor - r * 0.44, r * 0.52, r * 2, C.white);
      if (ok) { const z = spring(clamp(hit / 0.3)); const py = top - r * 0.7 - (hit < 0.5 ? 0 : 0); if (now - lands[i] > 0.62 || won) { circle(x, cx, py, r * 0.42 * z, C.white); line(x, [[cx - r * 0.19, py], [cx - r * 0.04, py + r * 0.16], [cx + r * 0.21, py - r * 0.16]], r * 0.12, C.ink); } }
    });

    // Comedy, the tester
    const cr = r * 0.92, leap = r * (wide ? 2.4 : 2.1);
    let cx = at(0) - gap * 0.95, foot = floor, tuck = 0, spin = 0, step = 0, hidden = false;
    const arc = (from: number, to: number, a: number, b: number, hi = leap) => { const f = hop(from, to); cx = at(a) + (at(b) - at(a)) * f; foot = top - Math.sin(f * Math.PI) * hi; tuck = Math.sin(f * Math.PI); };
    if (now < 0.5) { cx = at(0) - gap * (1.5 - clamp(now / 0.5) * 0.8); step = now * 22; }
    else if (now < lands[0]) { const f = hop(0.5, lands[0]); cx = at(0) - gap * 0.7 * (1 - f); foot = floor + (top - floor) * f - Math.sin(f * Math.PI) * leap; tuck = Math.sin(f * Math.PI); }
    else if (now < 1.45) { cx = at(0); foot = top; }
    else if (now < lands[1]) arc(1.45, lands[1], 0, 1);
    else if (now < 2.35) { cx = at(1); foot = top; }
    else if (now < SNAP) arc(2.35, SNAP, 1, 2);
    else if (now < SNAP + 0.5) { cx = at(2); foot = top + ((now - SNAP) / 0.5) ** 2 * r * 5; }
    else if (now < FIXED) hidden = true;
    else if (now < lands[2]) { const f = hop(FIXED, lands[2]); cx = at(2); foot = top - Math.sin(f * Math.PI) * r * (wide ? 3.6 : 3.2); spin = f * Math.PI * 4; tuck = 1; }
    else if (now < 7.35) { cx = at(2); foot = top; }
    else if (now < lands[3]) arc(7.35, lands[3], 2, 3);
    else if (now < 8.25) { cx = at(3); foot = top; }
    else if (now < lands[4]) arc(8.25, lands[4], 3, 4);
    else { cx = at(4); foot = top - Math.abs(Math.sin((now - lands[4]) * 5)) * r * 0.5; }
    if (!hidden) {
      x.save();
      if (now > SNAP && now < SNAP + 0.5) { x.beginPath(); x.rect(0, 0, w, floor - r * 1.1); x.clip(); }
      x.translate(cx, foot - cr * 1.5); x.rotate(spin); x.translate(-cx, -(foot - cr * 1.5));
      legs(x, cx, foot, cr, tuck, step);
      for (const m of [-1, 1]) { const up = tuck || (won ? 1 : 0.15), hx = cx + m * cr * 1.35, hy = foot - cr * (1.4 + up * 0.95); line(x, [[cx + m * cr * 0.8, foot - cr * 1.6], [hx, hy]], cr * 0.15, C.ink); circle(x, hx, hy, cr * 0.2, C.white); }
      mask(x, "comedy", cx, foot - cr * 1.75, cr, now > SNAP && now < SNAP + 0.5 ? 0.2 : 1, t);
      x.restore();
    }

    // Tragedy keeps the notes, and expects the worst
    const mr = wide ? Math.min(h * 0.1, 66 * k) : h * 0.062, tx = wide ? Math.max(mr * 1.5, l - mr * 1.15) : w * 0.12, ty = wide ? floor - mr * 1.55 : h * 0.94;
    const mood = won ? clamp((now - DONE) * 2) * 2 - 1 : broken ? -1 : now > lands[2] ? -0.2 : -0.7;
    if (wide) legs(x, tx, floor, mr, 0, won ? t * 12 : 0);
    mask(x, "tragedy", tx, ty - (won && wide ? Math.abs(Math.sin(t * 6)) * mr * 0.3 : 0), mr, mood, t, won ? 1 : 0);
    if (wide && !won) {
      const px = tx + mr * 0.62, py = floor - mr * 0.98;
      box(x, px, py - mr * 0.5, mr * 0.95, mr * 1.15, mr * 0.12, C.white); box(x, px + mr * 0.28, py - mr * 0.6, mr * 0.4, mr * 0.2, mr * 0.06, C.pink);
      for (let i = 0; i < 5; i++) box(x, px + mr * 0.14, py - mr * 0.28 + i * mr * 0.17, mr * 0.66, mr * 0.075, mr * 0.03, i < working ? "#19b552" : "#cfc6dd");
      circle(x, px + mr * 0.02, py + mr * 0.15, mr * 0.17, C.white);
    }
    if (broken && now < 4.4) { const z = spring(clamp((now - SNAP) / 0.3)); text(x, "!", tx + mr * (wide ? 0 : 1.3), ty - mr * (wide ? 1.75 : 0.1), mr * 1.3 * z, "#e8321f"); }
    text(x, won ? "All 5 buttons work" : `${working} of 5 buttons work`, w / 2, wide ? floor + (h - floor) * 0.6 : h * 0.94, wide ? Math.min(34 * k, (h - floor) * 0.45) : h * 0.04, won ? C.green : C.white, "center", 700);

    // the repair crew
    if (now > 3.5 && now < 6.9) {
      const go = during(now, 3.5, 4.1), off = during(now, 6.05, 6.85), s = r * 1.45, ham = now > 4.1 && now < FIXED;
      [-1, 1].forEach((m, i) => {
        const away = (1 - go + off) * (w * 0.6), px = at(2) + m * (gap * 0.68 + away), moving = go < 1 || off > 0;
        person(x, px, floor + r * 0.55, s, HANDS[i], { walk: moving ? now * 15 : undefined, flip: off > 0 ? m < 0 : m > 0, right: ham ? 0.45 + Math.sin(t * 16 + i * 2) * 0.35 : 0.3, left: 0.1, lean: ham ? 0.12 : 0.1 });
        if (ham) {
          const a = Math.sin(t * 16 + i * 2), hx = px - m * s * 0.72, hy = floor + r * 0.55 - s * (1.5 + a * 0.4);
          line(x, [[hx, hy], [hx - m * s * 0.3, hy - s * 0.35]], s * 0.1, PLANK); box(x, hx - m * s * 0.3 - s * 0.16, hy - s * 0.5, s * 0.32, s * 0.2, s * 0.05, C.white);
          if (a < -0.4) for (let q = 0; q < 5; q++) { const b = q * 1.26 + i; line(x, [[at(2) + m * r * 0.4 + Math.cos(b) * r * 0.35, top + r * 0.3 + Math.sin(b) * r * 0.35], [at(2) + m * r * 0.4 + Math.cos(b) * r * 0.7, top + r * 0.3 + Math.sin(b) * r * 0.7]], r * 0.09, C.white); }
        }
      });
    }

    if (won && !party) { party = true; for (let i = 0; i < 6; i++) paper.burst(w * (0.15 + i * 0.14), h * 0.25, 20, h * 0.6); }
    paper.draw(x, dt, h * 0.011, h * 0.75);
  };
}

export function Rehearsal() {
  return <Scene start={start} still={11.2} label="A laughing mask jumps on the five big buttons of a new app. The third one breaks and drops the mask through the floor. Two stagehands repair the button, the mask flies back out, and all five buttons light up green." className="h-[500px] sm:h-[560px] xl:h-[760px]" />;
}
