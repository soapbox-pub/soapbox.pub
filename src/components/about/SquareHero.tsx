import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { bunting, crate, FOLKS, lamp, person, pigeon, say, tree, warden, type Mood, type Said } from "./square";

/* Somebody steps up on a soapbox. The Warden pulls the plug, and the whole square starts talking. */

const LOOP = 18;
const SET = 2.1, HOP = 2.7, TALK = 3.2, YANK = 7.1, RISE = 8.5, HUMBLE = 14;

/** Bystanders: where they stand (-1 to 1), how far back, when they speak, and what they say. */
const crowd: Array<{ who: number; at: number; back: number; up: number; says: Said[] }> = [
  { who: 2, at: -0.33, back: 0, up: 8.5, says: ["I'm still here!", "@note"] },
  { who: 5, at: 0.36, back: 0, up: 9.05, says: ["Me too!", "@heart"] },
  { who: 7, at: -0.6, back: 0, up: 9.45, says: ["Listen to this", "@star"] },
  { who: 10, at: 0.19, back: 1, up: 9.8, says: ["Hi!", "@spark"] },
  { who: 4, at: -0.17, back: 1, up: 10.1, says: ["@heart", "@star"] },
  { who: 8, at: -0.86, back: 0, up: 10.4, says: ["@note", "Bonjour!"] },
  { who: 3, at: 0.53, back: 1, up: 10.7, says: ["@star", "Yes!"] },
  { who: 12, at: -0.47, back: 1, up: 10.95, says: ["@spark", "@note"] },
  { who: 6, at: -0.74, back: 1, up: 11.2, says: [] },
  { who: 1, at: -1, back: 1, up: 11.4, says: ["@heart", "At last!"] },
];
/** On a phone, only these neighbors fit. */
const PHONE: Record<number, number> = { 7: -0.4, 2: -0.225, 10: 0.145, 5: 0.225 };
const BUBBLE = [C.white, C.cyan, C.pink, C.yellow, C.white];

