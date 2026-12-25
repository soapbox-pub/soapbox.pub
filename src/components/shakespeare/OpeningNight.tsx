import { useMemo } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring } from "@/components/scene/draw";
import { person, CROWD } from "@/components/ditto/cast";
import { density, fitText, line } from "@/components/npanel/cast";
import { AUTHOR, buildShow, BUILT, bulbs, curtain, during, flower, mask, pointer, row, SHOWS, valance, type Show } from "./cast";

/* Someone says an idea out loud. The curtain rises, a crew builds the app, and the house gets to its feet. */

const RISE = 1.9, SET = RISE + 0.35, LIVE = SET + BUILT, FALL = 14.2, LOOP = 15.2;

function makeStart(shows: Show[]) {
  return () => {
    const paper = confetti(17), r = dice(53);
    const bouquets = Array.from({ length: 14 }, () => [r(), r(), r()]);
    let party = -1;

    return ({ x, w, h, t, dt }: Frame) => {
      const now = t % LOOP, turn = Math.floor(t / LOOP), show = shows[turn % shows.length], k = density(x), wide = w > 900 * k;
      x.clearRect(0, 0, w, h);
      // the arch, with the sign on top and the audience overlapping its foot
      const sign = h * (wide ? 0.15 : 0.12), foot = h * (wide ? 0.85 : 0.76), rim = h * (wide ? 0.032 : 0.02);
      const pw = wide ? Math.min(w * 0.68, (foot - sign) * 2.6) : w - 20 * k, l = (w - pw) / 2;
      const il = l + rim * 1.5, it = sign + rim * 1.4, iw = pw - rim * 3, ih = foot - it;
      const live = now - LIVE, joy = clamp(live / 0.5) * (1 - clamp((now - FALL) / 0.6));
      const open = during(now, RISE, RISE + 0.9) * (1 - during(now, FALL, FALL + 0.8));

      box(x, l, sign, pw, h - sign, rim * 1.6, C.yellow);
      x.save();
      x.beginPath(); x.rect(il, it, iw, ih); x.clip();
      x.fillStyle = C.ink; x.fillRect(il, it, iw, ih);
      const { button } = buildShow(x, show, il, it, iw, ih, now < SET ? 0 : now - SET, t);
      curtain(x, il, it, iw, ih, open, t);
      valance(x, il, it, iw, ih * 0.1, wide ? 14 : 9);

      // the author pitches in front of the curtain, waits in the wing, and takes a bow
      const s = ih * (wide ? 0.21 : 0.17), exit = during(now, RISE - 0.35, RISE + 0.7), back = during(now, LIVE + 0.7, LIVE + 1.6);
      const ax = il + iw * (0.5 - exit * 0.47 + back * (wide ? 0.575 : 0.57)), ay = it + ih * 0.99;
      if (back > 0 && open > 0.5) {
        x.save(); x.globalAlpha = 0.28 * back; x.fillStyle = C.white; x.beginPath(); x.moveTo(ax - s * 0.25, it); x.lineTo(ax + s * 0.25, it); x.lineTo(ax + s * 1.5, ay); x.lineTo(ax - s * 1.5, ay); x.fill(); x.restore();
      }
      const walking = (exit > 0 && exit < 1) || (back > 0 && back < 1), bow = live > 3.2 && live < 4.1 ? Math.sin(((live - 3.2) / 0.9) * Math.PI) : 0;
      person(x, ax, ay, s, AUTHOR, { walk: walking ? now * 12 : undefined, flip: exit > 0 && exit < 1, left: back === 1 ? 0.95 - bow : exit ? 0.1 : 0.35 + Math.sin(t * 5) * 0.2, right: back === 1 ? 0.95 - bow : exit ? 0.1 : 0.7 + Math.sin(t * 4) * 0.2, lean: bow * 0.7, joy: 1 });
      x.restore();

      // what the author says
      const say = now < 0.2 ? spring(now / 0.2) : 1 - clamp((now - RISE + 0.35) / 0.25);
      if (say > 0) {
        const bw = Math.min(iw * 0.86, ih * 1.7), bh = ih * 0.3, cy = it + ih * 0.29;
        x.save(); x.translate(w / 2, cy); x.scale(say, say);
        x.fillStyle = C.white; x.beginPath(); x.moveTo(-bh * 0.18, bh * 0.42); x.lineTo(bh * 0.02, bh * 0.72); x.lineTo(bh * 0.24, bh * 0.42); x.fill();
        box(x, -bw / 2, -bh / 2, bw, bh, bh * 0.4, C.white);
        fitText(x, show.idea, 0, bh * 0.03, bh * 0.44, bw * 0.88, C.ink);
        x.restore();
      }

      bulbs(x, l + rim * 0.75, sign + rim * 0.7, pw - rim * 1.5, foot - sign, rim * 2.3, rim * 0.33, t, live > 0 && now < FALL, "arch");

      // a visitor presses the button
      const p = during(now, LIVE - 1.1, LIVE - 0.25), leave = during(now, LIVE + 0.6, LIVE + 1.3);
      if (p > 0 && leave < 1 && open > 0.9) pointer(x, button[0] + iw * 0.3 * (1 - p) + iw * 0.3 * leave, button[1] + ih * 0.4 * (1 - p) + ih * 0.5 * leave, ih * 0.13);

      // the sign over the stage
      const sw = Math.min(pw * (wide ? 0.62 : 0.9), 660 * k), sh = sign * (wide ? 0.86 : 0.92), st = sign * 0.06, on = live > 0 && now < FALL + 0.6;
      box(x, (w - sw) / 2, st, sw, sh, sh * 0.3, C.ink);
      const people = Math.round(ease(live / 5.4) * 2417);
      fitText(x, on ? `Live now: ${people.toLocaleString("en-US")} visitors` : `Tonight: ${show.title}`, w / 2, st + sh * 0.53, sh * 0.48, sw * 0.86, on ? C.yellow : C.white);

      // two critics in the box seats, or on the corners of the arch on a phone
      const gloom = on ? clamp(live / 0.8) * 2 - 1 : now > SET + 1 && now < LIVE ? -1 : -0.75, m = joy;
      if (wide) {
        const side = l, r0 = Math.min(side * 0.17, h * 0.085), cy = h * 0.43;
        for (const right of [0, 1]) {
          const cx = right ? w - side * 0.49 : side * 0.49, bw = side * 0.8;
          box(x, cx - bw / 2, cy - h * 0.25, bw, h * 0.3, bw * 0.3, "#8b12a0");
          if (right) {
            x.save(); x.beginPath(); x.rect(cx - bw, 0, bw * 2, cy + h * 0.08); x.clip();
            for (let i = 0; i < 3; i++) person(x, cx + (i - 1) * bw * 0.27, cy + h * 0.17 - joy * Math.abs(Math.sin(t * 7 + i)) * h * 0.025, h * 0.098, CROWD[[4, 0, 7][i]], { left: joy * 0.95, right: joy * (0.8 + Math.sin(t * 9 + i) * 0.15), joy: 1 });
            x.restore();
          } else { mask(x, "comedy", cx - bw * 0.21, cy - h * 0.055, r0, 1, t, m); mask(x, "tragedy", cx + bw * 0.2, cy - h * 0.045, r0, gloom, t, m); }
          box(x, cx - bw * 0.56, cy + h * 0.035, bw * 1.12, h * 0.12, h * 0.025, C.yellow);
          const n = 5, f = (bw * 1.04) / n;
          for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? C.pink : C.cyan; x.beginPath(); x.moveTo(cx - bw * 0.52 + i * f, cy + h * 0.06); x.lineTo(cx - bw * 0.52 + (i + 1) * f, cy + h * 0.06); x.arc(cx - bw * 0.52 + (i + 0.5) * f, cy + h * 0.06 + f * 0.1, f / 2, 0, Math.PI); x.fill(); }
        }
      }

      // the house
      const seat = h * (wide ? 0.076 : 0.05), full = 0.55 + clamp(now / 2) * 0.45;
      row(x, w, h * (wide ? 0.9 : 0.845), seat * 0.88, t, joy, 7, "#4a1a66", turn ? 1 : full);
      row(x, w, h * (wide ? 0.985 : 0.94), seat * 1.08, t, joy, 12, C.ink, turn ? 1 : full);
      if (!wide) { mask(x, "comedy", w * 0.13, h * 0.965, h * 0.045, 1, t, m); mask(x, "tragedy", w * 0.87, h * 0.965, h * 0.045, gloom, t, m); }

      // flowers for the author
      if (live > 1.2 && now < FALL) bouquets.forEach(([a, b, c], i) => {
        const f = clamp((live - 1.3 - i * 0.24) / 0.95);
        if (f <= 0) return;
        const from = w * (0.1 + a * 0.8), to = il + iw * (0.3 + b * 0.4), y0 = h * 0.88, y1 = it + ih * (0.93 + c * 0.05);
        flower(x, from + (to - from) * f, y0 + (y1 - y0) * f - Math.sin(f * Math.PI) * ih * (0.35 + c * 0.3), ih * 0.032, f < 1 ? f * 11 + i : 1.5 + (i % 3) * 0.3, [C.pink, C.white, C.cyan][i % 3]);
      });
      if (live > 0 && party !== turn) { party = turn; for (let i = 0; i < 7; i++) paper.burst(il + iw * (0.08 + i * 0.14), it + ih * 0.12, 20, ih * 0.7); }
      paper.draw(x, dt, ih * 0.017, h * 0.55);
      if (live > 0 && live < 0.45) { x.save(); x.globalAlpha = 1 - live / 0.45; line(x, [[button[0] - ih * 0.18, button[1] - ih * 0.18], [button[0] - ih * 0.26, button[1] - ih * 0.26]], ih * 0.02, C.white); line(x, [[button[0], button[1] - ih * 0.2], [button[0], button[1] - ih * 0.3]], ih * 0.02, C.white); circle(x, button[0] + ih * 0.22, button[1] - ih * 0.24, ih * 0.018, C.white); x.restore(); }
    };
  };
}

/** Plays the visitor's own idea, or tours through ours. */
export function OpeningNight({ show, className }: { show?: Show; className?: string }) {
  const start = useMemo(() => makeStart(show ? [show] : SHOWS), [show]);
  return (
    <Scene
      start={start}
      still={LIVE + 3.2}
      label={`A theater. Someone in front of the curtain says "${(show ?? SHOWS[0]).idea}". The curtain opens, stagehands roll in the parts of an app, a visitor presses the button, and the audience gives a standing ovation.`}
      className={className}
    />
  );
}
