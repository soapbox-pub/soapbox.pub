import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { cloud, CREW, DECK, sailor, ship, swell, wave, type Ship } from "./fleet";

/* One command types itself, and a harbor springs up piece by piece. Each building is a part of Armada Stack. */

const LOOP = 14;
const COMMAND = "curl -fsSL https://armada.buzz/install.sh | sudo sh";
/** The same command, broken over two lines on phones. */
const SPLIT = ["curl -fsSL \\", "https://armada.buzz/install.sh | sudo sh"];
/** What goes up, how tall it is, where along the pier (0 to 1), and when. */
const parts = [
  { name: "App", tip: 50, at: 1.9, wide: 0.075, tall: [0.17, 0] },
  { name: "Relay", tip: 74, at: 2.6, wide: 0.2, tall: [0.5, 0] },
  { name: "Files", tip: 45, at: 3.3, wide: 0.335, tall: [0.83, 0] },
  { name: "Calls", tip: 66, at: 4, wide: 0.465, tall: [0.13, 1] },
  { name: "Push", tip: 49, at: 4.6, wide: 0.57, tall: [0.37, 1] },
  { name: "HTTPS", tip: 37, at: 5.2, wide: 0.672, tall: [0.61, 1] },
  { name: "Tor", tip: 60, at: 5.8, wide: 0.775, tall: [0.86, 1] },
] as const;
const VISITORS: Array<{ look: Ship; at: number; crew: number[] }> = [
  { look: { hull: C.pink, trim: C.white, sail: C.white, ink: C.ink, mark: "armada" }, at: 6.7, crew: [0, 1, 6] },
  { look: { hull: C.violet, trim: C.yellow, sail: C.yellow, ink: C.ink, mark: "note" }, at: 7.5, crew: [4, 8] },
  { look: { hull: C.amber, trim: C.ink, sail: C.cyan, ink: C.ink, mark: "pad" }, at: 8.3, crew: [2, 5] },
];
const OPEN = 7.4;

