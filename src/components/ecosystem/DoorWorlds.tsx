import { useCallback, useEffect, useRef, useState } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, BRIGHT, C, circle, clamp, confetti, dice, din, ease, spring, text } from "@/components/scene/draw";
import { useCalm } from "@/components/scene/useCalm";
import { Pill } from "@/components/site";
import { cn } from "@/lib/utils";
import { heart, mo, star, toyList } from "@/components/toybox/drawToys";
import { key, oval, person, FRIENDS, poly, say, type X } from "./shapes";

/* A golden key runs through twelve doors. Each opens into the world of another app, and the key fits them all. */

interface World {
  name: string;
  what: string;
  href: string;
  icon: string;
  full?: boolean;
  bg: string;
  floor: string;
  door: string;
  /** Draws in a space 500 tall and `W` wide, with the floor at 420. `m` is the middle of the free area, `a` the seconds since the key arrived. */
  draw: (x: X, m: number, W: number, t: number, a: number) => void;
}

const toy = (x: X, name: string, cx: number, base: number, size: number, t: number, p: number) => {
  const it = toyList.find((o) => o.name === name)!;
  x.save(); x.translate(cx, base - 50 * size); x.scale(size, size); it.draw(x, t, p, [Math.sin(t), Math.cos(t * 0.8) * 0.5]); x.restore();
};
/** Repeats a drawing across the back of a world. */
const row = (W: number, gap: number, draw: (px: number, i: number) => void) => { for (let i = 0; i * gap < W + gap; i++) draw(i * gap, i); };
const cloud = (x: X, cx: number, cy: number, s: number, fill: string = C.white) => { for (const [a, b, z] of [[-1.3, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, cx + a * s, cy + b * s, z * s, fill); box(x, cx - 2.1 * s, cy + 0.2 * s, 4.2 * s, 0.85 * s, 0.42 * s, fill); };
const play = (a: number, from = 0.25, length = 1.7) => { const p = (a - from) / length; return p > 0 && p < 1 ? p : 0; };

const looks = [[C.pink, "#ffe0ee", "#c22a6b"], [C.lime, "#f3fbdc", "#17803c"], [C.ink, "#2b1a47", C.yellow], [C.cyan, "#dffbfd", "#0668c4"]];
const worlds: World[] = [
  {
    name: "Ditto", what: "Social media you can redecorate", href: "/ditto", icon: "/assets/network/ditto.svg", bg: C.violet, floor: "#4a2ba6", door: C.yellow,
    draw: (x, m, W, t, a) => {
      row(W, 190, (px, i) => { const y = 340 - ((t * 44 + i * 137) % 420); heart(x, px + Math.sin(t + i) * 14, y, 11 + (i % 3) * 5, i % 2 ? "#9a78ec" : C.pink); });
      const l = looks[Math.floor(a * 1.9) % 4], hop = Math.abs(Math.sin(a * 6)) * 7;
      x.save(); x.translate(m, 262 - hop); x.rotate(Math.sin(t * 2) * 0.03);
      box(x, -112, -160, 224, 306, 26, C.white); box(x, -100, -148, 200, 282, 18, l[1]); x.save(); x.beginPath(); x.roundRect(-100, -148, 200, 96, 18); x.clip(); x.fillStyle = l[0]; x.fillRect(-100, -148, 200, 96); for (let i = 0; i < 7; i++) star(x, -84 + i * 30, -118 + (i % 2) * 34, 9, l[2], t + i); x.restore();
      circle(x, 0, -48, 45, C.white); circle(x, 0, -48, 38, l[0]); x.save(); x.beginPath(); x.arc(0, -48, 38, 0, 7); x.clip(); x.translate(0, 26); person(x, FRIENDS[0], { open: 1 }); x.restore();
      box(x, -56, 14, 112, 14, 7, l[2]); box(x, -78, 40, 156, 9, 4.5, l[0]); box(x, -64, 58, 128, 9, 4.5, l[0]); [0, 1, 2].forEach((i) => heart(x, -44 + i * 44, 102, 12 + Math.max(0, Math.sin(a * 7 + i * 2)) * 5, BRIGHT[i])); x.restore();
    },
  },
  {
    name: "Bookstr", what: "Book videos, reviews, and clubs", href: "https://bookstr.xyz/?utm_source=soapbox.pub&utm_campaign=ecosystem", icon: "/assets/toybox/bookstr-icon.svg", full: true, bg: C.yellow, floor: "#7a3f10", door: C.violet,
    draw: (x, m, W, t, a) => {
      const r = dice(8); row(W, 34, (px, i) => { for (const y of [70, 176]) { const h = 58 + r() * 34; if ((i + (y > 100 ? 3 : 0)) % 7 !== 6) box(x, px + 3, y + 92 - h, 27, h, 3, [C.pink, C.white, "#ff9f1a", C.cyan, C.violet, C.green][Math.floor(r() * 6)]); } }); for (const y of [162, 268]) { x.fillStyle = "#c98a1a"; x.fillRect(0, y, W, 11); }
      for (let i = 0; i < 4; i++) { const q = t * 0.5 + i * 1.7, px = m + Math.sin(q) * 170, py = 130 + Math.cos(q * 1.4) * 60, f = Math.sin(t * 13 + i) * 20; poly(x, [[px, py], [px - 34, py - 16 - f], [px - 34, py + 8 - f], [px, py + 20]], C.white); poly(x, [[px, py], [px + 34, py - 16 - f], [px + 34, py + 8 - f], [px, py + 20]], "#fff6e4"); }
      toy(x, "Bookstr", m, 420, 2.5, t, play(a));
    },
  },
  {
    name: "Armada", what: "Encrypted chat for your crew", href: "/armada", icon: "/assets/network/armada.svg", full: true, bg: C.pink, floor: "#c22a6b", door: C.cyan,
    draw: (x, m, W, t, a) => {
      row(W, 120, (px, i) => { x.fillStyle = "#ff6dab"; x.fillRect(px, 0, 60, 420); if (i % 3 === 0) box(x, px + 10, 66, 40, 50, 6, BRIGHT[(i / 3 + 1) % 5]); });
      box(x, m - 166, 300, 332, 92, 36, C.violet); box(x, m - 186, 326, 44, 86, 18, "#5b3bc0"); box(x, m + 142, 326, 44, 86, 18, "#5b3bc0"); box(x, m - 148, 348, 296, 40, 14, "#9a78ec");
      [0, 1, 2, 4].forEach((f, i) => { x.save(); x.translate(m - 105 + i * 70, 372 - Math.abs(Math.sin(a * 5 + i * 1.3)) * 11); x.scale(1.12, 1.12); person(x, FRIENDS[f], { sit: true, left: i % 2 ? 0.8 : 0.1, right: i % 2 ? 0.2 : 0.85, open: Math.sin(a * 9 + i * 2) > 0 ? 1 : 0 }); x.restore(); });
      ["Movie night?", "I'm in!", "Snacks: handled"].forEach((s, i) => { const z = spring(clamp((a - 0.25 - i * 0.4) * 4)); if (z > 0) { x.save(); x.translate(m + [-88, 96, 4][i], [236, 214, 142][i]); x.scale(z, z); say(x, s, 25, i === 1 ? C.yellow : C.white); x.restore(); } });
      x.save(); x.translate(m + 158, 232 + Math.sin(t * 2) * 4); x.strokeStyle = C.ink; x.lineWidth = 9; x.beginPath(); x.arc(0, -12, 14, Math.PI, 0); x.stroke(); box(x, -24, -12, 48, 38, 9, C.ink); circle(x, 0, 6, 6, C.yellow); x.restore();
    },
  },
  {
    name: "Treasures", what: "Real treasure hunts outdoors", href: "https://treasures.to/", icon: "/assets/toybox/treasures-icon.svg", bg: "#8fe3ff", floor: "#23a84d", door: C.amber,
    draw: (x, m, W, t, a) => {
      circle(x, W * 0.63, 76, 40, C.yellow); cloud(x, (W * 0.5 + t * 12) % (W + 120) - 60, 80, 24); cloud(x, (W * 0.92 + t * 9) % (W + 120) - 60, 140, 18);
      oval(x, m - 90, 440, 330, 170, "#4fc46a"); oval(x, W * 0.95, 450, 300, 130, "#38b058"); row(W, 150, (px, i) => { const y = 330 + (i % 2) * 20; box(x, px - 5, y - 10, 10, 40, 0, "#7a3f10"); poly(x, [[px - 32, y], [px, y - 90], [px + 32, y]], "#17803c"); });
      x.strokeStyle = C.white; x.lineWidth = 9; x.lineCap = "round"; x.setLineDash([4, 22]); x.beginPath(); x.moveTo(m - 250, 418); x.quadraticCurveTo(m - 170, 330, m - 60, 400); x.stroke(); x.setLineDash([]);
      toy(x, "Treasures", m, 424, 2.3, t, play(a, 0.3));
    },
  },
  {
    name: "DinOS", what: "The AI operating system", href: "/din", icon: "/assets/network/din.svg", full: true, bg: C.cyan, floor: "#0a8cf0", door: C.pink,
    draw: (x, m, W, t, a) => {
      x.save(); x.translate(m, 260); x.rotate(t * 0.1); x.fillStyle = "#5ceef3"; for (let i = 0; i < 9; i++) { x.rotate(0.698); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, -W * 0.16); x.lineTo(W, W * 0.16); x.fill(); } x.restore();
      for (let i = 0; i < 6; i++) { const q = t * 1.5 + i * 1.047, px = m + Math.cos(q) * 172, py = 236 + Math.sin(q) * 148; x.save(); x.translate(px, py); x.rotate(Math.sin(q) * 0.25); box(x, -42, -31, 84, 62, 10, C.ink); box(x, -37, -26, 74, 52, 7, [C.pink, C.yellow, C.violet, C.white, C.amber, C.lime][i]); for (let d = 0; d < 3; d++) circle(x, -28 + d * 10, -17, 3, C.ink); if (i % 3 === 0) star(x, 0, 6, 14, C.ink, t); else if (i % 3 === 1) heart(x, 0, 5, 11, C.ink); else { box(x, -22, -4, 44, 7, 3, C.ink); box(x, -22, 8, 28, 7, 3, C.ink); } x.restore(); }
      din(x, m, 254 - Math.abs(Math.sin(a * 6)) * 12, 92, 0.7 + Math.abs(Math.sin(a * 8)) * 0.45);
    },
  },
  {
    name: "Agora", what: "Bitcoin fundraising with no middleman", href: "/agora", icon: "/assets/network/agora.svg", bg: C.amber, floor: "#a32f08", door: C.white,
    draw: (x, m, W, t, a) => {
      row(W, 64, (px, i) => { const c = [C.pink, C.white, C.cyan, C.yellow, C.violet][i % 5]; poly(x, [[px, 30 + Math.sin(i) * 6], [px + 46, 30 + Math.sin(i + 1) * 6], [px + 23, 76 + Math.sin(t * 3 + i) * 6]], c); }); x.fillStyle = C.ink; x.fillRect(0, 26, W, 5);
      const full = ease(clamp((a - 0.1) / 1.7)), top = 372 - full * 170;
      x.save(); x.beginPath(); x.roundRect(m - 92, 164, 184, 250, 34); x.clip(); x.fillStyle = "#ffd9a8"; x.fillRect(m - 92, 164, 184, 250); for (let i = 0; i < 48; i++) { const px = m - 78 + (i % 7) * 27 + (Math.floor(i / 7) % 2) * 9, py = 402 - Math.floor(i / 7) * 26; if (py > top) { circle(x, px, py, 17, "#e0a800"); circle(x, px, py, 12.5, C.yellow); } } x.restore();
      x.strokeStyle = C.white; x.lineWidth = 10; x.beginPath(); x.roundRect(m - 92, 164, 184, 250, 34); x.stroke(); box(x, m - 74, 148, 148, 22, 8, C.white);
      for (let i = 0; i < 6; i++) { const q = (t * 1.1 + i / 6) % 1; if (full < 1) { circle(x, m + Math.sin(i * 4) * 44, -10 + q * (top + 10), 15, "#e0a800"); circle(x, m + Math.sin(i * 4) * 44, -10 + q * (top + 10), 11, C.yellow); } }
      for (const s of [-1, 1]) { x.save(); x.translate(m + s * 150, 424 - (full >= 1 ? Math.abs(Math.sin(t * 9 + s)) * 20 : 0)); x.scale(s * 1.3, 1.3); person(x, FRIENDS[s > 0 ? 3 : 2], { left: full >= 1 ? 1 : 0.7, right: full >= 1 ? 1 : 0.1, open: 1 }); x.restore(); }
      const z = 1 + (full >= 1 ? Math.sin(t * 12) * 0.05 : 0); x.save(); x.translate(m, 116); x.scale(z, z); box(x, -98, -31, 196, 62, 31, C.ink); text(x, `$${(Math.round(full * 480) * 10).toLocaleString("en-US")}`, 0, 2, 40, C.yellow); x.restore();
    },
  },
  {
    name: "Birdstar", what: "Birdsong by day, stars by night", href: "https://birdstar.app/", icon: "/assets/toybox/birdstar-icon.png", full: true, bg: "#141b4d", floor: "#24407a", door: C.green,
    draw: (x, m, W, t, a) => {
      const r = dice(4); for (let i = 0; i < 70; i++) star(x, r() * W, r() * 400, 3 + Math.sin(t * 3 + i) * 1.4, i % 5 ? "#8fa3f0" : C.yellow, 0, 4, 0.4);
      const s = [[-118, 30], [-60, -14], [-6, -36], [40, -96], [92, -80], [138, -50], [90, -36], [54, 30], [-6, 62], [-62, 48]], f = Math.sin(t * 8) * 40, wake = clamp((a - 0.9) * 3);
      x.save(); x.translate(m, 230 + Math.sin(t * 2) * 12); if (wake > 0) { x.globalAlpha = wake; poly(x, s, "#5b78e8"); poly(x, [[-10, 0], [-70, -70 - f], [-96, -56 - f], [30, 26]], "#8fa8ff"); x.globalAlpha = 1; circle(x, 84, -62, 8, C.white); circle(x, 86, -62, 4, C.ink); }
      x.strokeStyle = C.yellow; x.lineWidth = 6; x.lineJoin = x.lineCap = "round"; x.beginPath(); const n = clamp(a * 1.25) * s.length; for (let i = 0; i <= n; i++) x.lineTo(s[i % s.length][0], s[i % s.length][1]); x.stroke(); s.forEach(([px, py], i) => star(x, px, py, i < n ? 15 : 10, C.white, t, 4, 0.4)); x.restore();
      x.fillStyle = "#1b2f66"; x.beginPath(); x.moveTo(0, 424); x.quadraticCurveTo(W * 0.3, 330, W * 0.6, 424); x.quadraticCurveTo(W * 0.85, 350, W, 410); x.lineTo(W, 440); x.lineTo(0, 440); x.fill();
    },
  },
  {
    name: "Polaroids", what: "Instant photos and scrapbooks", href: "https://polaroids.club/", icon: "/assets/toybox/polaroids-icon.jpg", full: true, bg: "#fff0d6", floor: "#c98a4a", door: "#ed4c18",
    draw: (x, m, W, t, a) => {
      x.strokeStyle = C.ink; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 52); x.quadraticCurveTo(W / 2, 120, W, 52); x.stroke();
      row(W, 128, (px, i) => { const u = (px + 50) / W, y = 52 + 4 * 34 * u * (1 - u); x.save(); x.translate(px + 50, y); x.rotate(Math.sin(t * 1.8 + i) * 0.09); box(x, -40, 4, 80, 94, 2, C.white); x.fillStyle = [C.cyan, C.pink, C.lime, C.violet, C.amber][i % 5]; x.fillRect(-33, 11, 66, 62); if (i % 3 === 0) circle(x, 0, 42, 18, C.yellow); else if (i % 3 === 1) heart(x, 0, 42, 17, C.white); else star(x, 0, 42, 22, C.yellow, t * 0.4); box(x, -6, -7, 12, 22, 3, C.ink); x.restore(); });
      toy(x, "Polaroids", m, 432, 2.35, t, play(a, 0.2));
    },
  },
  {
    name: "RangerStar", what: "Nature quizzes from a grumpy bird", href: "https://rangerstar.app/", icon: "/assets/toybox/rangerstar-icon.png", full: true, bg: "#19b98a", floor: "#0b6b45", door: C.yellow,
    draw: (x, m, W, t, a) => {
      row(W, 130, (px, i) => { const s = 1 + (i % 3) * 0.22; box(x, px - 11, 200, 22, 230, 0, "#7a4a1f"); circle(x, px, 180 - s * 20, 66 * s, i % 2 ? "#0f8f63" : "#0c7d56"); circle(x, px + 40, 220 - s * 20, 42 * s, i % 2 ? "#0c7d56" : "#0f8f63"); });
      for (let i = 0; i < 5; i++) { const q = t * 1.2 + i * 1.3, px = m + Math.sin(q) * 180, py = 150 + Math.cos(q * 1.7) * 54, f = Math.abs(Math.sin(t * 12 + i)) * 0.8 + 0.2; for (const s of [-1, 1]) oval(x, px + s * 9 * f, py, 10 * f, 14, [C.amber, C.pink, C.yellow][i % 3]); box(x, px - 2, py - 11, 4, 22, 2, C.ink); }
      const joy = a > 1; x.save(); x.translate(m, 434 - (joy ? Math.abs(Math.sin(a * 9)) * 22 : 0)); mo(x, joy ? "cheer" : a > 0.35 ? "eyeroll" : "smug", -140, -278, 280); x.restore();
      const z = spring(clamp((a - 0.15) * 4)); x.save(); x.translate(m + 20, 154); x.scale(z, z); say(x, joy ? "Fine. You pass." : "Oh. You again.", 27); x.restore();
    },
  },
  {
    name: "npanel", what: "Your own home for websites", href: "/npanel", icon: "/assets/network/npanel.svg", bg: "#ff6a3d", floor: "#7a1f4c", door: C.lime,
    draw: (x, m, W, t, a) => {
      row(W, 92, (px, i) => { for (let j = 0; j < 5; j++) if ((i + j) % 2) { x.fillStyle = "#ff7d54"; x.fillRect(px, j * 86, 92, 86); } });
      // websites pop up like toast
      [-62, 62].forEach((s, i) => { const q = clamp((a - 0.45 - i * 0.12) * 1.5), y = 316 - Math.sin(Math.min(1, q * 1.15) * Math.PI * 0.62) * 178; x.save(); x.translate(m + s, y); x.rotate(s * 0.0016 * (316 - y) * 0.6); box(x, -54, -66, 108, 132, 14, C.ink); box(x, -47, -59, 94, 118, 9, [C.cyan, C.lime][i]); for (let d = 0; d < 3; d++) circle(x, -36 + d * 11, -47, 3.6, C.ink); if (i) { heart(x, 0, -8, 21, C.pink); } else star(x, 0, -10, 27, C.yellow, t); box(x, -32, 28, 64, 8, 4, C.ink); box(x, -32, 42, 42, 8, 4, C.ink); x.restore(); });
      const j = a > 0.4 && a < 0.6 ? -9 : 0; box(x, m - 144, 284 + j, 288, 140, 44, C.white); box(x, m - 144, 376 + j, 288, 48, 24, "#d9d3e6"); box(x, m - 122, 292 + j, 244, 13, 6, C.ink);
      for (const e of [-42, 42]) { circle(x, m + e, 342 + j, 13, C.ink); circle(x, m + e + 4, 338 + j, 4.5, C.white); } x.fillStyle = C.ink; x.beginPath(); x.arc(m, 352 + j, 16, 0, Math.PI); x.fill(); box(x, m + 136, 318 + (a > 0.4 ? -14 : 26), 24, 20, 8, C.yellow);
      const z = spring(clamp((a - 0.95) * 4)); if (z > 0) { x.save(); x.translate(m, 74); x.scale(z, z); x.rotate(-0.04); box(x, -98, -30, 196, 60, 16, C.yellow); text(x, "Now online", 0, 2, 33, C.ink); x.restore(); }
    },
  },
  {
    name: "Blobbi Island", what: "A pet to hatch and raise", href: "https://blobbi-island.vercel.app/", icon: "/assets/toybox/blobbi-island-icon.png", full: true, bg: "#47aaf7", floor: "#f2cf7a", door: C.pink,
    draw: (x, m, W, t, a) => {
      circle(x, W * 0.63, 84, 44, C.yellow); cloud(x, (W * 0.4 + t * 13) % (W + 120) - 60, 70, 24); x.fillStyle = "#0a8cf0"; x.fillRect(0, 300, W, 130); row(W, 70, (px, i) => oval(x, px + Math.sin(t * 2 + i) * 8, 306, 38, 9, "#47aaf7")); oval(x, m, 430, 330, 68, "#f2cf7a");
      x.strokeStyle = "#8a4f1d"; x.lineWidth = 20; x.lineCap = "round"; x.beginPath(); x.moveTo(m - 148, 408); x.quadraticCurveTo(m - 158, 270, m - 112, 172); x.stroke(); for (let i = 0; i < 6; i++) { x.save(); x.translate(m - 112, 170); x.rotate(-2.9 + i * 0.62 + Math.sin(t * 1.6 + i) * 0.06); oval(x, 50, 0, 54, 14, i % 2 ? "#1f9a4d" : "#28b35c"); x.restore(); }
      const hop = Math.abs(Math.sin(a * 5.2)); x.save(); x.translate(0, -hop * 46); toy(x, "Blobbi Island", m + 20, 424, 2.1, t, play(a, 0.2)); x.restore();
    },
  },
  {
    name: "Nostrdamus", what: "Three tarot cards a day", href: "https://nostrdamus.me/", icon: "/assets/toybox/nostrdamus-icon.png", full: true, bg: "#4a2b7b", floor: C.ink, door: C.cyan,
    draw: (x, m, W, t, a) => {
      row(W, 74, (px, i) => star(x, px + 20, 50 + ((i * 83) % 250), 8 + Math.sin(t * 3 + i) * 3, i % 2 ? C.yellow : "#b48be6", t * 0.5, 4, 0.4));
      [-118, 0, 118].forEach((s, i) => { const q = clamp((a - 0.1 - i * 0.28) * 3), w = Math.cos(q * Math.PI), y = 150 + Math.abs(i - 1) * 14 + Math.sin(t * 2 + i) * 6; x.save(); x.translate(m + s, y); x.rotate((i - 1) * 0.12); x.scale(Math.abs(w) < 0.02 ? 0.02 : Math.abs(w), 1); box(x, -52, -84, 104, 168, 12, w > 0 ? C.ink : C.white); if (w > 0) { circle(x, 0, 0, 25, C.yellow); circle(x, 9, -6, 21, C.ink); } else { box(x, -44, -76, 88, 126, 8, [C.pink, C.cyan, C.amber][i]); if (i === 0) heart(x, 0, -14, 28, C.white); if (i === 1) { star(x, 0, -14, 38, C.yellow, t, 10, 0.6); circle(x, 0, -14, 17, C.white); } if (i === 2) star(x, 0, -14, 34, C.violet, t * 0.5); box(x, -26, 58, 52, 9, 4, C.ink); } x.restore(); });
      toy(x, "Nostrdamus", m, 426, 1.75, t, play(a, 0.2, 2.2));
    },
  },
];

