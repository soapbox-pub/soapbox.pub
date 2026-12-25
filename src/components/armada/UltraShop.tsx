import { useEffect, useRef, useState } from "react";
import { Gem } from "lucide-react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, confetti, text } from "@/components/scene/draw";
import { cn } from "@/lib/utils";
import { CREW, sailor } from "./fleet";

interface Theme { name: string; bg: string; ink: string; accent: string; ultra?: boolean }

const hsl = (v: string) => `hsl(${v})`;
/** Armada's presets, with the colors from its `themes.ts` and `ultra.ts`. */
const themes: Theme[] = [
  { name: "Armada", bg: "260 22% 9%", ink: "42 38% 90%", accent: "330 90% 62%" },
  { name: "Lantern", bg: "205 38% 8%", ink: "38 18% 88%", accent: "38 85% 58%" },
  { name: "Ocean", bg: "202 60% 9%", ink: "190 30% 92%", accent: "190 90% 50%" },
  { name: "Forest", bg: "150 25% 8%", ink: "140 20% 92%", accent: "142 70% 45%" },
  { name: "Ember", bg: "20 30% 8%", ink: "30 25% 92%", accent: "18 90% 55%" },
  { name: "Mint", bg: "160 30% 96%", ink: "165 30% 14%", accent: "165 70% 38%" },
  { name: "Bubblegum", bg: "320 70% 97%", ink: "325 35% 18%", accent: "325 80% 58%" },
  { name: "Vaporwave", bg: "268 45% 12%", ink: "185 80% 88%", accent: "315 95% 65%", ultra: true },
  { name: "Gilded", bg: "30 20% 7%", ink: "45 60% 88%", accent: "43 95% 55%", ultra: true },
  { name: "Abyss", bg: "190 60% 6%", ink: "175 40% 86%", accent: "165 85% 48%", ultra: true },
].map((t) => ({ ...t, bg: hsl(t.bg), ink: hsl(t.ink), accent: hsl(t.accent) }));

const order = [["Armada Ultra, forever", "$0.00"], ["Hidden fees", "None, we checked"], ["Payment method", "Not needed"], ["Total", "$0.00"]];

/** A sailor's portrait. Ultra adds a frame, a crown, and paper in the air. */
function portrait(ultra: { current: boolean }) {
  return () => {
    const paper = confetti(8);
    let was = false, since = 9;
    return ({ x, w, h, t, dt }: Frame) => {
      x.clearRect(0, 0, w, h);
      const on = ultra.current, r = Math.min(w, h) * 0.345, cx = w / 2, cy = h * 0.55;
      since += dt;
      if (on && !was) { since = 0; for (let i = 0; i < 4; i++) paper.burst(cx + (i - 1.5) * r * 0.5, cy - r * 0.4, 26, r * 3.4); }
      was = on;
      if (on) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + t * 0.9, d = r * (1.25 + Math.sin(t * 4 + i * 1.6) * 0.05); circle(x, cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.13, [C.yellow, C.cyan, C.pink, C.lime][i % 4]); }
      circle(x, cx, cy, r * 1.1, on ? C.yellow : C.white);
      x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.fillStyle = C.blue; x.fillRect(cx - r, cy - r, r * 2, r * 2);
      const hop = on ? Math.abs(Math.sin(t * 6)) * r * 0.1 : 0;
      sailor(x, cx, cy + r * 1.28 - hop, r * 0.105, { ...CREW[1], hat: on ? "crown" : "long", trim: C.yellow }, { left: on ? 0.95 : 0, right: on ? 0.95 : 0.2 + Math.max(0, Math.sin(t * 2.4)) * 0.4, mood: on ? "cheer" : "smile", lean: Math.sin(t * 2) * 0.04 });
      x.restore();
      if (on) { const z = Math.min(1, since * 5), f = r * 0.34; x.save(); x.translate(cx, cy + r * 1.08); x.rotate(-0.05); x.scale(z, z); box(x, -f * 2, -f * 0.85, f * 4, f * 1.7, f * 0.5, C.violet); text(x, "ULTRA", 0, f * 0.04, f, C.white); x.restore(); }
      paper.draw(x, dt, r * 0.06, h * 1.1);
    };
  };
}

/** One face from the eight-emoji pack. */
function PackEmoji({ index, className }: { index: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block [image-rendering:pixelated]", className)}
      style={{ backgroundImage: "url(/assets/armada/emoji-pack.webp)", backgroundSize: "800% 100%", backgroundPosition: `${(index / 7) * 100}% 0` }}
    />
  );
}

