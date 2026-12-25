import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { bubble, cloud, CREW, DECK, hammer, pow, sailor, ship, swell, wave, type Mood, type Ship } from "./fleet";

/* Friends climb aboard the flagship from every direction. Then a ban hammer comes down, and the ship wins. */

const LOOP = 14.5;
/** Height of the sky behind the headline, in CSS pixels. */
const SKY = 220;
const FLAG: Ship = { hull: C.ink, trim: C.cyan, sail: C.white, ink: C.ink, mark: "armada", plain: true };
const FLEET: Array<{ look: Ship; at: number; far: number; speed: number; crew: number[] }> = [
  { look: { hull: C.violet, trim: C.yellow, sail: C.yellow, ink: C.ink, mark: "note" }, at: 0.06, far: 0.34, speed: 0.011, crew: [1, 4] },
  { look: { hull: "#0a55a3", trim: C.white, sail: C.lime, ink: C.ink, mark: "pad" }, at: 0.36, far: 0.26, speed: 0.008, crew: [2, 3] },
  { look: { hull: C.amber, trim: C.ink, sail: C.white, ink: C.violet, mark: "book" }, at: 0.7, far: 0.3, speed: 0.01, crew: [7, 5] },
  { look: { hull: C.ink, trim: C.lime, sail: C.cyan, ink: C.ink, mark: "heart" }, at: 0.98, far: 0.36, speed: 0.012, crew: [6, 0] },
];

type Way = "cannon" | "umbrella" | "jetpack" | "leap";
/** Who comes aboard, where they stand, when they land, and how they got there. */
const guests: Array<{ who: number; slot: number; at: number; way: Way; say?: string }> = [
  { who: 0, slot: 0, at: -1, way: "leap" },
  { who: 2, slot: 34.5, at: -1, way: "leap" },
  { who: 5, slot: -34.5, at: -1, way: "leap" },
  { who: 3, slot: 11.5, at: 2.7, way: "cannon", say: "I'm in!" },
  { who: 8, slot: -11.5, at: 4.1, way: "umbrella", say: "Hi, everybody" },
  { who: 4, slot: 46, at: 5.3, way: "jetpack", say: "Save me a spot" },
  { who: 6, slot: -23, at: 6.3, way: "cannon" },
  { who: 1, slot: 23, at: 7.9, way: "umbrella" },
  { who: 9, slot: -46, at: 7.1, way: "leap" },
];
const AIR: Record<Way, number> = { cannon: 1.15, umbrella: 1.9, jetpack: 1.6, leap: 0.9 };
const HIT = 9.3;

