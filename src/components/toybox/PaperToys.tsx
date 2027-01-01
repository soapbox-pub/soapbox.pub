import { useCallback } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, BRIGHT, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { usePointer } from "@/components/scene/usePointer";
import { Pill } from "@/components/site";
import { heart, star } from "./drawToys";

/* Three toys made of paper: a pop-up book, an instant photo, and a sealed letter. A press plays the next one. */

type X = CanvasRenderingContext2D;
type Draw = (x: X, now: number, t: number, turn: number, dt: number) => void;

/** Runs a loop drawn in a 400 by 400 square, and jumps to the next one when pressed. */
function Toy({ make, length, still, label }: { make: () => Draw; length: number; still: number; label: string }) {
  const { shell, pointer } = usePointer();
  const start = useCallback(() => {
    const draw = make();
    let from = 0, turn = 0, seen = pointer.current?.presses ?? 0;
    return ({ x, w, h, t, dt }: Frame) => {
      const presses = pointer.current?.presses ?? 0;
      if (presses !== seen || t - from > length) { seen = presses; from = t; turn++; }
      const u = Math.max(w, h) / 400;
      x.clearRect(0, 0, w, h);
      x.save(); x.translate(w / 2, h / 2); x.scale(u, u); x.lineCap = x.lineJoin = "round";
      draw(x, t - from, t, turn, dt);
      x.restore();
    };
  }, [make, length, pointer]);
  return <div ref={shell} className="cursor-pointer touch-manipulation select-none"><Scene start={start} still={still} label={label} className="aspect-square rounded-[2rem]" /></div>;
}

const poly = (x: X, pts: number[][], fill: string) => { x.fillStyle = fill; x.beginPath(); pts.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill(); };
const rays = (x: X, cx: number, cy: number, t: number, fill: string) => { x.save(); x.translate(cx, cy); x.rotate(t * 0.14); x.fillStyle = fill; for (let i = 0; i < 9; i++) { x.rotate((Math.PI * 2) / 9); x.beginPath(); x.moveTo(0, 0); x.lineTo(460, -80); x.lineTo(460, 80); x.fill(); } x.restore(); };

