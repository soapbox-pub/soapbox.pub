import { useCallback, useRef, useState } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { useCalm } from "@/components/scene/useCalm";
import { heart, star } from "@/components/toybox/drawToys";
import { cn } from "@/lib/utils";
import { FRIENDS, oval, person, poly, type X } from "./shapes";

/* One post splashes into a pond. The ripple reaches three lily pads, and each app shows the post its own way. */

interface Pad {
  app: string;
  color: string;
  /** Draws the post on a pad, in a space about 180 across. `g` grows from 0 to 1. */
  draw: (x: X, t: number, g: number) => void;
}
interface Drop {
  tab: string;
  title: string;
  body: string;
  bead: (x: X, t: number) => void;
  pads: [Pad, Pad, Pad];
}

/** The photo everybody sees: a cat in a flower pot, 100 by 80. */
const photo = (x: X, t: number) => {
  x.fillStyle = "#8fe3ff"; x.fillRect(-50, -40, 100, 80); circle(x, 34, -24, 10, C.yellow); x.fillStyle = "#35b765"; x.fillRect(-50, 24, 100, 16);
  poly(x, [[-26, 8], [26, 8], [19, 36], [-19, 36]], "#dd6f2c"); poly(x, [[-19, -14], [-20, -34], [-5, -22]], C.ink); poly(x, [[19, -14], [20, -34], [5, -22]], C.ink); circle(x, 0, -6, 20, C.ink);
  const shut = Math.sin(t * 1.4) > 0.93; for (const e of [-8, 8]) { if (shut) box(x, e - 4, -8, 8, 2, 1, C.yellow); else { circle(x, e, -7, 5, C.yellow); oval(x, e, -7, 1.6, 4, C.ink); } } poly(x, [[-3, 0], [3, 0], [0, 4]], C.pink); box(x, -30, 4, 60, 8, 3, "#ff8a45"); star(x, -36, 16, 6, C.pink, 0, 6, 0.6); star(x, 38, 18, 6, C.yellow, 0, 6, 0.6);
};
const beds = (x: X) => { x.fillStyle = "#8fe3ff"; x.fillRect(-70, -34, 140, 68); circle(x, 50, -18, 9, C.yellow); x.fillStyle = "#6b3a14"; x.fillRect(-70, 14, 140, 20); for (let i = 0; i < 6; i++) { box(x, -60 + i * 23, -10, 4, 26, 2, "#1f9a4d"); oval(x, -54 + i * 23, -4, 8, 5, "#28b35c", -0.5); circle(x, -58 + i * 23, -14, 7, i % 2 ? "#ff4a3d" : C.yellow); } };
const face = (x: X, cx: number, cy: number, r: number) => { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.fillStyle = C.pink; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.translate(cx, cy + r * 3.1); x.scale(r / 38, r / 38); x.scale(1.5, 1.5); person(x, FRIENDS[0]); x.restore(); };
const WORDS = ["Found a wren!", "Best Tuesday."];

