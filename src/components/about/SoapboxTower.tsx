import { useEffect, useMemo, useRef, useState } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { TextLink } from "@/components/site";
import { cn } from "@/lib/utils";
import { bunting, crate, FOLKS, lamp, person, say, tree } from "./square";

interface Milestone {
  year: string;
  when: string;
  title: string;
  body: string;
  link?: { to: string; label: string };
  /** Paint and edge colors of the box. */
  paint: string;
  edge: string;
  /** The balloon that comes along: a logo, or a letter. */
  icon: string;
  bg: string;
}

/* Dates come from our own posts, the media kit, and the products' first public releases. */
const milestones: Milestone[] = [
  { year: "2019", when: "August 2019", title: "Spinster opens", body: "M. K. Fain founds Spinster, a social network for women. The code behind Spinster grows into Soapbox.", link: { to: "https://spinster.xyz/", label: "Visit Spinster" }, paint: "#ff7bb2", edge: "#c22e70", icon: "/assets/logos/spinster-logo.png", bg: C.white },
  { year: "2020", when: "June 2020", title: "Soapbox 1.0", body: "Alex Gleason releases software that gives any community a social network with its own name, logo, and colors.", link: { to: "/blog/announcing-soapbox-fe-v1.0", label: "Read the 2020 announcement" }, paint: "#d98838", edge: "#a85c1e", icon: "/assets/network/soapbox.svg", bg: "#0668c4" },
  { year: "2022", when: "February 2022", title: "Truth Social launches", body: "Truth Social goes live on Soapbox technology, and shows that the software can carry a very large network.", link: { to: "/blog/releasing-soapbox-3.0", label: "Read about Soapbox 3.0" }, paint: C.yellow, edge: "#c79400", icon: "T", bg: C.yellow },
  { year: "2023", when: "February 2023", title: "The Mostr Bridge", body: "Mostr lets people on Mastodon and Nostr follow and answer each other. More than 64,000 accounts are connected today.", link: { to: "/blog/mostr-fediverse-nostr-bridge", label: "Read why we built Mostr" }, paint: C.cyan, edge: "#0b8f9b", icon: "/assets/toolbox/mostr-icon.svg", bg: C.ink },
  { year: "2023", when: "July 2023", title: "Our first grant", body: "OpenSats funds our work. Alex leaves his job as head of engineering at Truth Social to build Soapbox full time.", link: { to: "/blog/soapbox-awarded-grant", label: "Read the grant announcement" }, paint: "#ffa24d", edge: "#bf5c0a", icon: "$", bg: C.amber },
  { year: "2024", when: "June 2024", title: "Ditto launches", body: "Ditto starts as a community server. In March 2026 we rebuild Ditto from scratch, with themes, games, and virtual pets.", link: { to: "/ditto", label: "Meet Ditto" }, paint: "#a386ee", edge: "#4c28a8", icon: "/assets/network/ditto.svg", bg: C.violet },
  { year: "2025", when: "July 2025", title: "Shakespeare launches", body: "Describe an app, and Shakespeare builds one in your browser. We take workshops to Brazil, the UK, and Taiwan.", link: { to: "/shakespeare", label: "Meet Shakespeare" }, paint: "#e67cf5", edge: "#8f14a3", icon: "/assets/logos/shakespeare-logo.png", bg: "#d227ec" },
  { year: "2026", when: "June 2026", title: "Agora launches in Oslo", body: "We build Agora with the World Liberty Congress and launch at the Oslo Freedom Forum. Donors send Bitcoin straight to activists.", link: { to: "/agora", label: "Meet Agora" }, paint: "#ff8259", edge: "#a82f08", icon: "/assets/network/agora.svg", bg: "#ed4c18" },
  { year: "2026", when: "July 2026", title: "Armada opens", body: "Six weeks after the first line of code, Armada gives groups encrypted chat, voice, and video that no company can shut down.", link: { to: "/armada", label: "Meet Armada" }, paint: "#ff7bb2", edge: "#c22e70", icon: "/assets/network/armada.svg", bg: C.pink },
  { year: "2026", when: "November 2026", title: "DinOS is announced", body: "We announce a free operating system with AI at the center. The early preview is out now, and version 1 comes in 2027.", link: { to: "/din", label: "Meet DinOS" }, paint: C.green, edge: "#12913d", icon: "/assets/network/din.svg", bg: C.green },
];

const TOP = milestones.length;
const HOLD = 3.6;

