import { Scene, type Frame } from "@/components/scene/Scene";
import { C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { GIFT_COUNT, GIFT_TOTAL, LAND, LAND_POINTS, PLACES } from "./gifts";
import { AGORA, badge, CAST, curve, gift, heart, tag } from "./people";

/*
 * Donors around the world, and real gifts landing on it. The faces are drawn, and stay off the
 * map, because Bitcoin doesn't record where a donor lives. Places and amounts are real.
 */

type Vec = [number, number, number];
const RAD = Math.PI / 180;

/** Land, as points on a sphere. */
function land(): Vec[] {
  const bits = atob(LAND), turn = Math.PI * (3 - Math.sqrt(5)), out: Vec[] = [];
  for (let i = 0; i < LAND_POINTS; i++) {
    if (!((bits.charCodeAt(i >> 3) >> (i & 7)) & 1)) continue;
    const y = 1 - (2 * (i + 0.5)) / LAND_POINTS, q = Math.sqrt(1 - y * y);
    out.push([q * Math.cos(i * turn), y, q * Math.sin(i * turn)]);
  }
  return out;
}
const at = (lat: number, lng: number): Vec => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD)];

const DONORS = 9;
const BACKS = [C.pink, C.cyan, C.white, C.green, C.violet, C.yellow, C.pink, C.white, C.cyan];
/** Seconds between gifts, and seconds in the air. */
const EVERY = 0.5, AIR = 1.2;

interface Flight { from: number; place: number; usd: number; at: number; bend: number; said: boolean }