/** A pop-up book opens, and a different story stands up each time. */
function book(): Draw {
  const paper = confetti(9), r = dice(64), sky = Array.from({ length: 34 }, () => [r() * 390 - 195, r() * 270 - 195]);
  let fired = -1;
  return (x, now, t, turn, dt) => {
    const story = turn % 3, open = ease((now - 0.35) / 0.9), up = (delay: number) => spring(clamp((now - 0.95 - delay) * 1.9));
    x.fillStyle = [C.cyan, C.ink, C.pink][story]; x.fillRect(-200, -200, 400, 400);
    rays(x, 0, 90, t, ["#4fe9f0", "#2b1a47", "#ff6dab"][story]);
    if (story === 1) sky.forEach(([a, b], i) => star(x, a, b, 3.4 + (i % 3) * 1.3 + Math.sin(t * 3 + i), C.white, 0, 4, 0.4));
    // the book, seen from above and in front
    const y = 112;
    const page = (s: number, k: number, fill: string, lift = 0) => poly(x, [[0, y + 44], [s * 165 * k, y + 58 - lift], [s * 140 * k, y - 34 - lift], [0, y - 34]], fill);
    page(1, 1.06, "#c22a6b"); page(-1, 1.06 * open, "#c22a6b");
    page(1, 1, "#fff6e4"); if (open > 0.02) page(-1, open, C.white, Math.sin(open * Math.PI) * 90);
    x.strokeStyle = "#d9c9a8"; x.lineWidth = 3; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(50, y - 6 + i * 15); x.lineTo(132 + i * 5, y - 2 + i * 17); x.stroke(); if (open > 0.9) { x.beginPath(); x.moveTo(-50, y - 6 + i * 15); x.lineTo(-132 - i * 5, y - 2 + i * 17); x.stroke(); } }
    if (open < 0.03) { page(1, 1.06, "#c22a6b"); star(x, 80, y + 8, 22, C.yellow); }
    // what stands up
    const stand = (px: number, delay: number, draw: () => void) => { const a = up(delay); if (a <= 0) return; x.save(); x.translate(px, y + 6); x.scale(1, a); draw(); x.restore(); };
    if (story === 0) {
      stand(-62, 0.25, () => { poly(x, [[-66, 0], [-20, -96], [28, 0]], "#23c258"); poly(x, [[-14, 0], [30, -66], [72, 0]], "#1aa84a"); });
      stand(26, 0, () => {
        for (const [l, w, h] of [[-62, 34, 128], [28, 34, 128], [-34, 68, 92], [-14, 28, 168]]) { box(x, l, -h, w, h, 3, l === -14 ? "#9a78ec" : C.violet); for (let i = 0; i < 3; i++) box(x, l + (i * w) / 2.6, -h - 9, w / 4.4, 12, 1, l === -14 ? "#9a78ec" : C.violet); }
        poly(x, [[-22, -176], [0, -218], [22, -176]], C.pink); poly(x, [[0, -218], [0, -246], [30 + Math.sin(t * 7) * 4, -236], [0, -226]], C.yellow);
        box(x, -15, -40, 30, 40, 15, C.ink); for (const e of [-45, 45]) box(x, e - 6, -98, 12, 20, 6, C.yellow);
      });
      const fly = up(0.6);
      if (fly > 0) { x.save(); x.translate(-88 + Math.sin(t * 1.3) * 24, -78 - fly * 28 + Math.sin(t * 2.6) * 10); const flap = Math.sin(t * 9) * 26; x.scale(fly, fly);
        poly(x, [[4, -6], [-20, -58 - flap], [44, -44 - flap], [30, 0]], "#16914a"); x.fillStyle = C.green; x.beginPath(); x.ellipse(0, 0, 42, 27, 0, 0, 7); x.fill(); circle(x, 38, -22, 23, C.green); x.strokeStyle = C.green; x.lineWidth = 13; x.beginPath(); x.moveTo(-34, 5); x.quadraticCurveTo(-72, 10, -84, -20 + Math.sin(t * 5) * 9); x.stroke();
        circle(x, 45, -28, 6.5, C.white); circle(x, 47, -28, 3.3, C.ink); poly(x, [[22, -40], [24, -60], [34, -43]], C.yellow); for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3) % 1; heart(x, 66 + q * 74, -18 + Math.sin(q * 6) * 8, 5 + q * 8, i % 2 ? C.pink : "#ff5d5d"); } x.restore(); }
    } else if (story === 1) {
      stand(0, 0, () => { x.fillStyle = "#e8e2f5"; x.beginPath(); x.arc(0, 0, 118, Math.PI, 0); x.fill(); for (const [a, b, r] of [[-60, -40, 16], [54, -58, 20], [-10, -84, 11], [18, -22, 13]]) circle(x, a, b, r, "#c9bfe0"); });
      const go = clamp((now - 2.2) / 2.6), ry = -84 - ease(clamp((now - 1.4) * 1.2)) * 20 - go * go * 260;
      if (up(0.35) > 0) { x.save(); x.translate(0, ry); x.scale(up(0.35), up(0.35)); x.rotate(Math.sin(t * 20) * 0.02); const f = 24 + Math.abs(Math.sin(t * 22)) * 22; if (now > 2) { poly(x, [[-15, 42], [0, 42 + f * 1.9], [15, 42]], C.amber); poly(x, [[-8, 42], [0, 42 + f], [8, 42]], C.yellow); }
        poly(x, [[-25, 14], [-50, 52], [-16, 44]], C.pink); poly(x, [[25, 14], [50, 52], [16, 44]], C.pink); x.fillStyle = C.white; x.beginPath(); x.moveTo(0, -78); x.bezierCurveTo(44, -34, 30, 24, 18, 46); x.lineTo(-18, 46); x.bezierCurveTo(-30, 24, -44, -34, 0, -78); x.fill(); poly(x, [[-15, -54], [0, -78], [15, -54]], C.pink); circle(x, 0, -16, 17, C.blue); circle(x, 0, -16, 11, "#cfe6ff"); circle(x, -4, -17, 2.4, C.ink); circle(x, 5, -17, 2.4, C.ink); x.restore(); }
    } else {
      stand(-10, 0, () => { poly(x, [[-78, 0], [-70, -110], [70, -110], [78, 0]], "#3b2164"); poly(x, [[-92, -104], [0, -184], [92, -104]], C.ink); box(x, 38, -170, 20, 50, 2, C.ink); box(x, -18, -52, 36, 52, 18, C.amber); for (const e of [-46, 46]) { const lit = Math.sin(t * 3 + e) > -0.6; box(x, e - 15, -86, 30, 34, 4, lit ? C.yellow : C.ink); if (lit) { circle(x, e - 5, -70, 3, C.ink); circle(x, e + 5, -70, 3, C.ink); } } });
      for (let i = 0; i < 3; i++) { const a = up(0.5 + i * 0.25); if (a <= 0) continue; const gx = [-120, 116, 24][i] + Math.sin(t * 1.6 + i * 2) * 16, gy = [-46, -74, -138][i] + Math.sin(t * 2.3 + i) * 11; x.save(); x.translate(gx, gy); x.scale(a, a); x.fillStyle = C.white; x.beginPath(); x.arc(0, 0, 26, Math.PI, 0); x.lineTo(26, 32); for (let q = 0; q < 4; q++) x.quadraticCurveTo(19.5 - q * 13, q % 2 ? 40 : 20, 13 - q * 13, 32); x.fill(); circle(x, -8, -3, 4, C.ink); circle(x, 8, -3, 4, C.ink); x.fillStyle = C.ink; x.beginPath(); x.ellipse(0, 9, 5, 6 + Math.sin(t * 5 + i) * 2, 0, 0, 7); x.fill(); x.restore(); }
    }
    // reviews roll in
    const says = [["No spoilers!", "Best dragon ever"], ["Crying in space", "Read by 2 a.m."], ["Sleeping with the light on", "Again!"]][story];
    says.forEach((s, i) => { const a = spring(clamp((now - 2.5 - i * 0.7) * 3)); if (a <= 0) return; x.font = '800 19px "Outfit Variable", Outfit, sans-serif'; const w = x.measureText(s).width + 30; x.save(); x.translate(i ? 186 - w / 2 : -186 + w / 2, i ? -128 : -172); x.scale(a, a); box(x, -w / 2, -18, w, 36, 18, C.yellow); text(x, s, 0, 1, 19, C.ink); x.restore(); });
    for (let i = 0; i < 5; i++) { const a = spring(clamp((now - 4 - i * 0.12) * 4)); if (a > 0) star(x, (i - 2) * 40, 184, 17 * a, C.yellow, 0); }
    if (now > 4.6 && fired !== turn) { fired = turn; paper.burst(0, 150, 34, 260); }
    paper.draw(x, dt, 5, 420);
  };
}

