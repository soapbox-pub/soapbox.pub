import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, BRIGHT, C, circle, clamp, confetti, dice, din, ease, spring, text } from "@/components/scene/draw";
import { usePointer } from "@/components/scene/usePointer";
import { useCalm } from "@/components/scene/useCalm";
import { TextLink } from "@/components/site";
import { heart, star, toyList } from "@/components/toybox/drawToys";
import { cn } from "@/lib/utils";
import { FRIENDS, oval, person, poly, say, type X } from "./shapes";

/* A walk from sunrise to bedtime. The sun is a handle: drag it, and the day moves. */

interface Stop {
  time: string;
  app: string;
  href: string;
  title: string;
  body: string;
  /** Drawn around x = 0 on the ground. `a` goes from 0 to 1 as you walk up, and `t` is the clock. */
  draw: (x: X, a: number, t: number) => void;
}

const bird = (x: X, cx: number, cy: number, s: number, t: number, open: number) => {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  poly(x, [[-20, 0], [-54, -14], [-48, 6]], "#7a3f10"); oval(x, 0, 0, 28, 21, "#c4581c", -0.15); oval(x, 6, 8, 17, 12, "#ffd9a8"); circle(x, 20, -17, 16, "#c4581c"); box(x, 12, -26, 20, 5, 2.5, C.white); circle(x, 25, -18, 3.4, C.ink);
  poly(x, [[33, -22 - open * 5], [50, -20 - open * 8], [33, -14]], C.ink); poly(x, [[33, -15], [48, -10 + open * 6], [33, -9 + open * 3]], C.ink); oval(x, -8, -2, 16, 10 + Math.sin(t * 9) * 2, "#8a3a10", 0.3); x.restore();
};
const note = (x: X, cx: number, cy: number, s: number, fill: string) => { x.save(); x.translate(cx, cy); x.scale(s, s); oval(x, -5, 8, 5.5, 4.2, fill, -0.4); x.fillStyle = fill; x.fillRect(-1.5, -14, 3.2, 22); poly(x, [[-1.5, -14], [12, -9], [12, -2], [-1.5, -7]], fill); x.restore(); };
/** The garden's web page. `built` goes from 0 to 1. */
const site = (x: X, w: number, h: number, built: number, t: number) => {
  box(x, -w / 2, -h, w, h, 8, C.white); x.save(); x.beginPath(); x.roundRect(-w / 2, -h, w, h, 8); x.clip();
  const on = (from: number) => spring(clamp((built - from) * 5));
  x.fillStyle = "#23a84d"; x.fillRect(-w / 2, -h, w * ease(built * 4), h * 0.5); if (on(0.2) > 0) bird(x, -w * 0.32, -h * 0.72, (w / 260) * on(0.2), t, 0);
  if (on(0.35) > 0) { text(x, "Our garden", w * 0.18, -h * 0.8, w * 0.1 * on(0.35), C.white); box(x, w * -0.02, -h * 0.68, w * 0.38 * on(0.35), h * 0.09, h * 0.045, C.yellow); }
  [0, 1, 2].forEach((i) => { const z = on(0.5 + i * 0.12); if (z > 0) { box(x, -w * 0.44 + i * w * 0.31, -h * 0.42, w * 0.27, h * 0.32 * z, 5, [C.pink, C.cyan, C.yellow][i]); } });
  x.restore();
};

