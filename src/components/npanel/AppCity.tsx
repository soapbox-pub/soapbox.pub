import { useCallback, useEffect, useRef, useState } from "react";
import { Rocket } from "lucide-react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring } from "@/components/scene/draw";
import { badge, density, fitText, line, person, picture, server, SKINS } from "./cast";
import { useCalm } from "./hooks";
import { useGatewaySites, type GatewaySite } from "./useGatewaySites";

/* A city on top of one small server. The buildings are real sites, and each launch adds one more. */

const PAINT = [C.pink, C.cyan, C.violet, C.white, C.blue, C.green, C.yellow, C.lime];
const IDEAS = ["Pizza Vote", "Plant Pal", "Lift Log", "Band Site", "Trip Map", "Quiz Night", "Tip Jar", "Dream Log", "Pixel Pets", "Chore Wars", "Beat Box", "Star Map"];

interface Lot {
  name: string;
  img?: HTMLImageElement;
  scale: number;
  paint: string;
  tall: number;
  roof: number;
  /** When the building goes up. Launched ones fall from the sky. */
  at: number;
  mine: boolean;
  landed: boolean;
}

function windows(x: CanvasRenderingContext2D, l: number, top: number, w: number, h: number, dark: boolean, seed: number, t: number) {
  const cols = 3, gap = w * 0.12, ww = (w - gap * (cols + 1)) / cols, wh = ww * 0.92;
  for (let r = 0; top + r * (wh + gap) + wh < top + h; r++) {
    for (let c = 0; c < cols; c++) {
      const on = Math.sin(seed * 9.1 + r * 5.3 + c * 3.7 + Math.floor(t * 0.5 + r + c * 0.7) * 1.9) > -0.35;
      box(x, l + gap + c * (ww + gap), top + r * (wh + gap), ww, wh, ww * 0.16, on ? (dark ? C.yellow : C.ink) : dark ? "rgba(29,15,48,.45)" : "rgba(29,15,48,.28)");
    }
  }
}