function start() {
  const paper = confetti(5);
  let round = -1, smashed = false, landed = 0;

  return ({ x, w, h: full, t, dt }: Frame) => {
    // The sky reaches up behind the headline, so the hammer can swing in from above.
    const sky = (SKY * x.canvas.width) / Math.max(1, x.canvas.clientWidth), h = full - sky;
    x.clearRect(0, 0, w, full);
    x.translate(0, sky);
    const now = t % LOOP, wide = w > h * 1.25, u = Math.min(h, w * 1.05);
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); smashed = false; landed = 0; }
    const s = wide ? h * 0.009 : Math.min(h * 0.0074, w / 158), sea = h * 0.845;
    // sun and clouds
    const sx = w * (wide ? 0.86 : 0.82), sy = h * (wide ? 0.34 : 0.17), sr = u * 0.12;
    x.save(); x.translate(sx, sy); x.rotate(t * 0.1); x.fillStyle = C.yellow;
    for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(sr * 1.16, -sr * 0.13); x.lineTo(sr * 1.5, 0); x.lineTo(sr * 1.16, sr * 0.13); x.fill(); }
    x.restore();
    circle(x, sx, sy, sr, C.yellow);
    for (let i = 0; i < 5; i++) cloud(x, ((i * 0.29 * w + t * u * 0.02 * (1 + (i % 2))) % (w * 1.35)) - w * 0.17, h * (0.12 + ((i * 2) % 3) * 0.13), u * (0.034 + (i % 2) * 0.016));

    // the rest of the fleet, far off
    wave(x, w, h, sea - u * 0.115, u * 0.006, u * 0.13, t * 0.6, "#0668c4");
    FLEET.forEach((f, i) => {
      if (!wide && i % 2) return;
      const span = w + u * 0.7, px = ((f.at * w + t * f.speed * u * 4) % span) - u * 0.3, k = s * f.far * (wide ? 1.35 : 1.25);
      ship(x, px, swell(px, sea - u * 0.1, u * 0.006, u * 0.13, t * 0.6), k, t + i, f.look, {
        tilt: Math.sin(t * 1.1 + i * 2) * 0.03,
        aboard: () => f.crew.forEach((c, j) => sailor(x, j ? 14 : -20, DECK, 1.25, CREW[c], { left: 0.7 + Math.sin(t * 6 + j) * 0.25, right: 0.2 })),
      });
    });
    wave(x, w, h, sea - u * 0.07, u * 0.007, u * 0.1, -t * 0.9, "#0a7ad4");

    // the flagship sails in, and out again with everybody on it
    const home = w * (wide ? 0.47 : 0.5), go = w * 0.5 + s * 90;
    const px = home - go * (1 - ease(now / 1.2)) + go * Math.pow(clamp((now - LOOP + 1.4) / 1.4), 2);
    const since = now - HIT, jolt = since > 0 ? Math.exp(-since * 3.2) * Math.sin(since * 17) : 0;
    const py = swell(px, sea, u * 0.012, u * 0.16, t * 1.25) + s * 3 + jolt * s * 5, tilt = Math.sin(t * 1.25) * 0.022 + jolt * 0.07;
    // A spot on the deck, in canvas pixels.
    const deck = (slot: number) => [px + (slot * Math.cos(tilt) - DECK * Math.sin(tilt)) * s, py + (DECK * Math.cos(tilt) + slot * Math.sin(tilt)) * s] as const;
    const fear = now > HIT - 1.15 && now < HIT, party = now > HIT + 0.2;

    let count = 0;
    ship(x, px, py, s, t, FLAG, {
      tilt,
      aboard: () => guests.forEach((g, i) => {
        if (now < g.at) return;
        count++;
        const fresh = now - g.at, hop = party ? Math.abs(Math.sin(t * 7 + i)) * 4 : Math.max(0, Math.sin(fresh * 14)) * Math.max(0, 1 - fresh * 2) * 5;
        const mood: Mood = fear ? "worry" : party || fresh < 1.1 ? "cheer" : (Math.floor(t * 1.2 + i * 1.7) % 4 === 0 ? "talk" : "smile");
        const up = party ? 0.85 + Math.sin(t * 9 + i) * 0.15 : fresh < 1.1 && g.at > 0 ? 0.8 : 0.1 + Math.max(0, Math.sin(t * 2.2 + i * 2)) * 0.35;
        sailor(x, g.slot, DECK - hop, 1.12, CREW[g.who], { left: up, right: party ? up : up * 0.4, mood, lean: Math.sin(t * 2 + i) * 0.03 });
      }),
    });
    text(x, `${count} aboard`, px + Math.sin(tilt) * s * 6, py - s * 7, s * 10, C.yellow);

    // on their way over
    guests.forEach((g) => {
      const k = (now - g.at + AIR[g.way]) / AIR[g.way];
      if (k <= 0 || k >= 1) return;
      const [tx, ty] = deck(g.slot), size = s * 1.12;
      if (g.way === "cannon") {
        const fx = -s * 12, x0 = fx + (tx - fx) * k, y0 = sea + (ty - sea) * k - Math.sin(k * Math.PI) * h * 0.42;
        for (let i = 1; i < 6; i++) { const q = Math.max(0, k - i * 0.035); circle(x, fx + (tx - fx) * q, sea + (ty - sea) * q - Math.sin(q * Math.PI) * h * 0.42 - s * 9, s * (3.4 - i * 0.45), C.white); }
        x.save(); x.translate(x0, y0 - s * 9); x.rotate(k * Math.PI * 4); sailor(x, 0, s * 9, size, CREW[g.who], { left: 0.9, right: 0.9, mood: "cheer", step: 1 }); x.restore();
      } else if (g.way === "umbrella") {
        const y0 = -s * 20 + (ty + s * 20) * k, sway = Math.sin(k * 7) * s * 9 * (1 - k);
        x.save(); x.translate(tx + sway, y0); x.rotate(Math.cos(k * 7) * 0.16 * (1 - k));
        box(x, s * 4.2, -s * 32, s * 0.9, s * 23, s * 0.4, C.ink);
        for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? C.white : C.violet; x.beginPath(); x.moveTo(s * 4.6, -s * 41); x.quadraticCurveTo(s * (4.6 + (i - 2) * 7.6), -s * 40, s * (4.6 + (i - 2) * 7.5), -s * 30); x.lineTo(s * (4.6 + (i - 1) * 7.5), -s * 30); x.quadraticCurveTo(s * (4.6 + (i - 1) * 7.6), -s * 40, s * 4.6, -s * 41); x.fill(); }
        sailor(x, 0, 0, size, CREW[g.who], { right: 0.75, left: 0.4, mood: "cheer" });
        x.restore();
      } else if (g.way === "jetpack") {
        const fx = w + s * 14, e = ease(k), x0 = fx + (tx - fx) * e, y0 = h * 0.3 + (ty - h * 0.3) * k * k + Math.sin(k * 14) * s * 3;
        for (let i = 0; i < 6; i++) circle(x, x0 + s * (6 + i * 4.2), y0 - s * (7 - i * 1.1) + Math.sin(t * 30 + i * 2) * s, s * (3.6 - i * 0.45), [C.yellow, C.amber, C.white][i % 3]);
        x.save(); x.translate(x0, y0); x.rotate(-0.4 * (1 - k)); box(x, s * 2.6, -s * 12, s * 4, s * 8, s * 1.6, C.violet); sailor(x, 0, 0, size, CREW[g.who], { left: 0.8, right: 0.1, mood: "cheer", flip: false }); x.restore();
      } else {
        const fx = tx - s * 46, x0 = fx + (tx - fx) * k, y0 = sea + (ty - sea) * k - Math.sin(k * Math.PI) * s * 42;
        sailor(x, x0, y0, size, CREW[g.who], { left: 0.9, right: 0.9, mood: "cheer", step: 1.2 });
        if (k < 0.45) for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.15 + i * 0.117), d = s * 26 * k; circle(x, fx + Math.cos(a) * d, sea + Math.sin(a) * d * 1.3 + s * 60 * k * k, s * 1.8 * (1 - k * 1.8), C.white); }
      }
    });
    const aboard = guests.filter((g) => g.at > 0 && now >= g.at);
    if (aboard.length > landed) {
      landed = aboard.length;
      const [lx, ly] = deck(aboard[aboard.length - 1].slot);
      paper.burst(lx, ly, 14, u * 0.34);
    }

    // the ban hammer
    const swing = clamp((now - HIT + 1.3) / 1.3);
    const [hx, hy] = [px + s * (wide ? 62 : 6), py - s * 88];
    if (now > HIT - 1.3 && since < 0) {
      const wind = swing < 0.62 ? ease(swing / 0.62) : 1, blow = clamp((swing - 0.78) / 0.22);
      const angle = 0.95 - wind * 0.5 - blow * blow * 1.45;
      hammer(x, hx + s * 46 * (1 - wind * 0.35), hy + s * (1 - wind) * -130 + s * 52, s * 1.02, angle);
    } else if (since >= 0 && since < 1.6) {
      if (!smashed) { smashed = true; for (let i = 0; i < 6; i++) paper.burst(px + (i - 2.5) * s * 26, py - s * 60, 24, u * 0.75); }
      if (since < 0.5) { const z = spring(clamp(since * 7)); pow(x, px + s * 8, py - s * 88, s * 27 * z * (1 - clamp((since - 0.3) * 5)), 0.2, C.yellow); pow(x, px + s * 8, py - s * 88, s * 18 * z * (1 - clamp((since - 0.3) * 5)), 0.5, C.white); }
      // the pieces
      [[-1, 0.25, 15], [1, 0.45, 19], [0.35, 0.7, 13]].forEach(([dir, up, size], i) => {
        const fx = px + s * 8 + dir * since * u * 0.72, fy = py - s * 88 - up * since * u * 0.75 + since * since * u * 1.25;
        x.save(); x.translate(fx, fy); x.rotate(since * (5 + i * 2) * dir);
        box(x, -s * size * 0.6, -s * size * 0.5, s * size * 1.2, s * size, s * 2.4, i === 1 ? C.ink : "#3b2164");
        if (i < 2) text(x, i ? "AN" : "B", 0, s * 0.6, s * 10.5, C.white);
        x.restore();
      });
      x.save(); x.translate(px + s * 30 + since * u * 0.3, py - s * 90 - since * u * 0.25 + since * since * u * 1.1); x.rotate(since * 8); box(x, -s * 2.6, -s * 20, s * 5.2, s * 40, s * 2.6, "#5a3210"); x.restore();
    }
    paper.draw(x, dt, u * 0.011, h * 0.9);

    // what they say
    const f = wide ? Math.max(18, s * 5.4) : s * 7.4;
    guests.forEach((g) => {
      if (!g.say) return;
      const a = now - g.at - 0.15;
      if (a < 0 || a > 1.35) return;
      const [bx, by] = deck(g.slot);
      bubble(x, g.say, bx, by - s * 26, f, { grow: spring(clamp(a * 4)) * clamp((1.35 - a) * 6), lo: 8, hi: w - 8 });
    });
    if (fear) { const [bx, by] = deck(0); bubble(x, "Uh, crew?", bx, by - s * 27, f, { grow: spring(clamp((now - HIT + 1.15) * 5)), lo: 8, hi: w - 8 }); }
    if (since > 0.75 && now < LOOP - 1.3) { const [bx, by] = deck(0); bubble(x, "Still here!", bx, by - s * 29, f * 1.5, { grow: spring(clamp((since - 0.75) * 4)), fill: C.yellow, ink: C.ink, lo: 8, hi: w - 8 }); }

    // the near sea, flowing into the next section
    wave(x, w, h, sea + s * 4.5, u * 0.012, u * 0.16, t * 1.25, C.blue);
    for (let i = 0; i < 9; i++) { const q = ((i * 0.137 + t * 0.02) % 1.1) - 0.05; box(x, q * w, sea + s * (12 + ((i * 5) % 9)), s * (9 + (i % 3) * 5), s * 1.6, s * 0.8, "#3fa8f6"); }
  };
}

export function FleetHero() {
  return (
    <Scene
      start={start}
      still={11.2}
      label="Friends board a sailing ship by cannon, umbrella, and jetpack until nine are on deck. A giant ban hammer swings at the ship and shatters, and the crew cheers."
      className="-mt-[220px] h-[610px] sm:h-[max(650px,calc(100svh-150px))] sm:max-h-[940px] xl:h-[max(650px,calc(100svh-105px))]"
    />
  );
}
