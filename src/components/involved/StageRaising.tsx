import { useEffect, useRef, useState } from "react";
import { Bug, Code2, Languages, Megaphone, Palette, HandCoins, type LucideIcon } from "lucide-react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { Pill } from "@/components/site";
import { cn } from "@/lib/utils";
import { crate, FOLKS, GRAIN, LIGHT_WOOD, mark, person, say, tree, WOOD, type Said } from "@/components/about/square";

/* Neighbors build a stage in the square, which is one giant soapbox. Each kind of help is one piece of the stage. */

interface Job { icon: LucideIcon; name: string; title: string; body: string; links: Array<{ to: string; label: string }> }

const jobs: Job[] = [
  { icon: Code2, name: "Write code", title: "Fix one bug this week", body: "All of our code is open. Pick an issue, fix one thing, and send a small patch. Small patches get reviewed fast.", links: [{ to: "#issues", label: "Find an open issue" }, { to: "https://about.ditto.pub/contributing", label: "Ditto's contributing guide" }] },
  { icon: Palette, name: "Design", title: "Design a theme for Ditto", body: "Choose the colors, the background, and the font, then publish your theme so other people can wear it on their profiles.", links: [{ to: "https://ditto.pub/themes", label: "Open Ditto's themes" }] },
  { icon: Bug, name: "Test", title: "Try Armada and report what breaks", body: "Use Armada with your own friends on your own phone, then tell us what went wrong. Include your device and your steps, so we can repeat the problem.", links: [{ to: "https://armada.buzz/downloads", label: "Get Armada" }, { to: "https://gitworkshop.dev/soapbox.pub/armada/issues", label: "Report a bug" }] },
  { icon: Languages, name: "Translate", title: "Bring Soapbox to your language", body: "Agora comes in 16 languages, and Armada in 9. Correct a line that sounds wrong, or add a language we're missing.", links: [{ to: "https://gitlab.com/soapbox-pub/agora/-/tree/main/src/locales", label: "Agora's translations" }, { to: "https://github.com/soapbox-pub/armada/tree/main/src/i18n/locales", label: "Armada's translations" }] },
  { icon: Megaphone, name: "Spread the word", title: "Bring one friend with you", body: "Follow us on Ditto, share a post you like, and invite one person to join you.", links: [{ to: "https://ditto.pub/@soapbox.pub", label: "Follow Soapbox on Ditto" }] },
  { icon: HandCoins, name: "Donate", title: "Keep our software free", body: "We sell no ads and no data, so grants and donations pay for all of our work. Give once or every month.", links: [{ to: "#donate", label: "Choose how to give" }, { to: "/transparency", label: "See how we're funded" }] },
];

const GREETINGS = ["Hola", "Olá", "你好", "Hello", "سلام", "Bonjour", "Jambo", "नमस्ते"];
const FLAG = [C.white, C.pink, C.cyan, C.yellow];
const RAYS = [C.pink, C.yellow, C.cyan, C.violet, C.amber, C.white, C.blue];

/** Who watches from each side, so nobody is in two places. */
const WATCHERS = [1, 9, 10, 13, 3, 7, 11, 12, 4, 1];

interface Shared { wants: number[]; manual: boolean; onChange: (built: boolean[]) => void }

