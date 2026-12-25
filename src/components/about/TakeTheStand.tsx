import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { C, circle, clamp, confetti, ease, spring } from "@/components/scene/draw";
import { cn } from "@/lib/utils";
import { bunting, crate, FOLKS, person, say, suds, wrap, type Said } from "./square";

/** The neighbors a reader can speak as. */
const cast = [0, 5, 4, 7, 6, 1, 2, 11];
const SWATCH = [C.yellow, C.lime, C.yellow, C.amber, C.lime, C.pink, C.violet, C.yellow];
const IDEAS = ["Bring back the weird internet", "My town needs a skate park", "Bees are our friends", "Free the Wi-Fi password", "Naps are productive"];
const CHEERS: Said[] = ["Yes!", "@heart", "@star", "Louder!", "@note", "@spark", "Me too!", "@heart"];

interface Turn { who: number; words: string; mine: boolean; n: number }

function stand(turn: { current: Turn }) {
  return () => {
    const paper = confetti(31);
    let shown = turn.current, since = 0, last: Turn | null = null, fresh = true;
    return ({ x, w, h, t, dt }: Frame) => {
      const wide = w > h * 1.2, px = x.canvas.width / Math.max(1, x.canvas.clientWidth), s = Math.min(h * 0.0098, w * (wide ? 0.0074 : 0.0115)), ground = h * 0.76, cx = w / 2;
      if (turn.current.n !== shown.n) { last = shown; shown = turn.current; since = 0; fresh = true; }
      since += dt;
      x.clearRect(0, 0, w, h);
      // the stage curtain of flags, and the paving
      bunting(x, [-s * 4, h * 0.05], [cx, h * 0.03], s * 9, s * 4.4, t, [C.pink, C.white, C.yellow, C.blue, C.ink]);
      bunting(x, [cx, h * 0.03], [w + s * 4, h * 0.05], s * 9, s * 4.4, t + 2, [C.lime, C.ink, C.white, C.pink, C.yellow]);
      x.fillStyle = "#0fc3cd"; x.beginPath(); x.moveTo(0, ground - s * 5); x.quadraticCurveTo(cx, ground - s * 9, w, ground - s * 5); x.lineTo(w, h); x.lineTo(0, h); x.fill();
      x.strokeStyle = "#2ed7e0"; x.lineWidth = s * 1.4; for (const q of [34, 62, 96]) { x.beginPath(); x.ellipse(cx, ground + s * 2, s * q, s * q * 0.18, 0, 0, 7); x.stroke(); }

      const speakAt = 0.75, loud = shown.mine, cheering = since > speakAt + 0.5 && since < (loud ? 7 : 2.6);
      // neighbors standing behind the box
      const row = wide ? [-62, -50, -38, -27, 27, 38, 50, 62] : [-31, -21, 21, 31];
      row.forEach((o, i) => {
        const who = (i * 3 + 8) % FOLKS.length, hop = cheering ? Math.abs(Math.sin(t * 7 + i * 1.4)) * s * (loud ? 4 : 2) : 0;
        person(x, cx + o * s, ground + s * (Math.abs(o) > 45 ? 3 : 0) - hop, s * 0.92, FOLKS[who === shown.who ? 10 : who], { up: cheering ? 0.7 + Math.sin(t * 9 + i) * 0.3 : 0, mood: cheering ? "cheer" : "smile", look: o < 0 ? 0.9 : -0.9 });
      });

      const high = s * 12;
      crate(x, cx, ground + s * 2, s * 25, high);
      const lands = clamp(since / 0.55), away = last ? clamp(since / 0.5) : 1;
      if (last && away < 1) person(x, cx - s * 11 - away * w * 0.4, ground + s * 2 - Math.max(0, 1 - away * 3) * high, s * 1.24, FOLKS[last.who], { step: t * 14, flip: true, mood: "cheer", up: 0.8 });
      const talk = since > speakAt && since < speakAt + 2.6, beat = Math.sin(t * 8), y0 = ground + s * 2 - high * Math.min(1, lands * 1.2) - Math.sin(lands * Math.PI) * s * 11;
      person(x, cx + (1 - ease(lands)) * w * 0.32, y0 - (talk ? Math.max(0, beat) * s * 0.7 : 0), s * 1.24, FOLKS[shown.who], { l: talk ? [-8.4, -19 - beat * 3] : lands < 1 ? [-6, -21] : [-7.6, -15 + Math.sin(t * 2) * 1.3], r: talk ? [8.4, -21 + beat * 3] : lands < 1 ? [6, -21] : [7.6, -17 - Math.sin(t * 2) * 1.3], mood: talk ? (Math.sin(t * 13) > -0.3 ? "talk" : "smile") : cheering ? "cheer" : "smile", look: talk ? Math.sin(t * 2) : 0 });

      // the words
      const size = Math.max((wide ? 26 : 20) * px, s * 5), max = Math.min(w * (wide ? 0.62 : 0.86), size * 17), rows = wrap(x, shown.words, size, max - size * 1.5);
      if (since > speakAt) {
        say(x, rows, cx, ground + s * 2 - high - s * 36 * (FOLKS[shown.who].size ?? 1) - (FOLKS[shown.who].hair === "mohawk" ? s * 3 : 0), size, { fill: loud ? C.white : C.yellow, grow: spring(clamp((since - speakAt) * 4)), lo: 8 * px, hi: w - 8 * px });
        if (loud && since < speakAt + 1.6) for (let i = 0; i < 3; i++) { const q = clamp((since - speakAt) / 1.3 - i * 0.14); if (q <= 0 || q >= 1) continue; x.globalAlpha = 1 - q; x.strokeStyle = C.white; x.lineWidth = s * 2 * (1 - q); x.beginPath(); x.arc(cx, ground - high - s * 20, s * 90 * ease(q), 0, 7); x.stroke(); x.globalAlpha = 1; }
      }
      if (fresh && since > speakAt + 0.25) { fresh = false; if (loud) for (let i = 0; i < 6; i++) paper.burst(w * (0.12 + i * 0.152), h * 0.5, 24, h * 0.75); }

      // the front row, seen from behind
      const heads = wide ? 13 : 6;
      for (let i = 0; i < heads; i++) {
        const who = FOLKS[(i * 5 + 2) % FOLKS.length], hx = ((i + 0.5) / heads) * w + Math.sin(i * 9) * s * 2, hop = cheering ? Math.abs(Math.sin(t * 8 + i * 2.1)) * s * (loud ? 5 : 2) : Math.sin(t * 1.4 + i) * s * 0.4, hy = h * 0.93 - hop + (i % 2) * s * 3, r = s * 6.6;
        if (cheering) for (const e of [-1, 1]) { x.strokeStyle = who.wear; x.lineWidth = s * 4; x.lineCap = "round"; const ax = hx + e * r * 1.4, ay = hy - r * (1.2 + Math.sin(t * 9 + i + e) * 0.35); x.beginPath(); x.moveTo(hx + e * r * 0.9, hy + r * 1.7); x.lineTo(ax, ay); x.stroke(); circle(x, ax, ay, s * 2.3, who.skin); }
        x.fillStyle = who.wear; x.beginPath(); x.roundRect(hx - r * 1.45, hy + r * 0.85, r * 2.9, r * 3.5, r * 0.9); x.fill();
        circle(x, hx, hy, r, who.skin); for (const e of [-1, 1]) circle(x, hx + e * r * 0.98, hy + r * 0.1, r * 0.2, who.skin);
        if (who.hair !== "bald") { circle(x, hx, hy - r * 0.12, r * (who.hair === "curls" ? 1.22 : 1.05), who.top); if (who.hair === "sunhat") { x.fillStyle = who.top; x.beginPath(); x.ellipse(hx, hy - r * 0.1, r * 1.75, r * 0.42, 0, 0, 7); x.fill(); } if (who.hair === "bun") circle(x, hx, hy - r * 1.25, r * 0.45, who.top); }
      }
      // cheers from the crowd
      if (cheering) { const many = loud ? (wide ? 7 : 3) : wide ? 3 : 1; for (let i = 0; i < many; i++) { const a = since - speakAt - 0.6 - i * 0.24, spot = wide ? [0.09, 0.9, 0.24, 0.76, 0.05, 0.95, 0.17][i] : [0.16, 0.84, 0.14][i]; if (a > 0 && a < 1.9) say(x, CHEERS[(i + shown.n) % CHEERS.length], w * spot, h * (wide ? 0.86 : 0.88) - (i % 3) * s * 5 - a * s * 5, size * 0.72, { fill: [C.pink, C.white, C.yellow, C.lime][i % 4], grow: spring(clamp(a * 5)) * clamp((1.9 - a) * 6), lo: 6 * px, hi: w - 6 * px }); } }
      for (let i = 0; i < 9; i++) { const q = (t * 0.07 + i * 0.23) % 1; suds(x, ((i * 0.618) % 1) * w + Math.sin(t + i) * s * 3, h * (0.85 - q * 0.9), s * (1.4 + (i % 3)), Math.sin(q * Math.PI) * 0.8); }
      paper.draw(x, dt, s * 1.2, h * 0.8);
    };
  };
}

