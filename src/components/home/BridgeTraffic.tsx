import { useCallback, useEffect, useRef, useState } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, dice, text } from "@/components/scene/draw";
import { useRelayPulse } from "@/hooks/useRelayPulse";

/* The Mostr Bridge as a real bridge. Each car is an event passing through our relays right now. */

type Load = "heart" | "chat" | "bolt" | "lock" | "face" | "loop" | "dots";
interface Kind {
  name: string;
  color: string;
  load: Load;
}

function vehicleFor(kind: number): Kind {
  if (kind === 7) return { name: "Like", color: C.pink, load: "heart" };
  if (kind === 1 || kind === 1111 || kind === 30023) return { name: kind === 30023 ? "Article" : "Post", color: C.white, load: "chat" };
  if (kind === 6 || kind === 16) return { name: "Repost", color: C.green, load: "loop" };
  if (kind === 9735) return { name: "Zap", color: C.yellow, load: "bolt" };
  if (kind === 1059 || kind === 4) return { name: "Encrypted message", color: C.violet, load: "lock" };
  if (kind === 0 || kind === 3) return { name: kind === 3 ? "Follow" : "Profile", color: C.amber, load: "face" };
  return { name: "", color: [C.lime, C.blue, C.white, C.amber][kind % 4], load: "dots" };
}
const SAMPLE = [7, 1, 1059, 9735, 7, 6, 1, 0, 7, 1, 3, 7];

interface Car extends Kind {
  at: number;
  east: boolean;
  speed: number;
  say: boolean;
}

function cargo(x: CanvasRenderingContext2D, load: Load, s: number, fill: string) {
  x.fillStyle = x.strokeStyle = fill;
  x.lineWidth = s * 0.2;
  x.lineCap = x.lineJoin = "round";
  if (load === "heart") {
    x.beginPath(); x.moveTo(0, s * 0.5); x.bezierCurveTo(-s * 0.95, -s * 0.12, -s * 0.42, -s * 0.72, 0, -s * 0.22); x.bezierCurveTo(s * 0.42, -s * 0.72, s * 0.95, -s * 0.12, 0, s * 0.5); x.fill();
  } else if (load === "bolt") {
    x.beginPath(); x.moveTo(s * 0.14, -s * 0.6); x.lineTo(-s * 0.4, s * 0.1); x.lineTo(-s * 0.02, s * 0.1); x.lineTo(-s * 0.14, s * 0.6); x.lineTo(s * 0.4, -s * 0.12); x.lineTo(s * 0.02, -s * 0.12); x.fill();
  } else if (load === "lock") {
    box(x, -s * 0.38, -s * 0.08, s * 0.76, s * 0.58, s * 0.1, fill); x.beginPath(); x.arc(0, -s * 0.1, s * 0.24, Math.PI, 0); x.stroke();
  } else if (load === "chat") {
    for (const [i, w] of [[-0.3, 0.9], [0, 0.9], [0.3, 0.5]]) { x.beginPath(); x.moveTo(-s * 0.45, i * s); x.lineTo(-s * 0.45 + w * s, i * s); x.stroke(); }
  } else if (load === "face") {
    circle(x, 0, -s * 0.2, s * 0.25, fill); x.beginPath(); x.arc(0, s * 0.5, s * 0.42, Math.PI, 0); x.fill();
  } else if (load === "loop") {
    x.beginPath(); x.arc(0, 0, s * 0.36, 0.6, 5.4); x.stroke(); x.beginPath(); x.moveTo(s * 0.12, -s * 0.52); x.lineTo(s * 0.5, -s * 0.28); x.lineTo(s * 0.1, -s * 0.06); x.fill();
  } else for (const i of [-1, 0, 1]) circle(x, i * s * 0.36, 0, s * 0.12, fill);
}

