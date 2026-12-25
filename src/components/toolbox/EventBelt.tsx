import { useCallback, useEffect, useRef, useState } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, dice, spring, text } from "@/components/scene/draw";
import { TextLink } from "@/components/site";
import { useRelayPulse } from "@/hooks/useRelayPulse";

/*
 * Real events from our relays ride a conveyor belt as sealed boxes. Under the
 * magnifying glass, each box shows what's inside. Only the kind of an event is
 * used, so nobody's words appear here.
 */

interface Kind { name: string; color: string; on?: string }
const kinds: Record<number, Kind> = {
  0: { name: "Profile", color: C.amber }, 1: { name: "Post", color: C.pink }, 3: { name: "Follow list", color: C.lime }, 4: { name: "Private message", color: C.violet, on: C.white },
  5: { name: "Deletion", color: "#c9cfdb" }, 6: { name: "Repost", color: C.green }, 7: { name: "Reaction", color: C.yellow }, 8: { name: "Badge award", color: C.amber }, 16: { name: "Repost", color: C.green },
  20: { name: "Picture", color: C.cyan }, 1059: { name: "Sealed message", color: C.violet, on: C.white }, 1111: { name: "Comment", color: C.pink }, 1984: { name: "Report", color: "#c9cfdb" },
  9735: { name: "Bitcoin tip", color: C.yellow }, 10002: { name: "Relay list", color: C.lime }, 30023: { name: "Article", color: C.cyan }, 30078: { name: "App data", color: "#b79cf2" }, 30311: { name: "Livestream", color: C.pink }, 30315: { name: "Status", color: C.green },
};
/** Where to read about a kind. Nostrbook has no page for these two yet. */
const guide = (k: number) => (k === 30311 || k === 30315 ? `https://nostrhub.io/k/${k}` : `https://nostrbook.dev/kinds/${k}`);
/** What the belt carries when no relay answers. */
const SAMPLE = [1, 7, 7, 0, 1, 9735, 3, 7, 1, 6, 1111, 7, 30023, 1, 10002];

