import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, ease, spring, text } from "@/components/scene/draw";
import { getProduct, type ProductId } from "@/lib/ecosystem";
import { FOLKS, GRAIN, person, WOOD } from "./square";

const LOOP = 5.2;

/** One market stall. Neighbors walk up, take the product, and pay nothing. */
function stall(id: ProductId, keeper: number, guests: number[], offset: number) {
  const p = getProduct(id);
  return () => {
    const logo = new Image();
    logo.src = p.icon;
    const badge = (x: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
      circle(x, cx, cy, r * 1.15, C.white); circle(x, cx, cy, r, p.color);
      if (!logo.complete || !logo.naturalWidth) return;
      const z = r * 2 * p.iconScale, a = logo.naturalWidth / logo.naturalHeight, lw = z * Math.min(1, a), lh = z / Math.max(1, a);
      x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.drawImage(logo, cx - lw / 2, cy - lh / 2, lw, lh); x.restore();
    };
    return ({ x, w, h, t }: Frame) => {
      const run = t + offset, now = run % LOOP, who = guests[Math.floor(run / LOOP) % guests.length], s = Math.min(h * 0.0215, w * 0.0165), ground = h * 0.93, cx = w * 0.5, half = Math.min(w * 0.47, s * 29);
      x.clearRect(0, 0, w, h);
      x.fillStyle = "#f0a81a"; x.beginPath(); x.ellipse(cx, ground, half * 1.02, s * 2.6, 0, 0, 7); x.fill();
      const top = h * 0.05, roof = s * 11;
      // back wall and posts
      box(x, cx - half * 0.9, top + roof * 0.6, half * 1.8, ground - top - roof * 0.6 - s * 6, 0, "#fff3cf");
      for (const e of [-1, 1]) box(x, cx + e * half * 0.9 - s * 0.8, top + s * 3, s * 1.6, ground - top - s * 3, s * 0.4, GRAIN);
      // the shopkeeper
      const given = now > 2.1 && now < 3.5, kx = cx + half * 0.3;
      person(x, kx, ground - s * 2.2, s * 1.02, FOLKS[keeper], { l: given ? [-9, -13.5] : undefined, r: given ? undefined : [6.6, -17 + Math.sin(run * 5) * 1.6], mood: given ? "cheer" : "smile", look: -0.6 });
      // the counter
      const ct = ground - s * 11;
      box(x, cx - half * 0.86, ct, half * 1.72, ground - ct, s * 0.8, GRAIN);
      for (let i = 0; i < 3; i++) box(x, cx - half * 0.86 + s * 0.5, ct + s * 0.5 + i * ((ground - ct - s * 0.5) / 3), half * 1.72 - s, (ground - ct - s * 0.5) / 3 - s * 0.5, s * 0.5, WOOD);
      box(x, cx - half * 0.93, ct - s * 1.6, half * 1.86, s * 2.4, s * 0.9, "#f0ab5c");
      // the price
      const paid = now > 2.3 && now < 3.7 ? spring(clamp((now - 2.3) * 4)) : 1, tx = cx + half * 0.5, ty = ct + (ground - ct) * 0.52;
      x.save(); x.translate(tx, ty); x.rotate(-0.05); x.scale(0.86 + paid * 0.14, 0.86 + paid * 0.14); box(x, -s * 7.4, -s * 3.6, s * 14.8, s * 7.2, s * 1.6, now > 2.3 && now < 3.7 ? C.yellow : C.white); text(x, "$0.00", 0, s * 0.3, s * 5, C.ink); x.restore();
      // things to take, already on the counter
      for (let i = 0; i < 2; i++) badge(x, cx - half * 0.1 - i * s * 6.6, ct - s * 4.3, s * 2.4);
      // the awning
      const n = 8, sw = (half * 2) / n;
      for (let i = 0; i < n; i++) { const l = cx - half + i * sw, c = i % 2 ? C.white : p.color === "#ffffff" ? C.blue : p.color; x.fillStyle = c; x.beginPath(); x.moveTo(cx + (l - cx) * 0.9, top); x.lineTo(cx + (l + sw - cx) * 0.9, top); x.lineTo(l + sw + 0.5, top + roof * 0.72); x.lineTo(l, top + roof * 0.72); x.fill(); x.beginPath(); x.arc(l + sw / 2, top + roof * 0.71, sw / 2, 0, Math.PI); x.fill(); }
      // a neighbor comes by
      const come = ease(now / 1.7), go = clamp((now - 3.3) / 1.7), stop = cx - half * 0.52, gx = -s * 10 + (stop + s * 10) * come - go * go * (stop + s * 12), happy = now > 2.5;
      const moving = now < 1.5 || now > 3.35, dir = now > 3.3;
      const held = clamp((now - 2.1) / 0.45), hopY = happy && !moving ? Math.abs(Math.sin(now * 9)) * s * 2 : 0;
      person(x, gx, ground + s * 1.2 - hopY, s, FOLKS[who], { step: moving ? run * 11 : undefined, flip: dir, l: happy ? [-6.4, -25.5] : undefined, r: held > 0 && !happy ? [8.4, -13.5] : happy ? [6.4, -25.5] : undefined, mood: happy ? "cheer" : "smile", look: 0.7 });
      if (now > 2.1) { const k = (FOLKS[who].size ?? 1), fx = kx - s * 9, fy = ct - s * 5, bx = gx, by = ground - s * 30.5 * k - hopY, q = ease(held); badge(x, fx + (bx - fx) * q, fy + (by - fy) * q - Math.sin(q * Math.PI) * s * 5, s * 3.4); }
    };
  };
}