const drops: Drop[] = [
  {
    tab: "Share a photo", title: "A photo", body: "Take one instant photo in Polaroids. Ditto shows the picture in your friends' feeds, and Zappix adds it to a wall of photos.",
    bead: (x, t) => { box(x, -34, -36, 68, 76, 3, C.white); x.save(); x.translate(0, -5); x.scale(0.56, 0.56); photo(x, t); x.restore(); },
    pads: [
      { app: "Polaroids", color: "#fff0d6", draw: (x, t, g) => { x.save(); x.rotate(-0.09); box(x, -62, -70, 124, 142, 2, C.white); x.save(); x.translate(0, -14); x.scale(1.08, 1.12); photo(x, t); x.globalAlpha = 1 - clamp(g * 1.4 - 0.3); x.fillStyle = "#33293d"; x.fillRect(-50, -40, 100, 80); x.restore(); text(x, "New tenant", 0, 53, 16, C.ink, "center", 700); x.save(); x.translate(0, -70); x.rotate(-0.08); box(x, -28, -9, 56, 18, 1, C.pink); x.restore(); x.restore(); } },
      { app: "Ditto", color: C.violet, draw: (x, t) => { box(x, -72, -70, 144, 142, 16, C.white); face(x, -50, -50, 13); box(x, -30, -58, 62, 7, 3.5, C.violet); box(x, -30, -46, 40, 5, 2.5, "#c9bfe0"); x.save(); x.translate(0, 6); x.scale(1.24, 0.92); photo(x, t); x.restore(); [C.pink, C.amber, C.green].forEach((c, i) => heart(x, -44 + i * 34, 57, 7 + Math.max(0, Math.sin(t * 5 + i)) * 3, c)); } },
      { app: "Zappix", color: "#ff9a3d", draw: (x, t, g) => { [[-1, -1, C.lime], [0, -1, C.cyan], [1, -1, C.violet], [-1, 0, C.yellow], [1, 0, C.pink], [-1, 1, C.white], [0, 1, C.green], [1, 1, C.blue]].forEach(([a, b, c], i) => { const px = (a as number) * 50, py = (b as number) * 50; box(x, px - 23, py - 23, 46, 46, 6, c as string); if (i % 3 === 0) circle(x, px, py, 11, C.ink); else if (i % 3 === 1) star(x, px, py, 14, C.ink); else heart(x, px, py, 10, C.ink); }); const z = 0.5 + 0.35 * g; x.save(); x.scale(z, z); box(x, -56, -56, 112, 112, 8, C.ink); x.beginPath(); x.rect(-50, -50, 100, 100); x.clip(); x.scale(1.28, 1.28); photo(x, t); x.restore(); } },
    ],
  },
  {
    tab: "Start a fundraiser", title: "A fundraiser", body: "Open a fundraiser on Agora. Ditto turns the campaign into a card with a donate button, and a snippet you paste puts the fundraiser on any website.",
    bead: (x) => { circle(x, 0, 0, 38, "#e0a800"); circle(x, 0, 0, 30, C.yellow); heart(x, 0, -1, 14, "#ed4c18"); },
    pads: [
      { app: "Agora", color: "#ed4c18", draw: (x, t, g) => { box(x, -74, -74, 148, 148, 16, C.white); x.save(); x.beginPath(); x.roundRect(-74, -74, 148, 68, [16, 16, 0, 0]); x.clip(); x.translate(0, -40); x.scale(1.06, 1); beds(x); x.restore(); text(x, "Garden beds", 0, 14, 19, C.ink); box(x, -58, 30, 116, 14, 7, "#ffd9a8"); box(x, -58, 30, Math.max(14, 116 * ease(g) * 0.86), 14, 7, "#ed4c18"); text(x, `$${(Math.round(ease(g) * 172) * 10).toLocaleString("en-US")}`, 0, 59, 17, C.ink); } },
      { app: "Ditto", color: C.violet, draw: (x, t) => { box(x, -72, -74, 144, 148, 16, C.white); face(x, -50, -54, 13); box(x, -30, -62, 62, 7, 3.5, C.violet); box(x, -30, -50, 40, 5, 2.5, "#c9bfe0"); x.save(); x.translate(0, -4); x.scale(0.88, 0.9); beds(x); x.restore(); const z = 1 + Math.max(0, Math.sin(t * 5)) * 0.07; x.save(); x.translate(0, 50); x.scale(z, z); box(x, -56, -15, 112, 30, 15, "#ed4c18"); text(x, "Donate", 0, 1, 17, C.white); x.restore(); } },
      { app: "Your website", color: C.lime, draw: (x, t, g) => { box(x, -76, -72, 152, 144, 12, C.ink); box(x, -71, -54, 142, 121, 8, "#e6f7ea"); for (let i = 0; i < 3; i++) circle(x, -62 + i * 13, -63, 4, [C.pink, C.yellow, C.green][i]); box(x, -60, -42, 74, 11, 5, "#17803c"); for (let i = 0; i < 5; i++) box(x, -60, -22 + i * 15, 56 - (i % 2) * 14, 6, 3, "#9fd3ae"); x.save(); x.translate(36, 14); const z = 0.4 + 0.6 * g; x.scale(z, z); box(x, -28, -44, 56, 88, 8, C.white); x.save(); x.beginPath(); x.rect(-23, -39, 46, 30); x.clip(); x.translate(0, -24); x.scale(0.46, 0.46); beds(x); x.restore(); box(x, -22, -2, 44, 7, 3.5, "#ed4c18"); box(x, -22, 14, 44, 18, 9, "#ed4c18"); heart(x, 0, 23, 5, C.white); x.restore(); } },
    ],
  },
  {
    tab: "Write a post", title: "A post", body: "Write on Ditto. The Mostr Bridge carries your words to Mastodon, and on to Bluesky, so friends can read along from the apps they already use.",
    bead: (x) => { box(x, -44, -27, 88, 48, 16, C.white); poly(x, [[-14, 18], [10, 18], [-6, 36]], C.white); box(x, -28, -13, 56, 7, 3.5, C.violet); box(x, -28, 2, 36, 7, 3.5, C.violet); },
    pads: [
      { app: "Ditto", color: C.violet, draw: (x, t) => { box(x, -76, -62, 152, 124, 16, "#ffe0ee"); x.fillStyle = C.pink; x.beginPath(); x.roundRect(-76, -62, 152, 34, [16, 16, 0, 0]); x.fill(); for (let i = 0; i < 5; i++) star(x, -56 + i * 28, -45, 7, C.yellow, t + i); face(x, -52, -24, 17); WORDS.forEach((s, i) => text(x, s, 4, 12 + i * 23, 19, "#7a1f4c")); } },
      { app: "Mastodon", color: "#6364ff", draw: (x) => { box(x, -76, -58, 152, 116, 8, "#2b2c44"); box(x, -66, -48, 26, 26, 6, C.pink); x.save(); x.beginPath(); x.roundRect(-66, -48, 26, 26, 6); x.clip(); face(x, -53, -35, 13); x.restore(); box(x, -32, -44, 58, 7, 3.5, C.white); box(x, -32, -32, 74, 5, 2.5, "#8d8fb8"); WORDS.forEach((s, i) => text(x, s, -66, -4 + i * 21, 17, C.white, "left", 600)); for (let i = 0; i < 4; i++) circle(x, -60 + i * 38, 45, 4.5, "#8d8fb8"); } },
      { app: "Bluesky", color: "#4aa8ff", draw: (x) => { box(x, -76, -58, 152, 116, 4, C.white); face(x, -54, -34, 14); box(x, -32, -42, 54, 7, 3.5, C.ink); box(x, 28, -41, 32, 5, 2.5, "#b9c4d0"); WORDS.forEach((s, i) => text(x, s, -32, -14 + i * 21, 16.5, C.ink, "left", 600)); for (let i = 0; i < 4; i++) box(x, -32 + i * 27, 36, 13, 9, 4, "#b9c4d0"); } },
    ],
  },
];