function start() {
  const paper = confetti(19), r = dice(41);
  /** Small voices rising from the far side of the square. */
  const far = Array.from({ length: 34 }, (_, i) => ({ q: (i + 0.5) / 34 + (r() - 0.5) * 0.02, who: Math.floor(r() * FOLKS.length), at: RISE + 0.6 + r() * 4, c: BUBBLE[Math.floor(r() * 5)], v: r() }));
  let round = -1, popped = false, party = false;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, wide = w > h * 1.15;
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); popped = party = false; }
    x.clearRect(0, 0, w, h);
    const s = Math.min(h * 0.0112, w * (wide ? 0.0078 : 0.0108)), ground = h * 0.86, cx = w * 0.5, span = wide ? Math.min(w * 0.5, h * 1.02) : w * 0.52;
    const out = clamp((now - LOOP + 0.7) / 0.7), loud = clamp((now - RISE) / 5.4);

    // trees, flags, and the paving
    const back = ground - s * 13;
    for (let i = 0; i < (wide ? 11 : 5); i++) { const q = (i + 0.5) / (wide ? 11 : 5), big = 0.86 + ((i * 7) % 5) * 0.08; tree(x, q * w, back + s * 1.5, s * 1.32 * big, Math.sin(t * 1.1 + i) * s * 0.25, i % 3 === 1 ? C.lime : "#8fcc37", "#5fae2c"); }
    const posts = wide ? [0.03, 0.34, 0.66, 0.97] : [0.04, 0.96];
    posts.forEach((p) => lamp(x, p * w, back + s * 2.5, s));
    for (let i = 1; i < posts.length; i++) bunting(x, [posts[i - 1] * w, back - s * 39], [posts[i] * w, back - s * 39], s * 5, s * 4, t, [C.pink, C.white, C.blue, C.ink, C.cyan]);
    x.fillStyle = "#ffb61a"; x.beginPath(); x.moveTo(0, back + s); x.quadraticCurveTo(cx, back - s * 1.6, w, back + s); x.lineTo(w, h); x.lineTo(0, h); x.fill();
    x.strokeStyle = "#ffc747"; x.lineWidth = s * 1.5;
    for (const q of [30, 56, 88, 128]) { x.beginPath(); x.ellipse(cx, ground + s * 1.5, s * q, s * q * 0.17, 0, 0, 7); x.stroke(); }

    // the far crowd, and its voices floating up over the trees
    far.forEach((f, i) => {
      if (!wide && i % 2) return;
      const on = spring(clamp((now - f.at) * 2.5)) * (1 - out);
      if (on <= 0) return;
      const fx = f.q * w, fy = back + s * (3.4 + (i % 3) * 1.1);
      person(x, fx, fy - Math.abs(Math.sin(t * 5 + i)) * s, s * 0.46 * on, FOLKS[f.who], { up: 0.4 + Math.sin(t * 6 + i) * 0.3, mood: "cheer" });
      for (let q = 0; q < 2; q++) { const rise = ((t * 0.17 + f.v + q * 0.5) % 1), a = Math.sin(rise * Math.PI); if (now - f.at < rise * 5) continue; circle(x, fx + Math.sin(rise * 6 + i) * s * 3, fy - s * 13 - rise * h * 0.62, s * (1 + f.v * 1.5) * a * (1 - out), f.c); }
    });

    // the socket everybody's voice used to run through
    const px = wide ? cx + span * 0.82 : w * 0.95, py = ground - s * 2, pulled = now > YANK;
    box(x, px - s * 2.6, py - s * 15, s * 5.2, s * 15, s * 1.4, "#7b7394"); box(x, px - s * 1.8, py - s * 13.4, s * 3.6, s * 4.4, s * 0.9, C.white); circle(x, px - s * 0.75, py - s * 11.2, s * 0.42, C.ink); circle(x, px + s * 0.75, py - s * 11.2, s * 0.42, C.ink);

    // the Warden
    const enter = clamp((now - 4.7) / 2), wx0 = w + s * 14, home = px + s * (wide ? 9 : -9), leave = clamp((now - HUMBLE) / 0.6);
    const wx = wx0 + (home - wx0) * enter, sneaking = enter > 0 && enter < 1, stood = spring(leave) * s * 6;
    const plugEnd: readonly [number, number] = pulled ? [wx + s * (wide ? -6.6 : 5.6), py - s * (19 - 6 * clamp((now - RISE - 1) * 2)) - stood * 0.4] : [px, py - s * 11.2];

    const seats = (wide ? crowd : crowd.filter((c) => c.who in PHONE)).map((c) => ({ ...c, x: wide ? cx + c.at * span : cx + PHONE[c.who] * w, y: ground - c.back * s * 5.4, z: s * (c.back ? 0.86 : 1) }));
    const words = Math.max(wide ? 17 * (x.canvas.width / Math.max(1, x.canvas.clientWidth)) : 0, s * (wide ? 3.5 : 4));
    const bystander = (c: (typeof seats)[number], i: number) => {
      const on = clamp((now - c.up) * 2.6) * (1 - out), lift = spring(on) * c.z * 8.6;
      const heard = now > TALK + 0.4 && now < YANK, hush = now > YANK + 0.15 && now < c.up;
      const mood: Mood = on > 0 ? (Math.floor(t * 2.2 + i) % 3 ? "cheer" : "talk") : hush ? "worry" : heard ? "smile" : "bored";
      const toward = c.x < cx ? 1 : -1, hop = on >= 1 ? Math.max(0, Math.sin(t * 6 + i * 1.7)) * c.z * 0.9 : 0;
      x.fillStyle = "#f0a000"; x.beginPath(); x.ellipse(c.x, c.y + c.z * 0.2, c.z * 7.4, c.z * 1.3, 0, 0, 7); x.fill();
      if (on > 0) crate(x, c.x, c.y, c.z * 13 * Math.min(1, on * 2), Math.max(1, lift), { logo: on > 0.8 });
      person(x, c.x, c.y - lift - hop, c.z, FOLKS[c.who], { mood, up: on > 0 ? 0.55 + Math.sin(t * 5 + i * 2) * 0.35 : 0, look: on > 0 ? Math.sin(t * 1.3 + i) * 0.7 : hush ? toward : heard ? toward : 0, flip: toward < 0 });
    };
    const reply = (c: (typeof seats)[number], i: number) => {
      const age = now - c.up - 0.25;
      if (age < 0 || out > 0 || !c.says.length) return;
      // On a phone, the Warden's question needs this neighbor's room.
      if (!wide && c.who === 5 && now > HUMBLE + 0.4) return;
      const beat = age % 2.6, line = c.says[Math.floor(age / 2.6) % c.says.length];
      if (beat < 2.15) say(x, line, c.x, c.y - c.z * 36 - Math.sin(t * 2 + i) * s * 0.5, words * (c.back ? 0.86 : 1), { fill: BUBBLE[(i + Math.floor(age / 2.6)) % 5], grow: spring(clamp(beat * 5)) * clamp((2.15 - beat) * 8), lo: s, hi: w - s });
    };
    seats.forEach((c, i) => c.back && bystander(c, i));

    // the speaker walks in with a box, sets the box down, and steps up
    const walk = clamp(now / SET), sx = -s * 16 + (cx + s * 16) * (1 - Math.pow(1 - walk, 1.6)), hop = clamp((now - HOP) / 0.4), high = s * 10.6;
    const down = clamp((now - SET) / 0.35), boxX = sx + s * 9 * (1 - down) + (cx - sx) * down, boxY = ground - s * 9.6 * (1 - ease(down));
    const leaving = out > 0 ? out : 0;
    x.globalAlpha = 1 - leaving;
    x.fillStyle = "#f0a000"; x.beginPath(); x.ellipse(cx, ground + s * 0.4, s * 13 * clamp(now), s * 1.9, 0, 0, 7); if (now > SET) x.fill();
    const talking = now > TALK && (now < YANK || now > RISE + 0.9), fright = now > YANK && now < RISE + 0.4;
    const jumpY = hop > 0 ? high * ease(hop) + Math.sin(hop * Math.PI) * s * 7 : 0, side = cx - s * 11.5 * (1 - hop) * (now > SET ? 1 : 0);
    const herX = now < SET ? sx : side, beat = talking ? Math.sin(t * 7) : 0;
    // the microphone and its cord
    if (now > HOP) {
      const mic = spring(clamp((now - HOP) * 3)), mx = cx + s * 6.4, my = ground - high;
      x.strokeStyle = C.ink; x.lineCap = "round"; x.lineWidth = s * 0.75;
      x.beginPath(); x.moveTo(mx, my); x.bezierCurveTo(mx + s * 5, ground + s * 5, plugEnd[0] - s * 26, ground + s * 6, plugEnd[0] + (pulled ? s * 0.4 : 0), plugEnd[1]); x.stroke();
      crate(x, boxX, boxY, s * 21, high);
      const droop = pulled ? ease(clamp((now - YANK) * 3)) * 1.1 : 0;
      x.save(); x.translate(mx, my); x.scale(1, mic); box(x, -s * 0.45, -s * 15, s * 0.9, s * 15, s * 0.4, C.ink); box(x, -s * 2, -s * 0.8, s * 4, s * 0.9, s * 0.4, C.ink); x.translate(0, -s * 15); x.rotate(droop); box(x, -s * 1, -s * 4.4, s * 2, s * 4.6, s * 1, C.ink); circle(x, 0, -s * 4.6, s * 1.7, "#7b7394"); x.restore();
      if (talking && !pulled) for (let i = 0; i < 3; i++) { const q = (t * 1.1 + i / 3) % 1; x.globalAlpha = (1 - q) * (1 - leaving); x.strokeStyle = C.white; x.lineWidth = s * 1.1; for (const e of [0, Math.PI]) { x.beginPath(); x.arc(cx, ground - high - s * 20, s * (17 + q * 22), e - 0.45, e + 0.45); x.stroke(); } x.globalAlpha = 1 - leaving; }
    } else crate(x, boxX, boxY, s * 21, high);
    const carry = now < SET + 0.2;
    person(x, herX, ground - jumpY - (talking ? Math.max(0, beat) * s * 0.5 : 0), s * 1.12, FOLKS[0], {
      step: now < SET ? t * 10 : undefined,
      l: carry ? [1.4, -9.5] : fright ? [-4, -13.4] : talking ? [-8.6, -17 + beat * 2.4] : undefined,
      r: carry ? [5.4, -10.4] : fright ? [4, -13.4] : talking ? [now < YANK ? 4.6 : 8.6, now < YANK ? -14.8 : -20 - beat * 2] : undefined,
      mood: fright ? "worry" : talking ? (Math.sin(t * 11) > -0.2 ? (now > RISE ? "cheer" : "talk") : "smile") : "smile", look: fright ? 1 : talking ? Math.sin(t * 1.6) : 0.6,
    });
    x.globalAlpha = 1;

    // pigeons leave when the shouting starts
    for (let i = 0; i < 3; i++) {
      const gx = cx + span * [-0.24, 0.6, -0.5][i], away = clamp((now - RISE - i * 0.15) / 1.8);
      if (away < 1 && now > 0.4) pigeon(x, gx + away * w * (i % 2 ? 0.3 : -0.3), ground + s * 4.6 - Math.pow(away, 1.4) * h, s * 0.95, t + i * 1.3, { fly: away, flip: i % 2 === 0 });
    }

    seats.forEach((c, i) => !c.back && bystander(c, i));

    if (enter > 0) {
      if (leave > 0) crate(x, wx, py + s * 2, s * 13 * Math.min(1, leave * 2), Math.max(1, stood), { logo: leave > 0.8 });
      const smug = now > YANK && now < RISE + 0.6, lost = now > RISE + 0.6 && leave === 0, dir = wide ? -1 : 1;
      warden(x, wx + (lost ? Math.sin(t * 3) * s * 1.4 : 0), py + s * 2 - stood, s * 1.08, {
        step: sneaking ? t * 6.5 : lost ? t * 7 : undefined, lean: sneaking ? -0.16 : 0,
        l: dir < 0 ? (now > YANK - 0.35 && now < YANK ? [-7.4, -11.5] : pulled ? [-6.2, -19 + 6 * clamp((now - RISE - 1) * 2)] : sneaking ? [-6, -17] : undefined) : leave ? [-7, -20] : undefined,
        r: dir > 0 ? (now > YANK - 0.35 && now < YANK ? [7.6, -11.5] : pulled ? [5.4, -19 + 6 * clamp((now - RISE - 1) * 2)] : undefined) : sneaking ? [4, -17] : leave ? [7, -21] : undefined,
        mood: lost || leave ? "worry" : "smile", look: lost ? Math.sin(t * 5) : smug ? -0.8 : -0.6,
      });
      if (pulled) { x.save(); x.translate(plugEnd[0], plugEnd[1]); x.rotate(-0.5); box(x, -s * 1.6, -s * 1.4, s * 3.2, s * 2.8, s * 0.8, C.ink); box(x, -s * 1.1, -s * 3.2, s * 0.6, s * 2, 0, C.white); box(x, s * 0.5, -s * 3.2, s * 0.6, s * 2, 0, C.white); x.restore(); }
      if (now > YANK && now < YANK + 0.5) { x.strokeStyle = C.white; x.lineWidth = s * 1.2; x.lineCap = "round"; const q = ease((now - YANK) * 3); for (let i = 0; i < 7; i++) { const a = i * 0.9; x.beginPath(); x.moveTo(px + Math.cos(a) * s * 5 * q, py - s * 11 + Math.sin(a) * s * 5 * q); x.lineTo(px + Math.cos(a) * s * 9 * q, py - s * 11 + Math.sin(a) * s * 9 * q); x.stroke(); } }
      if (now > YANK + 0.3 && now < RISE + 0.1) say(x, "Quiet, please", wx, py - s * 31, words, { fill: C.ink, ink: C.white, grow: spring(clamp((now - YANK - 0.3) * 5)), lo: s, hi: w - s });
      if (now > HUMBLE + 0.8 && !out) say(x, "Can I try?", wx, py - s * 31 - stood, words * 1.05, { fill: C.ink, ink: C.white, grow: spring(clamp((now - HUMBLE - 0.8) * 5)), lo: s, hi: w - s });
    }

    // what gets said
    seats.forEach((c, i) => c.back && reply(c, i));
    seats.forEach((c, i) => !c.back && reply(c, i));
    const mouth = ground - high - s * 32, f = words * 1.5;
    if (now > TALK && now < YANK) say(x, now < 5.1 ? "Hello, world!" : wide ? "I have something to say" : ["I have something", "to say"], cx, mouth, f, { fill: C.white, grow: spring(clamp((now - (now < 5.1 ? TALK : 5.1)) * 5)), lo: s, hi: w - s });
    if (now >= YANK && !popped) { popped = true; paper.burst(cx, mouth - f * 1.6, 26, h * 0.4); }
    if (now > RISE + 0.9 && !out) say(x, now < 11.6 ? "Can you hear me now?" : now < 14 ? "Speak up, neighbors!" : "Welcome to the square", cx, mouth - s * 2, f * (wide ? 1.14 : 0.92), { fill: C.pink, grow: spring(clamp((now - (now < 11.6 ? RISE + 0.9 : now < 14 ? 11.6 : 14)) * 5)), lo: s, hi: w - s });
    if (now > 12.4 && !party) { party = true; for (let i = 0; i < 7; i++) paper.burst(w * (0.08 + i * 0.14), h * 0.5, 20, h * 0.75); }
    paper.draw(x, dt, s * 1.05, h * 0.8);

    // the count
    const voices = now < TALK ? 0 : now < YANK ? 1 : now < RISE ? 0 : Math.round(1 + Math.pow(loud, 1.7) * 846);
    const n = wide ? Math.max(s * 11, h * 0.11) : w * 0.125, bump = 1 + Math.max(0, 1 - Math.abs(now - RISE - 5.4) * 4) * 0.12;
    const cw = w / (x.canvas.width / Math.max(1, x.canvas.clientWidth)), edge = wide ? w - ((Math.max(32, (cw - 1280) / 2)) / cw) * w : w * 0.05, side0: CanvasTextAlign = wide ? "right" : "left";
    text(x, voices.toLocaleString("en-US"), edge, n * 0.62, n * bump, C.ink, side0);
    text(x, voices === 1 ? "voice in the square" : "voices in the square", edge, n * 1.32, n * 0.34, C.ink, side0, 700);
  };
}

export function SquareHero() {
  return (
    <Scene
      start={start}
      still={13.6}
      label="Somebody carries a soapbox into a quiet public square, steps up, and speaks into a microphone. A suit with a padlock for a head pulls the plug. One neighbor after another steps onto a soapbox of their own until the square holds 847 voices, and the padlock asks for a turn."
      className="mt-6 h-[480px] sm:mt-0 sm:h-[max(480px,calc(100svh-330px))] sm:max-h-[760px]"
    />
  );
}