/** Armada's $0.00 checkout, a live theme picker, and reactions to press. */
export function UltraShop() {
  const [step, setStep] = useState<"order" | "paying" | "ultra">("order");
  const [theme, setTheme] = useState(0);
  const [counts, setCounts] = useState([4, 2, 7, 1, 0, 3, 0, 5]);
  const [mine, setMine] = useState<boolean[]>(() => Array(8).fill(false));
  const ultra = useRef(false);
  const [draw] = useState(() => portrait(ultra));
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const t = themes[theme], on = step === "ultra";

  const pay = () => {
    if (step === "paying") return;
    if (on) {
      ultra.current = false;
      setStep("order");
      if (t.ultra) setTheme(0);
      return;
    }
    setStep("paying");
    timer.current = window.setTimeout(() => {
      ultra.current = true;
      setStep("ultra");
      setTheme(7);
    }, 1100);
  };
  const react = (i: number) => {
    setCounts((c) => c.map((n, q) => (q === i ? n + (mine[i] ? -1 : 1) : n)));
    setMine((m) => m.map((v, q) => (q === i ? !v : v)));
  };

  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <style>{"@keyframes armada-ultra{0%,100%{color:#ff4f98}25%{color:#ff8a1f}50%{color:#19b9a4}75%{color:#8f6bf0}}.armada-ultra-letter{color:#ff4f98}@media (prefers-reduced-motion:no-preference){.armada-ultra-letter{animation:armada-ultra 1.8s steps(1) infinite}}"}</style>
      <div className="flex flex-col rounded-[2rem] bg-white p-6 sm:p-9">
        <h3 className="flex items-center gap-3 font-display text-3xl font-extrabold"><Gem className="h-8 w-8" strokeWidth={2.25} aria-hidden="true" /> {on ? "You're Ultra" : "Your order"}</h3>
        <dl className="mt-5 text-lg">
          {order.map(([name, value], i) => (
            <div key={name} className={cn("flex items-baseline justify-between gap-4 py-3", i > 0 && "border-t-[3px] border-soap-mist", i === order.length - 1 && "border-soap-ink font-display text-2xl font-extrabold")}>
              <dt>{name}</dt>
              <dd className="text-right font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={pay}
          className={cn("mt-6 flex min-h-[64px] w-full items-center justify-center rounded-full border-[3px] px-6 font-display text-xl font-extrabold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-blue sm:text-2xl", on ? "border-soap-ink bg-white hover:bg-soap-mist" : "border-soap-ink bg-soap-ink text-white hover:border-soap-yellow hover:bg-soap-yellow hover:text-soap-ink")}
        >
          {step === "order" ? "Pay $0.00" : step === "paying" ? "Processing $0.00..." : "Cancel for a full refund"}
        </button>
        <p className="mt-5 text-lg leading-relaxed">
          Ultra adds a badge, an avatar frame, a colorful name, profile effects, and three extra themes. You can also send Ultra to a friend as a gift.
        </p>
      </div>

      <div className="flex min-w-0 flex-col rounded-[2rem] p-5 transition-colors duration-500 sm:p-8" style={{ backgroundColor: t.bg, color: t.ink }}>
        <div className="grid flex-1 items-center gap-x-6 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]">
          <Scene key={String(on)} start={draw} still={1} label={on ? "A sailor in a crown cheers inside an Ultra avatar frame" : "A sailor's profile picture"} className="aspect-[5/4] sm:aspect-square" />
          <div className="min-w-0">
            <p className="font-display text-3xl font-extrabold" style={{ color: t.accent }}>
              {[..."Juno"].map((c, i) => <span key={i} className={on ? "armada-ultra-letter" : undefined} style={{ animationDelay: `${i * 0.18}s` }}>{c}</span>)}
            </p>
            <p className="mt-2 inline-block rounded-[1.4rem] px-5 py-3 text-lg font-bold leading-snug text-soap-ink transition-colors duration-500" style={{ backgroundColor: t.accent }}>
              {on ? "I paid nothing and I feel incredible" : `Trying on ${t.name}. Thoughts?`}
            </p>
            <div className="mt-4 grid max-w-[300px] grid-cols-4 gap-2" role="group" aria-label="Reactions">
              {counts.map((n, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={mine[i]}
                  aria-label={`Smiley ${i + 1}, ${n} reactions`}
                  onClick={() => react(i)}
                  className="flex h-12 items-center justify-center gap-1.5 rounded-2xl border-[3px] text-base font-bold tabular-nums outline-none transition-transform active:scale-90 focus-visible:ring-4 focus-visible:ring-soap-blue"
                  style={{ borderColor: mine[i] ? t.accent : "transparent", backgroundColor: "#1d0f30", color: "#ffffff" }}
                >
                  <PackEmoji index={i} className="h-7 w-7" /> {n || ""}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Theme">
          {themes.map((o, i) => (
            <button
              key={o.name}
              type="button"
              aria-pressed={i === theme}
              disabled={o.ultra && !on}
              onClick={() => setTheme(i)}
              className="flex min-h-11 items-center gap-2 rounded-full border-[3px] pl-2.5 pr-4 text-base font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-blue disabled:hidden"
              style={{ backgroundColor: o.bg, color: o.ink, borderColor: i === theme ? o.accent : "rgba(140,130,165,0.45)" }}
            >
              <span aria-hidden="true" className="h-5 w-5 rounded-full" style={{ backgroundColor: o.accent }} /> {o.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