function start() {
  const paper = confetti(41);
  let round = -1, up = 0, opened = false;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, wide = w > h * 1.2, u = Math.min(h, w * (wide ? 0.62 : 1.6));
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); up = 0; opened = false; }
    const leave = clamp((now - LOOP + 0.7) / 0.7), sea = h * 0.86, s = wide ? Math.min(h * 0.0052, w * 0.0031) : w * 0.0062;
    x.clearRect(0, 0, w, h);
    const sunX = w * (wide ? 0.9 : 0.84), sunY = h * (wide ? 0.2 : 0.3), sunR = u * 0.09;
    x.save(); x.translate(sunX, sunY); x.rotate(t * 0.1); x.fillStyle = C.yellow; for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(sunR * 1.16, -sunR * 0.13); x.lineTo(sunR * 1.5, 0); x.lineTo(sunR * 1.16, sunR * 0.13); x.fill(); } x.restore(); circle(x, sunX, sunY, sunR, C.yellow);
    for (let i = 0; i < 4; i++) cloud(x, ((i * 0.33 * w + t * u * 0.017) % (w * 1.3)) - w * 0.15, h * (wide ? 0.27 : 0.26) + (i % 2) * h * 0.07, u * (0.026 + (i % 2) * 0.012));

    // ground levels: one pier on wide screens, two terraces on phones
    const ground = (row: number) => (wide ? h * 0.76 : row ? h * 0.79 : h * 0.545);
    wave(x, w, h, sea - u * 0.05, u * 0.006, u * 0.12, -t * 0.7, "#3fa8f6");
    if (!wide) { x.fillStyle = "#5f8a12"; x.beginPath(); x.moveTo(0, ground(0)); x.lineTo(w, ground(0)); x.lineTo(w, ground(1) + 4); x.lineTo(0, ground(1) + 4); x.fill(); x.fillStyle = "#7ea924"; x.fillRect(0, ground(0), w, s * 4); }
    const pierW = wide ? w * 0.845 : w, pierY = ground(1);
    for (let i = 0; i * s * 30 < pierW - s * 8; i++) box(x, s * 8 + i * s * 30, pierY, s * 5, h - pierY, 0, "#5a3210");
    box(x, -10, pierY, pierW + 10, s * 8, s * 2, "#94521c");
    x.fillStyle = "#7a3f10"; for (let i = 0; i * s * 9 < pierW; i++) x.fillRect(i * s * 9, pierY + s * 0.8, s * 0.8, s * 6.4);

    const lit = now > OPEN;
    parts.forEach((p, i) => {
      const k = clamp((now - p.at) * 2.1), a = spring(k) * (1 - leave);
      const px = (wide ? p.wide : p.tall[0]) * w, py = ground(wide ? 1 : p.tall[1]), z0 = s * (!wide && p.tall[1] ? 0.76 : 1);
      if (k <= 0) { x.globalAlpha = 0.4 * clamp(now * 2); x.strokeStyle = C.ink; x.lineWidth = s * 0.9; x.setLineDash([s * 3, s * 3]); x.beginPath(); x.roundRect(px - s * 14, py - s * 34, s * 28, s * 33, s * 3); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; return; }
      x.save();
      x.translate(px, py); x.scale(z0 * (1 + (1 - a) * 0.12), z0 * a);
      if (i === 0) { // the app: a harbor hall
        box(x, -17, -30, 34, 30, 2, C.pink); x.fillStyle = C.ink; x.beginPath(); x.moveTo(-21, -29); x.lineTo(0, -48); x.lineTo(21, -29); x.fill();
        box(x, -5, -14, 10, 14, 2, C.ink); for (const e of [-12.5, 6]) box(x, e, -24, 6.5, 7, 1, C.yellow); circle(x, 0, -35, 3.6, C.white);
      } else if (i === 1) { // the relay: a lighthouse
        x.fillStyle = C.white; x.beginPath(); x.moveTo(-11, 0); x.lineTo(-7.4, -48); x.lineTo(7.4, -48); x.lineTo(11, 0); x.fill();
        for (const [y0, y1] of [[-7, -17], [-28, -38]]) { const at = (y: number) => 11 + (y / 48) * 3.6; x.fillStyle = C.violet; x.beginPath(); x.moveTo(-at(y0), y0); x.lineTo(-at(y1), y1); x.lineTo(at(y1), y1); x.lineTo(at(y0), y0); x.fill(); }
        box(x, -11, -51, 22, 4, 2, C.ink); box(x, -6.5, -63, 13, 12, 1.5, C.yellow); circle(x, 0, -57, 3.4, C.white); x.fillStyle = C.violet; x.beginPath(); x.moveTo(-9.5, -62.5); x.lineTo(0, -72); x.lineTo(9.5, -62.5); x.fill();
      } else if (i === 2) { // files: a warehouse of locked chests
        box(x, -20, -33, 40, 33, 2, C.cyan); x.fillStyle = "#0a55a3"; x.beginPath(); x.moveTo(-23, -32); x.quadraticCurveTo(0, -53, 23, -32); x.fill();
        box(x, -14, -23, 28, 23, 1.5, C.ink);
        for (const [a0, b0, c0] of [[-12, -9, C.amber], [1, -9, C.pink], [-5.5, -18, C.yellow]] as const) { box(x, a0, b0, 11, 8.4, 1.4, c0); circle(x, a0 + 5.5, b0 + 4.2, 1.5, C.ink); }
      } else if (i === 3) { // calls: a radio mast
        x.strokeStyle = C.ink; x.lineWidth = 2.4; x.lineCap = "round"; x.beginPath(); x.moveTo(-11, 0); x.lineTo(0, -58); x.lineTo(11, 0); for (let q = 1; q < 5; q++) { const b = 11 * (1 - q / 5), y = -11.6 * q; x.moveTo(-b, y); x.lineTo(b, y); x.moveTo(-b, y); x.lineTo(b * 0.8, y + 11.6); } x.stroke();
        circle(x, 0, -60, 4, C.pink);
        for (let q = 0; q < 3; q++) { const r = (t * 0.7 + q / 3) % 1; x.globalAlpha = 1 - r; x.strokeStyle = C.pink; x.lineWidth = 2.2; for (const e of [0, Math.PI]) { x.beginPath(); x.arc(0, -60, 7 + r * 16, e - 0.55, e + 0.55); x.stroke(); } x.globalAlpha = 1; }
      } else if (i === 4) { // push: a bell on a post
        const ring = Math.sin(t * 9) * 0.32 * (Math.sin(t * 1.4) > 0 ? 1 : 0.15);
        box(x, -10, -44, 3, 44, 1.2, "#5a3210"); box(x, 7, -44, 3, 44, 1.2, "#5a3210"); box(x, -13, -47, 26, 4.6, 2, "#5a3210");
        x.save(); x.translate(0, -42); x.rotate(ring); x.fillStyle = C.yellow; x.beginPath(); x.moveTo(-3, 0); x.quadraticCurveTo(-4.8, 11, -8, 15); x.lineTo(8, 15); x.quadraticCurveTo(4.8, 11, 3, 0); x.fill(); circle(x, 0, 16.6, 2.4, C.ink); x.restore();
      } else if (i === 5) { // HTTPS: a gate with a padlock
        box(x, -14, -30, 6, 30, 1.6, C.ink); box(x, 8, -30, 6, 30, 1.6, C.ink); for (let q = 0; q < 3; q++) box(x, -9, -8 - q * 7.4, 18, 3, 1, C.ink); circle(x, -11, -32, 3.4, C.yellow); circle(x, 11, -32, 3.4, C.yellow);
        x.strokeStyle = C.white; x.lineWidth = 2.8; x.beginPath(); x.arc(0, -20, 5, Math.PI, 0); x.stroke(); box(x, -8, -20, 16, 13, 3, C.white); circle(x, 0, -14, 2, C.ink); box(x, -0.8, -14, 1.6, 4.4, 0.8, C.ink);
      } else { // Tor: an onion dome
        box(x, -11, -24, 22, 24, 2, C.white); box(x, -4, -13, 8, 13, 4, C.ink);
        x.fillStyle = "#7a3fc2"; x.beginPath(); x.moveTo(-9, -23); x.bezierCurveTo(-21, -36, -7, -46, 0, -58); x.bezierCurveTo(7, -46, 21, -36, 9, -23); x.fill();
        x.strokeStyle = "#b48be6"; x.lineWidth = 1.7; x.beginPath(); x.moveTo(-3.4, -24); x.bezierCurveTo(-10, -36, -3, -44, 0, -53); x.moveTo(3.4, -24); x.bezierCurveTo(10, -36, 3, -44, 0, -53); x.stroke(); box(x, -11.6, -25.4, 23.2, 3.4, 1.5, C.yellow);
      }
      x.restore();
      // its name
      const f = wide ? Math.max(15, s * 7.4) : 14.5 * (w / 390), z = spring(clamp((now - p.at - 0.2) * 4)) * (1 - leave);
      if (z > 0) { x.save(); x.translate(px, py - p.tip * z0 - f * 1.1); x.scale(z, z); x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const lw = x.measureText(p.name).width + f * 1.1; box(x, -lw / 2, -f * 0.85, lw, f * 1.65, f * 0.5, C.white); text(x, p.name, 0, f * 0.02, f, C.ink); x.restore(); }
    });
    const built = parts.filter((p) => now >= p.at + 0.12).length;
    if (built > up) { up = built; const p = parts[up - 1]; paper.burst((wide ? p.wide : p.tall[0]) * w, ground(wide ? 1 : p.tall[1]) - s * 26, 12, u * 0.32); }

    // ships come in
    VISITORS.forEach((v, i) => {
      if (!wide && i > 1) return;
      const k = ease((now - v.at) / 2.4), out = leave * w * 0.6;
      if (k <= 0) return;
      const goal = wide ? w * (0.2 + i * 0.275) : w * (0.27 + i * 0.47), px = w + s * 80 + (goal - w - s * 80) * k + out, z = s * (wide ? 0.44 : 0.5), y = h * (wide ? 0.955 : 0.945);
      ship(x, px, swell(px, y, u * 0.006, u * 0.12, t * 1.2), z, t + i, v.look, { flip: k < 1, tilt: Math.sin(t * 1.2 + i) * 0.03, aboard: () => v.crew.forEach((c, j) => sailor(x, -30 + j * 28, DECK - (lit ? Math.abs(Math.sin(t * 7 + j)) * 5 : 0), 1.35, CREW[c], { left: 0.95, right: 0.95, mood: "cheer" })) });
    });
    wave(x, w, h, h * (wide ? 0.965 : 0.955), u * 0.006, u * 0.12, t * 1.2, C.blue);

    // the terminal
    const lines = wide ? [COMMAND] : SPLIT, tw = wide ? Math.min(w * 0.56, h * 1.15) : w * 0.94, f = tw / (wide ? 34.5 : 28), extra = (lines.length - 1) * f * 1.5, th = f * 5 + extra, tl = wide ? w * 0.04 : w * 0.03, tt = h * 0.03;
    box(x, tl, tt, tw, th, f * 0.9, C.ink);
    [C.pink, C.yellow, C.green].forEach((c, i) => circle(x, tl + f * (1.3 + i * 1.15), tt + f * 1.05, f * 0.32, c));
    x.font = `600 ${f}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; x.textAlign = "left"; x.textBaseline = "middle";
    let left = Math.floor(clamp((now - 0.2) / 1.4) * lines.join("").length);
    x.fillStyle = C.pink; x.fillText("$", tl + f * 1.05, tt + f * 2.5); x.fillStyle = C.white;
    lines.forEach((l, i) => { x.fillText(l.slice(0, left), tl + f * 2.3, tt + f * (2.5 + i * 1.5)); left = Math.max(0, left - l.length); });
    if (now > 1.8) {
      const pct = clamp((now - 1.8) / 4.6), y = tt + extra + f * 3.95;
      if (pct < 1) { box(x, tl + f * 1.05, y - f * 0.31, tw - f * 2.1, f * 0.62, f * 0.31, "#38235a"); box(x, tl + f * 1.05, y - f * 0.31, Math.max(f * 0.62, (tw - f * 2.1) * pct), f * 0.62, f * 0.31, C.lime); }
      else { x.fillStyle = C.lime; x.fillText("Your harbor is open.", tl + f * 1.05, y); }
    }
    if (lit && !opened) { opened = true; for (let i = 0; i < 6; i++) paper.burst(w * (0.08 + i * 0.16), h * 0.42, 18, u * 0.75); }
    paper.draw(x, dt, u * 0.012, h * 0.9);
  };
}

export function HarborBuild() {
  return (
    <Scene
      start={start}
      still={9.8}
      label="A command runs in a terminal, and a harbor goes up on a pier: a hall for the app, a lighthouse for the relay, a warehouse for files, a radio mast for calls, a bell for push notifications, a locked gate for HTTPS, and an onion dome for Tor. Ships full of friends sail in."
      className="h-[620px] sm:h-[min(680px,74svh)] sm:min-h-[520px]"
    />
  );
}