const STAY = 2.75, ZOOM = 1.95, DOOR = { w: 128, h: 236 };

export function DoorWorlds() {
  const jump = useRef(-1);
  const [here, setHere] = useState(0);
  const tell = useRef(setHere);
  const first = useRef(0);
  const calm = useCalm();

  const start = useCallback(() => {
    const paper = confetti(14);
    let at = first.current, since = 0, party = -1, shown = at;
    const seen = new Set([at]);

    return ({ x, w, h, t, dt }: Frame) => {
      const u = h / 500, W = w / u, wide = W > 640, k = w / Math.max(1, x.canvas.clientWidth);
      if (jump.current >= 0) { at = jump.current; jump.current = -1; since = 0; party = -1; }
      since += dt;
      if (party >= 0) { if (t - party > 4.4) { party = -1; at = 0; since = 0; seen.clear(); } }
      else if (since > STAY) { since -= STAY; if (at === worlds.length - 1) { party = t; for (let i = 0; i < 6; i++) paper.burst(w * (0.1 + i * 0.16), h * 0.4, 26, h * 0.9); } else at++; }
      seen.add(at);
      if (shown !== at) { shown = at; tell.current(at); }

      const doorX = W * (wide ? 0.8 : 0.82), mid = wide ? W * 0.44 : W * 0.39;
      const world = (i: number, a: number) => {
        const n = worlds[i], next = worlds[(i + 1) % worlds.length];
        x.fillStyle = n.bg; x.fillRect(-W, -500, W * 3, 1500);
        x.save(); x.beginPath(); x.rect(-2, -2, W + 4, 504); x.clip();
        x.save(); if (!wide) { x.translate(mid, 420); x.scale(0.82, 0.82); x.translate(-mid, -420); } n.draw(x, mid, W * (wide ? 1 : 1.3), t, Math.max(0, a)); x.restore();
        x.fillStyle = n.floor; x.fillRect(0, 420, W, 90);
        x.restore();
        x.fillStyle = n.floor; x.fillRect(-W, 420, W * 3, 1000);
        // the way out
        const L = doorX - DOOR.w / 2, T = 424 - DOOR.h;
        x.fillStyle = C.ink; x.beginPath(); x.roundRect(L - 15, T - 15, DOOR.w + 30, DOOR.h + 15, [79, 79, 4, 4]); x.fill();
        x.fillStyle = next.bg; x.beginPath(); x.roundRect(L, T, DOOR.w, DOOR.h, [64, 64, 0, 0]); x.fill();
      };
      const leaf = (i: number, openness: number) => {
        const n = worlds[i], L = doorX - DOOR.w / 2, T = 424 - DOOR.h, s = Math.max(0.04, 1 - openness * 0.92);
        x.save(); x.translate(L, 0); x.transform(s, openness * 0.13, 0, 1, 0, -openness * 8);
        x.fillStyle = n.door; x.beginPath(); x.roundRect(0, T, DOOR.w, DOOR.h, [64, 64, 0, 0]); x.fill();
        x.strokeStyle = "rgba(29,15,48,0.28)"; x.lineWidth = 6; x.beginPath(); x.roundRect(17, T + 18, DOOR.w - 34, 88, [48, 48, 6, 6]); x.roundRect(17, T + 124, DOOR.w - 34, 90, 6); x.stroke();
        circle(x, DOOR.w - 24, T + 116, 13, C.ink); poly(x, [[DOOR.w - 28, T + 116], [DOOR.w - 20, T + 116], [DOOR.w - 17, T + 140], [DOOR.w - 31, T + 140]], C.ink); circle(x, DOOR.w - 24, T + 116, 5.4, C.yellow);
        x.restore();
      };
      const runner = (a: number) => {
        // lands, runs, and turns in the lock
        const from = wide ? W * 0.1 : W * 0.06, to = doorX - 74, land = clamp(a / 0.42), go = clamp((a - 0.36) / 1.05), px = from + (to - from) * go, fall = (1 - ease(land)) * -190, inside = clamp((a - 1.72) * 5);
        if (inside >= 1) return;
        x.save(); x.translate(px + inside * 74, 428 + fall - (go > 0 && go < 1 ? Math.abs(Math.sin(a * 15)) * 11 : 0)); const z = 1.42 * (1 - inside * 0.35), sq = land < 1 ? 1 : 1 - Math.exp(-(a - 0.42) * 9) * Math.sin((a - 0.42) * 26) * 0.2; x.scale(z * (2 - sq), z * sq); x.globalAlpha = 1 - inside;
        key(x, { run: go > 0 && go < 1 ? a * 19 : 0, cheer: go >= 1 || land < 1 ? 1 : 0, blink: Math.sin(t * 2.1) > 0.97, turn: go >= 1 ? Math.sin(clamp((a - 1.41) * 4) * Math.PI) * 0.5 : go > 0 ? 0.1 : 0 }); x.restore();
      };

      x.save(); x.scale(u, u);
      if (party < 0) {
        const a = since, open = ease((a - 1.5) / 0.34), z = clamp((a - ZOOM) / (STAY - ZOOM)), zoom = z * z * (3 - 2 * z);
        // Fall into the doorway until the next world fills the view.
        const cx = doorX, cy = 424 - DOOR.h * 0.5, big = Math.max(W / DOOR.w, 500 / DOOR.h) * 1.32, s = Math.pow(big, zoom);
        x.save();
        x.translate(cx + (W / 2 - cx) * zoom, cy + (250 - cy) * zoom); x.scale(s, s); x.translate(-cx, -cy);
        world(at, a);
        if (open > 0) {
          // Seen through the door, the next room is life-size and cropped, then fills the view.
          const inner = Math.pow(0.5, 1 - zoom) / s;
          x.save(); x.beginPath(); x.roundRect(doorX - DOOR.w / 2, 424 - DOOR.h, DOOR.w, DOOR.h, [64, 64, 0, 0]); x.clip();
          if (at < worlds.length - 1) { x.translate(cx, cy); x.scale(inner, inner); const look = mid + (W / 2 - mid) * zoom; x.translate(-look, -(270 - 20 * zoom)); world(at + 1, a - STAY); leaf(at + 1, 0); }
          else { x.fillStyle = C.blue; x.fillRect(doorX - 100, 100, 200, 400); }
          x.restore();
        }
        leaf(at, open); runner(a);
        x.restore();
      } else {
        // every door, and one proud key
        const a = t - party; x.fillStyle = C.blue; x.fillRect(0, 0, W, 500); x.save(); x.translate(W / 2, 270); x.rotate(t * 0.1); x.fillStyle = "#2b9cf5"; for (let i = 0; i < 10; i++) { x.rotate(0.6283); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, -W * 0.13); x.lineTo(W, W * 0.13); x.fill(); } x.restore();
        const cols = wide ? 12 : 6, gap = Math.min(96, (W - 24) / cols), dw = gap * 0.76, dh = dw * 1.75;
        worlds.forEach((n, i) => { const c = i % cols, r = Math.floor(i / cols), z = spring(clamp((a - i * 0.07) * 3)), px = W / 2 + (c - (cols - 1) / 2) * gap, py = (wide ? 236 + Math.abs(c - 5.5) * 9 : 190 + r * (dh + 16)) - Math.abs(Math.sin(t * 5 + i * 0.6)) * 9; x.save(); x.translate(px, py); x.scale(z, z); x.fillStyle = C.ink; x.beginPath(); x.roundRect(-dw / 2 - 5, -dh - 5, dw + 10, dh + 5, [dw / 2 + 5, dw / 2 + 5, 2, 2]); x.fill(); x.fillStyle = n.bg; x.beginPath(); x.roundRect(-dw / 2, -dh, dw, dh, [dw / 2, dw / 2, 0, 0]); x.fill(); star(x, 0, -dh * 0.48, dw * 0.26, i % 2 ? C.white : C.yellow, t); x.restore(); });
        x.save(); x.translate(W / 2, (wide ? 418 : 432) - Math.abs(Math.sin(t * 7)) * 18); x.scale(1.5, 1.5); key(x, { cheer: 1, run: 0 }); x.restore();
        const f = wide ? 52 : 33, z = spring(clamp((a - 1) * 3)); if (z > 0) { x.save(); x.translate(W / 2, wide ? 462 : 466); x.scale(z, z); x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const s = "12 worlds, 1 account", tw = x.measureText(s).width + f; box(x, -tw / 2, -f * 0.75, tw, f * 1.5, f * 0.4, C.yellow); text(x, s, 0, f * 0.05, f, C.ink); x.restore(); }
      }
      x.restore();
      paper.draw(x, dt, 8 * u, h);
      // the score
      if (party < 0) { const f = Math.max(15 * k, 21 * u); [[`${seen.size} of 12 worlds`, C.white], ["1 account", C.yellow]].reduce((left, [s, c]) => { x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const tw = x.measureText(s).width + f * 1.4; box(x, left, f * 1, tw, f * 1.8, f * 0.9, c === C.white ? C.white : C.ink); text(x, s, left + tw / 2, f * 1.94, f, c === C.white ? C.ink : C.yellow); return left + tw + f * 0.5; }, Math.max(f, (w - 1280 * k) / 2)); }
    };
  }, []);

  // Keep the open door in view when the row scrolls sideways.
  const doors = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = doors.current, item = list?.children[here] as HTMLElement | undefined;
    if (list && item) list.scrollTo({ left: item.offsetLeft - list.offsetLeft - list.clientWidth / 2 + item.clientWidth / 2, behavior: "smooth" });
  }, [here]);

  const world = worlds[here];
  return (
    <div>
      <Scene start={start} still={calm ? 1.3 + here * 0.001 : 1.3} label="A golden key with a face runs up to a door, turns in the lock, and falls through into another world. Twelve doors open into twelve apps, and the same key fits each one." className="h-[430px] sm:h-[max(380px,calc(100svh-512px))] sm:max-h-[640px]" />
      <div className="bg-soap-ink px-5 pb-7 pt-5 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <ul ref={doors} className="flex gap-2 overflow-x-auto px-1 pb-3 pt-2 sm:justify-between">
            {worlds.map((w, i) => (
              <li key={w.name} className="shrink-0 sm:min-w-0 sm:flex-1 sm:shrink">
                <button
                  type="button"
                  onClick={() => { if (calm) first.current = i; else jump.current = i; setHere(i); }}
                  aria-label={`Visit ${w.name}`}
                  aria-current={i === here}
                  className={cn("mx-auto flex h-[74px] w-[54px] items-center justify-center rounded-b-md rounded-t-full border-[4px] outline-none transition-transform hover:-translate-y-1 focus-visible:ring-4 focus-visible:ring-soap-yellow", i === here ? "-translate-y-1 border-soap-yellow" : "border-white/25")}
                  style={{ backgroundColor: w.bg }}
                >
                  <img src={w.icon} alt="" className={w.full ? "h-9 w-9 rounded-full object-cover" : "h-8 w-8 object-contain"} />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-7">
            <p>
              <strong className="block font-display text-3xl font-extrabold leading-none text-soap-yellow">{world.name}</strong>
              <span className="mt-1 block text-lg leading-snug">{world.what}</span>
            </p>
            <Pill to={world.href} look="yellow" size="sm" className="self-start sm:self-center">{world.href.startsWith("/") ? "Meet" : "Open"} {world.name}</Pill>
          </div>
        </div>
      </div>
    </div>
  );
}
