import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { CROWD, person } from "@/components/ditto/cast";
import { cart, CARTS, cloud, dork, driver, DRIVERS, flag, plate, tree, type Mark } from "./derby";

/*
 * One builder pushes a crate up a mountain of setup work, ledge after ledge.
 * MKStack carts start at the top and ride down the other side. Then Dork
 * lowers a hook, and the climber gets to ride too.
 */

const LOOP = 16;
/** Work the kit has already done, from the foot of the hill to the top. Each one is in the template's source. */
const ledges = ["Sign-up and login", "Account switching", "Relay connections", "Profile lookups", "Photo uploads", "Light and dark themes", "Interface parts", "Security rules"];
const short = ["Login", "Accounts", "Relays", "Profiles", "Uploads", "Themes", "Interface", "Security"];
const PICKUP = 8.4, TOP = 10.6, OFF = 11.7;
const riders: Array<{ at: number; look: number; who: number; idea: Mark; name: string }> = [
  { at: 0.5, look: 1, who: 1, idea: "pawn", name: "Chess club" },
  { at: 2.3, look: 2, who: 2, idea: "leaf", name: "Plant swap" },
  { at: 4.1, look: 3, who: 3, idea: "note", name: "Open mic" },
  { at: 5.9, look: 4, who: 4, idea: "book", name: "Book club" },
  { at: OFF, look: 0, who: 0, idea: "bulb", name: "Your idea" },
];

