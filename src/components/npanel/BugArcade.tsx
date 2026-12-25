import { useCallback, useRef } from "react";
import { Hammer } from "lucide-react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, dice, ease, spring, text } from "@/components/scene/draw";
import { density, fitText, line, pill } from "./cast";

/* A crash report arrives as scrambled code. npanel turns the code back into the real file, and out pops the gremlin. */

interface Round { file: string; error: string; count: number; first: number; code: string[]; bug: number; fix: string; color: string }
const rounds: Round[] = [
  { file: "NoteCard.tsx", error: "content is undefined", count: 214, first: 85, bug: 3, color: C.violet, fix: "  const text = quote?.content;", code: ["function NoteCard({ note }) {", "  const author = useAuthor(note);", "  const quote = useQuote(note);", "  const text = quote.content;", "  return (", "    <Card author={author}>{text}</Card>"] },
  { file: "Checkout.tsx", error: "total is not a number", count: 61, first: 40, bug: 1, color: C.green, fix: "  const total = sum(cart ?? []);", code: ["export function Checkout() {", "  const total = sum(cart);", "  const [paid, setPaid] = useState();", "  if (paid) return <Thanks />;", "  return (", "    <Pay amount={total} />"] },
  { file: "Playlist.tsx", error: "songs.map is not a function", count: 38, first: 12, bug: 4, color: C.cyan, fix: "  return [...songs].map(Track);", code: ["export function Playlist({ id }) {", "  const songs = useSongs(id);", "  const play = usePlayer();", "  if (!songs) return <Empty />;", "  return songs.map(Track);", "}"] },
];
const JUNK = "etnriaso(){}.,=>;01$_&|!?:";

function gremlin(x: CanvasRenderingContext2D, cx: number, foot: number, s: number, color: string, t: number, hit: number) {
  x.save();
  x.translate(cx, foot);
  x.scale(1 + hit * 0.7, 1 - hit * 0.72);
  const wob = Math.sin(t * 9) * s * 0.03;
  for (const a of [-1, 1]) {
    line(x, [[a * s * 0.16, -s * 0.8], [a * s * 0.26 + wob, -s * 1.12]], s * 0.06, C.white);
    circle(x, a * s * 0.26 + wob, -s * 1.14, s * 0.08, C.yellow);
    line(x, [[a * s * 0.36, -s * 0.4], [a * s * 0.62, -s * (0.62 + Math.sin(t * 11 + a) * 0.14)]], s * 0.1, color);
  }
  box(x, -s * 0.45, -s * 0.92, s * 0.9, s * 0.92, s * 0.38, C.white);
  box(x, -s * 0.4, -s * 0.87, s * 0.8, s * 0.87, s * 0.34, color);
  for (const a of [-1, 1]) {
    circle(x, a * s * 0.16, -s * 0.57, s * 0.15, C.white);
    if (hit > 0) { line(x, [[a * s * 0.16 - s * 0.07, -s * 0.64], [a * s * 0.16 + s * 0.07, -s * 0.5]], s * 0.04, C.ink); line(x, [[a * s * 0.16 + s * 0.07, -s * 0.64], [a * s * 0.16 - s * 0.07, -s * 0.5]], s * 0.04, C.ink); }
    else circle(x, a * s * 0.16 + Math.sin(t * 2.3) * s * 0.05, -s * 0.56, s * 0.07, C.ink);
  }
  x.fillStyle = C.ink;
  x.beginPath(); x.arc(0, -s * 0.31, s * 0.15, 0, Math.PI); x.fill();
  x.fillStyle = C.white;
  x.fillRect(-s * 0.08, -s * 0.312, s * 0.06, s * 0.06);
  x.fillRect(s * 0.02, -s * 0.312, s * 0.06, s * 0.06);
  x.restore();
}