const stops: Stop[] = [
  {
    time: "7 a.m.", app: "Birdstar", href: "https://birdstar.app/", title: "Meet the bird outside your window", body: "Birdstar listens to the morning racket, picks out one singer, and tells you the name: a Carolina wren.",
    draw: (x, a, t) => {
      box(x, 82, -250, 34, 250, 6, "#7a4a1f"); x.strokeStyle = "#7a4a1f"; x.lineWidth = 16; x.lineCap = "round"; x.beginPath(); x.moveTo(98, -170); x.lineTo(-20, -204); x.stroke();
      for (const [px, py, r] of [[60, -290, 62], [130, -300, 70], [170, -236, 56], [40, -240, 40]]) circle(x, px, py, r, "#23a84d"); for (const [px, py, r] of [[90, -320, 44], [150, -262, 34]]) circle(x, px, py, r, "#38c25f");
      const sing = Math.max(0, Math.sin(t * 9)); bird(x, -18, -232, 1.15, t, sing);
      for (let i = 0; i < 4; i++) { const q = (t * 0.5 + i / 4) % 1; x.globalAlpha = Math.sin(q * Math.PI); note(x, -60 - q * 130, -250 - Math.sin(q * 5 + i) * 26 - q * 26, 1.2, [C.ink, C.violet, C.pink, C.ink][i]); x.globalAlpha = 1; }
      const z = spring(clamp((a - 0.55) * 4)); if (z > 0) { x.save(); x.translate(-30, -276); x.scale(z, z); say(x, "Carolina wren!", 26, C.yellow); x.restore(); }
    },
  },
  {
    time: "9 a.m.", app: "DinOS", href: "/din", title: "Build a website over breakfast", body: "You ask Din for a site about your neighborhood garden. The finished page has your bird on the front.",
    draw: (x, a, t) => {
      box(x, -150, -86, 310, 16, 6, "#c98a4a"); for (const e of [-134, 128]) box(x, e, -72, 14, 72, 3, "#94602c");
      box(x, 0, -118, 26, 34, 3, C.ink); box(x, -28, -92, 82, 8, 4, C.ink); box(x, -92, -286, 210, 172, 16, C.ink); x.save(); x.translate(13, -124); site(x, 190, 152, clamp((a - 0.2) * 1.5), t); x.restore();
      circle(x, 126, -286, 41, C.white); din(x, 126, -286 - Math.abs(Math.sin(t * 5)) * 4, 34, a > 0.2 && a < 0.8 ? 0.4 + Math.abs(Math.sin(t * 11)) * 0.6 : 1);
      box(x, -132, -122, 34, 36, 7, C.pink); x.strokeStyle = C.pink; x.lineWidth = 7; x.beginPath(); x.arc(-134, -104, 11, 1.6, 4.7); x.stroke(); for (let i = 0; i < 2; i++) { x.strokeStyle = C.white; x.lineWidth = 5; x.beginPath(); x.moveTo(-122 + i * 14, -132); x.quadraticCurveTo(-130 + i * 14 + Math.sin(t * 3 + i) * 8, -148, -120 + i * 14, -162); x.stroke(); }
    },
  },
  {
    time: "11 a.m.", app: "npanel", href: "/npanel", title: "Put the page online yourself", body: "The site moves into npanel, the box you own, and opens to the world on your own domain.",
    draw: (x, a, t) => {
      const live = clamp((a - 0.45) * 3), up = spring(live);
      if (live > 0) { x.save(); x.translate(0, -150 - up * 34); x.scale(up, up); site(x, 210, 150, 1, t); x.restore(); for (let i = 0; i < 3; i++) { const r = (t * 0.6 + i / 3) % 1; x.globalAlpha = (1 - r) * live; x.strokeStyle = C.white; x.lineWidth = 7; for (const s of [0, Math.PI]) { x.beginPath(); x.arc(0, -250, 130 + r * 90, s - 0.5, s + 0.5); x.stroke(); } x.globalAlpha = 1; } }
      box(x, -108, -150, 216, 150, 34, C.amber); box(x, -108, -48, 216, 48, 24, "#e06a00"); box(x, -80, -142, 160, 12, 6, C.ink); for (const e of [-34, 34]) { circle(x, e, -94, 12, C.ink); circle(x, e + 4, -98, 4, C.white); } x.fillStyle = C.ink; x.beginPath(); x.arc(0, -86, 15, 0, Math.PI); x.fill(); for (let i = 0; i < 5; i++) circle(x, -56 + i * 28, -24, 6, Math.sin(t * 8 + i * 2) > 0 ? C.green : C.yellow);
    },
  },
  {
    time: "1 p.m.", app: "Treasures", href: "https://treasures.to/", title: "Hide a treasure by the tomatoes", body: "You leave a box in the garden and pin the spot in Treasures. Now strangers have a reason to visit.",
    draw: (x, a, t) => {
      for (let i = 0; i < 5; i++) { const px = -150 + i * 78 + (i > 2 ? 16 : 0); box(x, px - 2.5, -128, 5, 128, 2, "#94602c"); for (let j = 0; j < 4; j++) oval(x, px + (j % 2 ? 15 : -15), -30 - j * 27, 20, 11, j % 2 ? "#1f9a4d" : "#28b35c", j % 2 ? -0.5 : 0.5); circle(x, px - 11, -52, 11, "#ff4a3d"); circle(x, px + 13, -84, 10, "#ff4a3d"); }
      box(x, -176, -14, 420, 20, 8, "#6b3a14");
      const it = toyList.find((o) => o.name === "Treasures")!, p = clamp((a - 0.45) * 1.7); x.save(); x.translate(40, -58); x.scale(1.24, 1.24); it.draw(x, t, p < 1 ? p : 0, [0, 0]); x.restore();
      const drop = spring(clamp((a - 0.35) * 3)); if (drop > 0) { const y = -152 - (1 - drop) * 160 + Math.sin(t * 3) * 5; poly(x, [[17, y - 26], [63, y - 26], [40, y + 18]], C.pink); circle(x, 40, y - 38, 27, C.pink); circle(x, 40, y - 38, 11, C.white); }
    },
  },
  {
    time: "4 p.m.", app: "Agora", href: "/agora", title: "Raise money for garden beds", body: "Your fundraiser opens on Agora. Donations land in your own Bitcoin wallet, with nobody in the middle.",
    draw: (x, a, t) => {
      const full = ease(clamp((a - 0.2) * 1.7));
      box(x, -132, -20, 270, 20, 5, "#94602c"); box(x, -132, -110, 270, 92, 8, C.white); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? C.white : "#ed4c18"; x.beginPath(); x.moveTo(-146 + i * 49.5, -262); x.lineTo(-97 + i * 49.5, -262); x.lineTo(-97 + i * 49.5, -214); x.arc(-121 + i * 49.5, -214, 24.7, 0, Math.PI); x.fill(); } for (const e of [-138, 134]) box(x, e, -262, 9, 262, 3, "#94602c");
      text(x, "New garden beds", 3, -78, 28, C.ink); box(x, -108, -54, 222, 24, 12, "#ffd9a8"); box(x, -108, -54, Math.max(24, 222 * full), 24, 12, "#ed4c18");
      for (let i = 0; i < 9; i++) { const q = (t * 0.85 + i / 9) % 1; if (full > 0.02) { const px = -190 + q * 190 + (i % 3) * 14, py = -120 - Math.sin(q * Math.PI) * 170 - (i % 3) * 18; circle(x, px, py, 13, "#e0a800"); circle(x, px, py, 9.5, C.yellow); } }
      const z = 1 + (full >= 1 ? Math.sin(t * 11) * 0.05 : 0); x.save(); x.translate(3, -304); x.scale(z, z); box(x, -86, -28, 172, 56, 28, C.ink); text(x, `$${(Math.round(full * 200) * 10).toLocaleString("en-US")}`, 0, 2, 36, C.yellow); x.restore();
    },
  },
  {
    time: "6 p.m.", app: "Ditto", href: "/ditto", title: "Tell your friends at dinner time", body: "Agora's fundraiser is already a card in Ditto. Friends see your garden, press the button, and give on the spot.",
    draw: (x, a, t) => {
      box(x, -96, -322, 192, 322, 28, C.ink); x.save(); x.beginPath(); x.roundRect(-85, -311, 170, 300, 19); x.clip(); x.fillStyle = "#f1ecff"; x.fillRect(-85, -311, 170, 300);
      const s = -ease(clamp((a - 0.1) * 1.9)) * 150; x.translate(0, s);
      const card = (y: number, h: number, i: number) => { box(x, -75, y, 150, h, 12, C.white); circle(x, -56, y + 20, 11, FRIENDS[i].shirt); box(x, -38, y + 11, 62, 7, 3.5, C.violet); box(x, -38, y + 23, 40, 5, 2.5, "#c9bfe0"); };
      card(-300, 104, 1); x.fillStyle = C.cyan; x.fillRect(-65, -258, 130, 52); circle(x, 34, -238, 11, C.yellow); poly(x, [[-65, -206], [-30, -244], [2, -206]], C.violet);
      card(-184, 176, 0); x.save(); x.translate(0, -42); site(x, 130, 92, 1, t); x.restore(); box(x, -65, -34, 130, 18, 9, "#ffd9a8"); box(x, -65, -34, 118, 18, 9, "#ed4c18"); box(x, -46, -6, 0, 0, 0, C.ink);
      card(4, 146, 2); box(x, -65, 48, 130, 32, 10, "#ed4c18"); text(x, "Donate", 0, 65, 18, C.white); for (let i = 0; i < 3; i++) heart(x, -42 + i * 42, 112, 9, BRIGHT[i]);
      x.restore();
      for (let i = 0; i < 8; i++) { const q = (t * 0.5 + i / 8) % 1; if (a > 0.35) { x.globalAlpha = Math.sin(q * Math.PI); heart(x, (i % 2 ? 1 : -1) * (118 + Math.sin(q * 7 + i) * 22), -70 - q * 250, 14, i % 3 ? C.pink : C.violet); x.globalAlpha = 1; } }
    },
  },
  {
    time: "8 p.m.", app: "Armada", href: "/armada", title: "Plan the party in private", body: "Your crew picks a date for the garden party in an encrypted Armada chat. The snack debate goes on for an hour.",
    draw: (x, a, t) => {
      box(x, -170, -96, 340, 78, 26, C.pink); box(x, -190, -72, 42, 72, 17, "#c22a6b"); box(x, 148, -72, 42, 72, 17, "#c22a6b"); box(x, -154, -48, 308, 38, 13, "#ff8fbd");
      [1, 2, 3, 4].forEach((f, i) => { x.save(); x.translate(-114 + i * 76, -30 - Math.abs(Math.sin(t * 4 + i * 1.4)) * 7); x.scale(1.05, 1.05); person(x, FRIENDS[f], { sit: true, right: i % 2 ? 0.75 : 0.05, left: i % 2 ? 0.1 : 0.7, open: Math.sin(t * 8 + i * 2) > 0 ? 1 : 0 }); x.restore(); });
      [["Saturday?", -104, -156, C.white], ["Yes!!", 26, -178, C.yellow], ["I'll bring pie", 78, -232, C.white], ["Two pies.", -76, -240, C.cyan]].forEach(([s, px, py, c], i) => { const z = spring(clamp((a - 0.2 - i * 0.16) * 5)); if (z > 0) { x.save(); x.translate(px as number, py as number); x.scale(z, z); say(x, s as string, 25, c as string); x.restore(); } });
    },
  },
  {
    time: "10 p.m.", app: "Lief", href: "https://lief.to/", title: "Seal a letter before bed", body: "You thank your best friend in a letter only they can open. One account carried you through the entire day.",
    draw: (x, a, t) => {
      box(x, -150, -286, 330, 286, 10, "#3b2f86"); box(x, 20, -248, 116, 118, 58, "#141b4d"); star(x, 58, -204, 8, C.white, t, 4, 0.4); star(x, 98, -178, 10, C.yellow, t, 4, 0.4); circle(x, 90, -216, 12, "#fff3c4"); x.strokeStyle = C.white; x.lineWidth = 7; x.beginPath(); x.roundRect(20, -248, 116, 118, 58); x.stroke();
      box(x, -132, -56, 292, 40, 10, "#94602c"); box(x, -132, -98, 18, 98, 6, "#7a3f10"); box(x, 148, -76, 16, 76, 6, "#7a3f10"); box(x, -112, -80, 262, 34, 15, C.white); box(x, -110, -104, 70, 36, 15, C.cyan); box(x, -26, -90, 180, 46, 18, C.pink); for (let i = 0; i < 4; i++) star(x, 4 + i * 38, -66, 9, C.yellow, i);
      const it = toyList.find((o) => o.name === "Lief")!, p = clamp((a - 0.15) * 1.6), fly = ease(clamp((a - 0.72) * 3.2)); x.save(); x.translate(-30 + fly * 128, -172 - fly * 26 + Math.sin(t * 2.4) * 6); const z = 1.16 - fly * 0.7; x.scale(z, z); x.rotate(Math.sin(t * 2) * 0.05 + fly * 0.4); it.draw(x, t, p < 1 ? p : 0, [0, 0]); if (p >= 1) { circle(x, 0, 4, 17, "#d8264f"); heart(x, 0, 4, 8, C.white); } x.restore();
      for (let i = 0; i < 3; i++) { const q = (t * 0.4 + i / 3) % 1; if (fly >= 1) { x.globalAlpha = Math.sin(q * Math.PI); heart(x, 100 + Math.sin(q * 6 + i) * 14, -200 - q * 110, 11, C.pink); x.globalAlpha = 1; } }
    },
  },
];

