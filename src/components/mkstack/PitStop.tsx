import { useCallback, useEffect, useRef, useState } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { CROWD, person } from "@/components/ditto/cast";
import { box, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { cn } from "@/lib/utils";
import { cart, CARTS, cloud, dork, drawMark, DRIVERS, tree, type Mark } from "./derby";

/* Ask Dork for a feature. The pit crew runs in, a dust cloud hides the work, and the cart rolls out changed. */

type Id = "dark" | "comments" | "tips" | "photos" | "phone";
/** Each request matches a skill or hook that ships with the kit. */
const requests: Array<{ id: Id; ask: string; mark: Mark; color: string; result: string }> = [
  { id: "comments", ask: "Add comments to posts", mark: "chat", color: C.pink, result: "Friends can reply" },
  { id: "photos", ask: "Let friends upload photos", mark: "photo", color: C.cyan, result: "Photos upload" },
  { id: "tips", ask: "Take tips in Bitcoin", mark: "bolt", color: C.yellow, result: "Tips arrive" },
  { id: "dark", ask: "Add a dark mode", mark: "moon", color: "#b79cf2", result: "Dark mode works" },
  { id: "phone", ask: "Make an iPhone app", mark: "star", color: C.lime, result: "Ready for iPhone" },
];
const WORK = 1.7, RIDE = 3.4;

export function PitStop() {
  const [has, setHas] = useState<Id[]>([]);
  const [busy, setBusy] = useState<Id | null>(null);
  const [hands, setHands] = useState(false); // the reader has taken over
  const state = useRef<{ has: Id[]; busy: Id | null; since: number }>({ has: [], busy: null, since: -9 });
  const shell = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => { state.current.has = has; }, [has]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { const all = requests.map((r) => r.id).filter((i) => i !== "dark"); state.current.has = all; setHas(all); setHands(true); return; }
    const watch = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0.35 });
    if (shell.current) watch.observe(shell.current);
    return () => watch.disconnect();
  }, []);

  const ask = useCallback((id: Id) => {
    if (state.current.busy) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setHas((h) => (h.includes(id) ? h.filter((i) => i !== id) : [...h, id])); return; }
    state.current.busy = id; state.current.since = -1; setBusy(id);
    window.setTimeout(() => { setHas((h) => (h.includes(id) ? h.filter((i) => i !== id) : [...h, id])); }, WORK * 700);
    window.setTimeout(() => { state.current.busy = null; setBusy(null); }, WORK * 1000);
  }, []);

  // Until someone presses a request, they come in on their own.
  useEffect(() => {
    if (!near || hands || busy) return;
    const next = requests.find((r) => !has.includes(r.id));
    const timer = window.setTimeout(() => (next ? ask(next.id) : setHas([])), has.length === 0 ? 1100 : next ? RIDE * 1000 : 6500);
    return () => window.clearTimeout(timer);
  }, [near, hands, busy, has, ask]);

  const start = useCallback(() => {
    const paper = confetti(51), r = dice(7);
    const stars = Array.from({ length: 46 }, () => [r(), r() * 0.62, 1 + r() * 2.2]);
    const puffs = Array.from({ length: 15 }, () => ({ a: r() * 6.28, d: 20 + r() * 58, s: 24 + r() * 26, v: 2 + r() * 4 }));
    const age: Record<Id, number> = { dark: 0, comments: 0, tips: 0, photos: 0, phone: 0 };
    let night = 0, road = 0, speed = 200, fans = 3, clock = -9, was: Id | null = null;

    return ({ x, w, h, t, dt }: Frame) => {
      const st = state.current, wide = w > h * 1.3;
      if (st.busy && st.since < 0) { st.since = t; clock = t; was = st.busy; }
      const work = st.busy || t - clock < WORK ? clamp((t - clock) / WORK) : 1, stopped = work < 1;
      for (const q of requests) { const on = st.has.includes(q.id); age[q.id] = on ? Math.min(9, age[q.id] + (dt || 1)) : 0; }
      night += ((st.has.includes("dark") ? 1 : 0) - night) * (dt ? Math.min(1, dt * 5) : 1);
      speed += ((stopped ? 0 : 230 + st.has.length * 90) - speed) * Math.min(1, dt * (stopped ? 9 : 3)); road += speed * dt;
      const goal = [3, 48, 215, 960, 2400, 9800][st.has.length]; fans += (goal - fans) * (dt ? Math.min(1, dt * 2.2) : 1);

      const s = h / (wide ? 460 : 500), vw = w / s, vh = h / s, ground = vh - 82, cx = wide ? vw * 0.46 : vw * 0.47;
      x.clearRect(0, 0, w, h); x.save(); x.scale(s, s);
      const mix = (a: string, b: string) => { const p = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * night)).join(",")})`; };
      x.fillStyle = mix("#ffd234", "#1d0f30"); x.fillRect(0, 0, vw, vh);
      if (night > 0.02) { x.globalAlpha = night; stars.forEach(([a, b, z]) => circle(x, a * vw, b * vh, z * (0.7 + 0.5 * Math.sin(t * 3 + a * 40)), C.white)); x.globalAlpha = 1; }
      const sy = 92 + night * 14; circle(x, vw * 0.87, sy, 46, mix("#ff8a1f", "#fff3b8")); if (night > 0.05) circle(x, vw * 0.87 + 22, sy - 12, 38 * night, mix("#ffd234", "#1d0f30"));
      if (night < 0.95) { x.globalAlpha = 1 - night; for (let i = 0; i < 5; i++) { const span = vw + 220; cloud(x, ((i * 243 - road * 0.05) % span + span) % span - 110, 128 + (i % 3) * 24, 14 + (i % 2) * 5); } x.globalAlpha = 1; }
      const hills = (k: number, rad: number, y: number, a: string, b: string) => { const g = rad * 1.4, off = (road * k) % g; for (let i = -1; i < vw / g + 2; i++) circle(x, i * g - off, y, rad, mix(a, b)); };
      hills(0.12, 210, ground + 100, "#ffbe1f", "#3b2164"); hills(0.3, 130, ground + 66, "#23c258", "#2c174d");
      for (let i = -1; i < vw / 230 + 1; i++) { const px = ((i * 230 - road * 0.62) % (vw + 460) + vw + 460) % (vw + 460) - 230; tree(x, px, ground + 6, 96 + ((i * 37) % 40), mix("#1ba34b", "#173f4f"), mix("#2ee66b", "#1f6a68")); }
      x.fillStyle = mix("#1d0f30", "#0a0412"); x.fillRect(0, ground, vw, vh); x.fillStyle = C.white; x.fillRect(0, ground, vw, 7);
      for (let px = -(road % 120); px < vw; px += 120) box(x, px, ground + 40, 62, 8, 4, C.yellow);

      const pop = (id: Id) => spring(clamp(age[id] * 2.4)), z = wide ? 1.72 : 1.34, bob = stopped ? 0 : Math.sin(t * 19) * 1.3;
      x.save(); x.translate(cx, ground + 4 + bob); x.scale(z, z);
      // photos fly off the back
      if (age.photos) for (let i = 0; i < 6; i++) { const k = (t * 0.42 + i / 6) % 1; x.save(); x.globalAlpha = Math.min(1, (1 - k) * 3, k * 8) * pop("photos"); x.translate((age.comments ? -150 : -66) - k * 190, -52 - Math.sin(k * 2.6 + i) * 34 - k * 18); x.rotate(Math.sin(t * 2 + i) * 0.4); box(x, -15, -17, 30, 35, 3, C.white); box(x, -12, -14, 24, 22, 2, [C.pink, C.cyan, C.lime, C.amber, C.violet, C.blue][i]); drawMark(x, (["leaf", "heart", "star", "note", "pawn", "moon"] as Mark[])[i], 7, C.white); x.restore(); }
      // comments: friends on a sidecar platform, talking
      if (age.comments) {
        const k = pop("comments"); x.save(); x.translate(0, (1 - k) * -120); x.globalAlpha = clamp(k * 2);
        box(x, -146, -20, 78, 8, 3, "#a65a1c"); x.strokeStyle = C.ink; x.lineWidth = 4; x.beginPath(); x.moveTo(-70, -17); x.lineTo(-54, -17); x.stroke();
        for (const [px, c] of [[-132, 6], [-108, 2], [-85, 4]] as const) person(x, px, -18 - Math.abs(Math.sin(t * 6 + px)) * 5, 19, CROWD[c], { left: 0.2, right: 0.6 + 0.3 * Math.sin(t * 6 + px) });
        circle(x, -128, -8, 9, C.ink); circle(x, -128, -8, 4, C.pink); circle(x, -88, -8, 9, C.ink); circle(x, -88, -8, 4, C.pink);
        const say = ["Wow!", "Same!", "I'm in!", "Love it"][Math.floor(t / 1.4) % 4], b = spring(clamp((t % 1.4) * 5)); x.save(); x.translate(-128, -91); x.scale(b, b); box(x, -30, -13, 60, 25, 10, C.white); x.fillStyle = C.white; x.beginPath(); x.moveTo(-6, 8); x.lineTo(2, 21); x.lineTo(9, 8); x.fill(); text(x, say, 0, 0, 14.5, C.ink); x.restore();
        x.restore();
      }
      // tips: a wing with a bolt, and coins
      if (age.tips) { const k = pop("tips"); x.save(); x.translate(-46, -48); x.scale(k, k); box(x, -10, -50, 5, 54, 2, mix("#1d0f30", "#ffffff")); box(x, -36, -66, 56, 19, 6, night > 0.5 ? C.yellow : C.ink); x.save(); x.translate(-8, -56.5); drawMark(x, "bolt", 8, night > 0.5 ? C.ink : C.yellow); x.restore(); x.restore();
        for (let i = 0; i < 5; i++) { const q = (t * 0.8 + i / 5) % 1, px = 128 - q * 118, py = -118 + q * q * 74 + Math.sin(i * 2) * 12; x.save(); x.globalAlpha = Math.min(1, q * 6, (1 - q) * 5) * k; x.translate(px, py); x.scale(Math.abs(Math.cos(t * 5 + i)) * 0.7 + 0.3, 1); circle(x, 0, 0, 8, C.ink); circle(x, 0, 0, 6.4, C.amber); x.restore(); } }
      // headlights at night
      if (night > 0.02) { x.globalAlpha = night * 0.55; x.fillStyle = "#fff3b8"; x.beginPath(); x.moveTo(68, -44); x.lineTo(vw / z, -96); x.lineTo(vw / z, 6); x.lineTo(90, 0); x.lineTo(68, -36); x.fill(); x.globalAlpha = 1; }
      cart(x, t, road / 25, CARTS[0], { who: DRIVERS[1], copilot: !stopped, up: stopped ? 0 : clamp(1.6 - (t - clock - WORK)) , idea: "heart", flagColor: C.white, flag: age.tips ? 0 : 1 });
      if (age.photos) { x.save(); x.translate(42, -54); const k = pop("photos"); x.scale(k, k); drawMark(x, "photo", 12, C.ink); if (t % 1.2 < 0.12) { circle(x, 0, 1, 14, C.white); } x.restore(); }
      // the phone app: a phone rides along on a pole, playing the same scene small
      if (age.phone) { const k = pop("phone"); x.save(); x.translate(112, -34); x.rotate(0.1 + Math.sin(t * 5) * 0.03); x.scale(k, k); box(x, -24, -76, 50, 92, 10, C.ink); box(x, -20, -71, 42, 82, 7, C.blue); box(x, -20, -8, 42, 19, 4, "#23c258"); box(x, -7, -69, 16, 4, 2, C.ink); x.save(); x.translate(1, -5); x.scale(0.26, 0.26); cart(x, t, road / 25, CARTS[0], { who: DRIVERS[1], idea: "heart" }); x.restore(); circle(x, 11, -52, 5, C.yellow); x.restore(); x.save(); x.strokeStyle = C.ink; x.lineWidth = 4; x.globalAlpha = k; x.beginPath(); x.moveTo(70, -22); x.lineTo(98, -30); x.stroke(); x.restore(); }

      // the pit crew, in a cloud
      if (stopped) {
        const big = Math.sin(Math.min(1, work * 1.12) * Math.PI) ** 0.5, tint = night > 0.5 ? "#d9d3e6" : C.white;
        for (const p of puffs) circle(x, Math.cos(p.a + t * p.v) * p.d * 1.35 * big, -34 + Math.sin(p.a + t * p.v) * p.d * 0.62 * big, p.s * big, tint);
        for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; x.save(); x.translate(Math.cos(a) * 92 * big, -40 + Math.sin(a) * 50 * big); x.rotate(Math.sin(t * 11 + i) * 0.5); x.scale(0.62 * big, 0.62 * big); dork(x, t, { up: 1, bust: true }); x.restore(); }
        const q = requests.find((n) => n.id === was); if (q) { x.save(); x.translate(0, -36); x.rotate(Math.sin(t * 16) * 0.2); x.scale(big, big); circle(x, 0, 0, 27, C.ink); drawMark(x, q.mark, 15, q.color); x.restore(); }
      }
      x.restore();
      if (work > 0.72 && was) { paper.burst(cx * s, (ground - 80) * s, 34, h * 0.65); was = null; }
      x.restore();
      paper.draw(x, dt, h * 0.011, h * 0.9);

      // riders so far, and what just changed
      const f = wide ? h * 0.15 : w * 0.15, ink = night > 0.5 ? C.white : C.ink, lx = wide ? w * 0.035 : w * 0.06;
      text(x, Math.round(fans).toLocaleString("en-US"), lx, f * 0.85, f, ink, "left"); text(x, "friends using your app", lx, f * 1.62, f * 0.37, ink, "left");
      const last = requests.find((q) => q.id === st.has[st.has.length - 1]);
      if (last && !stopped && t - clock < WORK + 2.6 && t - clock > WORK - 0.1) { const k = spring(clamp((t - clock - WORK + 0.1) * 3)) * (1 - ease((t - clock - WORK - 2.2) / 0.4)); x.save(); x.translate(wide ? w * 0.46 : w * 0.5, wide ? h * 0.16 : h * 0.31); x.scale(k, k); x.rotate(-0.03); const z2 = wide ? h * 0.075 : w * 0.068; x.font = `800 ${z2}px "Outfit Variable", Outfit, sans-serif`; const lw = x.measureText(last.result).width + z2 * 1.4; box(x, -lw / 2, -z2 * 0.95, lw, z2 * 1.9, z2 * 0.6, last.color); text(x, last.result, 0, z2 * 0.05, z2, C.ink); x.restore(); }
    };
  }, []);

  return (
    <div ref={shell}>
      <div className="flex flex-wrap gap-2.5" role="group" aria-label="Requests for Dork">
        {requests.map((q) => {
          const on = has.includes(q.id);
          return (
            <button
              key={q.id}
              type="button"
              aria-pressed={on}
              disabled={busy !== null && busy !== q.id}
              onClick={() => { setHands(true); ask(q.id); }}
              className={cn(
                "inline-flex min-h-[48px] items-center rounded-full border-[3px] px-5 text-left font-mono text-base font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-yellow sm:text-lg",
                on || busy === q.id ? "border-white bg-white text-soap-ink" : "border-white/60 text-white hover:border-white hover:bg-white hover:text-soap-ink",
              )}
            >
              {q.ask}
            </button>
          );
        })}
      </div>
      <Scene
        start={start}
        still={3}
        label="A derby cart pulls into the pit. For each request, a crew of small robots works on the cart inside a cloud of dust, and the cart rolls out with something new: friends who chat, a camera, a shower of Bitcoin tips, a night sky, and a phone version of the app. The number of friends using the app climbs."
        className="mt-7 h-[400px] overflow-hidden rounded-[2rem] sm:h-[min(560px,64svh)] sm:min-h-[430px]"
      />
    </div>
  );
}
