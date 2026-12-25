import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, text } from "@/components/scene/draw";
import { cart, CARTS, cloud, dork, plate, tree } from "./derby";

/* A finished cart waits at the start gate with an empty seat. Dork waves the reader over. */
function start() {
  return ({ x, w, h, t }: Frame) => {
    const s = h / 330, vw = w / s, wide = vw > 700, ground = 282, cx = vw / 2 + (wide ? 40 : 34);
    x.clearRect(0, 0, w, h); x.save(); x.scale(s, s);
    for (let i = 0; i < 6; i++) { const span = vw + 200; cloud(x, ((i * 231 + t * 12) % span) - 100, 44 + (i % 3) * 34, 14 + (i % 2) * 5); }
    for (let i = -1; i < vw / 190 + 1; i++) circle(x, i * 210 + 40, ground + 90, 150, "#8fc52a");
    if (wide) for (const [k, z] of [[0.06, 104], [0.17, 78], [0.83, 88], [0.94, 112]] as const) tree(x, vw * k, ground + 4, z);
    x.fillStyle = C.ink; x.fillRect(0, ground, vw, 60); x.fillStyle = C.white; x.fillRect(0, ground, vw, 6);
    for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) box(x, cx + 134 + j * 9, ground + 7 + i * 9, 9, 9, 0, C.white);
    for (const m of [-1, 1]) box(x, cx + m * 152 - 5, 66, 10, ground - 66, 3, C.ink);
    box(x, cx - 176, 30, 352, 58, 16, C.blue); text(x, "Your seat is ready", cx, 60, 32, C.white);
    // the arrow bounces over the empty seat
    x.save(); x.translate(cx + 8, 138 + Math.abs(Math.sin(t * 4)) * 12); x.fillStyle = C.pink; x.beginPath(); x.moveTo(0, 24); x.lineTo(-19, 2); x.lineTo(-8, 2); x.lineTo(-8, -20); x.lineTo(8, -20); x.lineTo(8, 2); x.lineTo(19, 2); x.fill(); x.restore();
    x.save(); x.translate(cx, ground + 3 + Math.sin(t * 17) * 0.8); x.scale(1.4, 1.4); cart(x, t, 0, CARTS[0], { flagColor: C.yellow, idea: "bulb" }); x.restore();
    x.save(); x.translate(cx - (wide ? 232 : 0), ground + (wide ? 4 : 0)); if (wide) { x.scale(1.35, 1.35); dork(x, t, { up: 0.75 + 0.25 * Math.sin(t * 6) }); } x.restore();
    if (wide) plate(x, "Hop in!", cx - 232, 146, 23, C.white);
    x.restore();
  };
}

export function YourSeat() {
  return <Scene start={start} still={1.2} label="A finished derby cart waits at the start gate with an empty seat, and Dork waves you over." className="h-[300px] sm:h-[380px]" />;
}