function stage(shared: { current: Shared }) {
  return () => {
    const paper = confetti(61), on: Array<number | null> = [null, null, null, null, null, null], off: number[] = Array(6).fill(-9), again: number[] = Array(6).fill(-9);
    let next = 0.9, party = -1;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) on.fill(-6);
    const clear = (now: number) => { on.forEach((v, q) => { if (v !== null) off[q] = now; on[q] = null; }); party = -1; };
    const tell = () => shared.current.onChange(on.map((v) => v !== null));

    return ({ x, w, h, t, dt }: Frame) => {
      const wide = w > h * 1.25, px = x.canvas.width / Math.max(1, x.canvas.clientWidth);
      const S = shared.current;
      while (S.wants.length) {
        const i = S.wants.shift()!;
        if (i < 0) clear(t);
        else if (on[i] === null) on[i] = t; else again[i] = t;
        tell();
      }
      const all = on.every((v) => v !== null), last = Math.max(...on.map((v) => v ?? -9));
      if (!S.manual && !calm && t > next) {
        if (all) { clear(t); next = t + 1.4; } else { on[on.indexOf(null)] = t; next = t + (on.includes(null) ? 2.3 : 11); }
        tell();
      }
      if (all && party < 0 && t - last > 1.9) { party = t; for (let i = 0; i < 7; i++) paper.burst(w * (0.1 + i * 0.133), h * 0.5, 26, h * 0.8); }
      const show = party > 0 || (calm && all), age = (i: number) => (on[i] === null ? -1 : t - on[i]!);
      // how much of a piece is up, from 0 to 1
      const up = (i: number, from: number, len: number) => (on[i] === null ? 1 - clamp((t - off[i]) / 0.35) : clamp((t - on[i]! - from) / len)) * (on[i] === null && off[i] < 0 ? 0 : 1);

      x.clearRect(0, 0, w, h);
      const s = wide ? Math.min(h * 0.0118, w * 0.0062) : Math.min(h * 0.0105, w * 0.0088), cx = w / 2, ground = h * (wide ? 0.8 : 0.79), F = ground - s * 14, half = s * 40, top = F - s * 40;
      const thump = [2, 0].reduce((m, i) => m + (age(i) > 0 && age(i) < 2 ? Math.max(0, Math.sin(age(i) * 9)) * s * 0.6 : 0), 0);

      // hills, trees, and the square
      x.fillStyle = "#97cd31"; x.beginPath(); x.moveTo(0, ground); for (let i = 0; i <= 40; i++) x.lineTo((i / 40) * w, ground - h * (0.16 + Math.sin(i * 0.38) * 0.05 + Math.sin(i * 0.17 + 2) * 0.07)); x.lineTo(w, ground); x.fill();
      const trees = wide ? [0.03, 0.1, 0.17, 0.83, 0.9, 0.97] : [0.02, 0.98];
      trees.forEach((q, i) => tree(x, q * w, ground - s * 3, s * (1.1 + ((i * 3) % 4) * 0.12), Math.sin(t + i) * s * 0.3, "#4fb04a", "#2f8d3c"));
      x.fillStyle = "#ffcf3a"; x.fillRect(0, ground - s * 4, w, h);
      x.save(); x.beginPath(); x.rect(0, ground - s * 4, w, h); x.clip(); x.strokeStyle = "#ffdf74"; x.lineWidth = s * 1.6; for (const q of [58, 92, 130]) { x.beginPath(); x.ellipse(cx, ground + s * 4, s * q, s * q * 0.14, 0, 0, 7); x.stroke(); } x.restore();

      // the plan, in chalk, for every piece that isn't built
      const plan = (i: number, draw: () => void) => { const k = up(i, 0, 0.5); if (k >= 1) return; x.save(); x.globalAlpha = 1 - k; x.strokeStyle = C.white; x.lineWidth = s * 0.75; x.setLineDash([s * 2.4, s * 2]); x.lineDashOffset = -t * s * 2; x.beginPath(); draw(); x.stroke(); x.restore(); };
      plan(0, () => { x.roundRect(cx - half, F, half * 2, s * 14, s); x.moveTo(cx - half * 0.86, F); x.lineTo(cx - half * 0.86, top); x.lineTo(cx + half * 0.86, top); x.lineTo(cx + half * 0.86, F); });
      plan(1, () => { x.roundRect(cx - half * 0.76, top + s * 5, half * 1.52, s * 30, s * 2); });
      plan(2, () => { x.moveTo(cx - half, F); x.lineTo(cx - half - s * (wide ? 30 : 7), ground); x.lineTo(cx - half, ground); });
      if (!wide) plan(3, () => { x.moveTo(cx - half * 1.1, top - s * 10); x.quadraticCurveTo(cx, top, cx + half * 1.1, top - s * 10); });
      else plan(3, () => { x.moveTo(cx - half - s * 20, top - s * 10.5); x.quadraticCurveTo(cx, top - s * 0.5, cx + half + s * 20, top - s * 10.5); });
      plan(5, () => { for (const e of [-1, 1]) x.roundRect(cx + e * (half + s * 6.6) - s * 4.6, F - s * 6, s * 9.2, s * 20, s * 1.4); });

      // money: spotlights, first so they sit behind the stage
      const power = up(5, 1, 0.4), flick = power > 0 && power < 1 ? (Math.sin(t * 60) > 0 ? 0.3 : 1) : power;
      if (flick > 0) for (const e of [-1, 1]) { x.save(); x.globalAlpha = 0.6 * flick; x.fillStyle = "#fdf6b0"; const a = Math.sin(t * 0.9 + e) * 0.25; x.beginPath(); x.moveTo(cx + e * half * 0.86, top - s * 2); x.lineTo(cx + e * half * 0.86 + Math.sin(a - 0.26 + e * 0.35) * h, top - s * 2 - h); x.lineTo(cx + e * half * 0.86 + Math.sin(a + 0.26 + e * 0.35) * h, top - s * 2 - h); x.fill(); x.restore(); }

      // code: the frame swings up on ropes
      const raise = up(0, 1, 0.9), stand = raise <= 0 ? 0 : raise < 1 ? 0.06 + spring(raise) * 0.94 : 1, tall = s * 40 * stand;
      const ft = F - tall;
      if (raise > 0) {
        for (const e of [-1, 1]) box(x, cx + e * half * 0.86 - s * 1.5, ft, s * 3, tall, s * 0.6, WOOD);
        box(x, cx - half * 0.94, ft - s * 1.6, half * 1.88, s * 3.6, s * 0.8, LIGHT_WOOD);
        if (stand > 0.3) { x.strokeStyle = GRAIN; x.lineWidth = s * 1.6; x.lineCap = "round"; x.beginPath(); for (const e of [-1, 1]) { x.moveTo(cx + e * half * 0.84, ft + tall * 0.24); x.lineTo(cx + e * half * 0.62, ft + s * 1.6); } x.stroke(); }
      }
      // design: a sunrise painted on the backdrop
      const paint = up(1, 0.35, 1.7);
      if (up(1, 0, 0.35) > 0) {
        const bl = cx - half * 0.76, bt = top + s * 5, bw = half * 1.52, bh = s * 30, cloth = up(1, 0, 0.35);
        x.save(); x.beginPath(); x.roundRect(bl, bt, bw, bh * cloth, s * 2); x.clip();
        x.fillStyle = "#fff8e6"; x.fillRect(bl, bt, bw, bh);
        x.beginPath(); x.moveTo(bl, bt); for (let i = 0; i <= 12; i++) x.lineTo(bl + (bw + s * 6) * paint - s * 3 + Math.sin(i * 2.1) * s * 1.8, bt + (i / 12) * bh); x.lineTo(bl, bt + bh); x.clip();
        const ox = cx, oy = bt + bh + s * 2;
        for (let i = 0; i < 15; i++) { const a0 = Math.PI + (i / 15) * Math.PI + (show ? Math.sin(t * 0.8) * 0.04 : 0); x.fillStyle = RAYS[i % RAYS.length]; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + Math.cos(a0) * bw, oy + Math.sin(a0) * bw); x.lineTo(ox + Math.cos(a0 + Math.PI / 15 + 0.004) * bw, oy + Math.sin(a0 + Math.PI / 15 + 0.004) * bw); x.fill(); }
        circle(x, ox, oy, s * 15, C.ink); circle(x, ox, oy, s * 13.4, C.yellow); mark(x, ox, oy - s * 6.6, s * 3.6, C.ink);
        x.restore();
      }
      // languages: greetings on a line between two poles
      const line = up(3, 0.3, 1.3), reach = half + s * (wide ? 20 : 4.4), ly = top - s * (wide ? 10.5 : 10);
      if (up(3, 0, 0.35) > 0) {
        const pole = up(3, 0, 0.35);
        for (const e of [-1, 1]) { box(x, cx + e * reach - s * 0.7, ground - (ground - ly + s * 2) * pole, s * 1.4, (ground - ly + s * 2) * pole, s * 0.6, C.ink); circle(x, cx + e * reach, ground - (ground - ly + s * 2) * pole, s * 1.5, C.pink); }
        const at = (q: number) => [cx - reach + reach * 2 * q, ly + Math.sin(q * Math.PI) * s * 5] as const;
        x.strokeStyle = C.ink; x.lineWidth = s * 0.45; x.beginPath(); for (let i = 0; i <= 20; i++) x.lineTo(...at((i / 20) * line)); x.stroke();
        const words = wide ? GREETINGS : GREETINGS.slice(0, 5), f = s * (wide ? 4.4 : 4.7);
        words.forEach((g, i) => { const q = (i + 0.5) / words.length; if (q > line) return; const [gx, gy] = at(q), pop = spring(clamp((line - q) * 6)), hot = clamp(1 - (t - again[3] - i * 0.09) * 2) * (t - again[3] > i * 0.09 ? 1 : 0); x.save(); x.translate(gx, gy); x.rotate(Math.sin(t * 2 + i) * 0.06); x.scale(pop * (1 + hot * 0.3), pop * (1 + hot * 0.3)); const cw = (reach * 2) / words.length - s * 1.6; box(x, -cw / 2, 0, cw, f * 1.8, s * 1.2, FLAG[i % 4]); text(x, g, 0, f * 0.94, Math.min(f, (cw * 1.55) / Math.max(3, [...g].length)), C.ink); x.restore(); });
      }
      // money: speakers and bulbs
      const amps = up(5, 0, 0.5);
      if (amps > 0) {
        for (const e of [-1, 1]) { const ax = cx + e * (half + s * 6.6), ah = s * 20 * spring(amps), beat = flick && show ? 1 + Math.max(0, Math.sin(t * 14)) * 0.1 : 1; box(x, ax - s * 4.6, ground - ah, s * 9.2, ah, s * 1.4, C.ink); if (amps >= 1) { circle(x, ax, ground - s * 14.6, s * 2.4 * beat, C.cyan); circle(x, ax, ground - s * 6, s * 3.7 * beat, C.cyan); circle(x, ax, ground - s * 14.6, s * 1 * beat, C.ink); circle(x, ax, ground - s * 6, s * 1.5 * beat, C.ink); } }
        if (raise >= 1 || flick) for (let i = 0; i < 13; i++) circle(x, cx - half * 0.86 + (half * 1.72 * i) / 12, top + s * 4, s * 1.2, flick > 0.5 ? ((i + Math.floor(t * 4)) % 2 ? C.white : "#fff3a8") : C.ink);
      }

      // the floor: three planks fly in and get nailed down
      const nail = up(0, 0, 0.9);
      if (nail > 0) {
        for (let i = 0; i < 3; i++) { const k = ease(clamp(nail * 1.8 - i * 0.35)), e = i % 2 ? 1 : -1; if (k <= 0) continue; const y = F + s * 0.4 + i * s * 4.55 + thump * 0.4; x.save(); x.translate(cx + e * (1 - k) * w * 0.6, y); x.rotate((1 - k) * e * 0.5); box(x, -half, 0, half * 2, s * 4.4, s * 0.8, GRAIN); box(x, -half + s * 0.5, s * 0.4, half * 2 - s, s * 3.6, s * 0.6, WOOD); x.restore(); }
        if (nail >= 1) { box(x, cx - half * 1.03, F - s * 1.2 + thump, half * 2.06, s * 2.4, s * 0.8, LIGHT_WOOD); const pop = spring(clamp((age(0) < 0 ? 1 : age(0) - 0.9) * 3)); circle(x, cx, ground - s * 6.6, s * 5.4 * pop, C.white); mark(x, cx, ground - s * 6.6, s * 3.4 * pop, C.blue); }
      }
      // testing: a ramp, so the whole square can get on stage
      const slope = up(2, 0.9, 0.6), run = s * (wide ? 30 : 7), rx = cx - half;
      if (slope > 0) {
        x.fillStyle = GRAIN; x.beginPath(); x.moveTo(rx, F + (1 - slope) * s * 14); x.lineTo(rx - run * slope, ground); x.lineTo(rx, ground); x.fill();
        x.strokeStyle = LIGHT_WOOD; x.lineWidth = s * 2; x.lineCap = "round"; x.beginPath(); x.moveTo(rx, F + s * 0.4 + (1 - slope) * s * 14); x.lineTo(rx - run * slope, ground - s * 0.6); x.stroke();
        if (slope >= 1 && wide) { x.strokeStyle = C.ink; x.lineWidth = s * 0.8; x.beginPath(); x.moveTo(rx - s * 1, F - s * 9); x.lineTo(rx - run + s * 3, ground - s * 10); for (const q of [0.05, 0.5, 0.88]) { x.moveTo(rx - run * q, F + s * 14 * q); x.lineTo(rx - run * q, F + s * 14 * q - s * 9.2); } x.stroke(); }
      }

      const z = s * 0.92, cheer = (i: number) => t - again[i] < 1.4, joy = (n: number) => ({ up: 0.8 + Math.sin(t * 9 + n) * 0.2, mood: "cheer" as const });
      // who builds the frame
      if (age(0) >= 0 || cheer(0)) {
        const a = age(0), busy = a < 2.2;
        if (a > 0.9 && a < 2.05) for (const e of [-1, 1]) for (let i = 0; i < (wide ? 3 : 1); i++) { const hx = cx + e * (half + s * (wide ? 26 + i * 9 : 3)), pull = Math.sin(a * 12 + i) * 0.05; x.strokeStyle = "#f8e4b8"; x.lineWidth = s * 0.7; if (!i) { x.beginPath(); x.moveTo(cx + e * half * 0.86, ft); x.lineTo(hx + e * s * 20, ground - s * 8); x.stroke(); } person(x, hx, ground + s * 1.5, z, FOLKS[[3, 9, 1, 13, 7, 12][i + (e > 0 ? 3 : 0)]], { l: [5, -12], r: [8.4, -13], lean: -0.32 - pull, mood: "strain", flip: e > 0, look: e < 0 ? 1 : -1 }); }
        if (busy || cheer(0)) for (const e of [-1, 1]) {
          const hx = cx + e * half * 0.62, sw = Math.sin(t * 15 + e), who = FOLKS[e < 0 ? 3 : 9], hy = -15 + sw * 4;
          person(x, hx, ground + s * 4, z, who, { r: [7.6, hy], flip: e > 0, mood: "smile", look: e < 0 ? 0.7 : -0.7 });
          x.save(); x.translate(hx - e * z * 7.6, ground + s * 4 + z * hy); x.rotate(-e * (0.5 + sw * 0.6)); box(x, -s * 0.5, -s * 7.4, s, s * 8, s * 0.4, GRAIN); box(x, -s * 2.6, -s * 9, s * 5.2, s * 2.8, s * 0.7, C.ink); x.restore();
          if (sw < -0.8) for (let i = 0; i < 4; i++) { const an = i * 1.5 + 0.6; circle(x, hx - e * s * 13 + Math.cos(an) * s * 3, ground - s * 5 + Math.sin(an) * s * 3, s * 0.7, C.white); }
        }
      }
      // who paints
      const pa = age(1);
      if ((pa >= 0 && pa < 2.3) || cheer(1)) {
        const edge = cx - half * 0.76 + half * 1.52 * clamp((pa - 0.35) / 1.7), roll = Math.sin(t * 7);
        [0, 1].forEach((i) => { if (i && !wide) return; const hx = Math.min(cx + half * 0.8, edge + s * (8 + i * 11)), fy = F - s * 1; box(x, hx - s * 4, fy - s * (i ? 5 : 11), s * 8, s * (i ? 5 : 11), s * 0.6, i ? C.cyan : C.pink); const py = fy - s * (i ? 5 : 11); person(x, hx, py, z * 0.9, FOLKS[i ? 11 : 4], { l: [-8, -20 - roll * 4], mood: "smile", look: -0.8 }); x.strokeStyle = C.ink; x.lineWidth = s * 0.6; const rx0 = hx - z * 7.2, ry = py - z * 0.9 * (20 + roll * 4); x.beginPath(); x.moveTo(rx0, ry); x.lineTo(rx0 - s * 2, ry - s * 6); x.stroke(); box(x, rx0 - s * 5, ry - s * 8, s * 6.4, s * 2.8, s * 1.2, RAYS[(Math.floor(t * 1.5) + i * 2) % 5]); });
      }
      // who tests, by jumping
      const te = age(2);
      if ((te >= 0 && te < 2.6) || cheer(2)) { const hop = Math.abs(Math.sin(te >= 0 && te < 2.6 ? te * 4.6 : t * 4.6)) * s * 10, tx = cx + (wide ? -half * 0.42 : -half * 0.36); box(x, tx + s * 7, F - s * 14 - hop, s * 5, s * 6.6, s * 0.6, C.white); person(x, tx, F - s - hop, z, { ...FOLKS[13], hair: "cap", top: C.yellow, wear: C.amber }, { r: [6.6, -13], l: [-6.6, -20], mood: "cheer", look: 0.4 }); if (wide || te < 2.6) say(x, te >= 0 && te < 1.2 ? "Testing!" : "Solid!", tx, F - s * 28 - hop, Math.max(15 * px, s * 4), { fill: C.white, grow: spring(clamp((te < 0 ? t - again[2] : te) * 5)), lo: 4 }); }
      // the neighbor who needed a ramp rolls up to the stage
      const ro = up(2, 1.7, 1.6);
      if (ro > 0 && slope >= 1) { const e = ease(ro), wx = rx - run - s * 16 + (run + s * 16 + half * 0.36) * e, on0 = wx > rx ? F - s : wx < rx - run ? ground : ground - ((wx - (rx - run)) / run) * s * 14; x.save(); x.translate(wx, on0); if (wx < rx && wx > rx - run) x.rotate(-Math.atan2(s * 14, run) * (wide ? 1 : 0.4)); person(x, 0, 0, z, FOLKS[5], { step: ro < 1 ? t * 8 : 0, ...(show || cheer(2) || ro < 1 ? joy(1) : { mood: "smile" }), look: 0.7, flip: true }); x.restore(); }

      // the band, once the stage is done
      if (show) {
        const k = calm ? 1 : clamp((t - party) * 2.4), beat = Math.sin(t * 10), drop = (1 - ease(k)) * h * 0.6;
        const dx = cx + half * 0.5, gx = cx + (wide ? half * 0.24 : half * 0.1);
        person(x, dx, F - s * 4 - drop, z, FOLKS[2], { l: [-6.4, -13 - beat * 3], r: [6.4, -13 + beat * 3], mood: "cheer", look: beat * 0.4 });
        for (const [ox, oy, r, c] of [[-7, -12, 3.4, C.yellow], [7, -13, 3.4, C.yellow]] as const) { x.fillStyle = c; x.beginPath(); x.ellipse(dx + ox * s, F + oy * s - drop, r * s, s * 0.8, ox * 0.02, 0, 7); x.fill(); }
        circle(x, dx, F - s * 6.2 - drop, s * 5.8, C.ink); circle(x, dx, F - s * 6.2 - drop, s * (4.7 + Math.max(0, beat) * 0.3), C.white); mark(x, dx, F - s * 6.2 - drop, s * 2.6, C.blue);
        person(x, gx - s * 2, F - s - drop - Math.abs(beat) * s, z, FOLKS[6], { l: [6.4, -14.6], r: [1 + beat, -10.5], mood: "cheer", lean: 0.05 }); x.save(); x.translate(gx - s * 1.4, F - s * 11 - drop - Math.abs(beat) * s); x.rotate(-0.42); box(x, 0, -s * 0.6, s * 12, s * 1.3, s * 0.4, GRAIN); circle(x, -s * 1, 0, s * 3.4, C.pink); circle(x, s * 2, 0, s * 2.5, C.pink); circle(x, s * 0.2, 0, s * 1.1, C.ink); x.restore();
        const lx = cx - half * 0.12 - (wide ? half * 0.06 : half * 0.14);
        crate(x, lx, F - s - drop, s * 12, s * 6); person(x, lx, F - s * 7 - drop - Math.max(0, beat) * s * 1.6, z * 1.08, FOLKS[0], { l: [-7.8, -22 - beat * 2], r: [3.6, -16.4], mood: beat > -0.3 ? "talk" : "cheer" }); circle(x, lx + z * 3.6, F - s * 7 - drop - z * 18.6 - Math.max(0, beat) * s * 1.6, s * 1.4, "#7b7394");
        for (let i = 0; i < 6; i++) { const q = (t * 0.32 + i / 6) % 1, nx = cx + (i % 2 ? 1 : -1) * (half + s * 7 + q * s * (wide ? 30 : 2)), ny = F - s * 12 - q * h * 0.36; x.globalAlpha = Math.sin(q * Math.PI); say(x, "@note", nx + Math.sin(t * 2 + i) * s * 2, ny, s * 3.4, { fill: [C.pink, C.white, C.cyan][i % 3] }); x.globalAlpha = 1; }
      }

      // spreading the word: a crier, then a crowd
      const crowd = up(4, 0.4, 1.8), ca = age(4), crierX = wide ? cx + half + s * 34 : cx + half * 0.82, loud = Math.sin(t * 9);
      if (up(4, 0, 0.3) > 0) {
        const sides = wide ? 5 : 0;
        for (const e of [-1, 1]) for (let i = 0; i < sides; i++) { const k = clamp(crowd * 2 - i * 0.18), hx = cx + e * (half + s * (46 + i * 10 + (e < 0 ? 0 : 2))) + e * (1 - ease(k)) * w * 0.4; if (k > 0) person(x, hx, ground + s * (2 + (i % 2) * 4), z * 0.95, FOLKS[WATCHERS[i + (e > 0 ? 5 : 0)]], { ...(k < 1 ? { step: t * 13 + i, mood: "smile" as const } : show || cheer(4) ? joy(i) : { mood: "smile" as const }), look: -e * 0.9, flip: e > 0 }); }
        person(x, crierX, ground + s * 3, z, FOLKS[8], { l: [-5.6, -18], mood: "talk", look: -0.8, up: 0.1 });
        x.save(); x.translate(crierX - z * 5.4, ground + s * 3 - z * 18.6); x.rotate(0.12 + loud * 0.05); x.fillStyle = C.pink; x.beginPath(); x.moveTo(s * 1.6, -s * 1); x.lineTo(-s * 7, -s * 4.4); x.lineTo(-s * 7, s * 4.4); x.lineTo(s * 1.6, s * 1); x.fill(); x.strokeStyle = C.white; x.lineWidth = s * 0.9; if (ca < 3 || cheer(4)) for (let i = 1; i < 4; i++) { x.beginPath(); x.arc(-s * 6, 0, s * (3 + i * 3 + ((t * 9) % 3)), Math.PI - 0.5, Math.PI + 0.5); x.stroke(); } x.restore();
        if ((ca > 0.1 && ca < 2.6) || cheer(4)) say(x, "Come and see!", crierX, ground - s * 25, Math.max(15 * px, s * 4.1), { fill: C.white, grow: spring(clamp((ca < 3 ? ca - 0.1 : t - again[4]) * 5)), hi: w - 6 * px });
        // the front rows, from behind, with one padlock among them
        const heads = wide ? Math.round(w / (s * 15)) : 6;
        for (let i = 0; i < heads; i++) {
          const k = clamp(crowd * 1.6 - ((i * 7) % heads) / heads * 0.6), glad = show || cheer(4); if (k <= 0) continue;
          const who = FOLKS[(i * 5 + 3) % FOLKS.length], hx = ((i + 0.5) / heads) * w, r = s * 5.2, hy = h - r * 0.55 + (1 - ease(k)) * r * 4 - (glad ? Math.abs(Math.sin(t * 7 + i * 1.9)) * s * 4 : 0);
          if (glad && i % 3 !== 1) for (const e of [-1, 1]) { const ax = hx + e * r * 1.35, ay = hy - r * (1.3 + Math.sin(t * 9 + i + e) * 0.3); x.strokeStyle = who.wear; x.lineWidth = s * 3; x.lineCap = "round"; x.beginPath(); x.moveTo(hx + e * r * 0.9, hy + r * 1.4); x.lineTo(ax, ay); x.stroke(); circle(x, ax, ay, s * 1.8, who.skin); }
          if (i === Math.floor(heads * 0.7)) { x.strokeStyle = "#7b7394"; x.lineWidth = s * 2.2; x.beginPath(); x.arc(hx, hy - r * 1.1, r * 0.62, Math.PI, 0); x.stroke(); box(x, hx - r * 1.1, hy - r * 1.05, r * 2.2, r * 1.9, r * 0.4, "#a9a3bd"); box(x, hx - r * 1.3, hy + r * 0.85, r * 2.6, r * 3, r * 0.8, C.ink); continue; }
          box(x, hx - r * 1.4, hy + r * 0.8, r * 2.8, r * 3, r * 0.9, who.wear); circle(x, hx, hy, r, who.skin); for (const e of [-1, 1]) circle(x, hx + e * r, hy + r * 0.1, r * 0.2, who.skin);
          if (who.hair !== "bald") { circle(x, hx, hy - r * 0.12, r * (who.hair === "curls" ? 1.2 : 1.05), who.top); if (who.hair === "sunhat") { x.fillStyle = who.top; x.beginPath(); x.ellipse(hx, hy, r * 1.7, r * 0.4, 0, 0, 7); x.fill(); } if (who.hair === "bun") circle(x, hx, hy - r * 1.2, r * 0.42, who.top); }
        }
      }
      // money: coins in a jar
      const da = age(5);
      if ((da >= 0 && da < 2.4) || cheer(5)) { const q0 = da >= 0 && da < 2.4 ? da : t - again[5], jx = cx + half * (wide ? 0.72 : 0.5), jy = ground + s * 5; person(x, jx + s * 11, jy, z, FOLKS[12], { l: [-7.6, -17 + Math.sin(t * 8) * 2], mood: "cheer", look: -0.8 }); x.globalAlpha = 0.75; box(x, jx - s * 4.6, jy - s * 11, s * 9.2, s * 11, s * 2, C.white); x.globalAlpha = 1; box(x, jx - s * 3.8, jy - s * 1 - s * 7 * clamp(q0 / 1.4), s * 7.6, s * 7 * clamp(q0 / 1.4), s * 1.2, C.amber); box(x, jx - s * 5.2, jy - s * 12.4, s * 10.4, s * 2, s * 0.8, C.ink); for (let i = 0; i < 5; i++) { const f = clamp(q0 * 1.7 - i * 0.42); if (f > 0 && f < 1) circle(x, jx + s * 4 * (1 - f) + (i % 2) * s, jy - s * 24 + f * f * s * 14, s * 1.7, C.amber); } }

      paper.draw(x, dt, s * 1.15, h * 0.75);
      const hello: Said = "Your turn!";
      if (!on.some((v) => v !== null) && S.manual) say(x, hello, cx, F, Math.max(20 * px, s * 5), {});
    };
  };
}