/** Three pictures. Each is drawn in a 100 by 90 window. */
const pictures: Array<{ tape: string; words: string; draw: (x: X, t: number) => void }> = [
  { tape: C.pink, words: "She landed on me!", draw: (x, t) => { x.fillStyle = "#8fe3ff"; x.fillRect(0, 0, 100, 90); circle(x, 82, 16, 11, C.yellow); x.fillStyle = "#35b765"; x.fillRect(0, 66, 100, 24); for (let i = 0; i < 6; i++) { x.strokeStyle = "#1f7a40"; x.lineWidth = 2; x.beginPath(); x.moveTo(8 + i * 17, 80); x.lineTo(8 + i * 17, 60); x.stroke(); circle(x, 8 + i * 17, 58, 6, BRIGHT[i % 5]); circle(x, 8 + i * 17, 58, 2.4, C.white); } const f = 0.45 + Math.abs(Math.sin(t * 5)) * 0.55; for (const s of [-1, 1]) { x.fillStyle = "#ff8a1f"; x.beginPath(); x.ellipse(48 + s * 15 * f, 28, 15 * f, 14, s * 0.5, 0, 7); x.fill(); x.beginPath(); x.ellipse(48 + s * 11 * f, 45, 10 * f, 9, -s * 0.4, 0, 7); x.fill(); x.strokeStyle = C.ink; x.lineWidth = 2.6; x.beginPath(); x.ellipse(48 + s * 15 * f, 28, 15 * f, 14, s * 0.5, 0, 7); x.stroke(); } box(x, 46, 18, 4.5, 34, 2.2, C.ink); } },
  { tape: C.cyan, words: "Band practice", draw: (x, t) => { x.fillStyle = "#7c52e0"; x.fillRect(0, 0, 100, 90); poly(x, [[50, -10], [2, 90], [98, 90]], "#9a78ec"); x.fillStyle = C.ink; x.fillRect(0, 76, 100, 14); [["#8a5a3c", C.yellow, 22], ["#f0b48c", C.pink, 50], ["#c98a5e", C.cyan, 78]].forEach(([s, c, px], i) => { const y = Math.abs(Math.sin(t * 7 + i)) * 4; box(x, (px as number) - 9, 48 - y, 18, 30, 7, c as string); circle(x, px as number, 38 - y, 10, s as string); x.fillStyle = C.ink; x.beginPath(); x.arc(px as number, 36 - y, 10.4, Math.PI, 0); x.fill(); x.fillRect((px as number) - 5, 39 - y, 3, 3); x.fillRect((px as number) + 2, 39 - y, 3, 3); }); x.save(); x.translate(50, 62); x.rotate(-0.5); box(x, -20, -3, 34, 6, 2, C.amber); circle(x, -16, 0, 9, C.amber); x.restore(); } },
  { tape: C.lime, words: "6 a.m. Worth it.", draw: (x, t) => { x.fillStyle = "#ff9ac4"; x.fillRect(0, 0, 100, 90); circle(x, 52, 44, 21 + Math.sin(t * 2), C.yellow); poly(x, [[-5, 90], [26, 34], [58, 90]], "#7c52e0"); poly(x, [[34, 90], [74, 42], [112, 90]], "#4a2b7b"); poly(x, [[17, 50], [26, 34], [35, 50], [26, 46]], C.white); box(x, 0, 80, 100, 10, 0, C.ink); box(x, 60, 66, 7, 15, 3, C.pink); circle(x, 63.5, 61, 5, "#8a5a3c"); x.strokeStyle = C.pink; x.lineWidth = 3; x.beginPath(); x.moveTo(61, 69); x.lineTo(54, 58); x.moveTo(66, 69); x.lineTo(73, 58); x.stroke(); } },
];

