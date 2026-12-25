import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { bubble, cloud, CREW, sailor, swell, wave, armadaMark } from "./fleet";

/* A Discord server gets packed onto a cargo ship: channels, roles, emoji, and years of messages. The old dock sinks. */

const LOOP = 15;
const cargo = [
  { name: "#general", color: C.pink, at: 0.5 }, { name: "#memes", color: C.cyan, at: 1.45 }, { name: "#raids", color: C.lime, at: 2.35 },
  { name: "Roles", color: C.violet, at: 3.2 }, { name: "Custom emoji", color: C.white, at: 4 }, { name: "#music", color: C.green, at: 4.75 },
  { name: "10,000 messages", color: C.yellow, at: 5.6 },
];
/** Where each crate starts on the dock and ends on the ship: column, row, and width in columns. */
const FROM = [[0, 2, 1], [1, 2, 1], [0, 1, 1], [1, 1, 1], [2, 1, 1], [2, 0, 1], [0, 0, 2]];
const TO = [[0, 0, 1], [1, 0, 1], [2, 0, 1], [0, 1, 1], [1, 1, 1], [2, 1, 1], [0.5, 2, 2]];
const RIDE = 1.75, SAIL = 9.6;
const walkers = [{ who: 1, at: 1.2 }, { who: 4, at: 2.5 }, { who: 5, at: 3.7 }, { who: 2, at: 4.9 }, { who: 8, at: 6 }];

