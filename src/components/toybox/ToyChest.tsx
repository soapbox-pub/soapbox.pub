import { useCallback, useEffect, useRef, useState } from "react";
import { PackageOpen, Vibrate } from "lucide-react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, ease, spring, text } from "@/components/scene/draw";
import { useCalm } from "@/components/scene/useCalm";
import { Pill } from "@/components/site";
import { toys as apps } from "@/lib/showcaseApps";
import { star, toyList } from "./drawToys";
import { body, brick, step, type Body } from "./physics";

/* A toy chest bursts open and 18 apps tumble out. Visitors can grab, throw, and poke them. */

/** Height of the air behind the headline, in CSS pixels. */
const SKY = 240;
/** Chest size and the time its lid opens. */
const WIDE = 250, TALL = 132, OPEN = 1.05;

interface Bit { x: number; y: number; vx: number; vy: number; l: number; c: string; s: number }
interface Hand { x: number; y: number; over: boolean; grab: number; moved: number; since: number }

const button = "inline-flex min-h-[48px] items-center gap-2 rounded-full border-[3px] border-white/40 px-5 font-display text-base font-bold outline-none transition-colors hover:border-soap-yellow hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow";

export function ToyChest() {
  const shell = useRef<HTMLDivElement>(null);
  const hand = useRef<Hand>({ x: -1, y: -1, over: false, grab: -1, moved: 0, since: 0 });
  const order = useRef<"" | "shake" | "tidy">("");
  const down = useRef(false);
  const [chosen, setChosen] = useState(0);
  const [touched, setTouched] = useState(false);
  const tell = useRef(setChosen);
  const calm = useCalm();

  const start = useCallback(() => {
    const things: Body[] = toyList.map((toy) => body(0, -900, toy.shape, false, toy.bounce));
    const walls = [body(0, 0, brick(18, TALL, 3), true), body(0, 0, brick(18, TALL, 3), true), body(0, 0, brick(WIDE - 30, 74, 3), true)];
    const played = toyList.map(() => -9);
    const out = toyList.map(() => false);
    let bits: Bit[] = [];
    let round = 0, idle = 0, turn = 0, last = -1, tidy = -1, shaken = 0;
    const from: Array<[number, number, number]> = [];
    const throws: Array<[number, number]> = [];

    return ({ x, w, h, t, dt }: Frame) => {
      const k = x.canvas.width / Math.max(1, x.canvas.clientWidth), sky = SKY * k;
      const u = Math.min((h - sky) / 380, w / 540), W = w / u, H = h / u, cx = W / 2, rim = H - TALL;
      const now = t - round;
      x.clearRect(0, 0, w, h);
      x.save();
      x.scale(u, u);
      walls[0].x = cx - WIDE / 2 + 9; walls[1].x = cx + WIDE / 2 - 9; walls[2].x = cx;
      walls[0].y = walls[1].y = H - TALL / 2; walls[2].y = H - 37;

      const poke = (i: number) => {
        played[i] = t;
        const b = things[i];
        for (let n = 0; n < 12; n++) { const a = (n / 12) * 7, s = 160 + (n % 4) * 80; bits.push({ x: b.x, y: b.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 190, l: 0.9, c: toyList[i].bits[n % toyList[i].bits.length], s: 5 + (n % 3) * 2 }); }
        if (toyList[i].name === "Clawstr") b.vx += b.x > cx ? -330 : 330;
        else b.vy -= 210;
        b.spin += (i % 2 ? 1 : -1) * 1.1;
      };

      // everything leaves the chest, a toy at a time
      if (tidy < 0) toyList.forEach((_, i) => {
        if (out[i] || now < OPEN + i * 0.075) return;
        out[i] = true;
        const b = things[i], n = toyList.length;
        // Spread the landings, the nearest ones last.
        const slot = i ? ((i * 7 + 2) % n) / (n - 1) : 0.27, goal = 60 + slot * (W - 120);
        b.x = cx + ((i % 5) - 2) * 26; b.y = rim + 30; b.a = 0; b.ghost = true;
        b.vy = -(1050 + ((i * 5) % 7) * 55); b.vx = (goal - b.x) / (1.35 + ((i * 5) % 7) * 0.06); b.spin = (((i * 3) % 7) - 3) * 1.5;
        for (let q = 0; q < 5; q++) bits.push({ x: b.x, y: rim, vx: (q - 2) * 170, vy: -520 - q * 60, l: 0.9, c: [C.yellow, C.pink, C.cyan, C.white, C.violet][(i + q) % 5], s: 7 });
      });
      const live = things.filter((_, i) => out[i]);

      if (order.current === "shake") { order.current = ""; shaken = t; live.forEach((b, i) => { b.vy -= 620 + (i % 5) * 110; b.vx += ((i % 7) - 3) * 110; b.spin += ((i % 5) - 2) * 3; }); }
      if (order.current === "tidy") { order.current = ""; if (tidy < 0 && now > OPEN + 2) { tidy = t; things.forEach((b, i) => { from[i] = [b.x, b.y, b.a]; }); } }

      // the visitor's hand
      const m = hand.current, mx = (m.x * k) / u, my = (m.y * k) / u;
      let over = -1;
      if (m.over && tidy < 0) things.forEach((b, i) => { if (out[i] && Math.hypot(b.x - mx, b.y - my) < 56 && (over < 0 || Math.hypot(b.x - mx, b.y - my) < Math.hypot(things[over].x - mx, things[over].y - my))) over = i; });
      if (down.current && m.grab === -1) { m.grab = over >= 0 ? over : -2; m.since = t; m.moved = 0; if (over >= 0) throws.length = 0; }
      const held = m.grab >= 0 ? m.grab : -1;
      if (held >= 0) { throws.push([things[held].vx, things[held].vy]); if (throws.length > 5) throws.shift(); }
      if (!down.current && m.grab !== -1) {
        if (held >= 0) {
          if (m.moved < 10 && t - m.since < 0.5) poke(held);
          else { const b = things[held]; const n = throws.length || 1; b.vx = clamp(throws.reduce((s, q) => s + q[0], 0) / n, -1500, 1500); b.vy = clamp(throws.reduce((s, q) => s + q[1], 0) / n, -1500, 1500); }
        }
        m.grab = -1;
      }
      const eye = held >= 0 ? held : over;
      if (eye >= 0) idle = t;
      if (eye >= 0 && eye !== last) { last = eye; tell.current(eye); }

      // With nobody around, the toys play by themselves and introduce each app.
      if (tidy < 0 && now > OPEN + 3.4 && t - idle > 3.2) { idle = t; const i = turn++ % toyList.length; poke(i); last = i; tell.current(i); }

      if (tidy < 0) {
        things.forEach((b, i) => { if (toyList[i].weeble) b.spin += (-Math.sin(b.a) * 34 - b.spin * 1.6) * dt; });
        step([...walls, ...live], { left: 4, right: W - 4, floor: H - 1, gravity: 1750 }, dt, held >= 0 ? { body: things[held], x: clamp(mx, 40, W - 40), y: clamp(my, -300, H - 40) } : null);
        things.forEach((b, i) => { if (b.ghost && t - round > OPEN + i * 0.075 + 0.32 && b.y < rim - 40) b.ghost = false; if (b.y > H + 200 || b.x < -200 || b.x > W + 200 || Number.isNaN(b.x)) { b.x = cx; b.y = 0; b.vx = b.vy = b.spin = 0; } });
      }

      // the chest, back to front
      const shut = tidy >= 0 ? clamp((t - tidy - 1.55) * 5) : 0;
      const lid = (now < OPEN ? 0 : spring(clamp((now - OPEN) * 2.6))) * (1 - shut);
      const rattle = now < OPEN ? Math.sin(t * 46) * 0.035 * clamp(now * 1.6) : shut > 0.9 ? 0 : Math.sin((t - shaken) * 40) * 0.02 * clamp(1 - (t - shaken) * 2.5);
      const hop = now < OPEN ? Math.abs(Math.sin(t * 21)) * 9 * clamp(now * 1.4) : 0;
      const L = cx - WIDE / 2;
      const pose = () => { x.translate(cx, H - hop); x.rotate(rattle); x.translate(-cx, -H); };
      x.save(); pose();
      if (lid > 0.02) {
        const up = 104 * lid;
        box(x, L + 4, rim - up, WIDE - 8, up + 22, 26, "#c22a6b"); box(x, L + 18, rim - up + 13, WIDE - 36, up, 16, C.violet);
        for (let i = 0; i < 9; i++) if (up > 60) star(x, L + 40 + (i % 5) * 43 + (i > 4 ? 20 : 0), rim - up + (i > 4 ? 62 : 34), 6.5, [C.yellow, C.cyan, C.pink][i % 3], i);
        box(x, L + 9, rim, WIDE - 18, 80, 8, "#7a1f4c");
      }
      x.restore();

      const look = (b: Body) => { const gx = m.over ? mx - b.x : Math.sin(t * 0.8) * 90, gy = m.over ? my - b.y : -50, d = Math.max(80, Math.hypot(gx, gy)), c = Math.cos(-b.a), s = Math.sin(-b.a); return [(gx * c - gy * s) / d, (gx * s + gy * c) / d] as const; };
      const paint = (i: number) => {
        const b = things[i], p = clamp((t - played[i]) / 1.7);
        let [px, py, a, z] = [b.x, b.y, b.a, 1];
        if (tidy >= 0) {
          const q = clamp((t - tidy - i * 0.05) / 0.6), e = q * q * (3 - 2 * q);
          [px, py, a] = [from[i][0] + (cx - from[i][0]) * e, from[i][1] + (rim + 40 - from[i][1]) * e - Math.sin(q * Math.PI) * 210, from[i][2] + e * 6.3];
          z = 1 - ease(q * q) * 0.45;
          if (q >= 1) return;
        }
        x.save(); x.translate(px, py); x.rotate(a);
        const grow = (i === eye ? 1.1 : 1) * z; x.scale(grow, grow);
        toyList[i].draw(x, t, p >= 1 ? 0 : p, look(b));
        x.restore();
      };
      // Mo and the other favorites go on top.
      for (let i = toyList.length; i--; ) if (out[i] && i !== held) paint(i);

      x.save(); pose();
      box(x, L, rim, WIDE, TALL, 14, C.pink); box(x, L - 7, rim - 3, WIDE + 14, 26, 10, C.yellow);
      for (const e of [L + 22, L + WIDE - 40]) { x.fillStyle = "#d93a80"; x.fillRect(e, rim + 23, 18, TALL - 23); }
      "TOYBOX".split("").forEach((c, i) => text(x, c, cx + (i - 2.5) * 27, rim + 78 + (i % 2 ? 3 : -3), 40, i % 2 ? C.white : C.ink));
      if (lid < 0.98) { const up = 1 - lid; box(x, L - 5, rim - 46 * up, WIDE + 10, 50 * up, 18 * up, "#e63f87"); box(x, L - 9, rim - 7, WIDE + 18, 12, 6, C.yellow); box(x, cx - 16, rim - 12, 32, 34 * up + 4, 7, C.yellow); circle(x, cx, rim + 4, 5 * up, C.ink); }
      x.restore();
      if (held >= 0) paint(held);

      bits = bits.filter((b) => (b.l -= dt) > 0);
      for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 1100 * dt; circle(x, b.x, b.y, b.s * clamp(b.l * 2.4), b.c); }

      // name tag, except behind the headline, where the strip below still has the name
      const tag = eye >= 0 ? eye : now > OPEN + 3.4 && t - played[last < 0 ? 0 : last] < 2.6 ? last : -1;
      if (tag >= 0 && tidy < 0 && things[tag].y * u > sky + 70 * u) {
        const b = things[tag], f = Math.max(27, (15 * k) / u);
        x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
        const tw = x.measureText(toyList[tag].name).width + f * 1.4, px = clamp(b.x, tw / 2 + 8, W - tw / 2 - 8), py = Math.max(b.y - 88 - (played[tag] > t - 1.7 ? 26 : 0), f);
        box(x, px - tw / 2, py - f * 0.85, tw, f * 1.7, f * 0.85, C.ink);
        x.fillStyle = C.ink; x.beginPath(); x.moveTo(px - 11, py + f * 0.7); x.lineTo(px, py + f * 1.35); x.lineTo(px + 11, py + f * 0.7); x.fill();
        text(x, toyList[tag].name, px, py + f * 0.05, f, C.white);
      }
      x.restore();
      if (shell.current) shell.current.style.cursor = held >= 0 ? "grabbing" : over >= 0 ? "grab" : "";

      if (tidy >= 0 && t - tidy > 2.1) { tidy = -1; round = t; out.fill(false); things.forEach((b) => { b.vx = b.vy = b.spin = 0; }); }
    };
  }, []);

  useEffect(() => {
    const el = shell.current;
    if (!el) return;
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect(), m = hand.current, x = e.clientX - r.left, y = e.clientY - r.top;
      if (m.over) m.moved += Math.hypot(x - m.x, y - m.y);
      m.x = x; m.y = y; m.over = true;
    };
    const press = (e: PointerEvent) => { hand.current.over = false; at(e); down.current = true; setTouched(true); };
    const lift = (e: PointerEvent) => { down.current = false; if (e.pointerType !== "mouse") hand.current.over = false; };
    const leave = () => { if (!down.current) hand.current.over = false; };
    const move = (e: PointerEvent) => { if (down.current || e.target === el || el.contains(e.target as Node)) at(e); };
    el.addEventListener("pointerdown", press);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", lift);
    window.addEventListener("pointercancel", lift);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointerdown", press);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", lift);
      window.removeEventListener("pointercancel", lift);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const toy = toyList[chosen], app = apps.find((a) => a.name === toy.name)!;

  return (
    <div className="relative">
      <div ref={shell} className="relative select-none [touch-action:pan-y]">
        <Scene
          start={start}
          still={5}
          label="A pink toy chest rattles, bursts open, and throws out 18 toys, one for each app: a bobblehead mockingbird, an instant camera, a wind-up crab, a crystal ball, a boombox, and more. They bounce, roll, and pile up on the floor."
          className="-mt-[240px] h-[660px] sm:h-[max(570px,calc(100svh-254px))] sm:max-h-[900px]"
        />
        {!touched && !calm && <p className="pointer-events-none absolute left-1/2 bottom-[calc((100%-240px)*0.69)] hidden -translate-x-1/2 rounded-full bg-white px-5 py-2 font-display text-xl font-bold lg:block">Grab a toy and throw</p>}
      </div>
      <div className="relative bg-soap-ink px-5 py-6 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-h-[148px] flex-col justify-center gap-4 sm:min-h-[92px] sm:flex-row sm:items-center sm:justify-start sm:gap-7">
            <p className="max-w-xl">
              <strong className="block font-display text-3xl font-extrabold leading-none text-soap-yellow">{toy.name}</strong>
              <span className="mt-1.5 block text-lg leading-snug">{toy.fun}</span>
            </p>
            <Pill to={app.url!} look="yellow" size="sm" className="self-start sm:self-center">Open {toy.name}</Pill>
          </div>
          {!calm && <div className="flex flex-wrap items-center gap-3 lg:shrink-0 lg:flex-nowrap">
            <button type="button" className={button} onClick={() => { order.current = "shake"; }}><Vibrate className="h-5 w-5" aria-hidden="true" />Shake the floor</button>
            <button type="button" className={button} onClick={() => { order.current = "tidy"; }}><PackageOpen className="h-5 w-5" aria-hidden="true" />Dump the box again</button>
          </div>}
        </div>
      </div>
    </div>
  );
}
