import { useMemo, useRef, useState } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { Pill } from "@/components/site";
import { cn } from "@/lib/utils";
import { bunting, crate, FOLKS, GRAIN, LIGHT_WOOD, mark, person, say, tree, WOOD } from "@/components/about/square";

/* Each choice sets the clock on the tower, and a neighbor shows what that much time can do. */

interface Option { name: string; /** Hours the hour hand travels. */ hours: number; title: string; body: string; links: Array<{ to: string; label: string }> }

const options: Option[] = [
  { name: "Five minutes", hours: 5 / 60, title: "Say hello on Ditto", body: "Make an account, follow Team Soapbox, and share a post with a friend who's tired of the big apps. Signing up takes no email and no phone number.", links: [{ to: "https://ditto.pub", label: "Join Ditto" }, { to: "https://ditto.pub/@soapbox.pub", label: "Follow Team Soapbox" }] },
  { name: "One hour", hours: 1, title: "Find a bug before anybody else", body: "Start a community on Armada, invite somebody, and press every button. When one misbehaves, write down what you did and what happened.", links: [{ to: "https://armada.buzz/downloads", label: "Get Armada" }, { to: "https://gitworkshop.dev/soapbox.pub/armada/issues", label: "Report what you found" }] },
  { name: "One weekend", hours: 9, title: "Launch an app of your own", body: "Describe your idea to Shakespeare, publish your app, and add the finished thing to our showcase, where other people can find it.", links: [{ to: "https://shakespeare.diy", label: "Open Shakespeare" }, { to: "/showcase", label: "Submit to the showcase" }] },
  { name: "Every month", hours: 14, title: "Teach your town to build apps", body: "Host a one-hour workshop at a library, a school, or a meetup. Our guide covers the schedule, the setup, and gift cards with AI credits for your guests.", links: [{ to: "/blog/shakespeare-workshop-guide", label: "Read the workshop guide" }] },
  { name: "Full time", hours: 20, title: "Join the team", body: "We're hiring developers, a designer, and a marketing consultant. Every job is remote.", links: [{ to: "#open-positions", label: "See open positions" }] },
];