const LAST = stops.length - 1, EACH = 4.7;
/** Sky colors through the day, one for each stop. */
const skies = ["#ffd0b0", "#9be8ff", "#6fd3ff", "#6fd3ff", "#ffe0a0", "#ff9a5c", "#4a3aa8", "#1b1f5c"];
const lands = ["#4fc46a", "#55cc66", "#55cc66", "#4fc85f", "#4fc46a", "#3aa35c", "#2b6f6a", "#1f3f6e"];
const mix = (a: string, b: string, k: number) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)).join(",")})`;
const blend = (list: string[], p: number) => { const i = Math.min(LAST - 1, Math.floor(p)); return mix(list[i], list[i + 1], p - i); };

export function OneDay({ children }: { children: ReactNode }) {
  const { shell, pointer } = usePointer();
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(true);
  const tell = useRef(setNow), go = useRef(-1), run = useRef(true), stopIt = useRef(setPlaying);
  const first = useRef(0);
  const calm = useCalm();
  useEffect(() => { run.current = playing; }, [playing]);

  const start = useCallback(() => {
    const paper = confetti(27), r = dice(12), field = Array.from({ length: 60 }, () => [r(), r() * 0.55, 1 + r() * 2]);
    let at = first.current, clock = at * EACH + 0.35, told = at, held = false, seen = pointer.current?.presses ?? 0, walk = 0, cheered = -1;
    return ({ x, w, h, t, dt }: Frame) => {
      const wide = w > h * 1.15, k = w / Math.max(1, x.canvas.clientWidth), u = wide ? Math.min(h / 560, w / 900) : Math.min(w / 430, h / 590), gap = Math.max(w / u, 760) * (wide ? 0.92 : 1);
      // The day goes by. Each stop holds for a while, then the walk goes on.
      const p = pointer.current, sunAt = (d: number) => { const q = d / LAST, px = 0.08 + q * 0.84; return [px * w, h * (0.34 - Math.sin(q * Math.PI) * (wide ? 0.23 : 0.2))] as const; };
      const [sx, sy] = sunAt(at), grip = 74 * k, over = Boolean(p?.over && Math.hypot(p.x * w - sx, p.y * h - sy) < grip);
      if (p && p.presses !== seen) { seen = p.presses; if (over || p.y < 0.36) { held = true; run.current = false; stopIt.current(false); } }
      if (p && !p.down && held) { held = false; go.current = Math.round(at); }
      const before = at;
      if (held && p) { at += (clamp((p.x - 0.08) / 0.84) * LAST - at) * Math.min(1, dt * 14); clock = at * EACH + 1.6; }
      else if (go.current >= 0) { const d = go.current - at; at += clamp(d, -dt * 3.4, dt * 3.4); clock = go.current * EACH + 1.6; if (Math.abs(d) < 0.01) { at = go.current; go.current = -1; } }
      else { if (run.current) clock += dt; if (clock > (LAST + 1) * EACH + 1.2) { clock = 0; } const i = Math.min(LAST, Math.floor(clock / EACH)), q = clamp((clock / EACH - i - 0.74) / 0.26); const goal = i >= LAST ? LAST : i + q * q * (3 - 2 * q); at = clock < 0.4 && at > 1 ? Math.max(0, at - dt * 9) : at + (goal - at) * Math.min(1, dt * 9); if (clock < 0.4 && at > 0.05) clock = 0; }
      const near = clamp(Math.round(at), 0, LAST); if (near !== told) { told = near; tell.current(near); }
      const pace = (at - before) / Math.max(dt, 0.001), moving = Math.abs(pace) > 0.05; walk += (at - before) * gap * 0.055;
      const age = run.current && go.current < 0 && !held ? clamp((clock / EACH - near) * 1.45 + (near ? 0.12 : 0)) : 1 - Math.min(1, Math.abs(at - near) * 2);

      const dusk = clamp((at - 5) / 1.4);
      x.fillStyle = blend(skies, at); x.fillRect(0, 0, w, h);
      if (dusk > 0) { x.globalAlpha = dusk; field.forEach(([a, b, s], i) => circle(x, a * w, b * h, s * k * (0.8 + Math.sin(t * 2 + i) * 0.3), C.white)); x.globalAlpha = 1; }
      for (let i = 0; i < 5; i++) { const cx = ((((i * 0.29 - at * 0.09 + t * 0.004) % 1.3) + 1.3) % 1.3 - 0.15) * w, cy = h * (0.12 + ((i * 2) % 3) * 0.11), s = u * (18 + (i % 2) * 9); x.globalAlpha = 1 - dusk * 0.8; for (const [a, b, z] of [[-1.3, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, cx + a * s, cy + b * s, z * s, C.white); box(x, cx - 2.1 * s, cy + 0.2 * s, 4.2 * s, 0.85 * s, 0.42 * s, C.white); x.globalAlpha = 1; }

      // the path of the sun, and the sun itself, which turns into the moon
      x.strokeStyle = dusk > 0.5 ? "#8fa3f0" : C.white; x.lineWidth = 4 * k; x.lineCap = "round"; x.setLineDash([1, 15 * k]); x.beginPath(); for (let i = 0; i <= 40; i++) { const [a, b] = sunAt((i / 40) * LAST); x.lineTo(a, b); } x.stroke(); x.setLineDash([]);
      for (let i = 0; i <= LAST; i++) { const [a, b] = sunAt(i); circle(x, a, b, 6 * k, dusk > 0.5 ? "#8fa3f0" : C.white); }
      const [px, py] = sunAt(at), R = (wide ? 40 : 30) * k * (held ? 1.16 : over ? 1.1 : 1 + Math.sin(t * 2.4) * 0.03);
      if (dusk < 0.7) { x.save(); x.translate(px, py); x.rotate(t * 0.3); for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); poly(x, [[R * 1.16, -R * 0.14], [R * (1.5 - dusk * 0.3), 0], [R * 1.16, R * 0.14]], C.yellow); } x.restore(); }
      circle(x, px, py, R, mix(C.yellow, "#fff3c4", dusk)); if (dusk > 0.3) for (const [a, b, z] of [[-0.45, -0.35, 0.17], [0.42, 0.42, 0.2], [0.5, -0.35, 0.1]]) circle(x, px + a * R, py + b * R, z * R, "#e6d79a");
      for (const e of [-0.3, 0.3]) { if (dusk > 0.85) box(x, px + e * R - R * 0.14, py - R * 0.1, R * 0.28, R * 0.07, R * 0.03, C.ink); else circle(x, px + e * R, py - R * 0.08, R * 0.1, C.ink); } x.fillStyle = C.ink; x.beginPath(); x.arc(px, py + R * 0.16, R * (dusk > 0.85 ? 0.1 : 0.22), 0, Math.PI); x.fill();

      // rolling hills
      const base = h * (wide ? 0.83 : 0.8), land = blend(lands, at);
      const hills = (speed: number, y: number, size: number, fill: string) => { x.fillStyle = fill; for (let i = -1; i < 8; i++) { const cx = ((((i * size * 1.15 - at * gap * u * speed) % (size * 8 * 1.15)) + size * 8 * 1.15) % (size * 8 * 1.15)) - size; x.beginPath(); x.ellipse(cx, y, size, size * 0.42, 0, 0, 7); x.fill(); } };
      hills(0.18, base, 210 * u, blend(["#8fdc9c", "#8fe59c", "#8fe59c", "#84e094", "#8fdc9c", "#e87f4a", "#5b4bbd", "#2b3280"], at)); hills(0.42, base + 16 * u, 150 * u, blend(["#6fd183", "#6fdb80", "#6fdb80", "#68d678", "#6fd183", "#c4693f", "#46489c", "#25397a"], at));
      x.fillStyle = land; x.fillRect(0, base, w, h - base); x.fillStyle = blend(["#f2cf9a", "#f7dba8", "#f7dba8", "#f7dba8", "#f2cf9a", "#d99a6a", "#6a6aa8", "#3d4f8c"], at); x.fillRect(0, base + 24 * u, w, 40 * u);

      x.save(); x.translate(w * (wide ? 0.55 : 0.57), base); x.scale(u, u);
      stops.forEach((s, i) => { const off = (i - at) * gap; if (Math.abs(off) > gap * 1.1) return; x.save(); x.translate(off, 10); s.draw(x, i === near ? age : i < at ? 1 : 0, t); x.restore(); });
      for (let i = -2; i < 26; i++) { const off = i * gap * 0.36 + 150 - at * gap; if (Math.abs(off) > gap) continue; for (let q = 0; q < 3; q++) { box(x, off + q * 13, 12, 3, 14, 1, "#17803c"); circle(x, off + q * 13 + 1.5, 9 - (q % 2) * 7, 6, [C.pink, C.white, C.yellow][(i + q + 6) % 3]); } }
      // you, and the key you carry
      const hx = wide ? -262 : -146, step = moving ? walk : 0; x.save(); x.translate(hx, 52 - (moving ? Math.abs(Math.sin(walk)) * 5 : 0)); x.scale(pace < -0.1 ? -1.42 : 1.42, 1.42); person(x, FRIENDS[0], { walk: step, right: moving ? 0.35 : 0.72, left: moving ? 0.2 : 0.12, open: age > 0.6 ? 1 : 0, legs: C.violet });
      x.save(); x.translate(moving ? 27 : 38, moving ? -48 : -86); x.rotate(-0.5 + Math.sin(t * 3) * 0.1); circle(x, 0, -14, 12, "#ffc21a"); circle(x, 0, -14, 6, land); box(x, -3, -4, 6, 26, 2, "#ffc21a"); box(x, 2, 12, 9, 5, 1.5, "#ffc21a"); box(x, 2, 4, 7, 5, 1.5, "#ffc21a"); x.restore(); x.restore();
      x.restore();
      if (near === 4 && age >= 1 && cheered !== 4 && !held) { cheered = 4; for (let i = 0; i < 4; i++) paper.burst(w * (0.2 + i * 0.2), h * 0.4, 20, h * 0.8); } if (near !== 4) cheered = -1;
      paper.draw(x, dt, 7 * u, h);
      if (shell.current) shell.current.style.cursor = held ? "grabbing" : over ? "grab" : "";
    };
  }, [pointer, shell]);

  // Keep the current time in view when the row scrolls sideways.
  const times = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = times.current, item = list?.children[now] as HTMLElement | undefined;
    if (list && item) list.scrollTo({ left: item.offsetLeft - list.offsetLeft - list.clientWidth / 2 + item.clientWidth / 2, behavior: "smooth" });
  }, [now]);

  const stop = stops[now];
  const caption = (
    <>
      <h3 className="text-balance font-display text-3xl font-extrabold leading-tight">{stop.title}</h3>
      <p className="mt-2.5 text-lg leading-relaxed">{stop.body} <TextLink to={stop.href} className="whitespace-nowrap">{stop.href.startsWith("/") ? "Meet" : "Open"} {stop.app}</TextLink></p>
    </>
  );
  return (
    <div>
      <div className="px-5 pb-10 pt-20 sm:px-8 sm:pt-24">
        <div className="mx-auto grid max-w-7xl items-end gap-x-14 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          {children}
          <div className="hidden min-h-[212px] rounded-[2rem] bg-white p-7 lg:block">{caption}</div>
        </div>
      </div>
      <div ref={shell} className="select-none [touch-action:pan-y]">
        <Scene start={start} still={calm ? 3.3 + now * 0.001 : 3.3} label="A person with a golden key walks from sunrise to bedtime past eight scenes: a singing wren, a breakfast website, a home for the site, a hidden treasure, a garden fundraiser, a friend's phone, a party chat on a couch, and a letter flying out of a bedroom window." className="h-[440px] sm:h-[min(560px,52svh)] sm:min-h-[420px]" />
      </div>
      <div className="bg-soap-ink px-5 pb-7 pt-5 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3">
            {!calm && <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the day" : "Play the day"} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-soap-yellow text-soap-ink outline-none hover:bg-white focus-visible:ring-4 focus-visible:ring-white">{playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}</button>}
            <ul ref={times} className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 py-2 lg:justify-between">
              {stops.map((s, i) => (
                <li key={s.time} className="shrink-0">
                  <button type="button" onClick={() => { if (calm) first.current = i; else { go.current = i; setPlaying(false); } setNow(i); }} aria-current={i === now} className={cn("min-h-11 whitespace-nowrap rounded-full px-4 font-display text-base font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-yellow", i === now ? "bg-white text-soap-ink" : "hover:bg-white/15")}>{s.time}</button>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-5 min-h-[220px] sm:min-h-[140px] lg:hidden">{caption}</div>
        </div>
      </div>
    </div>
  );
}