/** The stage, a button for each kind of help, and the best place to start. */
export function StageRaising() {
  const [built, setBuilt] = useState<boolean[]>(() => Array(6).fill(false));
  const [picked, setPicked] = useState<number | null>(null);
  const shared = useRef<Shared>({ wants: [], manual: false, onChange: () => {} });
  const [draw] = useState(() => stage(shared));
  useEffect(() => {
    shared.current.onChange = setBuilt;
  }, []);

  const help = (i: number) => {
    const S = shared.current;
    // The first press clears the demonstration, so the reader builds their own stage.
    if (!S.manual) { S.manual = true; S.wants.push(-1); }
    S.wants.push(i);
    setPicked(i);
  };
  const again = () => { shared.current.wants.push(-1); setPicked(null); };
  const left = built.filter((b) => !b).length, job = picked === null ? null : jobs[picked];

  return (
    <div>
      <Scene
        start={draw}
        still={1}
        label="Neighbors build a stage shaped like a giant soapbox. Carpenters nail the floor and pull the frame upright, painters color the backdrop, a tester jumps on the boards and adds a ramp, translators hang greetings in eight languages, a neighbor with a megaphone brings a crowd, and donations switch on the lights. Then a band plays."
        className="h-[420px] sm:h-[max(470px,calc(100svh-400px))] sm:max-h-[720px]"
      />
      <div className="bg-soap-yellow px-5 pb-16 pt-6 sm:px-8 sm:pb-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6" role="group" aria-label="Ways to help">
            {jobs.map((j, i) => (
              <button
                key={j.name}
                type="button"
                aria-pressed={picked === i}
                onClick={() => help(i)}
                className={cn(
                  "flex min-h-[60px] items-center justify-center gap-2 rounded-full border-[4px] px-3 font-display text-base font-extrabold leading-none text-soap-ink outline-none transition-[transform,background-color,color] active:scale-95 focus-visible:ring-4 focus-visible:ring-soap-blue sm:text-lg",
                  picked === i ? "border-soap-ink bg-soap-ink text-white" : "border-soap-ink bg-white hover:bg-soap-lime",
                )}
              >
                <j.icon className="h-6 w-6 shrink-0" strokeWidth={2.5} aria-hidden="true" /> {j.name}
              </button>
            ))}
          </div>
          <div className="mt-6 grid items-center gap-x-12 gap-y-5 rounded-[2rem] bg-white p-6 sm:p-9 lg:min-h-[13.5rem] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" aria-live="polite">
            {job ? (
              <>
                <div>
                  <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">{job.title}</h2>
                  <p className="mt-2 max-w-2xl text-lg leading-relaxed sm:text-xl">{job.body}</p>
                </div>
                <div className="flex flex-col items-start gap-3 lg:items-end">
                  {job.links.map((l, i) => <Pill key={l.to} to={l.to} look={i ? "line" : "ink"} className="whitespace-normal text-center">{l.label}</Pill>)}
                  <p className="text-lg font-bold">
                    {left ? `${left} ${left === 1 ? "piece" : "pieces"} to go` : <button type="button" onClick={again} className="min-h-11 underline decoration-[3px] underline-offset-4 hover:decoration-soap-yellow">The stage is open! Build again</button>}
                  </p>
                </div>
              </>
            ) : (
              <div className="lg:col-span-2">
                <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Press a button to add your piece</h2>
                <p className="mt-2 max-w-3xl text-lg leading-relaxed sm:text-xl">
                  In 2026, 96 volunteers sent us more than 500 code changes, bug reports, and ideas. Choose what you like to do, and we'll show you where to start.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