/** An instant camera fills a scrapbook page. */
function photos(): Draw {
  const spots = [[-92, 62, -0.12], [88, 38, 0.1], [4, 116, -0.03]];
  const print = (x: X, i: number, t: number, dark: number) => {
    box(x, -58, -56, 116, 132, 2, C.white);
    x.save(); x.beginPath(); x.rect(-50, -48, 100, 90); x.clip(); x.translate(-50, -48); pictures[i].draw(x, t); x.globalAlpha = dark; x.fillStyle = "#33293d"; x.fillRect(0, 0, 100, 90); x.restore();
    x.globalAlpha = 1; text(x, pictures[i].words, 0, 59, 14, C.ink, "center", 700);
  };
  return (x, now, t) => {
    x.fillStyle = C.lime; x.fillRect(-200, -200, 400, 400);
    box(x, -190, -36, 380, 250, 8, "#c98a4a"); box(x, -180, -46, 360, 250, 4, "#fff3dd");
    x.strokeStyle = "#f0dcb8"; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(-180, -16 + i * 26); x.lineTo(180, -16 + i * 26); x.stroke(); }
    heart(x, 158, -16, 9, C.pink); star(x, -156, -14, 11, C.yellow); star(x, 162, 178, 9, C.cyan, 0.3);
    const each = 2.15;
    pictures.forEach((p, i) => {
      const a = now - 0.4 - i * each;
      if (a < 0) return;
      const out = ease(a / 0.7), go = ease((a - 1.35) / 0.5), [sx, sy, sr] = spots[i];
      const px = 0 + (sx - 0) * go, py = -120 + out * 74 + (sy + 46) * go - Math.sin(go * Math.PI) * 40;
      x.save();
      if (a < 0.72) { x.beginPath(); x.rect(-200, -84, 400, 400); x.clip(); }
      x.translate(px, py); x.rotate(sr * go + (a < 1.35 ? Math.sin(a * 24) * 0.05 * clamp(a - 0.7) * 3 : 0)); const z = 0.92 + Math.sin(go * Math.PI) * 0.12; x.scale(z, z);
      print(x, i, t, 1 - clamp((a - 0.55) / 0.95));
      const tape = spring(clamp((a - 1.85) * 5)); if (tape > 0) { x.save(); x.translate(0, -56); x.rotate(-0.06); x.globalAlpha = 0.9; box(x, -26 * tape, -9, 52 * tape, 18, 1, p.tape); x.globalAlpha = 1; x.restore(); }
      x.restore();
    });
    // the camera
    const shot = pictures.some((_, i) => Math.abs(now - 0.3 - i * each) < 0.11), kick = shot ? 5 : 0;
    x.save(); x.translate(0, -128 - kick); box(x, -84, -58, 168, 104, 20, C.white); box(x, -84, 14, 168, 32, 12, "#dfe6ee"); ["#ff5d5d", "#ff9d2e", "#ffd234", "#3cc573", "#3f9bf0"].forEach((c, i) => { x.fillStyle = c; x.fillRect(-25 + i * 10, -58, 10, 104); });
    circle(x, 0, -8, 41, C.ink); circle(x, 0, -8, 30, C.violet); circle(x, 0, -8, 15, C.ink); circle(x, -10, -19, 7, C.white); box(x, 45, -46, 28, 21, 6, shot ? C.white : C.yellow); circle(x, -61, -34, 9, "#ff5d5d"); box(x, -62, 27, 124, 9, 4.5, C.ink); x.restore();
    if (shot) star(x, 60, -164, 90, C.white, 0, 9, 0.35);
    if (now > 0.4 + 3 * each) for (let i = 0; i < 7; i++) { const q = clamp((now - 0.4 - 3 * each) * 0.8 - i * 0.07); if (q > 0 && q < 1) heart(x, (i - 3) * 52 + Math.sin(q * 8 + i) * 9, 150 - q * 260, 13 * Math.sin(q * Math.PI), BRIGHT[i % 5]); }
  };
}

