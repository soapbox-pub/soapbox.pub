import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { FOLKS, mark, person, say, suds, warden } from "./square";

/* Twelve neighbors pull a rope against a giant. Each real number from 2026 is one heave, and the last one tips the giant into the suds. */

const LOOP = 17;
const HEAVES = [
  { at: 2.6, big: "600+", small: "releases shipped" },
  { at: 4.8, big: "346 million", small: "posts stored on our relay" },
  { at: 7, big: "131", small: "fixes for other projects" },
  { at: 9.2, big: "97", small: "volunteers join in" },
];
const FALL = 11.2;
/** Twelve on the rope, front to back. */
const TEAM = [0, 3, 2, 7, 6, 4, 9, 8, 11, 12, 13, 10];

function start() {
  const paper = confetti(12), r = dice(7);
  const foam = Array.from({ length: 46 }, () => ({ a: r(), b: r(), c: r(), d: r() }));
  const tub = Array.from({ length: 30 }, () => ({ a: r(), b: r(), c: r() }));
  let round = -1, splash = false;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, wide = w > h * 1.3;
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); splash = false; }
    x.clearRect(0, 0, w, h);
    const s = wide ? Math.min(h * 0.0088, w * 0.0047) : w * 0.0082, ground = h * (wide ? 0.87 : 0.88), G = s * 2.95;
    const out = clamp((now - LOOP + 0.6) / 0.6), won = now > FALL;

    // hills, and grass
    x.fillStyle = "#ff83b8"; x.beginPath(); x.moveTo(0, ground); for (let i = 0; i <= 40; i++) x.lineTo((i / 40) * w, ground - h * (0.13 + Math.sin(i * 0.42 + 1) * 0.07 + Math.sin(i * 0.17) * 0.05)); x.lineTo(w, ground); x.fill();
    x.fillStyle = C.lime; x.fillRect(0, ground - s * 1.5, w, h);
    x.strokeStyle = "#8cc42a"; x.lineWidth = s * 0.7; x.lineCap = "round"; for (let i = 0; i < 26; i++) { const gx = ((i * 0.618) % 1) * w, gy = ground + ((i * 0.377) % 1) * (h - ground); x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + s * 0.7, gy - s * 1.8); x.moveTo(gx + s * 1.6, gy); x.lineTo(gx + s * 2.2, gy - s * 1.4); x.stroke(); }

    // how far the rope has moved, in units of the drawing
    let pull = -clamp(now / 1.4) * 0.35;
    for (const v of HEAVES) pull += ease(clamp((now - v.at) / 0.55)) * 0.36;
    pull += ease(clamp((now - FALL + 0.5) / 0.5)) * 0.6;
    const shift = pull * w * (wide ? 0.055 : 0.075), strain = won ? 0 : Math.sin(t * 22) * s * 0.18;
    const beat = HEAVES.reduce((m, v) => Math.max(m, now >= v.at ? 1 - clamp((now - v.at) / 0.7) : 0), 0);

    // the tub between the two sides, full of soap
    const tubX = w * (wide ? 0.6 : 0.56), tubW = s * (wide ? 40 : 30), tubH = s * 8.5;

    // the giant
    const gx0 = w * (wide ? 0.845 : 0.83) - shift * 0.8, fall = clamp((now - FALL) / 0.75), tip = fall * fall;
    const gx = gx0 + (tubX + s * 4 - gx0) * ease(fall), slide = Math.max(0, beat) * s * 2;
    const gMood = won ? "worry" : now > HEAVES[1].at ? (beat > 0.2 ? "worry" : "strain") : "smile";
    const giantY = ground + s * 1 + (fall >= 1 ? 0 : 0), grip: readonly [number, number] = [gx - G * 9.4 + slide, giantY - G * (now > HEAVES[1].at ? 13.4 : 12.6)];
    if (fall < 1) {
      x.save(); x.translate(gx + strain * 0.6, giantY); x.rotate(-(0.06 + pull * 0.1) * (now > 1.4 ? 1 : 0) - tip * 1.35);
      warden(x, 0, 0, G, { l: [-9.4, now > HEAVES[1].at ? -13.4 : -12.6], r: now > HEAVES[2].at ? [-7.4, -12.4] : now > HEAVES[0].at && now < HEAVES[1].at ? [6.6, -10] : [5, -10.5 - Math.max(0, Math.sin(t * 2)) * 1.5], mood: gMood === "smile" ? "smile" : "worry", look: -0.8, lean: -0.02 });
      x.restore();
    }

    // the rope
    const dozen = wide ? TEAM : TEAM.slice(0, 7), gap = s * (wide ? 7.7 : 7.6), front = w * (wide ? 0.455 : 0.42) - shift * 0.42;
    const ropeY = ground - s * 11.6, tail = front - gap * (dozen.length - 0.4) - w * 0.2;
    x.strokeStyle = "#f3d9a4"; x.lineWidth = s * 1.5; x.lineCap = "round"; x.beginPath(); x.moveTo(tail, ropeY + s * 3);
    x.lineTo(front - gap * (dozen.length - 1), ropeY); x.lineTo(front + s * 5, ropeY + strain);
    if (!won) x.lineTo(...grip); else { const q = clamp((now - FALL) * 2.2); x.quadraticCurveTo(front + s * 18, ropeY + q * s * 14, tubX - tubW * 0.35 - q * s * 3, ground - s * 1); }
    x.stroke();
    x.strokeStyle = "#c79a55"; x.lineWidth = s * 0.4; x.setLineDash([s * 1.3, s * 2]); x.stroke(); x.setLineDash([]);
    // a flag tied to the middle of the rope
    if (!won) { const fx = front + s * 13, fy = ropeY + (grip[1] - ropeY) * ((fx - front) / Math.max(1, grip[0] - front)); x.fillStyle = C.ink; x.beginPath(); x.moveTo(fx - s * 1.4, fy); x.lineTo(fx + s * 1.4, fy); x.lineTo(fx + s * 2.2 + Math.sin(t * 5) * s * 0.7, fy + s * 7); x.lineTo(fx, fy + s * 5.4); x.lineTo(fx - s * 2.2 + Math.sin(t * 5) * s * 0.7, fy + s * 7); x.fill(); }

    // volunteers run in for the last pull
    const helpers = wide ? 9 : 5, join = clamp((now - HEAVES[2].at - 1.2) / 1.5);
    if (join > 0) for (let i = helpers; i--; ) { const goal = front - gap * (dozen.length - 0.35 + i * 0.62) + (wide ? 0 : gap * 1.7), hx = goal - (1 - join) * w * 0.4, back = i % 2; person(x, hx, ground - s * (3 + back * 2.2) - (won ? Math.abs(Math.sin(t * 7 + i)) * s * 4 : 0), s * 0.86, FOLKS[(i * 5 + 1) % FOLKS.length], join < 1 ? { step: t * 13 + i, mood: "cheer" } : won ? { up: 0.9, mood: "cheer" } : { l: [6, -10], r: [8, -11.5], lean: -0.3, mood: "strain", look: 1 }); }
    // the dozen
    dozen.map((who, i) => ({ who, i })).reverse().forEach(({ who, i }) => {
      const px = front - i * gap, hop = won ? Math.abs(Math.sin(t * 7.5 + i * 0.8)) * s * 4.5 : 0, dig = beat * 0.16 + Math.sin(t * 20 + i) * 0.012;
      const look = FOLKS[who], k = look.size ?? 1, hy = -11.6 / k;
      person(x, px + strain, ground + s * (i % 2 ? 0.6 : 1.6) - hop, s, look, won ? { up: 0.75 + Math.sin(t * 9 + i) * 0.25, mood: "cheer", look: Math.sin(t + i) } : now < 1.4 ? { l: [3.6, hy], r: [7.2, hy], mood: "smile", look: 1 } : { l: [5.2, hy + 1.4], r: [8.6, hy + 0.9], lean: -0.27 - dig, mood: "strain", look: 1, step: beat > 0.05 ? t * 12 + i : 0.7 });
    });

    // the tub, with the giant inside once the rope wins
    const rock = won ? Math.sin((now - FALL) * 11) * Math.exp(-(now - FALL) * 2) * s * 2 : 0;
    if (fall >= 1) { const bob = Math.sin(t * 2.4) * s * 0.8; x.save(); x.beginPath(); x.rect(0, 0, w, ground - s * 1.6); x.clip(); warden(x, tubX + s * 2, ground + G * 12.4 + bob, G, { l: [-8.4, -15 - Math.max(0, Math.sin(t * 5)) * 4], r: [8.4, -15 - Math.max(0, -Math.sin(t * 5)) * 4], mood: "worry", look: Math.sin(t * 1.6) }); x.restore(); }
    tub.forEach((f) => { const over = won ? 1.35 : 1; circle(x, tubX + (f.a - 0.5) * tubW * 0.9 + rock, ground - tubH + s * 0.6 - f.b * s * 4 * over + Math.sin(t * 2 + f.c * 7) * s * 0.4, s * (2.3 + f.c * 2.4) * over, C.white); });
    x.fillStyle = C.cyan; x.beginPath(); x.moveTo(tubX - tubW / 2 + rock, ground - tubH); x.lineTo(tubX + tubW / 2 + rock, ground - tubH); x.quadraticCurveTo(tubX + tubW * 0.5, ground + s * 1.2, tubX + tubW * 0.38, ground + s * 1.2); x.lineTo(tubX - tubW * 0.38, ground + s * 1.2); x.quadraticCurveTo(tubX - tubW * 0.5, ground + s * 1.2, tubX - tubW / 2 + rock, ground - tubH); x.fill();
    box(x, tubX - tubW * 0.53 + rock, ground - tubH - s * 0.9, tubW * 1.06, s * 1.8, s * 0.9, C.white);
    mark(x, tubX + rock * 0.5, ground - tubH * 0.42, s * 2.5, C.ink);

    // suds go everywhere
    if (won) foam.forEach((f, i) => {
      const age = now - FALL - 0.55 - f.d * 2.2;
      if (age < 0) return;
      const q = (age * (0.16 + f.c * 0.16)) % 1.15, sx = tubX + (f.a - 0.5) * tubW * (1 + q * (wide ? 5 : 3)) + Math.sin(t * 1.4 + i) * s * 2, sy = ground - tubH - q * h * 0.85;
      suds(x, sx, sy, s * (1.2 + f.b * 4.2), clamp((1.15 - q) * 4) * (1 - out));
    });
    if (won && now - FALL < 1.1) for (let i = 0; i < 16; i++) { const a = -Math.PI * (0.1 + (i / 15) * 0.8), q = now - FALL - 0.5; if (q > 0) circle(x, tubX + Math.cos(a) * q * s * 95, ground - tubH + Math.sin(a) * q * s * 120 + q * q * s * 170, s * (2.6 - q * 2), C.white); }
    if (now > FALL + 0.6 && !splash) { splash = true; for (let i = 0; i < 6; i++) paper.burst(w * (0.08 + i * 0.09), h * 0.55, 24, h * 0.85); }
    paper.draw(x, dt, s * 1.25, h * 0.85);

    // the count for each heave
    const px = x.canvas.width / Math.max(1, x.canvas.clientWidth), f = wide ? Math.min(h * 0.2, w * 0.074) : w * 0.135;
    const left = wide ? Math.max(28 * px, (w - 1280 * px) / 2) : w * 0.05, line = [...HEAVES].reverse().find((v) => now >= v.at - 0.1);
    if (line && now < FALL + 0.3) {
      const z = spring(clamp((now - line.at + 0.1) * 4));
      x.save(); x.translate(left, f * 0.72); x.scale(z, z); text(x, line.big, 0, 0, f, C.ink, "left"); x.restore();
      text(x, line.small, left + f * 0.02, f * 1.5, f * 0.36, C.ink, "left", 700);
    } else if (won && now > FALL + 0.7) {
      const z = spring(clamp((now - FALL - 0.7) * 3)) * (1 - out);
      x.save(); x.translate(left, f * 0.72); x.scale(z, z); text(x, "Tiny team wins!", 0, 0, wide ? f : f * 0.86, C.ink, "left"); x.restore();
    }
    const word = Math.max(16 * px, s * 4.4);
    if (now > 0.5 && now < 2.3) say(x, "This will be easy", gx - G * 17, giantY - G * 22, word * 1.15, { fill: C.ink, ink: C.white, grow: spring(clamp((now - 0.5) * 4)), hi: w - s * 2, lo: 0 });
    if (now > 1.5 && now < FALL - 0.5) { const near = HEAVES.find((v) => Math.abs(now - v.at - 0.2) < 0.55); if (near) say(x, "Heave!", front - gap * 1, ground - s * 29, word * 1.2, { fill: C.yellow, grow: spring(clamp((now - near.at + 0.35) * 6)) }); }
    if (now > FALL + 1.9 && !out) say(x, "I need a towel", tubX + s * 2, ground - G * 18.4, word * 1.15, { fill: C.ink, ink: C.white, grow: spring(clamp((now - FALL - 1.9) * 4)), hi: w - s * 2, lo: 0 });
  };
}

export function TugOfWar() {
  return (
    <Scene
      start={start}
      still={13.7}
      label="Twelve small neighbors play tug-of-war against a giant in a suit with a padlock for a head. With each heave a number appears: over 600 releases shipped, 346 million posts stored, 131 fixes for other projects, and 97 volunteers. The giant topples into a tub of soap suds, and the tiny team wins."
      className="h-[440px] sm:h-[min(600px,62svh)]"
    />
  );
}