function clock(shared: { current: number }) {
  return () => {
    const paper = confetti(88);
    let shown = shared.current, since = 0, hand = 9 + options[shared.current].hours, burst = false;
    return ({ x, w, h, t, dt }: Frame) => {
      if (shared.current !== shown) { shown = shared.current; since = 0; burst = false; }
      since += dt;
      const goal = 9 + options[shown].hours;
      hand += (goal - hand) * Math.min(1, dt * 3.2);
      const px = x.canvas.width / Math.max(1, x.canvas.clientWidth), s = Math.min(h * 0.0098, w * 0.0118), ground = h * 0.89, tower = w * 0.27, word = Math.max(16 * px, s * 4.4);
      x.clearRect(0, 0, w, h);

      // the square
      for (let i = 0; i < 6; i++) tree(x, ((i + 0.55) / 6) * w, ground - s * 2, s * (1.05 + ((i * 5) % 4) * 0.12), Math.sin(t + i) * s * 0.25, "#4fb04a", "#2f8d3c");
      x.fillStyle = "#ffcf3a"; x.beginPath(); x.roundRect(-s * 4, ground - s * 3.4, w + s * 8, h, 0); x.fill();
      bunting(x, [tower + s * 13, ground - s * 52], [w + s * 5, ground - s * 60], s * 9, s * 4, t, [C.pink, C.white, C.yellow, C.ink]);

      // the clock tower
      const tw = s * 26, tall = s * 78, top = ground - tall;
      box(x, tower - tw * 0.6, ground - s * 6, tw * 1.2, s * 7, s, "#c3385f");
      box(x, tower - tw / 2, top + s * 12, tw, tall - s * 12, s, "#ff5f7f");
      for (let i = 0; i < 5; i++) for (const e of [-1, 1]) if ((i + (e > 0 ? 1 : 0)) % 2) box(x, tower + e * tw * 0.3 - s * 2.6, ground - s * (14 + i * 7), s * 5.2, s * 2.2, s * 0.6, "#ff8aa1");
      x.fillStyle = C.ink; x.beginPath(); x.moveTo(tower - tw * 0.64, top + s * 12.6); x.lineTo(tower, top - s * 8); x.lineTo(tower + tw * 0.64, top + s * 12.6); x.fill(); circle(x, tower, top - s * 8, s * 1.8, C.yellow);
      x.fillStyle = "#c3385f"; x.beginPath(); x.roundRect(tower - s * 4.4, ground - s * 17, s * 8.8, s * 17, [s * 4.4, s * 4.4, 0, 0]); x.fill();
      const cy = top + s * 27, R = s * 15.4;
      circle(x, tower, cy, R, C.ink); circle(x, tower, cy, R * 0.9, C.white);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; circle(x, tower + Math.sin(a) * R * 0.75, cy - Math.cos(a) * R * 0.75, R * (i % 3 ? 0.035 : 0.07), C.ink); }
      // a slice for the time the reader has, up to half a day
      const from = (9 / 12) * Math.PI * 2 - Math.PI / 2, gone = hand - 9, minutes = gone < 1.05;
      x.fillStyle = C.pink; x.beginPath(); x.moveTo(tower, cy);
      if (minutes) x.arc(tower, cy, R * 0.62, -Math.PI / 2, -Math.PI / 2 + Math.min(gone, 0.9999) * Math.PI * 2); else x.arc(tower, cy, R * 0.62, from, from + Math.min(gone / 12, 0.9999) * Math.PI * 2);
      x.fill();
      const pointer = (a: number, len: number, wide: number) => { x.strokeStyle = C.ink; x.lineCap = "round"; x.lineWidth = R * wide; x.beginPath(); x.moveTo(tower, cy); x.lineTo(tower + Math.sin(a) * R * len, cy - Math.cos(a) * R * len); x.stroke(); };
      pointer((hand / 12) * Math.PI * 2, 0.44, 0.11); pointer(hand * Math.PI * 2, 0.68, 0.075);
      circle(x, tower, cy, R * 0.1, C.ink);
      for (const e of [-1, 1]) { circle(x, tower + e * R * 0.26, cy + R * 0.3, R * 0.05, C.ink); }
      x.strokeStyle = C.ink; x.lineWidth = R * 0.045; x.beginPath(); x.arc(tower, cy + R * 0.34, R * 0.16, 0.2, Math.PI - 0.2); x.stroke();

      // what a neighbor does with it
      const a = since, cx = w * 0.68, z = s * 1.08, on = spring(clamp(a * 2.4)), win = (at: number) => { if (a > at && !burst) { burst = true; for (let i = 0; i < 4; i++) paper.burst(cx + (i - 1.5) * s * 13, ground - s * 34, 20, h * 0.6); } };
      if (shown === 0) {
        const joined = clamp((a - 1.5) * 2);
        person(x, cx - s * 9, ground, z, FOLKS[10], { r: [6.8, -14 + Math.sin(t * 9) * 0.5], mood: a > 1.5 ? "cheer" : "smile", look: 0.6 });
        const k = FOLKS[10].size!; x.save(); x.translate(cx - s * 9 + z * k * 7.4, ground - z * k * 16.4); x.rotate(0.14); box(x, -s * 2.2, -s * 4, s * 4.4, s * 7.6, s * 0.9, C.ink); box(x, -s * 1.7, -s * 3.4, s * 3.4, s * 6.2, s * 0.5, C.violet); x.restore();
        const friends = [[13, 2], [24, 7]] as const;
        friends.forEach(([o, who], i) => { const q = ease(clamp((a - 1.7 - i * 0.7) / 0.8)); if (q > 0) person(x, cx + s * o + (1 - q) * w * 0.4, ground + s * (i ? -1 : 1.4) - (q >= 1 ? Math.abs(Math.sin(t * 6 + i)) * s * 2 : 0), z, FOLKS[who], q < 1 ? { step: t * 13, flip: true, mood: "smile" } : { up: 0.8 + Math.sin(t * 9 + i) * 0.2, mood: "cheer", look: -0.6 }); });
        if (a > 0.5) say(x, "Hello!", cx - s * 9, ground - s * 25, word * 1.25, { fill: C.white, grow: spring(clamp((a - 0.5) * 4)), hi: w - 4 });
        for (let i = 0; i < 5; i++) { const q = (t * 0.35 + i * 0.2) % 1; if (joined > 0) { x.globalAlpha = Math.sin(q * Math.PI); say(x, "@heart", cx + s * (4 + Math.sin(i * 5 + t) * 14), ground - s * (32 + q * 34), s * 2.7, { fill: [C.pink, C.white, C.yellow][i % 3] }); x.globalAlpha = 1; } }
        win(3.2);
      } else if (shown === 1) {
        // a giant phone and a small bug
        const pw = s * 27, ph = s * 47, pl = cx - pw * 0.28, pt = ground - ph * on, found = a > 2.7;
        box(x, pl, pt, pw, ph, s * 4, C.ink); box(x, pl + s * 1.8, pt + s * 2.4, pw - s * 3.6, ph - s * 4.8, s * 2.6, C.white);
        for (let i = 0; i < 4; i++) { const y = pt + s * (7 + i * 9.4); circle(x, pl + s * 6, y + s * 2, s * 2.2, [C.pink, C.cyan, C.yellow, C.lime][i]); box(x, pl + s * 10, y, s * (11 + (i % 2) * 2), s * 4.4, s * 2, C.pink); }
        const crawl = found ? 0.62 : 0.2 + a * 0.16, bx = pl + pw * (0.3 + crawl * 0.5), by = pt + ph * (0.24 + crawl * 0.5), leg = found ? 0 : Math.sin(t * 26);
        const gx = found ? bx : bx - s * 10 + Math.sin(a * 3) * s * 4, gy = found ? by : by + Math.cos(a * 2.4) * s * 4, r = s * 8.4;
        const beetle = (k: number) => { x.save(); x.translate(bx, by); x.rotate(0.7); x.scale(k, k); x.strokeStyle = C.ink; x.lineWidth = s * 0.45; for (const e of [-1, 1]) for (const l of [-1, 0, 1]) { x.beginPath(); x.moveTo(l * s, 0); x.lineTo(l * s * 1.5 + leg * l * s * 0.3, e * s * 3); x.stroke(); } x.fillStyle = C.green; x.beginPath(); x.ellipse(0, 0, s * 2.8, s * 2, 0, 0, 7); x.fill(); circle(x, s * 2.8, 0, s * 1.3, C.ink); circle(x, s * 3.4, -s * 0.5, s * 0.4, C.white); circle(x, s * 3.4, s * 0.5, s * 0.4, C.white); x.strokeStyle = C.ink; x.beginPath(); x.moveTo(-s * 2.6, 0); x.lineTo(s * 2, 0); x.stroke(); x.restore(); };
        beetle(1);
        x.save(); x.beginPath(); x.arc(gx, gy, r * 0.84, 0, 7); x.clip(); circle(x, gx, gy, r, "#dff8ff"); beetle(1.9); x.restore();
        x.strokeStyle = C.ink; x.lineWidth = s * 1.7; x.beginPath(); x.arc(gx, gy, r, 0, 7); x.stroke();
        const mx = pl - s * 9, hx = gx - r * 0.76, hy = gy + r * 0.76, ex = mx + z * 6.5, ey = ground - z * 15; x.lineCap = "round"; x.lineWidth = s * 2; x.beginPath(); x.moveTo(hx, hy); x.lineTo(ex, ey); x.stroke();
        person(x, mx, ground + s, z, FOLKS[12], { r: [6.5, -15], l: found ? [-7, -22] : undefined, mood: found ? "cheer" : "smile", look: 0.8 });
        if (found) say(x, "Got one!", mx - s * 5, ground - s * 32, word * 1.2, { fill: C.white, grow: spring(clamp((a - 2.7) * 5)), lo: tower + s * 6, hi: w - 4 });
        win(2.7);
      } else if (shown === 2) {
        // blocks stack into an app, which takes off as a kite
        const done = a > 3, fly = ease(clamp((a - 3.2) / 1.6)), kw = s * 34, kh = s * 25, kx = cx + s * 5 + fly * s * 3 + Math.sin(t * 1.6) * s * 2 * fly, ky = ground - s * 1 - kh / 2 - fly * s * 37 + Math.cos(t * 1.9) * s * 1.6 * fly;
        x.save(); x.translate(kx, ky); x.rotate(Math.sin(t * 1.4) * 0.09 * fly);
        const parts: Array<[number, number, number, number, string]> = [[-kw / 2, -kh / 2, kw, kh, C.white], [-kw / 2, -kh / 2, kw, s * 5, C.ink], [-kw / 2 + s * 2, -kh / 2 + s * 7, s * 14, s * 16, C.pink], [s * 1, -kh / 2 + s * 7, s * 14, s * 7, C.yellow], [s * 1, -kh / 2 + s * 16, s * 14, s * 7, C.violet]];
        parts.forEach(([l, y, pw, ph, c], i) => { const q = clamp((a - 0.2 - i * 0.5) * 2.6); if (q > 0) box(x, l, y - (1 - ease(q)) * s * 60, pw, ph, s * 1.4, c); });
        if (a > 2.5) { for (let i = 0; i < 3; i++) circle(x, -kw / 2 + s * (3 + i * 3), -kh / 2 + s * 2.5, s * 0.9, [C.pink, C.yellow, C.green][i]); say(x, "@heart", -kw / 2 + s * 9, s * 9.6, s * 3.2, { fill: C.white, ink: C.pink, grow: spring(clamp((a - 2.5) * 4)) }); }
        x.restore();
        const px0 = cx - s * 15, hand0: [number, number] = [px0 + z * 5.5, ground - z * 19];
        if (done) { x.strokeStyle = C.ink; x.lineWidth = s * 0.5; x.beginPath(); x.moveTo(...hand0); x.quadraticCurveTo(cx - s * 6, ky + s * 24, kx, ky + kh / 2); x.stroke(); for (let i = 0; i < 4; i++) { const q = (i + 1) / 5, bx = hand0[0] + (kx - hand0[0]) * q, by = hand0[1] + (ky + kh / 2 - hand0[1]) * q + Math.sin(q * Math.PI) * s * 5; x.fillStyle = [C.pink, C.yellow, C.white, C.lime][i]; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx - s * 2.4, by - s * 1.6); x.lineTo(bx - s * 2.4, by + s * 1.6); x.lineTo(bx + s * 2.4, by - s * 1.6); x.lineTo(bx + s * 2.4, by + s * 1.6); x.fill(); } }
        person(x, px0, ground + s, z, FOLKS[6], { r: done ? [5.5, -19] : [7.6, -15 + Math.sin(t * 12) * 3], l: done ? [-6.4, -23] : [-4, -11], mood: done ? "cheer" : "smile", look: 0.8 });
        if (a > 4.4) say(x, "Mine flies!", px0, ground - s * 34, word * 1.2, { fill: C.white, grow: spring(clamp((a - 4.4) * 5)), lo: tower + s * 6, hi: w - 4 });
        win(3.2);
      } else if (shown === 3) {
        // a lesson in the square
        const bw = s * 38, bl = cx - bw * 0.42, bt = ground - s * 47;
        for (const e of [0.12, 0.88]) box(x, bl + bw * e - s, bt + s * 8, s * 2, s * 39, s * 0.6, GRAIN);
        box(x, bl, bt, bw, s * 26 * on, s * 1.6, WOOD); box(x, bl + s * 1.6, bt + s * 1.6, bw - s * 3.2, Math.max(0, s * 22.8 * on), s, "#1f7a4a");
        const wr = clamp((a - 0.6) / 1.4); x.strokeStyle = C.white; x.lineWidth = s * 1.1; x.lineCap = "round"; for (let i = 0; i < 3; i++) { const q = clamp(wr * 3 - i); if (q > 0) { x.beginPath(); x.moveTo(bl + s * 5, bt + s * (6.5 + i * 6)); x.lineTo(bl + s * (5 + (13 - i * 2) * q), bt + s * (6.5 + i * 6)); x.stroke(); } }
        if (wr >= 1) { mark(x, bl + bw * 0.74, bt + s * 12.6, s * 6 * spring(clamp((a - 2) * 3)), C.yellow); }
        person(x, bl - s * 5, ground - s, z, FOLKS[4], { r: [8.4, -20 + Math.sin(t * 5) * 1.4], mood: Math.sin(t * 8) > 0 ? "talk" : "smile", look: 0.8 });
        [[2, 11], [15, 9], [28, 1]].forEach(([o, who], i) => { const q = ease(clamp((a - 0.5 - i * 0.35) / 0.8)), sx = bl + s * (5 + o) + (1 - q) * w * 0.5, glad = a > 2.6; person(x, sx, ground + s * 4 - (glad ? Math.abs(Math.sin(t * 6 + i)) * s * 2 : 0), z * 0.92, FOLKS[who], q < 1 ? { step: t * 13, flip: true } : { r: glad ? [6, -24] : [5, -12], l: glad && i === 1 ? [-6, -24] : [-1, -12], mood: glad ? "cheer" : "smile", look: -0.6 }); if (q >= 1 && !glad) box(x, sx - s * 4, ground - s * 8.5 * (FOLKS[who].size ?? 1), s * 8.4, s * 5, s * 0.8, C.ink); });
        if (a > 2.7) say(x, "We made an app!", bl + bw * 0.6, bt - s * 1, word * 1.12, { fill: C.white, grow: spring(clamp((a - 2.7) * 5)), hi: w - 4 });
        win(2.7);
      } else {
        // the welcome party
        const q = ease(clamp(a / 1.2)), jx = cx - s * 2 - (1 - q) * w * 0.35, high = s * 9, hop = clamp((a - 1.3) / 0.4), y = ground - high * hop - Math.sin(hop * Math.PI) * s * 7, glad = a > 1.7;
        crate(x, cx - s * 2, ground + s, s * 19, high);
        box(x, jx - s * 14 * hop - s * 11 * (1 - hop), ground - s * 7.4, s * 9.5, s * 7.8, s * 1.2, C.violet); x.strokeStyle = C.ink; x.lineWidth = s * 0.9; x.beginPath(); x.arc(jx - s * 14 * hop - s * 11 * (1 - hop) + s * 4.7, ground - s * 7.4, s * 2, Math.PI, 0); x.stroke();
        [[-23, 3], [15, 0], [25.5, 2]].forEach(([o, who], i) => person(x, cx + o * s, ground + s * (i % 2 ? -1 : 2) - (glad ? Math.abs(Math.sin(t * 7 + i)) * s * 3 : 0), z * 0.96, FOLKS[who], glad ? { up: 0.8 + Math.sin(t * 9 + i) * 0.2, mood: "cheer" } : { mood: "smile", look: o < 0 ? 0.7 : -0.7 }));
        person(x, jx, y, z * 1.05, FOLKS[7], glad ? { up: 0.85 + Math.sin(t * 8) * 0.15, mood: "cheer" } : { step: a < 1.2 ? t * 12 : undefined, l: [-6, -9], mood: "smile" });
        if (glad) { const v = spring(clamp((a - 1.7) * 3)); x.save(); x.translate(cx + s * 2, ground - s * 52); x.rotate(-0.03); x.scale(v, v); const f = Math.max(word * 1.2, s * 6); x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`; const bw = x.measureText("Welcome!").width + f * 1.4; box(x, -bw / 2, -f, bw, f * 2, f * 0.5, LIGHT_WOOD); box(x, -bw / 2 + f * 0.16, -f * 0.84, bw - f * 0.32, f * 1.68, f * 0.4, C.white); text(x, "Welcome!", 0, f * 0.05, f, C.ink); x.restore(); }
        win(1.7);
      }
      paper.draw(x, dt, s * 1.2, h * 0.7);
    };
  };
}

export function TownClock() {
  const [pick, setPick] = useState(0);
  const shared = useRef(0);
  const [moving] = useState(() => clock(shared));
  const calm = useMemo(() => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, []);
  const start = useMemo(() => (calm ? clock({ current: pick }) : moving), [calm, pick, moving]);
  const o = options[pick];
  return (
    <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div>
        <div className="flex flex-wrap gap-2.5" role="group" aria-label="How much time do you have?">
          {options.map((v, i) => (
            <button
              key={v.name}
              type="button"
              aria-pressed={pick === i}
              onClick={() => { shared.current = i; setPick(i); }}
              className={cn("min-h-14 rounded-full border-[4px] border-soap-ink px-6 font-display text-lg font-extrabold text-soap-ink outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-yellow sm:text-xl", pick === i ? "bg-soap-yellow" : "bg-white hover:bg-soap-yellow")}
            >
              {v.name}
            </button>
          ))}
        </div>
        <div className="mt-6 rounded-[2rem] bg-white p-7 sm:p-9" aria-live="polite">
          <h3 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">{o.title}</h3>
          <p className="mt-3 text-lg leading-relaxed sm:text-xl">{o.body}</p>
          <div className="mt-6 flex flex-wrap gap-3">{o.links.map((l, i) => <Pill key={l.to} to={l.to} look={i ? "line" : "ink"}>{l.label}</Pill>)}</div>
        </div>
      </div>
      <div className="relative -mb-20 self-end sm:-mb-28">
        <div aria-hidden="true" className="absolute -left-[100vw] -right-[100vw] bottom-0 h-[14.3%] bg-[#ffcf3a]" />
      <Scene
        start={start}
        still={6}
        label={`A clock tower in the square marks ${o.name.toLowerCase()}. Beside the tower, neighbors show one way to spend the time: ${o.title.toLowerCase()}.`}
        className="relative aspect-[4/4.1] sm:aspect-[5/4.4]"
      />
      </div>
    </div>
  );
}
