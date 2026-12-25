import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { CREW, pow, sailor } from "./fleet";

/* A voice room on game night. Each friend who joins hits the boss harder, and a lucky roll finishes the job. */

const LOOP = 13;
const callers = [
  { who: 0, name: "Cap", at: -1, tile: C.pink },
  { who: 1, name: "Juno", at: -1, tile: C.violet },
  { who: 2, name: "Dex", at: 1.4, tile: C.blue },
  { who: 5, name: "Mochi", at: 2.7, tile: C.amber },
  { who: 4, name: "Rue", at: 3.8, tile: C.violet },
  { who: 8, name: "Kit", at: 4.7, tile: C.pink },
  { who: 3, name: "Sol", at: 5.5, tile: C.blue },
  { who: 9, name: "Birb", at: 6.2, tile: C.green },
];
/** The boss, a pixel to a letter. */
const BOSS = ["....aaaaa....", "...aabaaaa...", "..aabaaaaaa..", "..aaaaaaaaa..", "..awwaaawwa..", "..awkaaawka..", "..aaaaaaaaa..", "..aaakkkaaa..", "..aaaaaaaaa..", ".aa.aa.aa.aa.", "aa..a...a..aa", "a..aa...aa..a"];
const ROLL = 7.3, WIN = 9.1;