const letters = [
  { bg: C.violet, sheet: "#ffe9f2", ink: "#c22a6b", trim: C.pink, words: ["Dear Gran,", "Your tomatoes", "won first prize!", "Love, Wren"] },
  { bg: C.amber, sheet: "#e6f7ea", ink: "#1c6b3a", trim: "#5b9a72", words: ["Dear Theo,", "The tent leaks.", "Come anyway.", "Yours, Sam"] },
  { bg: C.blue, sheet: "#fff6d8", ink: "#7a3f10", trim: C.yellow, words: ["Dear Future Me,", "Did we ever", "learn the banjo?", "Warmly, Me"] },
];

/** A letter writes itself, gets folded and sealed, and flies to a friend. */
function letter(): Draw {
  return (x, now, t, turn) => {
    const l = letters[turn % 3];
    x.fillStyle = l.bg; x.fillRect(-200, -200, 400, 400);
    for (let i = 0; i < 5; i++) { const cx = ((i * 113 + t * 12) % 520) - 260, cy = -160 + (i % 3) * 62, s = 13 + (i % 2) * 6; x.globalAlpha = 0.28; for (const [a, b, z] of [[-1.3, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, cx + a * s, cy + b * s, z * s, C.white); x.globalAlpha = 1; }
    const fold = ease((now - 2.35) / 0.6), seal = clamp((now - 3.35) * 5), go = clamp((now - 4.3) / 1.7), e = go * go * (3 - 2 * go);
    // the friend's house
    const near = ease((now - 4.2) / 0.7);
    if (near > 0) { x.save(); x.translate(116, 212 - near * 96); poly(x, [[-66, 84], [-66, -10], [66, -10], [66, 84]], C.white); poly(x, [[-84, -6], [0, -82], [84, -6]], l.bg === C.violet ? C.yellow : C.pink); box(x, -36, 8, 72, 58, 8, C.ink); const glad = go >= 1; const y = glad ? -Math.abs(Math.sin(t * 8)) * 7 : 0; circle(x, 0, 48 + y, 20, "#a86c45"); x.fillStyle = "#3b2164"; x.beginPath(); x.arc(0, 45 + y, 21, Math.PI, 0); x.fill(); circle(x, -7, 49 + y, 2.6, C.ink); circle(x, 7, 49 + y, 2.6, C.ink); x.fillStyle = C.ink; x.beginPath(); x.arc(0, 54 + y, glad ? 7 : 3.5, 0, Math.PI); x.fill(); x.restore(); }
    if (go >= 1) { for (let i = 0; i < 7; i++) { const q = ((now - 6) * 0.65 - i * 0.09); if (q > 0 && q < 1) heart(x, 116 + (i - 3) * 27 + Math.sin(q * 7 + i) * 10, 96 - q * 210, 14 * Math.sin(q * Math.PI), i % 2 ? C.white : C.pink); } return; }
    x.save();
    x.translate(e * 116, Math.sin(t * 2) * 3 + e * 150 - Math.sin(go * Math.PI) * 150); x.rotate(go > 0 ? Math.sin(go * 9) * 0.22 : 0); const z = 1 - e * 0.78; x.scale(z, z);
    if (fold < 1) {
      // sheet of stationery, sliding into the envelope
      x.save(); x.translate(0, fold * 62); x.scale(1 - fold * 0.12, 1 - fold * 0.55);
      box(x, -124, -168, 248, 330, 8, l.trim); box(x, -112, -156, 224, 306, 4, l.sheet);
      for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { if (turn % 3 === 0) heart(x, s * 118, -150 + i * 27, 5, C.white); else circle(x, s * 118, -150 + i * 27, 4, C.white); }
      const typed = clamp(now / 2) * l.words.join("").length; let left = typed;
      l.words.forEach((w, i) => { const show = w.slice(0, Math.max(0, Math.floor(left))); left -= w.length; x.font = `${i === 0 || i === 3 ? "700" : "600"} 29px "Outfit Variable", Outfit, sans-serif`; x.textAlign = "left"; x.textBaseline = "middle"; x.fillStyle = l.ink; x.fillText(show, -96, -112 + i * 58 + (i === 3 ? 18 : 0)); if (i < 3) { x.fillStyle = l.trim; x.globalAlpha = 0.45; x.fillRect(-96, -88 + i * 58, 192, 2.5); x.globalAlpha = 1; } });
      if (now < 2.1) { let at = Math.floor(typed), row = 0; while (row < 3 && at > l.words[row].length) at -= l.words[row++].length; const px = -90 + x.measureText(l.words[row].slice(0, at)).width, py = -112 + row * 58 + (row === 3 ? 18 : 0); x.save(); x.translate(px, py + 8); x.rotate(0.5 + Math.sin(t * 22) * 0.1); box(x, -4, -74, 9, 62, 3, C.ink); poly(x, [[-4, -14], [5, -14], [0.5, 2]], C.yellow); x.restore(); }
      x.restore();
    }
    if (now > 2.3) {
      const a = spring(clamp((now - 2.3) * 2.6)); x.save(); x.scale(a, a);
      box(x, -140, -88, 280, 188, 12, fold < 1 ? "transparent" : "#eef8f1");
      if (fold < 1) { poly(x, [[-140, -70], [0, 30], [-140, 100]], "#d3e8da"); poly(x, [[140, -70], [0, 30], [140, 100]], "#d3e8da"); poly(x, [[-140, 100], [0, 4], [140, 100]], "#eef8f1"); }
      else { poly(x, [[-140, 98], [0, -4], [140, 98]], "#dcefe2"); const flap = ease((now - 2.95) / 0.3); poly(x, [[-138, -86], [138, -86], [0, -86 + 122 * flap]], "#c3dfcd"); }
      if (seal > 0) { const s = 1 + (1 - ease(seal)) * 2.2; x.save(); x.translate(0, 30); x.scale(s, s); x.globalAlpha = clamp(seal * 2); for (let i = 0; i < 9; i++) circle(x, Math.cos(i * 0.7) * 24, Math.sin(i * 0.7) * 24, 10, "#d8264f"); circle(x, 0, 0, 27, "#d8264f"); circle(x, 0, 0, 20, "#f0466b"); heart(x, 0, 0, 10, C.white); x.restore(); }
      if (seal >= 1 && now < 3.85) for (let i = 0; i < 10; i++) { const q = (now - 3.55) * 3.2, a2 = (i / 10) * 6.3; if (q > 0 && q < 1) circle(x, Math.cos(a2) * (40 + q * 60), 30 + Math.sin(a2) * (40 + q * 60), 6 * (1 - q), C.yellow); }
      // leaf wings
      const w = spring(clamp((now - 3.95) * 3.4)); if (w > 0) for (const s of [-1, 1]) { x.save(); x.translate(s * 134, -20); x.scale(s * w, w); x.rotate(-0.5 + Math.sin(t * 21) * 0.5); x.fillStyle = "#5b9a72"; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(22, -52, 82, -62, 118, -30); x.bezierCurveTo(98, 16, 40, 26, 0, 0); x.fill(); x.strokeStyle = "#c9e7d3"; x.lineWidth = 4; x.beginPath(); x.moveTo(6, -3); x.lineTo(98, -26); x.stroke(); x.restore(); }
      x.restore();
    }
    x.restore();
  };
}

const three = [
  { make: book, length: 7.4, still: 5, label: "A pop-up book opens, a castle and a dragon stand up from the pages, and readers' reviews roll in", title: "Bookstr", body: "Watch book videos, write reviews, and join a book club. Bring your history from Goodreads and TikTok.", to: "https://bookstr.xyz/?utm_source=soapbox.pub&utm_campaign=showcase" },
  { make: photos, length: 8.6, still: 8, label: "An instant camera spits out photos that develop and stick to a scrapbook page: a butterfly, a band, and a sunrise", title: "Polaroids", body: "Share instant photos with the world, or only with friends. Save the good ones in albums with pages that turn.", to: "https://polaroids.club/" },
  { make: letter, length: 8, still: 3.8, label: "A handwritten letter folds into an envelope, gets a wax seal, grows leaf wings, and flies to a friend's window", title: "Lief", body: "Choose the stationery, the lettering, and the frame. Each letter is encrypted, so only your friend can open the seal.", to: "https://lief.to/" },
];

export function PaperToys() {
  return (
    <ul className="grid gap-x-7 gap-y-14 lg:grid-cols-3">
      {three.map((s) => (
        <li key={s.title} className="flex flex-col">
          <Toy make={s.make} length={s.length} still={s.still} label={s.label} />
          <h3 className="mt-6 font-display text-4xl font-extrabold leading-none tracking-tight">{s.title}</h3>
          <p className="mb-5 mt-3 text-xl leading-snug">{s.body}</p>
          <Pill to={s.to} size="sm" className="mt-auto self-start">Open {s.title}</Pill>
        </li>
      ))}
    </ul>
  );
}