interface Shared { target: number; auto: boolean; onStep: (i: number) => void }

function tower(shared: { current: Shared }, from: number) {
  return () => {
    const pics = milestones.map((m) => { if (!m.icon.startsWith("/")) return null; const i = new Image(); i.src = m.icon; return i; });
    const paper = confetti(23), born: number[] = milestones.map(() => -9), gone: Array<{ i: number; at: number; y: number }> = [];
    let level = from, moved = 0, feet = from, eye = from, party = false, cheer = -9;

    return ({ x, w, h, t, dt }: Frame) => {
      const wide = w > h * 1.05, s = wide ? Math.min(h * 0.0105, w * 0.0062) : Math.min(h * 0.0098, w * 0.0125), cx = w * (wide ? 0.745 : 0.5), H = s * 15.5, W = s * 25;
      const goal = shared.current.target;
      if (shared.current.auto && level === goal && t - moved > (level === TOP ? HOLD * 2.4 : HOLD)) shared.current.onStep(level === TOP ? 1 : level + 1);
      if (level < goal && t - moved > 0.42) { born[level] = t; level++; moved = t; }
      else if (level > goal && t - moved > 0.09) { level--; gone.push({ i: level, at: t, y: level }); moved = t; party = false; }
      feet += (level - feet) * Math.min(1, dt * 11);
      eye += (level - eye) * Math.min(1, dt * 4);
      const base = h * (wide ? 0.87 : 0.9), lift = Math.max(0, eye - (wide ? 2.3 : 1.6)) * H, Y = (n: number) => base - n * H + lift;

      x.fillStyle = C.blue; x.fillRect(0, 0, w, h);
      // clouds at every height, pale behind the words
      const puff = (px: number, py: number, k: number, fill: string) => { for (const [a, b, r] of [[-1.3, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, px + a * k, py + b * k, r * k, fill); x.fillStyle = fill; x.beginPath(); x.roundRect(px - 2.1 * k, py + 0.2 * k, 4.2 * k, 0.85 * k, 0.42 * k); x.fill(); };
      for (let i = 0; i < 26; i++) {
        const q = (i * 0.618 + t * 0.004 * (1 + (i % 3))) % 1.2 - 0.1, n = 2.9 + i * 0.42, py = Y(n);
        if (py < -s * 12 || py > h + s * 12) continue;
        const px = q * w, quiet = wide ? px < w * 0.52 : true;
        puff(px, py, s * (3.4 + (i % 4) * 1.2), quiet ? "#2a9bf3" : "#d9eeff");
      }

      // the sun waits at the very top
      const sunX = cx + (wide ? w * 0.145 : w * 0.29), sunY = Y(TOP + 2.35) + (wide ? 0 : s * 7), R = s * (wide ? 15 : 10);
      if (sunY > -R * 2) {
        x.save(); x.translate(sunX, sunY); x.rotate(t * 0.14); x.fillStyle = C.yellow; for (let i = 0; i < 14; i++) { x.rotate(Math.PI / 7); x.beginPath(); x.moveTo(R * 1.15, -R * 0.13); x.lineTo(R * (1.42 + Math.sin(t * 2 + i) * 0.05), 0); x.lineTo(R * 1.15, R * 0.13); x.fill(); } x.restore();
        circle(x, sunX, sunY, R, C.yellow);
        for (const e of [-1, 1]) { circle(x, sunX + e * R * 0.32 - R * 0.08, sunY - R * 0.12, R * 0.1, C.ink); circle(x, sunX + e * R * 0.58 - R * 0.08, sunY + R * 0.18, R * 0.14, C.amber); }
        x.fillStyle = C.ink; x.beginPath(); x.arc(sunX - R * 0.08, sunY + R * 0.12, R * (level === TOP ? 0.34 : 0.24), 0, Math.PI); x.fill();
      }
      // the square, far below by the end
      if (Y(0) < h + s * 45) {
        const gy = Y(0);
        for (let i = 0; i < (wide ? 12 : 6); i++) tree(x, ((i + 0.4) / (wide ? 12 : 6)) * w, gy - s * 1, s * (0.95 + ((i * 5) % 4) * 0.07), Math.sin(t + i) * s * 0.2, i % 2 ? C.lime : "#8fcc37", "#5fae2c");
        lamp(x, cx - s * 40, gy, s * 0.9); lamp(x, cx + s * 40, gy, s * 0.9); bunting(x, [cx - s * 40, gy - s * 35], [cx + s * 40, gy - s * 35], s * 6, s * 3.6, t, [C.pink, C.white, C.yellow, C.cyan]);
        x.fillStyle = "#ffb61a"; x.fillRect(0, gy - s * 1.2, w, h - gy + s * 90);
        const fans = wide ? [[-21, 4], [22, 2], [31, 7], [40, 12]] : [[-22, 1], [-14.5, 4], [15, 10], [23, 7]];
        fans.forEach(([fx, who], i) => person(x, cx + fx * s, gy + s * (2 + (i % 2) * 2), s * 0.8, FOLKS[who], { up: level > 0 && t - moved < 1.3 ? 0.8 + Math.sin(t * 9 + i) * 0.2 : 0.1, mood: level > 0 && t - moved < 1.3 ? "cheer" : "smile", look: fx < 0 ? 0.8 : -0.8, lean: fx < 0 ? 0.04 : -0.04 }));
      }

      // a balloon for each milestone, tied to its box
      const balloon = (i: number, n: number, k: number) => {
        const m = milestones[i], side = i % 2 ? 1 : -1, bx = cx + side * (W * 0.5 + s * (wide ? 15 : 11)) + Math.sin(t * 0.9 + i * 2) * s * 1.4, by = Y(n + 1.35) + Math.cos(t * 0.8 + i) * s, r = s * (wide ? 8 : 6.4) * k;
        if (by < -r * 3 || by > h + r * 3 || k <= 0) return;
        x.strokeStyle = C.white; x.lineWidth = s * 0.45; x.beginPath(); x.moveTo(bx, by + r * 1.1); x.quadraticCurveTo(bx - side * s * 2, by + r * 1.9, cx + side * W * 0.5, Y(n + 0.5)); x.stroke();
        x.fillStyle = C.white; x.beginPath(); x.moveTo(bx, by + r * 0.95); x.lineTo(bx + r * 0.2, by + r * 1.35); x.lineTo(bx - r * 0.2, by + r * 1.35); x.fill();
        circle(x, bx, by, r * 1.12, C.white); circle(x, bx, by, r, m.bg);
        const pic = pics[i];
        if (pic?.complete && pic.naturalWidth) { const z = r * (/din\.svg|armada|spinster/.test(m.icon) ? 2 : 1.25), a = pic.naturalWidth / pic.naturalHeight; x.save(); x.beginPath(); x.arc(bx, by, r, 0, 7); x.clip(); x.drawImage(pic, bx - (z * Math.min(1, a)) / 2, by - (z / Math.max(1, a)) / 2, z * Math.min(1, a), z / Math.max(1, a)); x.restore(); }
        else if (!m.icon.startsWith("/")) text(x, m.icon, bx, by + r * 0.05, r * (m.icon.length > 1 ? 0.85 : 1.2), C.ink);
      };
      // the boxes
      const lean = (n: number) => Math.sin(n * 2.3) * s * 1.7;
      const drawBox = (i: number, px: number, py: number, turn: number) => {
        const m = milestones[i]; x.save(); x.translate(px, py); x.rotate(turn);
        crate(x, 0, H * 0.5, W, H * 0.985, { paint: m.paint, edge: m.edge, logo: false });
        text(x, m.year, 0, s * 0.4, s * 7.4, C.ink); x.restore();
      };
      const wobble = Math.sin(t * 1.3) * 0.0035;
      for (let i = 0; i < level; i++) {
        const k = ease(clamp((t - born[i]) / 0.36)), y = Y(i + 0.5);
        if (y > h + H * 2) continue;
        const from0 = (i % 2 ? -1 : 1) * w * 0.5, px = cx + lean(i) * k + from0 * (1 - k) + wobble * i * i * s * 9;
        balloon(i, i, spring(clamp((t - born[i] - 0.3) * 2.4)));
        drawBox(i, px, y - Math.sin(k * Math.PI) * s * 6, (1 - k) * (i % 2 ? -1.6 : 1.6));
      }
      for (let i = gone.length; i--; ) { const g = gone[i], a = t - g.at; if (a > 1.2) { gone.splice(i, 1); continue; } drawBox(g.i, cx + (g.i % 2 ? 1 : -1) * a * w * 0.5, Y(g.y + 0.5) + a * a * h * 0.9 - a * h * 0.3, a * 6); }

      // the speaker, always on top
      if (t - moved < dt * 1.5 && level > 0) cheer = t;
      const jump = clamp((t - moved) / 0.45), air = level > 0 && t > 0.1 ? Math.sin(jump * Math.PI) * s * 9 : 0, sx = cx + lean(Math.max(0, level - 1)) + wobble * level * level * s * 9, sy = Y(feet) - air, glad = t - cheer < 1.5 || level === TOP, wave = Math.sin(t * (glad ? 10 : 3));
      person(x, sx, sy, s * 1.05, FOLKS[0], { l: glad ? [-7.6, -23 - wave * 2] : [-7.8, -16.6 + wave * 1.4], r: glad ? [7.6, -23 + wave * 2] : [7.4, -18.6 - wave], mood: glad ? "cheer" : Math.sin(t * 9) > 0 ? "talk" : "smile", look: wide ? Math.sin(t * 0.9) * 0.8 : 0 });
      if (level === TOP && t - moved > 0.7) {
        if (!party) { party = true; for (let i = 0; i < 6; i++) paper.burst(cx + (i - 2.5) * s * 16, Y(TOP + 1), 24, h * 0.62); }
        say(x, "Who's next?", sx, sy - s * 30, Math.max(s * 4.6, 18 * (x.canvas.width / Math.max(1, x.canvas.clientWidth))), { fill: C.white, grow: spring(clamp((t - moved - 0.9) * 4)), hi: sunX - R * 0.95, lo: 4 });
      }
      paper.draw(x, dt, s * 1.1, h * 0.7);
    };
  };
}

/** Soapbox's history as a stack of soapboxes. The stack builds itself until the reader picks a year. */
export function SoapboxTower({ heading }: { heading: React.ReactNode }) {
  const [step, setStep] = useState(1);
  const calm = useMemo(() => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, []);
  const shared = useRef<Shared>({ target: 1, auto: true, onStep: () => {} });
  useEffect(() => {
    shared.current.onStep = (i) => { shared.current.target = i; setStep(i); };
  }, []);
  const [moving] = useState(() => tower(shared, 0));
  // Without motion there is no clock, so each choice draws a finished picture.
  const start = useMemo(() => (calm ? tower({ current: { target: step, auto: false, onStep: () => {} } }, step) : moving), [calm, step, moving]);
  const pick = (i: number) => { shared.current.auto = false; shared.current.target = i; setStep(i); };
  const m = milestones[step - 1];

  return (
    <section className="relative overflow-hidden bg-soap-blue text-white lg:h-[max(780px,min(94svh,960px))]">
      <Scene
        start={start}
        still={2}
        label="A speaker stands on a stack of painted soapboxes in a public square. Each year adds another box, with a balloon for each project, until the stack rises past the clouds and reaches a smiling sun."
        className="hidden lg:absolute lg:inset-0 lg:block lg:h-full"
      />
      <div className="relative px-5 pt-20 sm:px-8 sm:pt-28 lg:pointer-events-none lg:pb-20">
        <div className="mx-auto max-w-7xl lg:[&>*]:max-w-[34rem] xl:[&>*]:max-w-[38rem]">
          {heading}
          <div className="mt-10 rounded-[2rem] bg-white p-6 text-soap-ink sm:p-8 lg:pointer-events-auto" aria-live="polite">
            <p className="font-display text-xl font-bold">{m.when}</p>
            <h3 className="mt-1 font-display text-3xl font-extrabold leading-tight sm:text-4xl">{m.title}</h3>
            <p className="mt-3 min-h-[7.6rem] text-lg leading-relaxed sm:min-h-[5.7rem]">{m.body}</p>
            {m.link && <TextLink to={m.link.to} className="mt-3 inline-block text-lg">{m.link.label}</TextLink>}
          </div>
          <div className="mt-5 grid grid-cols-5 gap-2 lg:pointer-events-auto" role="group" aria-label="Milestones">
            {milestones.map((o, i) => (
              <button
                key={o.title}
                type="button"
                onClick={() => pick(i + 1)}
                aria-pressed={step === i + 1}
                aria-label={`${o.when}: ${o.title}`}
                className={cn(
                  "min-h-12 rounded-full border-[3px] font-display text-lg font-extrabold tabular-nums text-soap-ink outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-yellow",
                  step === i + 1 ? "border-soap-yellow bg-soap-yellow" : "border-white bg-white hover:border-soap-yellow hover:bg-soap-yellow",
                )}
              >
                {o.year}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Scene start={start} still={2} label="The same stack of soapboxes, rising from the square to the sun." className="mt-6 h-[500px] lg:hidden" />
    </section>
  );
}