export function BridgeTraffic() {
  const shell = useRef<HTMLDivElement>(null);
  const waiting = useRef<number[]>([]);
  const background = useRef<number[]>([]);
  const alone = useRef(true);
  const [near, setNear] = useState(false);
  // A burst can bring hundreds at once. The bridge takes the newest; the sign counts them all.
  const { live, count } = useRelayPulse(near, useCallback((kind: number) => {
    // Relays carry plenty of background data. Likes, posts, zaps, and messages get the right of way.
    const line = vehicleFor(kind).name ? waiting.current : background.current;
    line.push(kind);
    if (line.length > 14) line.shift();
  }, []));
  useEffect(() => {
    alone.current = !live;
  }, [live]);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "300px" });
    if (shell.current) watch.observe(shell.current);
    return () => watch.disconnect();
  }, []);

  const start = useCallback(() => {
    const cars: Car[] = [];
    let next = 0, turn = 0, lastSaid = { e: -9, w: -9 };
    const r = dice(77);
    const town = Array.from({ length: 9 }, () => ({ h: 0.1 + r() * 0.15, w: 0.055 + r() * 0.035, c: [C.white, C.yellow, C.pink, C.violet, C.amber][Math.floor(r() * 5)] }));

    return ({ x, w, h, t }: Frame) => {
      const u = Math.min(h, w * 0.62), sea = h * 0.8, deck = h * 0.62, span = Math.min(w * 0.44, u * 1.25), mid = w / 2, L = mid - span / 2, R = mid + span / 2, top = h * (w < h ? 0.32 : 0.1);
      // Slow scenery cars only while there is no live connection.
      if (t > next) {
        const kind = waiting.current.shift() ?? background.current.pop() ?? (alone.current ? SAMPLE[turn % SAMPLE.length] : undefined);
        if (kind !== undefined) {
          const east = turn++ % 2 === 0, v = vehicleFor(kind), side = east ? "e" : "w";
          const say = v.name !== "" && t - lastSaid[side] > (east ? 1.5 : 2.1);
          if (say) lastSaid = { ...lastSaid, [side]: t };
          cars.push({ ...v, at: t, east, speed: 0.2, say });
        }
        next = t + Math.max(alone.current ? 0.55 : 0.3, (4.6 * Math.max(44, u * 0.115)) / w);
      }
      x.fillStyle = C.cyan;
      x.fillRect(0, 0, w, h);
      const sx = w * 0.84, sy = h * (w < h ? 0.12 : 0.2), sr = u * 0.1;
      x.save(); x.translate(sx, sy); x.rotate(t * 0.12); x.fillStyle = C.yellow;
      for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(sr * 1.16, -sr * 0.13); x.lineTo(sr * 1.5, 0); x.lineTo(sr * 1.16, sr * 0.13); x.fill(); }
      x.restore();
      circle(x, sx, sy, sr, C.yellow);
      for (let i = 0; i < 5; i++) {
        const cx = ((i * 0.27 * w + t * u * 0.025 * (1 + (i % 2))) % (w * 1.3)) - w * 0.15, cy = h * (0.1 + (i % 3) * 0.1), s = u * (0.035 + (i % 2) * 0.014);
        for (const [a, b, z] of [[-1.3, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, cx + a * s, cy + b * s, z * s, C.white);
        box(x, cx - 2.1 * s, cy + 0.2 * s, 4.2 * s, 0.85 * s, 0.42 * s, C.white);
      }

      // two towns
      const shore = Math.max(w * 0.06, (w - span * 1.62) / 2);
      for (const side of [-1, 1]) {
        const edge = side < 0 ? shore : w - shore;
        x.fillStyle = "#23c258";
        x.beginPath(); x.moveTo(side < 0 ? 0 : w, sea + 4); x.lineTo(side < 0 ? 0 : w, deck - u * 0.02); x.quadraticCurveTo(edge, deck - u * 0.03, edge - side * u * 0.1, sea + 4); x.fill();
        town.forEach((b, i) => {
          const px = side < 0 ? edge - u * (0.09 + i * 0.105) : edge + u * (0.03 + ((i * 5) % 9) * 0.105), bw = u * b.w * 1.05, bh = u * b.h;
          if (px + bw < 0 || px > w) return;
          box(x, px, deck - bh - u * 0.02, bw, bh + u * 0.02, u * 0.01, b.c);
          x.fillStyle = b.c === C.violet ? C.yellow : C.ink;
          for (let q = 0; q < 2; q++) for (let k = 0; k * u * 0.036 < bh - u * 0.05; k++) if ((i + q + k + Math.floor(t * 0.7 + i)) % 4) x.fillRect(px + bw * (0.2 + q * 0.36), deck - bh + k * u * 0.036, bw * 0.23, u * 0.018);
        });
      }

      // the bridge: towers, cables, hangers, deck
      const tower = u * 0.036, line = Math.max(5, u * 0.021), sag = deck - u * 0.05;
      const cable = (px: number) => (px < L ? sag - (sag - top) * ((px - (L - span * 0.42)) / (span * 0.42)) ** 2 : px > R ? sag - (sag - top) * ((R + span * 0.42 - px) / (span * 0.42)) ** 2 : top + (sag - top) * (1 - ((px - mid) / (span / 2)) ** 2));
      x.fillStyle = "#c22a6b";
      for (const px of [L, R]) x.fillRect(px - tower * 1.1, deck, tower * 2.2, sea - deck + 20);
      x.strokeStyle = C.white;
      x.lineWidth = line * 0.32;
      const from = L - span * 0.42, to = R + span * 0.42;
      for (let i = 1; i < 34; i++) { const px = from + ((to - from) * i) / 34; x.beginPath(); x.moveTo(px, cable(px)); x.lineTo(px, deck); x.stroke(); }
      x.lineWidth = line;
      x.beginPath();
      for (let i = 0; i <= 120; i++) { const px = from + ((to - from) * i) / 120; if (i) x.lineTo(px, cable(px)); else x.moveTo(px, cable(px)); }
      x.stroke();
      for (const px of [L, R]) {
        box(x, px - tower, top - tower * 0.9, tower * 2, deck - top + tower, tower * 0.4, C.pink);
        const lamp = Math.sin(t * 4 + px) > 0;
        circle(x, px, top - tower * 1.1, tower * 0.55, lamp ? C.yellow : C.white);
      }

      // traffic. The far lane sits a little higher.
      const cw = Math.max(44, u * 0.115), lane = cw * 0.3;
      const drive = (east: boolean) => {
        for (let i = cars.length; i--; ) {
          const c = cars[i];
          if (c.east !== east) continue;
          const p = (t - c.at) * c.speed, reach = w + cw * 3, px = east ? -cw * 1.5 + p * reach : w + cw * 1.5 - p * reach;
          if (p > 1.02) { cars.splice(i, 1); continue; }
          const y = deck - (east ? 0 : lane), hop = Math.abs(Math.sin(t * 13 + c.at * 9)) * cw * 0.02;
          x.save();
          x.translate(px, y - hop);
          if (!east) x.scale(-1, 1);
          const van = c.load === "chat" || c.load === "lock";
          box(x, -cw * 0.5, -cw * (van ? 0.66 : 0.4), cw * (van ? 0.72 : 1), cw * (van ? 0.56 : 0.3), cw * 0.09, c.color);
          if (van) { box(x, cw * 0.16, -cw * 0.46, cw * 0.36, cw * 0.36, cw * 0.09, c.color === C.white ? C.blue : C.yellow); box(x, cw * 0.27, -cw * 0.4, cw * 0.18, cw * 0.14, cw * 0.03, "#cfe6ff"); }
          else { x.fillStyle = c.color; x.beginPath(); x.moveTo(-cw * 0.32, -cw * 0.38); x.lineTo(-cw * 0.2, -cw * 0.6); x.lineTo(cw * 0.12, -cw * 0.6); x.lineTo(cw * 0.3, -cw * 0.38); x.fill(); x.fillStyle = "#cfe6ff"; x.beginPath(); x.moveTo(cw * 0, -cw * 0.4); x.lineTo(cw * 0, -cw * 0.55); x.lineTo(cw * 0.1, -cw * 0.55); x.lineTo(cw * 0.22, -cw * 0.4); x.fill(); }
          for (const a of [-0.27, 0.29]) { circle(x, cw * a, -cw * 0.08, cw * 0.115, C.ink); circle(x, cw * a, -cw * 0.08, cw * 0.045, C.white); }
          x.translate(van ? -cw * 0.14 : -cw * 0.13, van ? -cw * 0.38 : -cw * 0.26);
          if (!east) x.scale(-1, 1);
          cargo(x, c.load, cw * (van ? 0.36 : 0.23), c.color === C.violet ? C.white : C.ink);
          x.restore();
          if (c.say) {
            const f = cw * 0.24, a = clamp((t - c.at) * 2);
            x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
            const lw = x.measureText(c.name).width + f * 1.5, ly = y - cw * (east ? 1.12 : 1.42);
            x.globalAlpha = a;
            box(x, px - lw / 2, ly - f * 0.85, lw, f * 1.7, f * 0.85, C.ink);
            x.fillStyle = C.ink; x.beginPath(); x.moveTo(px - f * 0.4, ly + f * 0.7); x.lineTo(px, ly + f * 1.3); x.lineTo(px + f * 0.4, ly + f * 0.7); x.fill();
            text(x, c.name, px, ly + f * 0.05, f, C.white);
            x.globalAlpha = 1;
          }
        }
      };
      box(x, -20, deck - lane - 2, w + 40, lane + line, 0, "#3b2164");
      drive(false);
      box(x, -20, deck - 2, w + 40, u * 0.05, 0, C.ink);
      x.fillStyle = C.yellow;
      for (let px = 0; px < w; px += cw * 0.8) x.fillRect(px, deck + u * 0.019, cw * 0.4, Math.max(2, u * 0.008));
      drive(true);

      // town signs
      const sign = (label: string, px: number) => {
        const f = Math.max(15, u * 0.05);
        x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
        const sw = x.measureText(label).width + f * 1.5, cx = clamp(px, sw / 2 + 10, w - sw / 2 - 10), y = deck + u * 0.105;
        box(x, cx - sw / 2, y - f * 0.9, sw, f * 1.8, f * 0.45, C.white);
        text(x, label, cx, y + f * 0.05, f, C.ink);
      };
      sign("Nostr", shore * 0.5);
      sign("Mastodon", w - shore * 0.5);

      // the sea, with an Armada ship passing under
      const wave = (y: number, amp: number, speed: number, fill: string) => {
        x.fillStyle = fill; x.beginPath(); x.moveTo(0, h + 2);
        for (let px = 0; px <= w + 16; px += 16) x.lineTo(px, y + Math.sin(px / (u * 0.07) + t * speed) * amp);
        x.lineTo(w, h + 2); x.fill();
      };
      wave(sea, u * 0.008, 1.3, "#3fa8f6");
      const bx = ((t * u * 0.075) % (w + u * 0.4)) - u * 0.2, by = sea + u * 0.055 + Math.sin(t * 1.8) * u * 0.006;
      x.save(); x.translate(bx, by); x.rotate(Math.sin(t * 1.4) * 0.035);
      x.fillStyle = C.ink; x.beginPath(); x.moveTo(0, -u * 0.2); x.lineTo(-u * 0.075, -u * 0.035); x.lineTo(-u * 0.035, -u * 0.035); x.lineTo(0, -u * 0.115); x.lineTo(u * 0.035, -u * 0.035); x.lineTo(u * 0.075, -u * 0.035); x.fill();
      x.fillStyle = C.pink; x.beginPath(); x.moveTo(-u * 0.11, -u * 0.022); x.lineTo(u * 0.12, -u * 0.022); x.lineTo(u * 0.08, u * 0.035); x.lineTo(-u * 0.08, u * 0.035); x.fill();
      x.restore();
      wave(sea + u * 0.075, u * 0.01, -1.7, C.blue);
    };
  }, []);

  return (
    <div ref={shell} className="relative">
      <Scene start={start} still={6} label="A suspension bridge joins two towns, Nostr and Mastodon. Cars carrying likes, posts, and encrypted messages cross in both directions." className="h-[500px] sm:h-[600px]" />
      {live && (
        <p className="absolute left-5 top-3 rounded-2xl bg-white p-1.5 text-white sm:left-8 sm:top-4">
          <span className="block rounded-xl border-[3px] border-white bg-[#0b7a3b] px-5 py-3 sm:px-7 sm:py-4">
            <span className="block font-display text-4xl font-extrabold tabular-nums leading-none sm:text-6xl">{count.toLocaleString("en-US")}</span>
            <span className="mt-1.5 block font-display text-base font-bold leading-tight sm:text-xl">events since you arrived</span>
          </span>
        </p>
      )}
    </div>
  );
}