/** A round portrait for each character button. */
function Face({ who, bg }: { who: number; bg: string }) {
  const start = useMemo(() => () => ({ x, w, h, t }: Frame) => {
    x.clearRect(0, 0, w, h);
    circle(x, w / 2, h / 2, w / 2, bg);
    x.save(); x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.clip();
    const k = FOLKS[who].size ?? 1, s = w / 13.5 / k;
    person(x, w / 2, h * 0.5 + s * k * 20.4, s, FOLKS[who], { look: Math.sin(t * 0.8 + who) * 0.6, mood: "smile" });
    x.restore();
  }, [who, bg]);
  return <Scene start={start} still={1} label="" className="h-full w-full rounded-full" />;
}

/** The reader types a line, picks who says it, and the square cheers. Nothing typed here leaves the page. */
export function TakeTheStand() {
  const [who, setWho] = useState(0);
  const [words, setWords] = useState("");
  const [said, setSaid] = useState(0);
  const turn = useRef<Turn>({ who: 0, words: IDEAS[0], mine: false, n: 0 });
  const [draw] = useState(() => stand(turn));
  const timer = useRef<number>();

  // Until the reader speaks, neighbors take turns.
  useEffect(() => {
    if (said) return;
    let n = 0;
    timer.current = window.setInterval(() => {
      n++;
      turn.current = { who: cast[n % cast.length], words: IDEAS[n % IDEAS.length], mine: false, n: turn.current.n + 1 };
    }, 4600);
    return () => window.clearInterval(timer.current);
  }, [said]);

  const speak = (e: FormEvent) => {
    e.preventDefault();
    turn.current = { who: cast[who], words: words.trim() || "Hello, world!", mine: true, n: turn.current.n + 1 };
    setSaid((n) => n + 1);
  };

  return (
    <div>
      <form onSubmit={speak} className="px-5 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="min-w-0 flex-1">
              <span className="sr-only">What do you want to say?</span>
              <input
                value={words}
                onChange={(e) => setWords(e.target.value)}
                maxLength={90}
                autoComplete="off"
                placeholder="Say anything"
                className="h-16 w-full rounded-full border-[4px] border-soap-ink bg-white px-7 text-xl font-bold text-soap-ink outline-none placeholder:text-soap-ink/60 focus-visible:ring-4 focus-visible:ring-soap-yellow"
              />
            </label>
            <button type="submit" className="h-16 shrink-0 rounded-full border-[4px] border-soap-ink bg-soap-ink px-9 font-display text-xl font-extrabold text-white outline-none transition-colors hover:border-soap-yellow hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow">
              {said ? "Speak again" : "Speak up"}
            </button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2.5" role="group" aria-label="Speak as">
            {cast.map((c, i) => (
              <button key={c} type="button" aria-pressed={who === i} aria-label={`Character ${i + 1}`} onClick={() => setWho(i)} className={cn("h-14 w-14 rounded-full border-[4px] outline-none transition-transform active:scale-90 focus-visible:ring-4 focus-visible:ring-soap-yellow sm:h-16 sm:w-16", who === i ? "border-soap-ink" : "border-white hover:border-soap-yellow")}>
                <Face who={c} bg={SWATCH[i]} />
              </button>
            ))}
          </div>
        </div>
      </form>
      <Scene key="stand" start={draw} still={3} label="A neighbor hops onto a soapbox in the square and speaks. The words appear in a big speech bubble, and the crowd cheers." className="mt-4 h-[480px] sm:h-[560px]" />
    </div>
  );
}