function start() {
  const dots = land(), spots = PLACES.map((p) => at(p.lat, p.lng)), paper = confetti(9);
  // Each place in turn: its gifts arrive in up to four handfuls, each shown by its largest, so the count is complete.
  const plan = PLACES.flatMap((p, place) => {
    const n = Math.min(4, p.gifts.length), out: Array<{ place: number; usd: number; count: number }> = [];
    for (let i = 0; i < n; i++) {
      const bundle = p.gifts.slice(Math.floor((i * p.gifts.length) / n), Math.floor(((i + 1) * p.gifts.length) / n));
      out.push({ place, usd: Math.max(...bundle), count: bundle.length });
    }
    return out;
  });
  const sums = PLACES.map((p) => p.gifts.reduce((a, b) => a + b, 0));
  let flights: Flight[] = [], next = 1.1, step = 0, turn = 0, spin = -PLACES[0].lng - 35, count = 0, shown = 0, gifts = 0, done = -1;
  let lit = PLACES.map(() => ({ n: 0, hit: -9, usd: 0 }));

  return ({ x, w, h, t, dt }: Frame) => {
    x.clearRect(0, 0, w, h);
    const u = Math.min(w, h), cx = w / 2, cy = h * 0.5, R = u * 0.325, orbit = u * 0.425, face = u * 0.053;

    // Turn the world to face the next place.
    const goal = PLACES[plan[Math.min(step, plan.length - 1)].place].lng;
    const over = done >= 0;
    let gap = ((-goal - spin) % 360 + 540) % 360 - 180;
    if (over) gap = -34;
    spin += gap * Math.min(1, dt * (over ? 1.1 : 1.9));
    const tilt = 14 * RAD, a = spin * RAD, ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
    const see = ([px, py, pz]: Vec): Vec => {
      // east to the right, north up, toward the reader
      const e = px * sa + pz * ca, f = px * ca - pz * sa;
      return [cx + e * R, cy - (py * ct - f * st) * R, py * st + f * ct];
    };

    // the world
    circle(x, cx, cy, R * 1.055, C.white);
    circle(x, cx, cy, R, C.blue);
    x.fillStyle = "#2ee66b";
    for (const d of dots) {
      const [px, py, z] = see(d);
      if (z < 0.03) continue;
      const k = R * 0.0255 * (0.35 + 0.65 * z);
      x.beginPath(); x.arc(px, py, k, 0, 7); x.fill();
    }

    const seat = (i: number): [number, number] => {
      const q = (i / DONORS) * Math.PI * 2 + t * 0.045;
      return [cx + Math.cos(q) * orbit * 1.02, cy + Math.sin(q) * orbit];
    };

    // Send the next gift once its place has come around.
    if (!over && step < plan.length && t > next && Math.abs(gap) < 42) {
      const g = plan[step], [tx, ty] = see(spots[g.place]);
      // whoever sits nearest, but not the same donor twice running
      const order = Array.from({ length: DONORS }, (_, i) => i).sort((p, q) => Math.hypot(seat(p)[0] - tx, seat(p)[1] - ty) - Math.hypot(seat(q)[0] - tx, seat(q)[1] - ty));
      const from = order[1 + (turn++ * 2) % 5];
      flights.push({ from, place: g.place, usd: g.usd, at: t, bend: turn % 2 ? 1 : -1, said: false });
      next = t + (plan[step + 1]?.place === g.place ? EVERY : EVERY * 1.5);
      step++;
    }

    // places already reached stay lit
    lit.forEach((l, i) => {
      if (!l.n) return;
      const [px, py, z] = see(spots[i]);
      if (z < 0.08) return;
      const r = R * (0.032 + Math.min(0.034, Math.sqrt(sums[i]) * 0.0005)) * (0.5 + 0.5 * z), pop = clamp((t - l.hit) / 0.7);
      if (pop < 1) { x.globalAlpha = 1 - pop; circle(x, px, py, r + R * 0.2 * ease(pop), C.yellow); x.globalAlpha = 1; }
      circle(x, px, py, r * 1.35, C.white);
      circle(x, px, py, r, AGORA);
    });

    // gifts in the air, each leaving a trail of light
    flights = flights.filter((f) => t - f.at < AIR + 0.1);
    for (const f of flights) {
      const [ax, ay] = seat(f.from), [bx, by] = see(spots[f.place]), k = clamp((t - f.at) / AIR), e = k * k * (3 - 2 * k);
      const mx = (ax + bx) / 2, my = (ay + by) / 2, ox = mx - cx, oy = my - cy, ol = Math.hypot(ox, oy) || 1;
      const qx = mx + (ox / ol) * R * 0.55 + (by - ay) * 0.34 * f.bend, qy = my + (oy / ol) * R * 0.55 - (bx - ax) * 0.34 * f.bend;
      x.strokeStyle = C.yellow; x.lineCap = "round";
      const tail = Math.max(0, e - 0.42);
      for (let s = 0; s < 10; s++) {
        const p = tail + ((e - tail) * s) / 10, q = tail + ((e - tail) * (s + 1)) / 10;
        x.lineWidth = u * 0.013 * (0.2 + s * 0.09);
        x.beginPath(); x.moveTo(curve(ax, qx, bx, p), curve(ay, qy, by, p)); x.lineTo(curve(ax, qx, bx, q), curve(ay, qy, by, q)); x.stroke();
      }
      if (k < 1) gift(x, curve(ax, qx, bx, e), curve(ay, qy, by, e), u * 0.021);
      else if (!f.said) {
        f.said = true;
        const l = lit[f.place], bundle = plan.filter((g) => g.place === f.place)[l.n];
        l.n++; l.hit = t; l.usd = f.usd;
        gifts += bundle?.count ?? 1;
        const share = PLACES[f.place].gifts.length ? (bundle?.count ?? 1) / PLACES[f.place].gifts.length : 0;
        count += sums[f.place] * share;
        paper.burst(bx, by, 7, u * 0.22);
        if (gifts >= GIFT_COUNT) { count = GIFT_TOTAL; done = t; for (let i = 0; i < 6; i++) paper.burst(cx + Math.cos(i) * R, cy + Math.sin(i) * R, 14, u * 0.5); }
      }
    }

    // donors
    for (let i = 0; i < DONORS; i++) {
      const [px, py] = seat(i), mine = flights.find((f) => f.from === i), k = mine ? clamp((t - mine.at) / 0.4) : 1;
      const jump = over ? Math.abs(Math.sin(t * 5 + i)) * face * 0.25 : Math.sin(k * Math.PI) * face * 0.35;
      badge(x, px, py - jump, face * (1 + Math.sin(k * Math.PI) * 0.12), CAST[i % CAST.length], BACKS[i], clamp((cx - px) / R, -1, 1), 1);
    }

    // what just arrived
    const f = Math.max(u * 0.034, 15 * (w / Math.max(1, x.canvas.clientWidth)));
    lit.forEach((l, i) => {
      const age = t - l.hit;
      if (over || age > 1.15 || lit.some((o) => o.hit > l.hit)) return;
      const [px, py] = see(spots[i]), z = spring(clamp(age / 0.22));
      const words = `$${l.usd.toLocaleString("en-US")} to ${PLACES[i].name}`;
      x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
      const half = x.measureText(words).width / 2 + f;
      x.save(); x.translate(clamp(px, half, w - half), py - R * 0.2); x.scale(z, z);
      tag(x, words, 0, 0, f, C.ink, C.white);
      x.restore();
    });
    paper.draw(x, dt, u * 0.0075, h * 0.35);

    // the running total
    shown += (count - shown) * Math.min(1, dt * 6);
    if (over) {
      const z = spring(clamp((t - done - 0.2) * 2.4));
      x.save(); x.translate(cx, cy); x.scale(z, z);
      x.fillStyle = C.white; x.beginPath(); x.roundRect(-R * 0.83, -R * 0.42, R * 1.66, R * 0.84, R * 0.2); x.fill();
      heart(x, 0, -R * 0.44, R * 0.15, AGORA);
      text(x, `$${GIFT_TOTAL.toLocaleString("en-US")}`, 0, -R * 0.08, R * 0.36, C.ink);
      text(x, `in ${GIFT_COUNT} gifts, delivered`, 0, R * 0.21, R * 0.135, C.ink, "center", 700);
      x.restore();
      if (t - done > 6.5) { flights = []; step = 0; next = t + 1.2; count = shown = gifts = 0; done = -1; lit = PLACES.map(() => ({ n: 0, hit: -9, usd: 0 })); }
    } else if (gifts) {
      tag(x, `$${Math.round(shown).toLocaleString("en-US")} in ${gifts} ${gifts === 1 ? "gift" : "gifts"}`, cx, cy + R * 0.8, f * 1.3, C.white, C.ink);
    }
  };
}

export function GiftGlobe({ className }: { className?: string }) {
  return (
    <Scene
      start={start}
      still={9.9}
      label={`Donors around a turning globe send gifts of light to ${PLACES.map((p) => p.name).join(", ")}. The counter climbs to $${GIFT_TOTAL.toLocaleString("en-US")} in ${GIFT_COUNT} gifts.`}
      className={className}
    />
  );
}