export function AppCity() {
  const { sites, count, live } = useGatewaySites();
  const calm = useCalm();
  const [mine, setMine] = useState(0);
  const [ready, setReady] = useState(0);
  const latest = useRef<GatewaySite[]>(sites);
  const orders = useRef(0);
  useEffect(() => {
    latest.current = sites;
    if (!calm) return;
    // A still picture is painted once, so wait for the logos.
    let left = sites.length;
    for (const s of sites) {
      const img = picture(s.icon);
      img.onload = img.onerror = () => {
        if (--left === 0) setReady((v) => v + 1);
      };
    }
  }, [sites, calm]);

  const start = useCallback(() => {
    const r = dice(41);
    const paper = confetti(17);
    const lots: Lot[] = [];
    const raise = (s: GatewaySite, at: number) => {
      const n = lots.length;
      lots.push({ name: s.host, img: picture(s.icon), scale: s.scale ?? 1, paint: PAINT[n % PAINT.length], tall: [0.78, 1, 0.62, 0.9, 0.7, 0.96, 0.58, 0.84][n % 8], roof: n % 4, at, mine: false, landed: true });
    };
    latest.current.forEach((s, i) => raise(s, 0.15 + i * 0.09));
    const people = Array.from({ length: 13 }, (_, i) => ({ at: r(), east: i % 2 === 0, speed: 0.6 + r() * 0.5, shirt: PAINT[(i * 3) % 8], skin: SKINS[i % 5], s: 0.85 + r() * 0.3 }));
    let idea = 0, nextAuto = 3.4, shake = 0;

    return ({ x, w, h, t, dt }: Frame) => {
      const k = density(x), street = h * 0.755, pitch = Math.max(104 * k, h * 0.235), bw = pitch * 0.84;
      const cam = t * pitch * 0.075;

      // sites that arrived from the live list join the end of the street
      for (const s of latest.current) if (!lots.some((l) => l.name === s.host)) raise(s, t);

      // where each building stands
      const width = lots.map((l) => (l.mine ? ease((t - l.at) / 0.35) : 1) * pitch);
      const total = width.reduce((a, b) => a + b, 0);
      let sum = 0;
      const spot = width.map((wd) => {
        const p = sum - cam + wd / 2;
        sum += wd;
        return ((((p + pitch) % total) + total) % total) - pitch;
      });

      // a launch: from the button, or by itself now and then
      if (orders.current > 0 || t > nextAuto) {
        if (orders.current > 0) orders.current--;
        nextAuto = t + 4.6;
        const target = w * (w < h * 1.2 ? 0.5 : 0.36 + ((idea * 0.17) % 0.34));
        let best = 0;
        spot.forEach((p, i) => { if (Math.abs(p - target) < Math.abs(spot[best] - target)) best = i; });
        if (lots.length > 48) { const old = lots.findIndex((l, i) => l.mine && (spot[i] < -bw || spot[i] > w + bw)); if (old >= 0 && old !== best) { lots.splice(old, 1); if (old < best) best--; } }
        lots.splice(best + 1, 0, { name: IDEAS[idea % IDEAS.length], scale: 1, paint: PAINT[(idea * 3 + 1) % 8], tall: 0.6 + ((idea * 0.23) % 0.4), roof: idea % 4, at: t, mine: true, landed: false });
        idea++;
        setMine((v) => v + 1);
      }

      x.clearRect(0, 0, w, h);
      x.save();
      if (shake > 0) { x.translate(0, Math.sin(t * 70) * shake * h * 0.006); shake -= dt * 4; }

      // sun, clouds, and the part of town still waiting for your ideas
      const sx = w * 0.79, sy = h * 0.27, sr = h * 0.135;
      circle(x, sx, sy, sr * 1.35, "#ffa53d");
      circle(x, sx, sy, sr, C.yellow);
      for (let i = 0; i < 5; i++) {
        const cx = ((i * 0.26 * w + t * h * 0.02 * (1 + (i % 2))) % (w * 1.3)) - w * 0.15, cy = h * (0.13 + (i % 3) * 0.1), s = h * (0.03 + (i % 2) * 0.012);
        for (const [a, b, z] of [[-1.3, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, cx + a * s, cy + b * s, z * s, C.white);
        box(x, cx - 2.1 * s, cy + 0.2 * s, 4.2 * s, 0.85 * s, 0.42 * s, C.white);
      }
      for (const [speed, tall, color, step] of [[0.25, 0.36, "#ffa347", 0.13], [0.5, 0.24, "#f0720a", 0.17]] as const) {
        const st = h * step, off = cam * speed;
        for (let i = Math.floor(off / st) - 1; i * st - off < w + st; i++) {
          const v = Math.abs(Math.sin(i * 12.9)) * 0.6 + 0.5;
          box(x, i * st - off, street - h * tall * v, st * 0.92, h * tall * v, h * 0.012, color);
        }
      }

      // the ground, with the wiring in cross-section
      x.fillStyle = C.ink;
      x.fillRect(0, street, w, h - street + 20);
      x.fillStyle = "#3b2164";
      x.fillRect(0, street, w, h * 0.028);
      const trunk = street + h * 0.075, mid = w / 2, wire = Math.max(4 * k, h * 0.012), sh = h * 0.13;
      line(x, [[-20, trunk], [w + 20, trunk]], wire, C.white);
      line(x, [[mid, trunk], [mid, h * 0.9]], wire * 1.5, C.white);

      lots.forEach((l, i) => {
        const px = spot[i], age = t - l.at;
        if (px < -pitch || px > w + pitch || age < 0) return;
        const bh = h * 0.42 * l.tall;
        const fall = l.mine ? clamp(age / 0.55) : 1, up = l.mine ? 1 : spring(clamp(age / 0.6));
        const hit = l.mine ? clamp((age - 0.55) / 0.35) : 1, squash = l.mine && age > 0.55 ? Math.sin(hit * Math.PI) * 0.16 : 0;
        if (l.mine && !l.landed && fall >= 1) {
          l.landed = true;
          shake = 1;
          paper.burst(px, street - bh, 34, h * 0.62);
        }
        // its wire, with a pulse on the way up from the server
        if (fall >= 1) line(x, [[px, street + 2], [px, trunk]], wire * 0.8, C.white);
        const flat = Math.abs(px - mid), run = flat + h * 0.1, p = ((t * h * 0.42 + i * 97 * k) % (run * 2.2)) / run;
        if (p < 1 && fall >= 1) {
          const d = p * run;
          circle(x, d < flat ? mid + Math.sign(px - mid) * d : px, d < flat ? trunk : trunk - (d - flat), wire * 1.15, l.mine ? C.yellow : PAINT[i % 3]);
        }
        x.save();
        x.translate(px, street - (1 - fall * fall) * h * 1.1);
        x.scale(1 + squash, (1 - squash) * up);
        const dark = l.paint === C.violet || l.paint === C.blue;
        if (l.roof === 1) { x.fillStyle = l.paint; x.beginPath(); x.moveTo(-bw * 0.5, -bh + 2); x.lineTo(0, -bh - bw * 0.26); x.lineTo(bw * 0.5, -bh + 2); x.fill(); }
        if (l.roof === 2) box(x, -bw * 0.32, -bh - bw * 0.14, bw * 0.64, bw * 0.3, bw * 0.05, l.paint);
        if (l.roof === 3) { x.fillStyle = l.paint; x.beginPath(); x.arc(0, -bh + 2, bw * 0.36, Math.PI, 0); x.fill(); }
        box(x, -bw / 2, -bh, bw, bh, bw * 0.06, l.paint);
        const signY = -Math.min(bh * 0.36, 66 * k);
        const face = bw * 0.27, top = -bh + (l.roof === 0 ? face * 0.95 : face * 0.55);
        windows(x, -bw / 2, top + face * 0.4, bw, -signY + 0 < bh ? signY - top - face * 0.75 : 0, dark, i + 1, t);
        // shop front
        box(x, -bw * 0.13, -bh * 0 - h * 0.052, bw * 0.26, h * 0.052, bw * 0.05, dark ? C.yellow : C.ink);
        box(x, -bw * 0.53, signY - 14 * k, bw * 1.06, 27 * k, 8 * k, l.mine ? C.yellow : C.ink);
        fitText(x, l.name, 0, signY + 0.5 * k, 15.5 * k, bw * 0.96, l.mine ? C.ink : C.white);
        badge(x, l.img, l.name, 0, -bh - (l.roof === 0 ? face * 0.1 : face * 0.45), face, l.paint === C.white ? C.pink : l.paint, l.scale);
        x.restore();
        if (l.mine && age > 0.55 && age < 1.1) for (let q = 0; q < 6; q++) circle(x, px + (q - 2.5) * bw * 0.3 * (0.8 + hit * 0.9), street - h * 0.015, h * 0.03 * (1 - hit), C.white);
      });

      // visitors
      for (const p of people) {
        const reach = w + pitch, px = ((p.at * reach + (p.east ? 1 : -1) * t * p.speed * h * 0.05 - cam) % reach + reach) % reach - pitch / 2;
        person(x, px, street + h * 0.012, h * 0.088 * p.s, { shirt: p.shirt, skin: p.skin, walk: t * 7 * p.speed + p.at * 9, pants: "#4a2b7b" });
      }

      const hop = Math.max(0, Math.sin((t - (nextAuto - 4.6)) * 9)) * Math.max(0, 1 - (t - (nextAuto - 4.6)) * 1.6);
      server(x, mid, h * 0.985 - hop * h * 0.02, sh, t, { look: Math.sin(t * 0.8), smile: 1 });
      paper.draw(x, dt, h * 0.011, h * 1.1);
      x.restore();
    };
  }, []);

  return (
    <div className="relative">
      <Scene
        key={ready} // a still picture is painted again once the logos are in
        start={start}
        still={3.2}
        label="A growing city of websites, including Ditto, Armada, Shakespeare, and RangerStar. Wires under the street connect all the buildings to one small server with a smile."
        className="h-[430px] sm:h-[max(400px,min(620px,calc(100svh-335px)))]"
      />
      <div className="bg-soap-ink px-5 pb-8 pt-5 text-white sm:px-8 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-transparent lg:pb-2.5 lg:pt-0">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <p className="lg:max-w-[36%]">
            <span className="font-display text-2xl font-extrabold leading-none sm:text-3xl lg:text-2xl xl:text-[1.7rem]"><span className="tabular-nums">{count}</span> real sites, one server</span>
            <span className="mt-1 block text-base leading-snug">Soapbox's own npanel{live && ", live now"}{mine > 0 && <>, plus <span className="tabular-nums">{mine}</span> of your ideas</>}</span>
          </p>
          <button
            type="button"
            onClick={() => { orders.current++; }}
            className="pointer-events-auto inline-flex min-h-[56px] items-center gap-2.5 rounded-full bg-soap-yellow px-7 font-display text-xl font-bold text-soap-ink outline-none transition-colors hover:bg-white focus-visible:ring-4 focus-visible:ring-white motion-reduce:hidden"
          >
            <Rocket className="h-6 w-6" aria-hidden="true" /> Launch an app
          </button>
        </div>
      </div>
    </div>
  );
}