function start() {
  const paper = confetti(52);
  let round = -1, landed = 0, away = false;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, wide = w > h * 1.2, s = wide ? Math.min(h * 0.0072, w * 0.0046) : w * 0.0062;
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); landed = 0; away = false; }
    const sea = h * (wide ? 0.8 : 0.82), u = Math.min(h, w);
    x.clearRect(0, 0, w, h);
    // evening sun, half in the water
    const sunX = w * (wide ? 0.5 : 0.52), sunY = sea - u * 0.05, sunR = u * (wide ? 0.27 : 0.34);
    x.save(); x.translate(sunX, sunY); x.rotate(t * 0.04); x.fillStyle = "#ffa347"; for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(sunR * 1.12, -sunR * 0.1); x.lineTo(w * 0.9, -w * 0.075); x.lineTo(w * 0.9, w * 0.075); x.lineTo(sunR * 1.12, sunR * 0.1); x.fill(); } x.restore();
    circle(x, sunX, sunY, sunR, C.yellow);
    for (let i = 0; i < 3; i++) cloud(x, ((i * 0.43 * w + t * u * 0.016) % (w * 1.3)) - w * 0.15, h * (wide ? 0.14 + (i % 2) * 0.1 : 0.2 + (i % 2) * 0.06), u * 0.035);
    wave(x, w, h, sea - u * 0.035, u * 0.006, u * 0.12, -t * 0.7, "#0a7ad4");

    // The dock runs off the edge on phones, so its crates stand one place over.
    const side = wide ? 0 : 1;
    const cw = s * 26, ch = s * 16, gap = s * 1.6;
    const sink = ease((now - SAIL - 0.3) / 3.2), sail = Math.pow(clamp((now - SAIL) / 4.2), 1.8), back = 1 - ease(now / 0.7);
    const dockX = wide ? w * 0.05 : -s * 26, dockY = sea - s * 21 + sink * s * 95, lean = sink * -0.16;
    const shipX = (wide ? w * 0.61 : w * 0.41) + sail * w * 0.9 + back * w * 0.8, bob = swell(shipX, sea, u * 0.007, u * 0.13, t * 1.2) - sea;
    const done = cargo.filter((c) => now >= c.at + RIDE).length, load = done * s * 0.5, deckY = sea - s * 15 + bob + load;

    // the old dock
    x.save();
    x.translate(dockX, dockY); x.rotate(lean);
    for (const p of [8, 40, 74, 92]) box(x, p * s, s * 4, s * 5, s * 60, s, "#3a4394");
    box(x, -s * 4, 0, s * 104, s * 7, s * 2, "#5865f2");
    // its sign
    box(x, s * 92, -s * 38, s * 3.2, s * 40, s, "#3a4394");
    x.save(); x.translate(s * 93, -s * 38); x.rotate(0.05 + sink * 0.5); box(x, -s * 20, -s * 9, s * 40, s * 17, s * 3.5, "#5865f2"); text(x, "Discord", 0, -s * 0.2, s * 9, C.white); x.restore();
    cargo.forEach((c, i) => {
      if (now >= c.at) return;
      const [col, row, span] = FROM[i], a = spring(clamp((now + 0.4 - i * 0.03) * 3));
      crate(x, s * 1 + (col + side) * (cw + gap), -(row + 1) * (ch + s * 0.6), cw * span + (span - 1) * gap, ch * a, s, c.name, c.color);
    });
    x.restore();

    // the gangplank
    const plank0 = dockX + s * 99, shipL = shipX - s * 40;
    if (now < SAIL - 0.2 && back < 0.02) { x.strokeStyle = "#7a3f10"; x.lineWidth = s * 2.6; x.lineCap = "round"; const k = ease((now - 0.4) * 2); x.beginPath(); x.moveTo(plank0, sea - s * 20); x.lineTo(plank0 + (shipL - plank0) * k, sea - s * 20 + (deckY - sea + s * 18) * k); x.stroke(); }

    // the ship
    x.save();
    x.translate(shipX, deckY); x.rotate(Math.sin(t * 1.2) * 0.012 - sail * 0.05);
    // bridge at the stern
    x.save(); x.translate(s * 13, 0);
    box(x, s * 56, -s * 34, s * 26, s * 36, s * 3, C.white);
    box(x, s * 53, -s * 38, s * 32, s * 6, s * 2.5, C.pink);
    for (const q of [0, 1]) box(x, s * (59 + q * 11), -s * 27, s * 8, s * 8, s * 1.6, "#19e0ea");
    armadaMark(x, s * 69, -s * 9, s * 6.6, C.ink);
    box(x, s * 62, -s * 58, s * 13, s * 21, s * 2, C.ink); box(x, s * 62, -s * 52, s * 13, s * 6, 0, C.pink);
    if (now > SAIL - 0.8) for (let q = 0; q < 6; q++) { const r = (t * 0.55 + q / 6) % 1; x.globalAlpha = 1 - r; circle(x, s * (68 - r * 34), -s * (61 + r * 34), s * (4 + r * 9), C.white); x.globalAlpha = 1; }
    x.restore();
    cargo.forEach((c, i) => {
      if (now < c.at + RIDE) return;
      const [col, row, span] = TO[i], q = now - c.at - RIDE, sq = 1 - Math.max(0, 0.22 - q) * 1.2;
      crate(x, -s * 18 + col * (cw + gap), -(row + 1) * (ch + s * 0.6) - s * 0.5 + ch * (1 - sq), cw * span + (span - 1) * gap, ch * sq, s, c.name, c.color);
    });
    walkers.forEach((p, i) => {
      if (now < p.at + 2.6) return;
      const joy = now > SAIL;
      const at = -26 - i * 7.2;
      sailor(x, at * s, Math.min(0, (at + 40) * 0.42) * s - (joy ? Math.abs(Math.sin(t * 7 + i)) * s * 4 : 0), s * 0.86, CREW[p.who], { left: joy ? 0.95 : 0.1, right: joy ? 0.95 : 0.3, mood: joy ? "cheer" : "smile" });
    });
    x.fillStyle = C.ink; x.beginPath(); x.moveTo(-s * 62, -s * 9); x.lineTo(-s * 40, 0); x.lineTo(s * 101, 0); x.lineTo(s * 97, s * 34); x.lineTo(-s * 44, s * 34); x.quadraticCurveTo(-s * 58, s * 14, -s * 62, -s * 9); x.fill();
    x.strokeStyle = C.pink; x.lineWidth = s * 2.6; x.lineCap = "round"; x.beginPath(); x.moveTo(-s * 61, -s * 8.4); x.lineTo(-s * 40, 0); x.lineTo(s * 100, 0); x.stroke();
    const moved = Math.round(ease((now - 1.6) / 6.6) * 10000);
    text(x, `${moved.toLocaleString("en-US")} messages`, s * 22, s * 9.4, s * 8.6, C.yellow);
    x.restore();

    // friends walk across, each with a box
    walkers.forEach((p, i) => {
      const k = (now - p.at) / 2.6;
      if (k <= 0 || k >= 1) return;
      const x0 = dockX + s * 78, x1 = shipX - s * 36, px = x0 + (x1 - x0) * k, onPlank = clamp((px - plank0) / Math.max(1, shipL - plank0)), py = px < plank0 ? sea - s * 21 : sea - s * 21.5 + (deckY - sea + s * 20) * onPlank;
      sailor(x, px, py - Math.abs(Math.sin(t * 9 + i)) * s * 0.9, s * 0.86, CREW[p.who], { left: 0.45, right: 0.45, step: t * 11 + i, mood: "smile" });
      box(x, px - s * 3.6, py - s * 12, s * 7.2, s * 5.6, s, "#c98a4b"); box(x, px - s * 0.8, py - s * 12, s * 1.6, s * 5.6, 0, "#e9c08f");
    });

    // the crane: an overhead rail with hooks running along
    const rail = wide ? h * 0.07 : h * 0.115;
    if (now < SAIL + 0.6) {
      x.globalAlpha = 1 - clamp((now - SAIL) * 2);
      box(x, -10, rail - s * 1.6, w + 20, s * 3.2, 0, C.ink);
      x.globalAlpha = 1;
    }
    cargo.forEach((c, i) => {
      const k = (now - c.at) / RIDE;
      if (k <= 0 || k >= 1) return;
      const [c0, r0, span] = FROM[i], [c1, r1] = TO[i], width = cw * span + (span - 1) * gap;
      const x0 = dockX + s * 1 + (c0 + side) * (cw + gap), y0 = dockY - (r0 + 1) * (ch + s * 0.6), x1 = shipX - s * 18 + c1 * (cw + gap), y1 = deckY - (r1 + 1) * (ch + s * 0.6);
      const high = rail + s * 14, up = ease(k / 0.3), over = clamp((k - 0.22) / 0.52), slide = over * over * (3 - 2 * over), down = clamp((k - 0.74) / 0.26);
      const px = x0 + (x1 - x0) * slide, py = k < 0.74 ? y0 + (high - y0) * up : high + (y1 - high) * down * down, sway = Math.sin(over * Math.PI * 2) * -0.13;
      const cx = px + width / 2;
      circle(x, cx, rail, s * 3.2, C.pink);
      x.strokeStyle = C.ink; x.lineWidth = s * 0.9; x.beginPath(); x.moveTo(cx, rail); x.lineTo(cx, py - s * 7); x.lineTo(cx - width * 0.36, py); x.moveTo(cx, py - s * 7); x.lineTo(cx + width * 0.36, py); x.stroke();
      x.save(); x.translate(cx, py - s * 7); x.rotate(sway); crate(x, -width / 2, s * 7, width, ch, s, c.name, c.color); x.restore();
    });
    if (done > landed) { landed = done; const [c1, r1, span] = TO[done - 1]; paper.burst(shipX - s * 18 + c1 * (cw + gap) + (cw * span) / 2, deckY - r1 * ch, done === cargo.length ? 60 : 10, u * (done === cargo.length ? 0.8 : 0.3)); }
    if (now > SAIL && !away) { away = true; for (let i = 0; i < 5; i++) paper.burst(shipX + (i - 2) * s * 26, deckY - s * 40, 16, u * 0.7); }

    if (now > 8 && now < SAIL + 1.7) bubble(x, "All aboard!", shipX + s * 24, deckY - s * 55, s * 9, { grow: spring(clamp((now - 8) * 4)) * clamp((SAIL + 1.7 - now) * 6), lo: 8, hi: w - 8 });
    wave(x, w, h, sea + s * 5, u * 0.009, u * 0.13, t * 1.2, C.blue);
    for (let i = 0; i < 7; i++) { const q = ((i * 0.157 + t * 0.015) % 1.1) - 0.05; box(x, q * w, sea + s * (14 + ((i * 5) % 9)), s * (10 + (i % 3) * 5), s * 1.7, s * 0.85, "#3fa8f6"); }
    if (sink > 0.35 && sink < 1) for (let i = 0; i < 5; i++) { const r = (t * 0.9 + i / 5) % 1; circle(x, dockX + s * (14 + i * 17), sea + s * (9 - r * 7), s * (1 + r * 3), "#cfe6ff"); }
    paper.draw(x, dt, u * 0.012, h * 0.9);
  };
}

function crate(x: CanvasRenderingContext2D, l: number, t: number, w: number, h: number, s: number, name: string, color: string) {
  box(x, l, t, w, h, s * 1.8, color);
  x.fillStyle = "rgba(29,15,48,0.14)";
  for (let i = 0; i < 2; i++) { x.fillRect(l + s * 1.8, t + (i ? h - s * 2.6 : s * 1.4), w - s * 3.6, s * 1.2); }
  let f = s * 6.3;
  x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
  const wide = x.measureText(name).width;
  if (wide > w - s * 2.4) f *= (w - s * 2.4) / wide;
  if (h > s * 9) text(x, name, l + w / 2, t + h / 2 + f * 0.05, f, color === C.violet ? C.white : C.ink);
}

export function MovingDay() {
  return (
    <Scene
      start={start}
      still={8.9}
      label="A crane lifts crates marked general, memes, raids, Roles, Custom emoji, and 10,000 messages off a dock named Discord and onto a cargo ship. Friends carry boxes across the gangplank. The ship sails away as the old dock sinks."
      className="h-[520px] sm:h-[min(680px,74svh)] sm:min-h-[520px]"
    />
  );
}