const stalls: Array<{ id: ProductId; to: string; keeper: number; guests: number[]; line: string }> = [
  { id: "din", to: "/din", keeper: 9, guests: [2, 10, 7], line: "A whole operating system, with an AI assistant that works for you." },
  { id: "ditto", to: "/ditto", keeper: 6, guests: [8, 3, 11], line: "Social media you decorate yourself, with games, themes, and no ads." },
  { id: "armada", to: "/armada", keeper: 13, guests: [6, 12, 5], line: "Encrypted chat, voice, and video for your group." },
  { id: "agora", to: "/agora", keeper: 4, guests: [1, 9, 2], line: "Bitcoin fundraising that goes straight from donor to cause." },
  { id: "shakespeare", to: "/shakespeare", keeper: 7, guests: [10, 0, 4], line: "An app builder that turns a description into a working app." },
  { id: "npanel", to: "/npanel", keeper: 12, guests: [13, 8, 3], line: "Hosting for your websites, on a server you own." },
];

function Stall({ id, to, keeper, guests, line, i }: (typeof stalls)[number] & { i: number }) {
  const p = getProduct(id);
  const start = useMemo(() => stall(id, keeper, guests, i * 0.87), [id, keeper, guests, i]);
  return (
    <Link to={to} className="group block rounded-[2rem] outline-none focus-visible:ring-4 focus-visible:ring-soap-blue">
      <Scene start={start} still={2.9 - ((i * 0.87) % LOOP) + (i * 0.87 > 2.8 ? LOOP : 0)} label={`A market stall gives ${p.name} away for $0.00`} className="aspect-[5/3.6]" />
      <h3 className="mt-4 flex items-center gap-2 font-display text-3xl font-extrabold leading-tight decoration-[4px] underline-offset-4 group-hover:underline group-focus-visible:underline">
        {p.name} <ArrowRight className="h-6 w-6 shrink-0" aria-hidden="true" />
      </h3>
      <p className="mt-1 text-lg leading-relaxed">{line}</p>
    </Link>
  );
}

export function FreeMarket() {
  return (
    <ul className="mt-14 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {stalls.map((o, i) => <li key={o.id}><Stall {...o} i={i} /></li>)}
    </ul>
  );
}