function start() {
  const paper = confetti(77);
  let round = -1, won = false;

  /** A twenty-sided die. */
  const die = (x: CanvasRenderingContext2D, cx: number, cy: number, r: number, turn: number, face: string) => {
    x.save(); x.translate(cx, cy); x.rotate(turn);
    const at = (i: number, d: number) => [Math.sin((i / 6) * Math.PI * 2) * d, -Math.cos((i / 6) * Math.PI * 2) * d] as const;
    x.fillStyle = C.pink; x.strokeStyle = C.ink; x.lineJoin = "round"; x.lineWidth = r * 0.07;
    x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(...at(i, r)); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = C.white; x.beginPath(); for (const i of [0, 2, 4]) x.lineTo(...at(i, r * 0.66)); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); for (let i = 0; i < 6; i++) { const [a, b] = at(i, r), [c, d] = at(i % 2 ? i - 1 : i, r * 0.66), [e, f] = at(i % 2 ? (i + 1) % 6 : i, r * 0.66); x.moveTo(a, b); x.lineTo(c, d); x.moveTo(a, b); x.lineTo(e, f); } x.stroke();
    text(x, face, 0, r * 0.07, r * 0.52, C.ink);
    x.restore();
  };

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, wide = w > h * 1.15, u = Math.min(h, w * (wide ? 0.6 : 1.5));
    if (Math.floor(t / LOOP) !== round) { round = Math.floor(t / LOOP); won = false; }
    x.clearRect(0, 0, w, h);
    const rim = u * 0.03;
    box(x, 0, 0, w, h, u * 0.06, C.ink);

    // the shared screen
    const sl = rim, st = rim, sw = wide ? w * 0.585 : w - rim * 2, sh = wide ? h - rim * 2 : h * 0.47;
    x.save();
    x.beginPath(); x.roundRect(sl, st, sw, sh, u * 0.035); x.clip();
    const inCall = callers.filter((c) => now >= c.at).length, dead = now > WIN;
    x.fillStyle = "#3b2164"; x.fillRect(sl, st, sw, sh);
    const v = Math.min(sh, sw * 0.72), floor = st + sh * 0.84;
    for (let i = 0; i < 26; i++) { const r = ((i * 0.618) % 1), q = (r * sw - t * u * 0.03 * (1 + (i % 3))) % sw; x.fillStyle = "#6a49a8"; x.fillRect(sl + (q + sw) % sw, st + ((i * 0.377) % 1) * sh * 0.75, v * 0.012, v * 0.012); }
    x.fillStyle = "#53318b"; for (let i = 0; i < 9; i++) { const q = v * 0.32, px = sl + i * q - ((t * u * 0.06) % q); x.beginPath(); x.moveTo(px - q * 0.6, floor); x.lineTo(px, floor - v * (0.16 + (i % 2) * 0.09)); x.lineTo(px + q * 0.6, floor); x.fill(); }
    x.fillStyle = C.green; x.fillRect(sl, floor, sw, sh); x.fillStyle = "#1fae50"; for (let i = 0; i < 40; i++) x.fillRect(sl + i * v * 0.09 - ((t * u * 0.09) % (v * 0.09)), floor + v * 0.035, v * 0.045, v * 0.03);

    // the boss, a wall of pixels
    const hurt = now < WIN ? 1 - callers.reduce((sum, c, i) => sum + Math.max(0, Math.min(now, ROLL + 1) - Math.max(0, c.at)) * (0.012 + i * 0.0022), 0) : 0;
    const hp = clamp(hurt, 0.16, 1) * (now > WIN - 0.02 ? 0 : 1);
    const bx = sl + sw * 0.74, by = floor - v * 0.22, px = v * 0.034, flick = Math.sin(t * 15) > 0.7 && now > 0.6 && !dead;
    const gone = clamp((now - WIN) / 1.1);
    if (gone < 1) {
      const step = Math.floor(t * 2.4) % 2, drift = Math.sin(t * 1.5) * v * 0.05;
      const cell = px * 1.12;
      BOSS.forEach((row, r) => [...row].forEach((c, q) => {
        if (c === ".") return;
        const fly = gone * v * 0.9, a = q * 2.4 + r * 1.7;
        const ox = (q - 6.5) * cell + Math.cos(a) * fly, oy = (r - 6.5) * cell + drift + (r > 8 && (q + step) % 2 ? cell * 0.4 : 0) + Math.sin(a) * fly;
        x.globalAlpha = 1 - gone; x.fillStyle = c === "w" ? C.white : c === "k" ? C.ink : flick || gone > 0 ? C.white : c === "b" ? "#8ff0e2" : "#19b9a4"; x.fillRect(bx + ox, by + oy, cell * 1.03, cell * 1.03);
      }));
      x.globalAlpha = 1;
    }
    // the party, one hero for each friend in the call
    callers.forEach((c, i) => {
      const a = clamp((now - c.at) * 2.6);
      if (a <= 0) return;
      const row = i % 2, hx = sl + sw * (0.07 + Math.floor(i / 2) * 0.115 + row * 0.045), hy = floor + v * (0.005 + row * 0.055), k = v * 0.0078;
      const jump = dead ? Math.abs(Math.sin(t * 8 + i)) * v * 0.07 : Math.max(0, Math.sin(t * 5 + i * 1.9)) * v * 0.02;
      sailor(x, hx, hy - jump - (1 - ease(a)) * v * 0.5, k, CREW[c.who], { left: dead ? 1 : 0.1, right: dead ? 1 : 0.5 + Math.sin(t * 9 + i) * 0.15, mood: dead ? "cheer" : "talk", step: dead ? 0 : t * 11 + i });
      if (!dead && now > c.at + 0.4 && (now < ROLL - 0.1 || now > ROLL + 1.35)) for (let q = 0; q < 2; q++) {
        const p = (t * 1.15 + i * 0.37 + q * 0.5) % 1, tx = bx - v * 0.13, ty = by + v * 0.02, x0 = hx + v * 0.05, y0 = hy - v * 0.07;
        circle(x, x0 + (tx - x0) * p, y0 + (ty - y0) * p - Math.sin(p * Math.PI) * v * 0.07, v * 0.016, [C.yellow, C.cyan, C.lime, C.white][i % 4]);
      }
    });
    // health
    const f = Math.max(wide ? 17 : 14 * (w / 390), v * 0.05), barW = sw * 0.5;
    text(x, "Kraken", sl + sw * 0.96 - barW, st + f * 1.35, f, C.white, "left");
    text(x, `${Math.round(hp * 5000).toLocaleString("en-US")} HP`, sl + sw * 0.96, st + f * 1.35, f, C.white, "right");
    box(x, sl + sw * 0.96 - barW, st + f * 2.2, barW, f * 0.8, f * 0.4, C.ink);
    if (hp > 0) box(x, sl + sw * 0.96 - barW, st + f * 2.2, Math.max(f * 0.8, barW * hp), f * 0.8, f * 0.4, hp > 0.5 ? C.green : hp > 0.25 ? C.yellow : C.pink);
    // the roll
    if (now > ROLL && now < WIN + 0.7) {
      const k = clamp((now - ROLL) / 1.1), e = ease(k), r = v * 0.18, dx = sl + sw * (0.02 + e * 0.42), dy = st + sh * 0.5 - Math.abs(Math.cos(k * Math.PI * 2.5)) * v * 0.22 * (1 - k), out = 1 - clamp((now - WIN - 0.3) * 3);
      const nat = k >= 1;
      if (nat && out > 0) pow(x, dx, dy, r * 1.75 * spring(clamp((now - ROLL - 1.1) * 5)) * out, 0.25, C.yellow);
      if (out > 0) die(x, dx, dy, r * out, (1 - e) * -14, nat ? "20" : String(1 + (Math.floor(t * 17) % 19)));
      if (nat && now < WIN) { const q = clamp((now - ROLL - 1.35) / 0.4); if (q > 0) { const ex = dx + (bx - dx) * q; circle(x, ex, dy + (by - dy) * q, v * 0.07, C.yellow); circle(x, ex, dy + (by - dy) * q, v * 0.045, C.white); } }
    }
    if (now > WIN && now < WIN + 0.35) pow(x, bx, by, v * 0.42 * ease((now - WIN) * 5), t, C.white);
    if (now > WIN + 0.5) {
      const z = spring(clamp((now - WIN - 0.5) * 3)), b = v * 0.135;
      x.save(); x.translate(sl + sw * 0.5, st + sh * 0.42); x.rotate(-0.04); x.scale(z, z);
      x.font = `800 ${b}px "Outfit Variable", Outfit, sans-serif`; const lw = x.measureText("Boss defeated!").width + b;
      box(x, -lw / 2, -b * 0.85, lw, b * 1.7, b * 0.4, C.yellow); text(x, "Boss defeated!", 0, b * 0.05, b, C.ink); x.restore();
    }
    x.restore();

    // everybody's camera
    const cols = wide ? 2 : 4, rows = 8 / cols, gl = wide ? sl + sw + rim : rim, gt = wide ? rim : st + sh + rim, gw = w - gl - rim, gh = h - gt - rim, bar = Math.max(wide ? 50 : 42 * (w / 390), u * 0.09), gap = rim * 0.7;
    const cw = (gw - gap * (cols - 1)) / cols, ch = (gh - bar - gap * rows) / rows;
    const loud = callers.map((c, i) => now > c.at + 0.2 && (dead ? 0.75 + Math.sin(t * 19 + i) * 0.25 : clamp(Math.sin(t * 2.3 + i * 2.1) * 2 - 0.5) * (0.6 + Math.abs(Math.sin(t * 15 + i)) * 0.4)));
    callers.forEach((c, i) => {
      const l = gl + (i % cols) * (cw + gap), top = gt + Math.floor(i / cols) * (ch + gap), a = spring(clamp((now - c.at) * 3.2)), r = u * 0.025;
      box(x, l, top, cw, ch, r, "#38235a");
      if (a <= 0) return;
      const loudness = Number(loud[i]) || 0;
      x.save(); x.translate(l + cw / 2, top + ch / 2); x.scale(a, a);
      if (loudness > 0.05) { const g = rim * 0.32; box(x, -cw / 2 - g, -ch / 2 - g, cw + g * 2, ch + g * 2, r + g, C.yellow); }
      x.beginPath(); x.roundRect(-cw / 2, -ch / 2, cw, ch, r); x.clip();
      x.fillStyle = c.tile; x.fillRect(-cw / 2, -ch / 2, cw, ch);
      const k = Math.min(ch / 17.5, cw / 13.5);
      sailor(x, 0, ch / 2 + k * (7.4 - (dead ? Math.abs(Math.sin(t * 8 + i)) * 2 : 0)), k, CREW[c.who], { left: dead ? 0.95 : 0, right: dead ? 0.95 : 0, mood: dead ? "cheer" : loudness > 0.1 ? (Math.sin(t * 16 + i) > 0 ? "talk" : "smile") : "smile", lean: Math.sin(t * 1.7 + i * 2) * 0.05 });
      if (wide) { const n = Math.max(13, u * 0.027); x.font = `800 ${n}px "Outfit Variable", Outfit, sans-serif`; const lw = x.measureText(c.name).width + n * 1.1; box(x, -cw / 2 + n * 0.45, ch / 2 - n * 2, lw, n * 1.6, n * 0.5, C.ink); text(x, c.name, -cw / 2 + n * 0.45 + lw / 2, ch / 2 - n * 1.16, n, C.white); }
      x.restore();
    });
    // the call bar, moving to everybody's voices
    const bt = h - rim - bar, noise = loud.reduce<number>((a, b) => a + (Number(b) || 0), 0) / 8;
    box(x, gl, bt, gw, bar, bar / 2, C.cyan);
    const n = Math.min(bar * 0.4, gw * 0.075);
    circle(x, gl + bar * 0.5, bt + bar / 2, bar * 0.33, C.ink);
    box(x, gl + bar * 0.42, bt + bar * 0.29, bar * 0.16, bar * 0.27, bar * 0.08, C.white); x.strokeStyle = C.white; x.lineWidth = bar * 0.045; x.lineCap = "round"; x.beginPath(); x.arc(gl + bar * 0.5, bt + bar * 0.48, bar * 0.145, 0, Math.PI); x.moveTo(gl + bar * 0.5, bt + bar * 0.63); x.lineTo(gl + bar * 0.5, bt + bar * 0.7); x.stroke();
    text(x, `Game night, ${inCall} in call`, gl + bar * 1.02, bt + bar * 0.53, n, C.ink, "left");
    const from = gl + bar * 1.02 + n * 11.6, many = Math.floor((gl + gw - bar * 0.45 - from) / (n * 0.42));
    for (let i = 0; i < many; i++) { const a = bar * (0.08 + (0.12 + noise * 0.55) * Math.abs(Math.sin(t * 9 + i * 1.3) * Math.cos(t * 4 + i * 0.7))); box(x, from + i * n * 0.42, bt + bar / 2 - a / 2, n * 0.2, a, n * 0.1, C.ink); }

    if (now > WIN && !won) { won = true; for (let i = 0; i < 6; i++) paper.burst(w * (0.08 + i * 0.17), h * 0.45, 22, u * 0.8); }
    paper.draw(x, dt, u * 0.012, h * 0.9);
  };
}

export function GameNight() {
  return (
    <Scene
      start={start}
      still={10.6}
      label="Eight friends join a voice room with their cameras on and fight a pixel kraken on a shared screen. Somebody rolls a natural 20, the kraken bursts, and the whole room cheers."
      className="aspect-[3/4.5] sm:aspect-[16/8.4]"
    />
  );
}