export function BugArcade() {
  /** A press on the screen, in canvas pixels, or "any" from the button. */
  const press = useRef<{ x: number; y: number } | "any" | null>(null);

  const start = useCallback(() => {
    const paper = confetti(14), r = dice(5);
    const noise = Array.from({ length: 6 }, () => Array.from({ length: 70 }, () => JUNK[Math.floor(r() * JUNK.length)]).join(""));
    let turn = 0, since = 0, hitAt = -1, score = 0, shown = 0, shake = 0, landed = false;

    return ({ x, w, h, t, dt }: Frame) => {
      const k = density(x), wide = w > h * 1.25, u = Math.min(h, w * 0.75);
      const win = turn === rounds.length, now = t - since, round = rounds[Math.min(turn, 2)];
      if (win && now > 3) { turn = 0; since = t; hitAt = -1; score = shown = 0; landed = false; return; }
      x.clearRect(0, 0, w, h);
      x.save();
      if (shake > 0) { x.translate(Math.sin(t * 80) * shake * u * 0.012, Math.cos(t * 67) * shake * u * 0.01); shake -= dt * 4; }

      // cabinet
      const top = h * 0.135;
      box(x, w * 0.004, h * 0.004, w * 0.992, h * 0.992, u * 0.075, C.yellow);
      for (let i = 0, n = wide ? 30 : 12; i < n; i++) circle(x, w * (0.5 + ((i + 0.5) / n - 0.5) * 0.93), h * 0.021, u * 0.0085, (i + Math.floor(t * 5)) % 3 ? C.white : C.pink);
      const f0 = Math.max(18 * k, u * 0.062);
      text(x, "Bug Arcade", w * 0.035, h * 0.083, f0, C.ink, "left");
      shown += (score - shown) * Math.min(1, dt * 9);
      text(x, String(Math.round(shown / 10) * 10).padStart(4, "0"), w * 0.965, h * 0.083, f0, C.ink, "right");
      const sl = w * 0.018, sw = w * 0.964, sh = h * 0.965 - top;
      box(x, sl, top, sw, sh, u * 0.05, C.ink);
      x.beginPath(); x.roundRect(sl, top, sw, sh, u * 0.05); x.clip();

      const pad = wide ? w * 0.028 : 12 * k, lx = sl + pad, head = h * (wide ? 0.13 : 0.165), rows = 6, lh = (sh - head - h * 0.03) / rows, f = wide ? Math.min(lh * 0.5, 27 * k, w * 0.0235) : 13.5 * k;
      const mono = (s: string, px: number, py: number, fill: string, size = f) => {
        x.font = `600 ${size}px ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, monospace`;
        x.textAlign = "left"; x.textBaseline = "middle"; x.fillStyle = fill; x.fillText(s, px, py);
      };

      // the report at the top of the screen
      const crash = now < 1.05;
      if (!win) {
        const flash = crash && Math.floor(now * 9) % 2 === 0, hy = top + head * 0.5;
        box(x, sl, top, sw, head, 0, hitAt > 0 ? C.green : flash ? C.white : C.pink);
        fitText(x, hitAt > 0 ? "Fixed!" : `Crash: ${round.error}`, lx, wide ? hy : hy - head * 0.17, wide ? head * 0.42 : 20 * k, wide ? sw * 0.6 : sw - pad * 2, C.ink, "left");
        const right = `${round.count} visitors hit`;
        if (wide) fitText(x, crash ? right : `${round.file}, line ${round.first + round.bug}`, sl + sw - pad, hy, head * 0.31, sw * 0.32, C.ink, "right", 700);
        else fitText(x, crash ? right : `${round.file}, line ${round.first + round.bug}`, lx, hy + head * 0.24, 16 * k, sw - pad * 2, C.ink, "left", 700);

        // code: scrambled until the beam passes
        const beam = clamp((now - 1.05) / 0.95), by = top + head + beam * lh * rows, bugY = top + head + h * 0.015 + lh * (round.bug + 0.5);
        round.code.forEach((src, i) => {
          const y = top + head + h * 0.015 + lh * (i + 0.5), clear = beam >= 1 || y < by, bad = i === round.bug;
          if (bad && clear) box(x, sl, y - lh * 0.46, sw, lh * 0.92, 0, hitAt > 0 ? C.green : C.pink);
          if (!clear) { mono(noise[(i + Math.floor(t * 7)) % 6].slice((i * 7) % 11, 60), lx, y, "#8f7fb0"); return; }
          const fixed = bad && hitAt > 0, ink = bad ? C.ink : C.white;
          mono(String(round.first + i), lx, y, bad ? C.ink : "#a99bc9");
          const cx0 = lx + f * 2.3;
          mono(fixed ? round.fix : src, cx0, y, ink, wide ? f : f * 0.94);
        });
        if (beam > 0 && beam < 1) { x.fillStyle = "rgba(25,224,234,.25)"; x.fillRect(sl, by - lh * 0.9, sw, lh * 0.9); x.fillStyle = C.cyan; x.fillRect(sl, by - 3 * k, sw, 6 * k); }

        // the culprit
        const out = clamp((now - 2.0) / 0.35), gs = Math.min(lh * (wide ? 2.5 : 1.8), u * 0.3), gx = sl + sw * (wide ? 0.79 : 0.86), gy = bugY + lh * 0.44, after = hitAt > 0 ? t - hitAt : 0;
        const p = press.current;
        press.current = null;
        if (p && out > 0.4 && hitAt < 0 && (p === "any" || Math.hypot(p.x - gx, p.y - (gy - gs * 0.5)) < gs * 1.1)) { hitAt = t - 0.13; }
        if (now > 3.3 && hitAt < 0) hitAt = t;
        if (out > 0 && after < 0.75) {
          x.save();
          if (after > 0.5) x.globalAlpha = clamp(1 - (after - 0.5) * 4);
          const z = spring(out);
          x.translate(gx, gy); x.scale(z, z);
          gremlin(x, 0, 0, gs, round.color, t, clamp((after - 0.13) * 14));
          x.restore();
        }
        if (out >= 1 && hitAt < 0) { const q = u * 0.02 * Math.sin(t * 8); x.strokeStyle = C.yellow; x.lineWidth = 4 * k; for (const a of [0, 1, 2, 3]) { x.beginPath(); x.arc(gx, gy - gs * 0.5, gs * 0.82 + q, a * Math.PI / 2 + 0.35, a * Math.PI / 2 + 1.2); x.stroke(); } }
        if (hitAt > 0) {
          if (after > 0.13 && !landed) { landed = true; score += 1000 + round.count * 10; shake = 1; paper.burst(gx, gy - gs * 0.3, 40, u * 0.65); }
          if (after < 0.7) {
            const a = after < 0.13 ? -1.25 + (after / 0.13) * 1.25 : -ease((after - 0.3) / 0.4) * 1.5;
            x.save(); x.translate(gx + gs * 1.05, gy - gs * 0.2); x.rotate(a * -1); x.translate(-gs * 1.05, 0);
            line(x, [[0, 0], [gs * 1.15, 0]], gs * 0.13, C.amber);
            box(x, -gs * 0.3, -gs * 0.42, gs * 0.6, gs * 0.6, gs * 0.13, C.white); box(x, -gs * 0.24, -gs * 0.36, gs * 0.48, gs * 0.48, gs * 0.1, C.yellow);
            x.restore();
          }
          if (after > 0.16 && after < 1.3) pill(x, `+${(1000 + round.count * 10).toLocaleString("en-US")}`, gx, gy - gs * (0.75 + ease((after - 0.16) / 0.6) * 0.45), Math.max(18 * k, u * 0.05), C.yellow, C.ink);
          if (after > 1.5) { turn++; since = t; hitAt = -1; landed = false; if (turn === rounds.length) { shake = 1; for (let i = 0; i < 7; i++) paper.burst(w * (0.08 + i * 0.14), h * 0.55, 26, u * 0.9); } }
        }
      } else {
        press.current = null;
        const z = spring(clamp(now * 2.4));
        text(x, "0 crashes", w / 2, h * 0.47, (wide ? h * 0.24 : w * 0.17) * z, C.white);
        text(x, "3 bugs fixed", w / 2, h * 0.68, Math.max(22 * k, u * 0.08) * z, C.yellow);
      }
      x.restore();
      paper.draw(x, dt, u * 0.013, h * 0.9);
    };
  }, []);

  return (
    <div>
      <div
        className="cursor-crosshair touch-manipulation"
        onPointerDown={(e) => {
          const c = e.currentTarget.querySelector("canvas");
          if (!c) return;
          const b = c.getBoundingClientRect(), k = c.width / b.width;
          press.current = { x: (e.clientX - b.left) * k, y: (e.clientY - b.top) * k };
        }}
      >
        <Scene start={start} still={3.1} label="An arcade game made of code. A beam turns scrambled code back into the real file, a software gremlin pops out beside the broken line, and a hammer squashes the bug." className="h-[440px] sm:h-[500px]" />
      </div>
      <button
        type="button"
        onClick={() => { press.current = "any"; }}
        className="mt-5 inline-flex min-h-[56px] items-center gap-2.5 rounded-full bg-soap-ink px-7 font-display text-xl font-bold text-white outline-none transition-colors hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-white motion-reduce:hidden"
      >
        <Hammer className="h-6 w-6" aria-hidden="true" /> Squash the bug
      </button>
    </div>
  );
}
