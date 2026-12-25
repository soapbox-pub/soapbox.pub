import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, din, ease, spring, text } from "@/components/scene/draw";
import { heart, star } from "@/components/toybox/drawToys";
import { key, oval, poly } from "./shapes";

/* Din nails a new door together, and the key opens the thirteenth world. */

const LOOP = 8.4;
const doors = [
  { name: "Your app", door: C.pink, inside: C.yellow },
  { name: "Your shop", door: C.cyan, inside: C.pink },
  { name: "Your game", door: C.lime, inside: C.cyan },
];

function start() {
  const paper = confetti(41);
  let cheered = -1;
  return ({ x, w, h, t, dt }: Frame) => {
    const turn = Math.floor(t / LOOP), now = t % LOOP, d = doors[turn % doors.length], u = Math.min(w / 520, h / 460);
    x.clearRect(0, 0, w, h);
    x.save(); x.translate(w / 2, h - 44 * u); x.scale(u, u);
    oval(x, 0, 14, 250, 26, "#38235a");
    const L = -78, T = -300, W = 176, H = 300, open = ease((now - 4.6) / 0.5);
    // light pours out
    if (open > 0) { x.save(); x.beginPath(); x.rect(-300, -500, 600, 508); x.clip(); x.globalAlpha = open; x.translate(L + W / 2, T + 170); x.rotate(t * 0.25); x.fillStyle = "#4a2b7b"; for (let i = 0; i < 10; i++) { x.rotate(0.6283); x.beginPath(); x.moveTo(0, 0); x.lineTo(238, -38); x.arc(0, 0, 241, -0.158, 0.158); x.fill(); } x.restore(); }
    // the plan, then the frame
    x.strokeStyle = "#9a78ec"; x.lineWidth = 5; x.setLineDash([12, 12]); x.beginPath(); x.roundRect(L, T, W, H, [88, 88, 4, 4]); x.stroke(); x.setLineDash([]);
    const frame = spring(clamp((now - 0.5) * 2));
    if (frame > 0) { x.save(); x.translate(0, 0); x.scale(1, frame); x.fillStyle = C.white; x.beginPath(); x.roundRect(L - 18, T - 18, W + 36, H + 18, [104, 104, 4, 4]); x.fill(); x.fillStyle = open > 0 ? d.inside : C.ink; x.beginPath(); x.roundRect(L, T, W, H, [88, 88, 0, 0]); x.fill(); x.restore(); }
    if (open > 0) { x.save(); x.beginPath(); x.roundRect(L, T, W, H, [88, 88, 0, 0]); x.clip(); for (let i = 0; i < 9; i++) { const q = (t * 0.45 + i / 9) % 1; const px = L + W / 2 + Math.sin(i * 2.4) * 66, py = -q * 330; if (i % 3 === 0) heart(x, px, py, 13, C.white); else star(x, px, py, 15, i % 3 === 1 ? C.white : C.violet, t + i); } x.restore(); }
    // planks fly in from all sides
    if (now < 3.4) for (let i = 0; i < 4; i++) { const q = ease((now - 1.05 - i * 0.42) / 0.45); if (q <= 0) continue; const s = i % 2 ? 1 : -1, px = L + i * (W / 4); x.save(); x.translate((1 - q) * s * 330, (1 - q) * -160); x.rotate((1 - q) * s * 2.2); x.save(); x.beginPath(); x.roundRect(L, T, W, H, [88, 88, 0, 0]); x.clip(); box(x, px + 1.5, T, W / 4 - 3, H, 2, d.door); x.restore(); x.restore(); }
    else {
      const s = Math.max(0.05, 1 - open * 0.9), knock = Math.exp(-(now - 3.4) * 6) * Math.sin((now - 3.4) * 30) * 0.05;
      x.save(); x.translate(L, 0); x.rotate(knock); x.transform(s, open * 0.12, 0, 1, 0, -open * 6); x.fillStyle = d.door; x.beginPath(); x.roundRect(0, T, W, H, [88, 88, 0, 0]); x.fill(); x.strokeStyle = "rgba(29,15,48,0.25)"; x.lineWidth = 7; x.beginPath(); x.roundRect(22, T + 128, W - 44, 144, 8); x.stroke(); box(x, 18, T + 62, W - 36, 44, 10, C.ink); text(x, d.name, W / 2, T + 85, 27, C.white); circle(x, W - 28, T + 176, 15, C.ink); circle(x, W - 28, T + 176, 6, C.yellow); x.restore();
    }
    // Din hammers
    const busy = now > 0.9 && now < 3.4, hit = busy ? Math.abs(Math.sin(now * 7.5)) : 0.25; x.save(); x.translate(172, -92 - (now > 5 ? Math.abs(Math.sin(t * 6)) * 24 : 0));
    din(x, 0, 0, 52, busy ? 0.35 + hit * 0.4 : 1); x.save(); x.translate(-50, 8); x.rotate(-1.15 + hit * 0.95); box(x, -5, -74, 10, 76, 4, "#94602c"); box(x, -24, -92, 48, 26, 6, "#c9bfe0"); x.restore(); circle(x, -50, 8, 11, C.white); x.restore();
    if (busy) for (let i = 0; i < 4; i++) { const k = 1.47 + i * 0.42, q = (now - k) * 4; if (q > 0 && q < 1) { x.globalAlpha = 1 - q; star(x, L + 30 + i * 40, -150 - i * 18, 18 + q * 34, C.yellow, i, 8, 0.45); x.globalAlpha = 1; } }
    // the key walks up and in
    const walk = clamp((now - 2.7) / 1.4), into = clamp((now - 5.9) / 0.6);
    if (now > 2.7 && into < 1) { x.save(); x.translate(-300 + walk * 186 + into * 124, 10 - (walk < 1 || into > 0 ? Math.abs(Math.sin(now * 14)) * 9 : 0)); const z = 1.36 * (1 - into * 0.3); x.scale(z, z); x.globalAlpha = 1 - clamp((into - 0.7) * 3.4); key(x, { run: walk < 1 || into > 0 ? now * 17 : 0, cheer: walk >= 1 && into <= 0 ? 1 : 0, turn: walk >= 1 && now < 4.7 ? Math.sin(clamp((now - 4.2) * 2.4) * Math.PI) * 0.45 : 0 }); x.restore(); }
    const tag = spring(clamp((now - 6.3) * 3)); if (tag > 0) { x.save(); x.translate(L + W / 2, T - 52); x.rotate(-0.04); x.scale(tag, tag); box(x, -128, -29, 256, 58, 16, C.yellow); poly(x, [[-12, 26], [12, 26], [0, 42]], C.yellow); text(x, "World 13 is open", 0, 2, 28, C.ink); x.restore(); }
    x.restore();
    if (now > 4.75 && cheered !== turn) { cheered = turn; for (let i = 0; i < 4; i++) paper.burst(w * (0.2 + i * 0.2), h * 0.45, 18, h * 0.9); }
    paper.draw(x, dt, 7 * u, h);
  };
}

export function YourDoor() {
  return <Scene start={start} still={7.2} label="Din hammers planks into a brand-new door. The golden key walks up, unlocks the door, and steps into world number 13." className="aspect-[52/46]" />;
}