export function EventBelt() {
  const shell = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false), [late, setLate] = useState(false);
  const [tally, setTally] = useState<Array<[number, number]>>([]);
  const queue = useRef<number[]>([]), counts = useRef(new Map<number, number>()), offline = useRef(false);

  const { live, count } = useRelayPulse(near, useCallback((kind: number) => {
    counts.current.set(kind, (counts.current.get(kind) ?? 0) + 1);
    // Keep a mix of familiar things on the belt: one of each kind waits at a time.
    const q = queue.current;
    if (kinds[kind] && q.length < 9 && !q.includes(kind)) q.push(kind);
  }, []));

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "200px" });
    if (shell.current) watch.observe(shell.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    const timer = window.setTimeout(() => setLate(true), 4500);
    return () => window.clearTimeout(timer);
  }, [near]);
  useEffect(() => { offline.current = late && count === 0; }, [late, count]);
  useEffect(() => { setTally([...counts.current].filter(([k]) => kinds[k]).sort((a, b) => b[1] - a[1]).slice(0, 6)); }, [count]);

  const start = useCallback(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = dice(15); let n = 0, wait = 0, roll = 0, bang = 0;
    interface Item { px: number; kind: number; tilt: number; h: number; seen: boolean }
    const items: Item[] = [];
    const feed = () => (calm || offline.current ? SAMPLE[n++ % SAMPLE.length] : queue.current.shift());

    return ({ x, w, h, t, dt }: Frame) => {
      const wide = w > h * 1.4, u = wide ? h / 430 : w / 390, y = h - (wide ? 104 : 96) * u, size = (wide ? 112 : 88) * u, lens = w * 0.5, speed = (wide ? 165 : 96) * u, gap = size * 1.5;
      x.clearRect(0, 0, w, h);
      roll += speed * dt; wait -= speed * dt;
      if (wait <= 0) { const k = feed(); if (k !== undefined) { items.push({ px: -size, kind: k, tilt: (r() - 0.5) * 0.06, h: 0.82 + r() * 0.36, seen: false }); wait = gap; } }
      // the belt
      box(x, -30 * u, y, w + 60 * u, 44 * u, 22 * u, C.ink); for (let px = -(((-roll) % (40 * u)) + 40 * u) % (40 * u); px < w + 40 * u; px += 40 * u) box(x, px, y + 7 * u, 20 * u, 5 * u, 2, "#5b3f8c");
      for (let i = 0; i < w / (92 * u) + 1; i++) { const px = i * 92 * u + 20 * u; circle(x, px, y + 25 * u, 13 * u, "#5b3f8c"); x.save(); x.translate(px, y + 25 * u); x.rotate(roll / (13 * u)); box(x, -10 * u, -2 * u, 20 * u, 4 * u, 2, C.white); x.restore(); }
      for (const px of [0.08, 0.92]) box(x, w * px - 9 * u, y + 44 * u, 18 * u, 80 * u, 2, C.ink);

      const R = (wide ? 128 : 100) * u, cy = y - (wide ? 128 : 118) * u, crate = (it: Item, z: number) => {
        const bh = size * it.h * z, bw = size * z, k = kinds[it.kind], open = it.px > lens; x.save(); x.translate(it.px, y); x.rotate(it.tilt); 
        if (open) { // sorted: the color of its kind, with its name
          box(x, -bw / 2 - 3 * u, -bh - 3 * u, bw + 6 * u, bh + 3 * u, 11 * u, C.ink); box(x, -bw / 2, -bh, bw, bh - 3 * u, 8 * u, k.color);
          const words = k.name.split(" "), f = Math.min(19 * u, (bw * 0.86) / (Math.max(...words.map((q) => q.length)) * 0.58)); words.forEach((q, j) => text(x, q, 0, -bh / 2 + (j - (words.length - 1) / 2) * f * 1.12, f, k.on ?? C.ink));
        } else { box(x, -bw / 2, -bh, bw, bh, 9 * u, "#c9782f"); box(x, -bw / 2, -bh, bw, bh * 0.2, 7 * u, "#e09a52"); box(x, -bw * 0.1, -bh, bw * 0.2, bh, 0, "#f3c9a5"); }
        x.restore();
      };
      for (let i = items.length; i--; ) { const it = items[i]; it.px += speed * dt; if (it.px > w + size) { items.splice(i, 1); continue; } crate(it, 1); if (!it.seen && Math.abs(it.px - lens) < size * 0.7) { it.seen = true; bang = t; } }

      // the glass, and what it finds
      const under = items.reduce<Item | null>((m, it) => (Math.abs(it.px - lens) < gap * 0.62 && (!m || Math.abs(it.px - lens) < Math.abs(m.px - lens)) ? it : m), null);
      const bob = Math.sin(t * 2) * 4 * u;
      x.save(); x.translate(lens + R * 0.7, cy + bob + R * 0.7); x.rotate(-Math.PI / 4); box(x, -13 * u, 0, 26 * u, 92 * u, 13 * u, "#7a1b48"); box(x, -9 * u, -8 * u, 18 * u, 22 * u, 4 * u, "#b9c6da"); x.restore();
      circle(x, lens, cy + bob, R + 13 * u, C.ink);
      x.save(); x.beginPath(); x.arc(lens, cy + bob, R, 0, 7); x.clip();
      const k = under ? kinds[under.kind] : null; x.fillStyle = k ? k.color : "#e9f4ff"; x.fillRect(lens - R, cy - R - 9 * u, R * 2, R * 2 + 18 * u);
      if (k && under) {
        const shift = (under.px - lens) * 0.35, z = spring(clamp((t - bang) * 4)), ink = k.on ?? C.ink;
        x.save(); x.translate(lens + shift, cy + bob); x.scale(z, z);
        text(x, String(under.kind), 0, -R * 0.16, Math.min(R * 0.92, (R * 1.5) / (String(under.kind).length * 0.62)), ink);
        const words = k.name, f = Math.min(R * 0.27, (R * 1.62) / (words.length * 0.55)); text(x, words, 0, R * 0.42, f, ink); x.restore();
      } else text(x, "Listening", lens, cy + bob, R * 0.28, C.ink);
      x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 9 * u; x.lineCap = "round"; x.beginPath(); x.arc(lens, cy + bob, R * 0.84, Math.PI * 1.08, Math.PI * 1.32); x.stroke(); x.restore();
    };
  }, []);

  const most = tally[0]?.[1] ?? 1;
  return (
    <div ref={shell}>
      <Scene start={start} still={5.6} label="Cardboard boxes ride a conveyor belt. Under a large magnifying glass, each box shows a number and a name, such as a post, a reaction, or a Bitcoin tip." className="h-[380px] sm:h-[430px]" />
      <div className="px-5 pb-20 pt-10 sm:px-8 sm:pb-24">
        <div className="mx-auto grid max-w-7xl items-start gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <div>
            <p className="font-display text-7xl font-extrabold leading-none tabular-nums sm:text-8xl">{count.toLocaleString("en-US")}</p>
            <p aria-live="polite" className="mt-2 text-xl font-semibold leading-snug">{live || count > 0 ? "events have arrived on our relays since you scrolled here" : late ? "Our relays aren't answering, so the belt is carrying samples" : "Connecting to our relays"}</p>
          </div>
          {tally.length > 0 && (
            <ul className="space-y-2.5">
              {tally.map(([kind, c]) => (
                <li key={kind} className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3 text-lg sm:grid-cols-[13rem_minmax(0,1fr)]">
                  <span className="flex justify-between gap-2 leading-tight"><TextLink to={guide(kind)}>{kinds[kind].name}</TextLink><span className="font-mono text-base max-sm:hidden">{kind}</span></span>
                  <span className="flex items-center gap-3"><span aria-hidden="true" className="h-8 min-w-3 rounded-full bg-soap-ink transition-[width] duration-500" style={{ width: `${(c / most) * 82}%` }} /><span className="font-display text-xl font-bold tabular-nums">{c.toLocaleString("en-US")}</span></span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
