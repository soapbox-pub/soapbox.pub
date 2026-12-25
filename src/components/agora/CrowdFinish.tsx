import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { AGORA, CAST, curve, figure, gift, heart, tag } from "./people";

/* A crowd carries one campaign's progress bar to a finish line. Neighbors along the road add a gift and join in. */

const LOOP = 15.5, ARRIVE = 10, GOAL = 10000;

function start() {
  const paper = confetti(33);
  let party = -1, cheers = -1;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP, tall = w < h * 1.25, u = Math.min(h, w * 1.05), px1 = w / Math.max(1, x.canvas.clientWidth);
    const N = tall ? 7 : 14, joinAt = (i: number) => (i < 2 ? -1 : 0.9 + ((i - 2) / (N - 2)) * 7.6);
    const speed = u * 0.42;
    // The run eases to a stop at the line.
    const dist = (s: number) => speed * (s < ARRIVE - 1 ? s : ARRIVE - 1 + (1 - Math.pow(1 - clamp((s - ARRIVE + 1) / 2), 2)));
    const road = dist(now), end = dist(LOOP), moving = now < ARRIVE + 0.7, won = now > ARRIVE;
    x.clearRect(0, 0, w, h);

    // sky
    const cloud = (cx: number, cy: number, s: number) => { for (const [a, b, z] of [[-1.3, 0.25, 0.8], [0, -0.1, 1.15], [1.3, 0.25, 0.8]]) circle(x, cx + a * s, cy + b * s, z * s, C.white); box(x, cx - 2.1 * s, cy + 0.2 * s, 4.2 * s, 0.85 * s, 0.42 * s, C.white); };
    for (let i = 0; i < 5; i++) cloud((((i * 0.29 * w - t * u * 0.02 - road * 0.05) % (w * 1.45)) + w * 1.45) % (w * 1.45) - w * 0.2, h * (0.1 + (i % 3) * 0.085), u * (0.03 + (i % 2) * 0.013));
    // hills
    const floor = h * 0.86;
    const hills = (k: number, y: number, r: number, c: string) => { const step = r * 1.55, off = (road * k) % step; for (let i = -1; i * step - off < w + r; i++) circle(x, i * step - off, y, r, c); };
    hills(0.12, floor + u * 0.26, u * 0.5, "#12b87a");
    hills(0.28, floor + u * 0.27, u * 0.4, "#0fa060");
    // houses and trees along the way
    const step = u * 0.62, off = (road * 0.6) % step, first = Math.floor((road * 0.6) / step);
    for (let i = -1; i * step - off < w + step; i++) {
      const n = i + first, l = i * step - off, s = u * (0.13 + (((n * 7) % 3) + 3) % 3 * 0.012);
      if (((n % 2) + 2) % 2) { x.fillStyle = C.ink; x.fillRect(l - s * 0.07, floor - s * 0.7, s * 0.14, s * 0.7); circle(x, l, floor - s * 1.02, s * 0.5, C.lime); circle(x, l - s * 0.3, floor - s * 0.76, s * 0.34, C.lime); circle(x, l + s * 0.3, floor - s * 0.76, s * 0.34, C.lime); }
      else { const c = [C.pink, C.yellow, C.cyan, C.white][(((n / 2) % 4) + 4) % 4 | 0]; box(x, l - s * 0.6, floor - s, s * 1.2, s, 0, c); x.fillStyle = C.ink; x.beginPath(); x.moveTo(l - s * 0.75, floor - s * 0.97); x.lineTo(l, floor - s * 1.55); x.lineTo(l + s * 0.75, floor - s * 0.97); x.fill(); box(x, l - s * 0.14, floor - s * 0.5, s * 0.28, s * 0.5, s * 0.04, C.ink); box(x, l - s * 0.45, floor - s * 0.75, s * 0.22, s * 0.22, 0, C.blue); box(x, l + s * 0.23, floor - s * 0.75, s * 0.22, s * 0.22, 0, C.blue); }
    }
    box(x, 0, floor, w, h - floor + 4, 0, C.ink);
    x.fillStyle = C.yellow;
    for (let px = -((road % (u * 0.2))); px < w; px += u * 0.2) x.fillRect(px, floor + (h - floor) * 0.62, u * 0.1, Math.max(3, u * 0.011));

    // where the bar and the finish line meet
    const size = h * (tall ? 0.27 : 0.33), barW = tall ? w * 0.82 : w * 0.56, barL = tall ? w * 0.06 : w * 0.07, barH = Math.max(u * 0.085, 34 * px1), front = barL + barW;
    const line = front + u * 0.05 + (end - road);

    // the school, waiting past the line
    const sw = tall ? w * 0.5 : Math.min(w * 0.3, u * 0.62), sh = sw * 0.56, sl = tall ? w * 0.25 + (end - road) * 0.8 : line + (w - front - u * 0.05 - sw) * 0.62, sb = tall ? floor - h * 0.37 : floor;
    const school = () => {
      if (sl > w * 1.1) return;
      const up = won ? ease((now - ARRIVE) / 0.8) : 0;
      if (tall) box(x, sl - sw * 0.12, sb, sw * 1.24, h * 0.02, h * 0.01, "#0b7a48");
      box(x, sl, sb - sh, sw, sh, 0, up ? C.yellow : "#d8cfa8");
      box(x, sl + sw * 0.36, sb - sh * 1.42, sw * 0.28, sh * 1.42, 0, up ? C.white : "#c9c2d6");
      x.fillStyle = up ? AGORA : "#8d7f9c";
      box(x, sl - sw * 0.03, sb - sh * 1.05, sw * 0.4, sh * 0.13, sh * 0.03, up ? AGORA : "#8d7f9c"); box(x, sl + sw * 0.63, sb - sh * 1.05, sw * 0.4, sh * 0.13, sh * 0.03, up ? AGORA : "#8d7f9c");
      x.fillStyle = up ? AGORA : "#8d7f9c"; x.beginPath(); x.moveTo(sl + sw * 0.31, sb - sh * 1.4); x.lineTo(sl + sw / 2, sb - sh * 1.78); x.lineTo(sl + sw * 0.69, sb - sh * 1.4); x.fill();
      for (const q of [0.06, 0.2, 0.7, 0.84]) for (const v of [0.76, 0.4]) box(x, sl + sw * q, sb - sh * v, sw * 0.1, sh * 0.22, sh * 0.02, up ? C.blue : "#5a5070");
      box(x, sl + sw * 0.43, sb - sh * 0.42, sw * 0.14, sh * 0.42, sw * 0.07, C.ink);
      // the bell
      circle(x, sl + sw / 2, sb - sh * 1.12, sw * 0.085, C.ink);
      x.save(); x.translate(sl + sw / 2, sb - sh * 1.2); x.rotate(won ? Math.sin(t * 12) * 0.5 : 0); x.fillStyle = C.yellow; x.beginPath(); x.arc(0, sw * 0.035, sw * 0.04, Math.PI, 0); x.lineTo(sw * 0.055, sw * 0.085); x.lineTo(-sw * 0.055, sw * 0.085); x.fill(); circle(x, 0, sw * 0.095, sw * 0.016, C.yellow); x.restore();
      if (up) for (let i = 0; i < 5; i++) {
        const out = ease((now - ARRIVE - 0.3 - i * 0.1) / 0.7), s = size * 0.52, px = sl + sw * 0.5 + (i - 2) * sw * 0.235 * out;
        if (out > 0) figure(x, px, sb - Math.abs(Math.sin(t * 7 + i)) * s * 0.12, s, CAST[(i * 3 + 1) % 10], { left: [-0.65, -0.8], right: [0.65, -0.8 + Math.sin(t * 8 + i) * 0.15] });
      }
    };
    school();

    // finish line
    if (line < w + u * 0.2) {
      const top = tall ? floor - size * 1.62 : floor - size * 1.75, q = u * 0.028;
      box(x, line - q / 2, top, q, floor - top, q / 2, C.white);
      if (!won) { x.strokeStyle = AGORA; x.lineWidth = u * 0.016; x.beginPath(); x.moveTo(line, floor - size * 0.62); x.lineTo(line + u * 0.03, floor - size * 0.6); x.stroke(); }
      const fw = u * 0.17, fh = u * 0.115, c = fh / 3;
      for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) { x.fillStyle = (a + b) % 2 ? C.ink : C.white; x.fillRect(line + (a * fw) / 5, top + b * c + Math.sin(t * 5 + a * 0.8) * u * 0.006, fw / 5 + 1, c + 1); }
    }

    // the runners and the ones about to join
    const beat = moving ? t * 9.5 : 0, bob = moving ? Math.abs(Math.sin(beat)) * size * 0.02 : Math.abs(Math.sin(t * 6)) * size * 0.05;
    const slot = (i: number) => barL + barW * (0.5 + (i % 2 ? 1 : -1) * (Math.ceil(i / 2) / N) * 0.94 - (N % 2 ? 0 : 0.03));
    const barY = floor - size * 1.02 - barH * 0.5 - bob;
    let raised = 0.08;
    const back: Array<() => void> = [];
    for (let i = 0; i < N; i++) {
      const at = joinAt(i), px = slot(i), wait = now < at, s = size * (0.94 + ((i * 5) % 4) * 0.02), p = CAST[(i * 7 + 3) % 10];
      if (!wait) raised += i < 2 ? 0 : 0.88 / (N - 2) * ease((now - at) / 0.7);
      const sx = wait ? px + (dist(at) - road) : px;
      if (sx > w + s) continue;
      const jump = clamp((now - at) / 0.45);
      back.push(() => figure(x, sx, floor + h * 0.012 + (i % 3) * h * 0.008 - (wait ? 0 : Math.sin(jump * Math.PI) * size * 0.12), s, p,
        wait ? { left: [-0.66, -0.62 + Math.sin(t * 8 + i) * 0.16], right: [0.62, -0.3], look: -1 } : { stride: moving ? beat + i * 1.9 : undefined, left: [-0.42, -0.86], right: [0.42, -0.86], look: 1 }));
      if (wait) back.push(() => gift(x, sx + s * 0.22, floor - s * 0.76, u * 0.026));
      else if (jump < 1 && i > 1) back.push(() => gift(x, curve(sx + s * 0.22, sx + s * 0.1, sx, jump), curve(floor - s * 0.76, barY - barH * 2.4, barY, jump), u * 0.03));
    }
    if (won) raised = 1;

    back.forEach((d) => d());

    // the bar itself
    x.save();
    x.translate(barL + barW / 2, barY); x.rotate(moving ? Math.sin(t * 4.7) * 0.008 : 0); x.translate(-barW / 2, -barH / 2);
    box(x, -barH * 0.14, -barH * 0.14, barW + barH * 0.28, barH * 1.28, barH * 0.64, C.ink);
    box(x, 0, 0, barW, barH, barH / 2, C.white);
    const fill = Math.max(barH, barW * raised);
    box(x, 0, 0, fill, barH, barH / 2, AGORA);
    const money = won ? GOAL : Math.round((raised * GOAL) / 50) * 50, f = barH * 0.56;
    x.font = `800 ${f}px "Outfit Variable", Outfit, sans-serif`;
    const words = `$${money.toLocaleString("en-US")}`, tw = x.measureText(words).width;
    if (fill > tw + barH) text(x, words, fill - barH * 0.42, barH * 0.54, f, C.white, "right"); else text(x, words, fill + barH * 0.3, barH * 0.54, f, C.ink, "left");
    if (raised < 0.72) text(x, `$${GOAL.toLocaleString("en-US")}`, barW - barH * 0.45, barH * 0.54, f, "#8a7fa0", "right", 700);
    x.restore();
    const cf = Math.max(u * 0.042, 17 * px1);
    if (!won) tag(x, "Rebuild our school", barL + barW / 2, barY - barH * 0.62 - cf * 1.25, cf, C.ink, C.white, w);

    if (won && party !== Math.floor(t / LOOP)) { party = Math.floor(t / LOOP); for (let i = 0; i < 8; i++) paper.burst(w * (0.06 + i * 0.125), h * 0.34, 20, u * 0.8); }
    if (won && now < LOOP - 1.5 && Math.floor(t * 1.6) !== cheers) { cheers = Math.floor(t * 1.6); paper.burst(w * (0.15 + ((cheers * 0.37) % 0.7)), h * 0.26, 14, u * 0.5); }
    paper.draw(x, dt, u * 0.011, h * 0.75);
    if (won) {
      const z = spring(clamp((now - ARRIVE - 0.1) * 2.6)), bf = Math.max(u * 0.09, (tall ? 28 : 34) * px1);
      x.save(); x.translate(barL + barW / 2, tall ? h * 0.084 : barY - barH * 0.7 - bf * 1.25); x.rotate(-0.03); x.scale(z, z);
      const bw = tag(x, "Goal reached", 0, 0, bf, C.yellow, C.ink); heart(x, bw / 2, -bf * 0.7, bf * 0.4, AGORA); x.restore();
    }
  };
}

export function CrowdFinish() {
  return (
    <Scene
      start={start}
      still={12.4}
      label="A small crowd runs down a road carrying a campaign's progress bar for a school. Neighbors along the way each add a gift and join in. The bar fills from $800 to $10,000, the crowd crosses the finish line, the school bell rings, and children run out cheering."
      className="h-[520px] sm:h-[600px]"
    />
  );
}