function start() {
  const paper = confetti(33);
  let round = -1, live = 0;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP;
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); live = 0; }
    const wide = w > h * 1.15, s = h / 760, vw = w / s, vh = 760;
    x.clearRect(0, 0, w, h);
    x.save(); x.scale(s, s);

    // where things stand
    // On wide screens the section's heading sits over the top left, so the peak starts to the right of it.
    const k = w / window.innerWidth, col = Math.max(32, (window.innerWidth - 1280) / 2) * k;
    const base = vh - 70, peakX = wide ? Math.max(vw * 0.5, (col + 600 * k) / s + 122) : vw * 0.47, peakY = 232, step = (base - peakY - 46) / ledges.length;
    const footX = wide ? peakX - 640 : -14, slope = (k: number) => footX + (peakX - 110 - footX) * k;
    const runEnd = wide ? vw * 1.02 : vw * 1.32, runW = runEnd - peakX - 70;
    const run = (px: number) => { const k = clamp((px - peakX - 70) / (runW * 0.72)); return peakY + (base - peakY) * (1 - Math.cos(k * Math.PI)) / 2; };

    const west = wide ? peakX : 0; // on wide screens clouds stay on the sunny side, away from the words
    for (let i = 0; i < (wide ? 4 : 5); i++) { const span = vw + 240 - west; cloud(x, west + ((i * 263 + t * 11) % span) - 120, 262 + (i % 3) * 62, 17 + (i % 3) * 5); }
    // the hills behind
    for (let i = 0; i < vw / 250 + 1; i++) circle(x, i * 250 + 60, base + 110, 210, "#12c0ca");

    // the mountain: steps on one side, a slide on the other
    x.fillStyle = "#5b3f8c"; x.beginPath(); x.moveTo(footX - 60, vh); x.lineTo(footX - 60, base);
    for (let i = 0; i < ledges.length; i++) { const px = slope((i + 0.2) / ledges.length), py = base - (i + 1) * step; x.lineTo(px, base - i * step); x.lineTo(px + 6, py); }
    x.lineTo(peakX - 110, base - ledges.length * step); x.lineTo(peakX - 104, peakY); x.lineTo(peakX + 70, peakY);
    for (let px = peakX + 70; px <= Math.max(runEnd, vw) + 40; px += 14) x.lineTo(px, run(px));
    x.lineTo(vw + 60, vh); x.fill();
    // snow on the peak, and the ground
    x.fillStyle = C.white; x.beginPath(); x.moveTo(peakX - 108, peakY + 20); x.lineTo(peakX - 104, peakY); x.lineTo(peakX + 70, peakY); for (let px = peakX + 70; px <= peakX + 130; px += 10) x.lineTo(px, run(px));
    x.lineTo(peakX + 92, peakY + 30); x.lineTo(peakX + 60, peakY + 52); x.lineTo(peakX + 24, peakY + 24); x.lineTo(peakX - 14, peakY + 46); x.lineTo(peakX - 52, peakY + 20); x.lineTo(peakX - 84, peakY + 34); x.fill();
    x.fillStyle = "#23c258"; x.fillRect(-10, base, vw + 20, vh - base + 10);
    for (const [k, z] of [[0.02, 78], [0.975, 96]] as const) if (wide) tree(x, vw * k, base + 12, z);

    // the ledges, with their signs
    const pushing = now < PICKUP ? now : PICKUP;
    // up two ledges, slide back one, up again
    const climb = pushing < 2.6 ? (pushing / 2.6) * 2 : pushing < 3.1 ? 2 - (pushing - 2.6) * 2 : pushing < 6.4 ? 1 + ((pushing - 3.1) / 3.3) * 2 : 3;
    const at = Math.min(ledges.length - 1, Math.floor(climb + 0.02));
    ledges.forEach((l, i) => {
      const px = slope((i + 0.2) / ledges.length) + 8, py = base - (i + 1) * step, on = i <= at && now < PICKUP;
      x.fillStyle = i % 2 ? "#8a66c9" : "#9b7ad8"; x.fillRect(px - 2, py + step, wide ? 118 : 112, 6);
      const size = wide ? 24 : 27, lx = px + (wide ? 132 : 122);
      x.font = `800 ${size}px "Outfit Variable", Outfit, sans-serif`; x.textAlign = "left"; x.textBaseline = "middle"; x.fillStyle = on ? C.yellow : C.white;
      x.fillText(wide ? l : short[i], lx, py + step * 0.6);
    });

    // the start gate on the peak
    for (const px of [peakX - 92, peakX + 52]) box(x, px, peakY - 122, 9, 126, 3, C.ink);
    box(x, peakX - 108, peakY - 150, 186, 44, 12, C.blue); text(x, "MKStack", peakX - 15, peakY - 127, 30, C.white);

    // the slide
    x.strokeStyle = C.ink; x.lineWidth = 16; x.lineCap = "round"; x.beginPath(); for (let px = peakX - 88; px <= vw + 30; px += 10) x.lineTo(px, run(px) + 1); x.stroke();
    x.strokeStyle = C.yellow; x.lineWidth = 10; x.beginPath(); for (let px = peakX - 88; px <= vw + 30; px += 10) x.lineTo(px, run(px)); x.stroke();

    // friends at the bottom of the slide
    if (wide) for (let i = 0; i < 7; i++) { const joy = Math.max(0, ...riders.map((q) => 1 - Math.abs(now - q.at - 2.6) / 1)), cheer = now > OFF + 1.6 ? 1 : joy, px = vw - 44 - i * 52; person(x, px, base + 62 - Math.abs(Math.sin(t * 7 + i * 1.7)) * 18 * cheer, 30, CROWD[(i * 4 + 3) % CROWD.length], { left: 0.1 + cheer * 0.8, right: 0.1 + cheer * 0.85, flip: true }); }

    // carts on their way down
    let done = 0;
    riders.forEach((r) => {
      const a = now - r.at; if (a < -1.1) return;
      const k = clamp(a / 3), far = vw + 170 - peakX, px = peakX - 14 + far * (0.2 * k + 0.8 * k * k), py = run(px) - 5;
      if (k >= 1) { done++; return; }
      const mine = r.at === OFF; if (mine && now < TOP) return;
      const lift = a < 0 ? spring(clamp((a + 1.1) * 2)) : 1;
      const tilt = Math.atan2(run(px + 26) - run(px - 26), 52);
      x.save(); x.translate(px, py - (1 - lift) * 190); x.rotate(tilt); x.scale(0.92, 0.92);
      cart(x, t, (px / 14) % 6.283, CARTS[r.look], { who: DRIVERS[r.who], up: k > 0.12 ? 0.9 + Math.sin(t * 14) * 0.1 : 0, idea: r.idea, copilot: mine, flagColor: mine ? C.yellow : C.white });
      x.restore();
      // the app's name rides along
      const wait = wide ? 0.45 : 1.15; if (a > wait && k < 0.93) plate(x, r.name, clamp(px + 8, 90, vw - 90), py - 138 - tilt * 6, mine ? 27 : 24, mine ? C.yellow : C.white, C.ink, spring(clamp((a - wait) * 4)));
    });
    if (done > live) { live = done; paper.burst(w * 0.9, h * 0.72, live === riders.length ? 60 : 16, h * 0.5); if (live === riders.length) for (let i = 0; i < 5; i++) paper.burst(w * (0.12 + i * 0.19), h * 0.35, 24, h * 0.7); }

    // the climber, with a crate on square wheels
    const cp = climb - Math.floor(climb), row = Math.floor(climb), bounce = Math.abs(Math.sin(t * 7)) * 3;
    const spot = (q: number) => ({ x: slope((q + 0.2) / ledges.length) + 36, y: q <= 0 ? base : base - q * step });
    const from = spot(row), to = spot(row + 1), mix = ease((cp - 0.55) / 0.45), cx = from.x - (row === 0 ? 40 * (1 - cp) : 0) + (to.x - from.x) * mix, cy = from.y + (to.y - from.y) * mix;
    const hook = now < PICKUP ? 0 : clamp((now - PICKUP) / 0.8), haul = ease((now - PICKUP - 0.9) / 1.2);
    const seat = { x: cx + (peakX - 6 - cx) * haul, y: cy + (peakY - 20 - cy) * haul };
    if (now > PICKUP - 0.6 && now < TOP + 0.5) {
      // Dork leans out over the peak with a rope
      const show = spring(clamp((now - PICKUP + 0.6) * 2)) * (1 - clamp((now - TOP) * 3));
      x.save(); x.translate(peakX - 62, peakY); x.scale(1.15 * show, 1.15 * show); dork(x, t, { up: 0.5 + Math.sin(t * 8) * 0.3 }); x.restore();
      x.strokeStyle = C.ink; x.lineWidth = 4; x.beginPath(); x.moveTo(peakX - 78, peakY - 34); x.lineTo(peakX - 78 + (seat.x - peakX + 78) * hook, peakY - 34 + (seat.y - 66 - peakY + 34) * hook); x.stroke();
    }
    if (now < PICKUP + 0.9) {
      const cratex = cx + 34, sway = Math.sin(t * 7) * 0.05;
      x.save(); x.translate(cratex, cy); x.rotate(sway); box(x, -20, -46, 52, 34, 3, "#a65a1c"); x.strokeStyle = "#7a3f10"; x.lineWidth = 4; x.strokeRect(-18, -44, 48, 30); x.beginPath(); x.moveTo(-18, -44); x.lineTo(30, -14); x.stroke();
      for (const q of [-10, 22]) { x.save(); x.translate(q, -10); x.rotate(t * 1.6); box(x, -9, -9, 18, 18, 2, C.ink); x.restore(); }
      x.restore();
    }
    if (now < TOP) {
      const hang = now > PICKUP + 0.8;
      x.save(); x.translate(seat.x - 18, seat.y); x.rotate(hang ? Math.sin(t * 5) * 0.1 : 0.16);
      x.strokeStyle = C.ink; x.lineWidth = 8; x.lineCap = "round"; const st = hang ? Math.sin(t * 9) * 5 : Math.sin(t * 7) * 9; x.beginPath(); x.moveTo(-3, -26); x.lineTo(-4 - st, -2); x.moveTo(3, -26); x.lineTo(4 + st, -2); x.stroke();
      x.translate(0, -34 - bounce * (hang ? 0 : 1)); driver(x, DRIVERS[0], hang ? 1 : 0.02); x.restore();
      // sweat, then relief
      if (!hang) for (let i = 0; i < 3; i++) { const k = (t * 1.3 + i / 3) % 1; x.globalAlpha = 1 - k; circle(x, seat.x - 34 - k * 22, seat.y - 72 - Math.sin(k * 3) * 16 + i * 5, 3.6, "#7fe9ff"); x.globalAlpha = 1; }
    }
    // the flag they planted on the way
    if (now > PICKUP + 0.4) { const p3 = spot(3); x.save(); x.translate(p3.x + 16, p3.y); x.scale(0.7, 0.7); flag(x, t, C.white, "heart"); x.restore(); }
    x.restore();

    // what each side has to show for it
    const f = wide ? h * 0.105 : w * 0.15, rx = wide ? w * 0.82 : w * 0.84, ry = wide ? h * 0.15 : h * 0.08;
    const pop = 1 + 0.25 * Math.max(0, 1 - (now - riders.filter((r) => now > r.at + 3).reduce((m, r) => Math.max(m, r.at + 3), -9)) * 3);
    x.save(); x.translate(rx, ry + (wide ? 0 : f * 0.2)); x.scale(pop, pop); text(x, String(done), 0, 0, f * 1.15, C.ink); x.restore(); text(x, done === 1 ? "app live" : "apps live", rx, ry + f * (wide ? 0.85 : 1.02), f * (wide ? 0.36 : 0.36), C.ink);
    if (wide) { const lx = col; const ly = h * 0.4; text(x, `${Math.min(3, at + 1)} of ${ledges.length}`, lx, ly, f * 0.95, C.ink, "left"); text(x, "chores done by hand", lx, ly + f * 0.85, f * 0.36, C.ink, "left"); }
    paper.draw(x, dt, h * 0.009, h * 0.7);
  };
}

export function HillClimb() {
  return (
    <Scene
      start={start}
      still={13.1}
      label="A builder pushes a crate with square wheels up a mountain. Each ledge is a chore: login, accounts, relays, profiles, uploads, themes, phone layouts, and security. On the other side, MKStack carts start at the summit and ride down as finished apps. Dork, a robot, lowers a rope, lifts the builder to the top, and they ride down together."
      className="h-[620px] sm:h-[min(760px,82svh)] sm:min-h-[560px]"
    />
  );
}