const ROUND = 7.6;

export function PostPond() {
  const [pick, setPick] = useState(0);
  const calm = useCalm();
  const now = useRef(0), fresh = useRef(false), tell = useRef(setPick);

  const start = useCallback(() => {
    const paper = confetti(33);
    let since = 0, splashed = false;
    const spray: Array<{ x: number; y: number; vx: number; vy: number; l: number }> = [];
    return ({ x, w, h, t, dt }: Frame) => {
      since += dt;
      if (fresh.current) { fresh.current = false; since = 0; splashed = false; }
      if (since > ROUND) { since = 0; splashed = false; now.current = (now.current + 1) % drops.length; tell.current(now.current); }
      const d = drops[now.current], wide = w > h * 1.1, u = wide ? Math.min(h / 780, w / 1080) : Math.min(w / 400, h / 660), W = w / u, H = h / u;
      x.clearRect(0, 0, w, h); x.save(); x.scale(u, u);
      // On wide screens the pond runs behind the heading, and the pads keep to the bottom.
      const cx = wide ? W * 0.53 : W * 0.2, cy = wide ? H - 372 : H * 0.5, fall = clamp(since / 0.62), hit = since > 0.62, s = since - 0.62;
      const spots = wide ? [[W / 2 - Math.min(390, W * 0.33), H - 206], [W / 2, H - 158], [W / 2 + Math.min(390, W * 0.33), H - 226]] : [[W * 0.29, H * 0.2], [W * 0.72, H * 0.52], [W * 0.29, H * 0.8]];
      const big = wide ? 1.12 : 0.86;
      // light on the water
      for (let i = 0; i < 26; i++) { const px = ((i * 0.618) % 1) * W, py = ((i * 0.377) % 1) * H, z = 20 + (i % 4) * 12; box(x, px + Math.sin(t * 0.8 + i) * 12, py, z, 5, 2.5, "#4fe9f0"); }
      // the ripple
      if (hit) for (let i = 0; i < 5; i++) { const r = s * 290 - i * 58; if (r <= 0 || r > W) continue; x.globalAlpha = clamp(1 - r / (wide ? 760 : 560)); x.strokeStyle = C.white; x.lineWidth = 10 - i * 1.3; x.beginPath(); x.ellipse(cx, cy, r, r * (wide ? 0.62 : 0.9), 0, 0, 7); x.stroke(); x.globalAlpha = 1; }
      // reeds
      for (const side of [0, 1]) for (let i = 0; i < 5; i++) { const px = side ? W - 14 - i * 21 : 14 + i * 21, tall = 120 + ((i * 47) % 70); x.save(); x.translate(px, H + 8); x.rotate(Math.sin(t * 1.3 + i + side) * 0.05); box(x, -3.5, -tall, 7, tall, 3, "#17803c"); if (i % 2) box(x, -8, -tall - 26, 16, 44, 8, "#7a3f10"); x.restore(); }

      d.pads.forEach((pad, i) => {
        const [px, py] = spots[i], far = Math.hypot(px - cx, (py - cy) / (wide ? 0.62 : 0.9)), lands = far / 290, a = hit ? s - lands : -1, g = clamp(a * 1.5), z = spring(clamp(a * 2.3)), rock = a > 0 ? Math.exp(-a * 1.7) * Math.sin(a * 11) : 0;
        x.save(); x.translate(px, py + Math.sin(t * 1.5 + i * 2) * 4 + rock * 10); x.rotate(Math.sin(t * 1.1 + i) * 0.02 + rock * 0.07); x.scale(big, big);
        // lily pad, with the slice every pad is missing
        x.fillStyle = "#0fae8f"; x.beginPath(); x.moveTo(0, 10); x.ellipse(0, 10, 136, 122, 0, -0.62, Math.PI * 2 - 1.02); x.fill(); x.fillStyle = "#23c98f"; x.beginPath(); x.moveTo(0, 0); x.ellipse(0, 0, 134, 120, 0, -0.62, Math.PI * 2 - 1.02); x.fill();
        x.strokeStyle = "#45dba6"; x.lineWidth = 4; x.lineCap = "round"; for (let q = 0; q < 8; q++) { const e = 0.1 + q * 0.62; x.beginPath(); x.moveTo(Math.cos(e) * 20, Math.sin(e) * 18); x.lineTo(Math.cos(e) * 108, Math.sin(e) * 96); x.stroke(); }
        if (z > 0) { x.save(); x.scale(z, z); circle(x, 0, 0, 107, C.white); circle(x, 0, 0, 98, pad.color); x.scale(0.92, 0.92); pad.draw(x, t, g); x.restore(); }
        else { x.globalAlpha = 0.5; x.setLineDash([12, 12]); x.strokeStyle = C.white; x.beginPath(); x.arc(0, 0, 88, 0, 7); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }
        // one frog to a pad
        const joy = a > 0.35 && a < 2.4 ? Math.abs(Math.sin((a - 0.35) * 7.5)) * 34 : 0; x.save(); x.translate(i === 1 ? 102 : -100, -62 - joy); frog(x, t + i, a > 0.35); x.restore();
        const f = 26, tw = (x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`, x.measureText(pad.app).width) + f * 1.3; box(x, -tw / 2, 86, tw, f * 1.65, f * 0.8, C.ink); text(x, pad.app, 0, 86 + f * 0.86, f, C.white); x.restore();
      });

      // the post drops in
      if (!hit) { const y = -80 + (cy + 80) * fall * fall; oval(x, cx, cy, 46 * fall, 18 * fall, "#0fb5bd"); x.save(); x.translate(cx, y); x.rotate(Math.sin(fall * 5) * 0.2); x.scale(1.35, 1.35); d.bead(x, t); x.restore(); }
      else {
        if (!splashed) { splashed = true; for (let i = 0; i < 26; i++) { const e = -Math.PI * (0.12 + (i / 25) * 0.76), v = 260 + ((i * 53) % 230); spray.push({ x: cx, y: cy, vx: Math.cos(e) * v, vy: Math.sin(e) * v, l: 1 }); } }
        if (s > 0.15) { const up = spring(clamp((s - 0.15) * 1.8)); x.save(); x.translate(cx, cy + 34 - up * 40 + Math.sin(t * 2.2) * 5); x.rotate(Math.sin(t * 1.7) * 0.07); x.scale(1.2 * up, 1.2 * up); oval(x, 0, 40, 52, 13, "#0fb5bd"); d.bead(x, t); x.restore(); }
      }
      for (let i = spray.length; i--; ) { const q = spray[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 760 * dt; if ((q.l -= dt * 1.1) <= 0) { spray.splice(i, 1); continue; } circle(x, q.x, q.y, 11 * q.l, C.white); }
      x.restore();
      if (since > 3 && since - dt <= 3) for (let i = 0; i < 3; i++) paper.burst(spots[i][0] * u, spots[i][1] * u - 70 * u, 16, 420 * u);
      paper.draw(x, dt, 6 * u, h);
    };
  }, []);

  const choose = (i: number) => { now.current = i; fresh.current = true; setPick(i); };
  return (
    <div>
      <div className="pointer-events-none relative z-10 px-5 sm:px-8"><div className="mx-auto max-w-7xl">
        <div className="pointer-events-auto flex flex-wrap gap-2.5" role="group" aria-label="Choose what to post">
          {drops.map((d, i) => (
            <button key={d.tab} type="button" onClick={() => choose(i)} aria-pressed={i === pick} className={cn("min-h-[52px] rounded-full border-[3px] border-soap-ink px-6 font-display text-lg font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-white", i === pick ? "bg-soap-ink text-white" : "hover:bg-soap-yellow")}>{d.tab}</button>
          ))}
        </div>
        <p className="mt-5 min-h-[116px] max-w-xl text-pretty text-lg font-medium leading-relaxed sm:min-h-[96px] sm:text-xl" aria-live="off">{drops[pick].body}</p>
      </div></div>
      <Scene start={start} still={calm ? 3.2 + pick * 0.001 : 3.2} label="A post drops into a pond. The ripple spreads to three lily pads, and the same post appears on each one in a different app's style while the frogs jump for joy." className="h-[660px] sm:h-[620px] lg:absolute lg:inset-0 lg:h-full" />
      <div className="hidden lg:block lg:h-[410px] xl:h-[370px]" />
    </div>
  );
}

function frog(x: X, t: number, happy: boolean) {
  oval(x, -17, 24, 13, 6, "#7fb81f"); oval(x, 17, 24, 13, 6, "#7fb81f"); circle(x, -13, -12, 11, C.lime); circle(x, 13, -12, 11, C.lime); oval(x, 0, 8, 28, 20, C.lime);
  const shut = Math.sin(t * 1.7) > 0.96; for (const e of [-13, 13]) { if (shut) box(x, e - 6, -13, 12, 3, 1.5, C.ink); else { circle(x, e, -13, 7.5, C.white); circle(x, e + Math.sin(t) * 2, -13, 4, C.ink); } }
  x.fillStyle = x.strokeStyle = C.ink; x.lineWidth = 3; x.lineCap = "round"; x.beginPath(); if (happy) { x.arc(0, 5, 11, 0, Math.PI); x.fill(); } else { x.moveTo(-10, 9); x.lineTo(10, 9); x.stroke(); }
}
