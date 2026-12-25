import { useCallback, useRef, useState } from "react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, spring, text } from "@/components/scene/draw";
import { blobbi } from "./themes";

/* A one-button game inside a post. The frog plays by itself until somebody presses. */

const pictures = new Map<string, HTMLImageElement>();
const picture = (name: string) => {
  let img = pictures.get(name);
  if (!img) {
    img = new Image();
    img.src = blobbi(name);
    pictures.set(name, img);
  }
  return img;
};

export function FrogGame() {
  const jump = useRef(false);
  const [playing, setPlaying] = useState(false);
  const mine = useRef(false);

  const press = () => {
    jump.current = true;
    if (!mine.current) {
      mine.current = true;
      setPlaying(true);
    }
  };

  const start = useCallback(() => {
    const frog = picture("froggi"), cactus = picture("cacti");
    const paper = confetti(33);
    // Distances are in units of the frog's size.
    let y = 0, vy = 0, gone = 0, speed = 4.4, score = 0, best = 0, over = 0, pop = 0, wasMine = false;
    let walls: Array<{ at: number; big: boolean }> = [], stars: Array<{ at: number; y: number; got: boolean }> = [], nextAt = 7;
    const again = () => { y = vy = 0; gone = 0; speed = 4.4; score = 0; over = 0; walls = []; stars = []; nextAt = 7; };

    return ({ x, w, h, t, dt }: Frame) => {
      const u = Math.min(h * 0.24, w * 0.15), ground = h * 0.83, me = w * 0.2;
      if (mine.current && !wasMine) { wasMine = true; again(); }
      if (over > 0) {
        over += dt;
        if (over > 0.7 && jump.current) again();
        else if (over > 6) { mine.current = false; wasMine = false; setPlaying(false); again(); }
      } else {
        speed = Math.min(8.4, speed + dt * 0.1);
        gone += speed * dt;
        while (nextAt < gone + w / u + 3) {
          walls.push({ at: nextAt, big: Math.sin(nextAt * 9.1) > 0.35 });
          for (let i = 0; i < 3; i++) stars.push({ at: nextAt - 0.85 + i * 0.85, y: i === 1 ? 2.25 : 1.75, got: false });
          nextAt += 4.6 + Math.abs(Math.sin(nextAt * 5.3)) * 2.6;
        }
        walls = walls.filter((q) => q.at > gone - 4);
        stars = stars.filter((q) => q.at > gone - 4);
        const close = walls.find((q) => q.at > gone && q.at - gone < speed * 0.27 + 0.1);
        if (y <= 0 && (jump.current || (!mine.current && close))) { vy = 7.9; y = 0.001; }
        if (y > 0) { y += vy * dt; vy -= 19.5 * dt; if (y <= 0) { y = 0; vy = 0; } }
        for (const s of stars) if (!s.got && Math.abs(s.at - gone) < 0.55 && Math.abs(s.y - y - 0.5) < 0.72) { s.got = true; score += 10; pop = 1; paper.burst(me, ground - s.y * u, 7, u * 2.2); }
        if (walls.some((q) => Math.abs(q.at - gone) < 0.36 && y < (q.big ? 0.72 : 0.5))) {
          if (mine.current) { over = 0.001; best = Math.max(best, score); paper.burst(me, ground - u * 0.5, 34, u * 4); } else walls = walls.filter((q) => Math.abs(q.at - gone) >= 0.36);
        }
      }
      jump.current = false;

      x.fillStyle = C.violet; x.fillRect(0, 0, w, h);
      circle(x, w * 0.76, h * 0.3, h * 0.17, C.yellow);
      x.save(); x.translate(w * 0.76, h * 0.3); x.rotate(-0.35); x.strokeStyle = C.white; x.lineWidth = h * 0.024; x.beginPath(); x.ellipse(0, 0, h * 0.29, h * 0.075, 0, -0.35, Math.PI + 0.35); x.stroke(); x.restore();
      for (let i = 0; i < 24; i++) { const px = (((i * 97) % 53) / 53 * w * 1.1 - gone * u * 0.06) % (w * 1.1); circle(x, px < 0 ? px + w * 1.1 : px, (((i * 61) % 47) / 47) * h * 0.6, h * (0.004 + (i % 3) * 0.002), C.white); }
      for (const [k, c, r] of [[0.18, "#5b36bd", 1.9], [0.42, "#43258f", 1.35]] as const) for (let i = -1; i < 12; i++) circle(x, i * u * r * 1.5 - ((gone * u * k) % (u * r * 1.5)), ground + u * r * 0.5, u * r, c);
      x.fillStyle = C.ink; x.fillRect(0, ground - 1, w, h);
      x.fillStyle = C.green; x.fillRect(0, ground - 1, w, h * 0.045);
      for (let i = 0; i < 14; i++) box(x, ((i * u * 1.5 - gone * u) % (u * 21) + u * 21) % (u * 21) - u, ground + h * 0.085, u * 0.7, h * 0.02, h * 0.01, "#43258f");

      for (const s of stars) {
        if (s.got) continue;
        const px = me + (s.at - gone) * u, py = ground - (s.y + Math.sin(t * 4 + s.at) * 0.06) * u;
        x.save(); x.translate(px, py); x.rotate(Math.sin(t * 2 + s.at) * 0.3); x.fillStyle = C.yellow; x.beginPath();
        for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = u * (i % 2 ? 0.1 : 0.22); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
        x.fill(); x.restore();
      }
      for (const q of walls) { const s = u * (q.big ? 1.95 : 1.55), px = me + (q.at - gone) * u; if (cactus.complete && cactus.naturalWidth) x.drawImage(cactus, px - s / 2, ground - s * 0.875, s, s); }
      const squash = y > 0 ? 1 + clamp(vy * 0.02, -0.12, 0.16) : 1 + Math.sin(t * 18) * 0.04, s = u * 1.35;
      const flop = over ? Math.min(over * 9, 3.14) : 0;
      x.save(); x.translate(me, ground - y * u - (flop / 3.14) * s * 0.62); x.rotate(over ? flop : -vy * 0.025); x.scale(2 - squash, squash);
      if (frog.complete && frog.naturalWidth) x.drawImage(frog, -s / 2, -s * 0.86, s, s);
      x.restore();
      paper.draw(x, dt, u * 0.07, u * 8);

      pop = Math.max(0, pop - dt * 5);
      const f = h * 0.13;
      text(x, String(score), w * 0.045, f * 0.85, f * (1 + pop * 0.2), C.white, "left");
      if (over) {
        const z = spring(clamp(over * 2.6)), record = best > 0 && best === score;
        x.save(); x.translate(w / 2, h * 0.38); x.scale(z, z); box(x, -h * 0.62, -h * 0.17, h * 1.24, h * 0.34, h * 0.08, C.white);
        text(x, record ? "Best run yet" : "Good hop", 0, -h * 0.045, h * 0.12, C.ink); text(x, `${score} points`, 0, h * 0.075, h * 0.075, C.violet, "center", 700);
        box(x, -h * 0.29, h * 0.21, h * 0.58, h * 0.15, h * 0.075, C.yellow); text(x, "Play again", 0, h * 0.29, h * 0.075, C.ink); x.restore();
      }
    };
  }, []);

  return (
    <button
      type="button"
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.focus({ preventScroll: true }); press(); }}
      onKeyDown={(e) => { if (!e.repeat && [" ", "ArrowUp", "Enter"].includes(e.key)) { e.preventDefault(); press(); } }}
      aria-label="Jump"
      className="group relative block w-full touch-manipulation select-none overflow-hidden rounded-[1.25rem] outline-none focus-visible:ring-4 focus-visible:ring-soap-blue"
    >
      <Scene start={start} still={3.4} label="A frog hops over cacti and collects stars in a small game" className="aspect-[4/3] sm:aspect-[16/9]" />
      {!playing && (
        <span className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-8 py-3.5 font-display text-2xl font-extrabold text-soap-ink transition-transform duration-200 group-hover:scale-110 motion-reduce:hidden">Play</span>
      )}
    </button>
  );
}
