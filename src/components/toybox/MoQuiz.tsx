import { useRef, useState } from "react";
import { Star } from "lucide-react";
import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, circle, clamp, confetti, ease, spring, text } from "@/components/scene/draw";
import { useCalm } from "@/components/scene/useCalm";
import { Pill } from "@/components/site";
import { cn } from "@/lib/utils";
import type { Pose } from "./drawToys";

/* A short RangerStar quiz. Mo asks, the visitor answers, and Mo has opinions. */

interface Question {
  ask: string;
  answers: string[];
  right: number;
  yes: string;
  no: string;
}

const questions: Question[] = [
  { ask: "Who's eating my milkweed?", answers: ["A monarch caterpillar", "A tomato hornworm", "A tiny zebra"], right: 0, yes: "Correct. Monarch caterpillars eat milkweed and refuse all other food. Picky. I respect that.", no: "No. That's a monarch caterpillar, and milkweed is the only thing on the menu." },
  { ask: "Name the bird in the party clothes.", answers: ["Blue jay", "Painted bunting", "Escaped parrot"], right: 1, yes: "Painted bunting. Lucky guess. I'm still watching you.", no: "Painted bunting. A real, wild, Texas bird. Go outside more." },
  { ask: "Which bird represents the great state of Texas?", answers: ["Northern cardinal", "Greater roadrunner", "Northern mockingbird"], right: 2, yes: "The northern mockingbird. Handsome, talented, and asking you this question.", no: "Look at who's asking. It's the mockingbird. It has always been the mockingbird." },
  { ask: "How many ecoregions does Texas have?", answers: ["One, a hot one", "Three", "Twelve"], right: 2, yes: "Twelve, from pine forest to desert. RangerStar starts with the one you live in.", no: "Twelve! Houston alone sits near a few of them." },
];

/** Little drawings, one for each question. */
function drawing(which: { current: number }, result: { current: number }) {
  return () => {
    const paper = confetti(17);
    let was = -1, since = 0, cheered = -1;
    return ({ x, w, h, t, dt }: Frame) => {
      const q = which.current, u = Math.min(w / 640, h / 360);
      if (q !== was) { was = q; since = 0; }
      since += dt;
      const pop = spring(clamp(since * 2.4));
      x.fillStyle = ["#9be8ff", "#ffb3d2", "#7c52e0", "#ffe58a"][q];
      x.fillRect(0, 0, w, h);
      x.save(); x.translate(w / 2, h / 2); x.scale(u, u); x.lineCap = x.lineJoin = "round";
      const leaf = (px: number, py: number, a: number, s: number, fill: string) => { x.save(); x.translate(px, py); x.rotate(a); x.scale(s, s); x.fillStyle = fill; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(30, -34, 100, -34, 140, 0); x.bezierCurveTo(100, 34, 30, 34, 0, 0); x.fill(); x.strokeStyle = "#ffffff55"; x.lineWidth = 4; x.beginPath(); x.moveTo(8, 0); x.lineTo(128, 0); x.stroke(); x.restore(); };
      if (q === 0) {
        circle(x, 250, -120, 38, C.yellow);
        x.strokeStyle = "#2c8a4b"; x.lineWidth = 16; x.beginPath(); x.moveTo(-190, 220); x.quadraticCurveTo(-170, 60, -200, -110); x.stroke();
        for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + t * 0.2; circle(x, -200 + Math.cos(a) * 30, -120 + Math.sin(a) * 22, 15, i % 2 ? "#ff8a5c" : "#ffb03a"); }
        leaf(-185, 110, 2.7, 0.9, "#38a860"); leaf(-186, 40, -2.6, 0.7, "#2c8a4b");
        // the leaf gets shorter with each bite
        const bite = (t * 0.16) % 1, end = 250 - bite * 130;
        x.save(); x.beginPath(); x.rect(-190, -200, 190 + end, 420); x.clip(); leaf(-186, 72, 0.02, 3.2, "#38a860"); x.restore();
        for (let i = 0; i < 4; i++) circle(x, end + 3, 20 + i * 28, 16, "#9be8ff");
        const head = end - 14;
        for (let i = 9; i >= 0; i--) {
          const wave = Math.sin(t * 5 - i * 0.7), px = head - 26 - i * 25, py = 4 - Math.max(0, wave) * 13;
          circle(x, px, py, 25, "#fff6d8"); x.fillStyle = i % 2 ? C.ink : C.yellow; x.fillRect(px - 7, py - 24, 8, 48); x.fillStyle = i % 2 ? C.yellow : C.ink; x.fillRect(px + 4, py - 23, 7, 46);
          box(x, px - 4, py + 20, 8, 13, 4, C.ink);
        }
        const chew = Math.abs(Math.sin(t * 9)) * 6;
        for (const s of [-1, 1]) { x.strokeStyle = C.ink; x.lineWidth = 6; x.beginPath(); x.moveTo(head + s * 7, -18); x.quadraticCurveTo(head + s * 14, -48, head + s * 24 + Math.sin(t * 4) * 4, -60); x.stroke(); }
        circle(x, head, 4, 29, C.yellow); circle(x, head - 7, -4, 5, C.ink); circle(x, head + 12, -4, 5, C.ink); x.fillStyle = C.ink; x.beginPath(); x.ellipse(head + 5, 13, 8, 2 + chew * 0.7, 0, 0, 7); x.fill();
      } else if (q === 1) {
        x.strokeStyle = "#7a3f10"; x.lineWidth = 18; x.beginPath(); x.moveTo(-340, 116); x.quadraticCurveTo(0, 88, 340, 126); x.stroke(); leaf(170, 108, -0.8, 0.6, "#38a860"); leaf(-220, 108, -2.2, 0.55, "#38a860"); leaf(225, 116, 0.5, 0.5, "#2c8a4b");
        const hop = Math.max(0, Math.sin(t * 3.4)) ** 3 * 46, tilt = Math.sin(t * 1.9) * 0.12;
        x.save(); x.translate(Math.sin(t * 0.7) * 40, 92 - hop); x.scale(1.28, 1.28);
        x.strokeStyle = C.ink; x.lineWidth = 4.5; for (const e of [-12, 9]) { x.beginPath(); x.moveTo(e, -18); x.lineTo(e + 2, 4); x.moveTo(e - 7, 5); x.lineTo(e + 13, 5); x.stroke(); }
        x.fillStyle = "#2f7d45"; x.beginPath(); x.moveTo(-46, -36); x.lineTo(-122, -6 + Math.sin(t * 6) * 5); x.lineTo(-104, -24); x.lineTo(-40, -58); x.fill();
        x.fillStyle = "#ff3d3d"; x.beginPath(); x.ellipse(2, -50, 56, 40, -0.42, 0, 7); x.fill();
        x.fillStyle = "#9ad32c"; x.beginPath(); x.ellipse(-22, -72, 44, 21, -0.5, 0, 7); x.fill();
        x.fillStyle = "#2f7d45"; x.save(); x.translate(-24, -56); x.rotate(-0.42 + (hop > 4 ? Math.sin(t * 30) * 0.5 : 0)); x.beginPath(); x.ellipse(-10, 0, 40, 17, 0, 0, 7); x.fill(); x.fillStyle = "#1c5a30"; x.beginPath(); x.ellipse(-22, 5, 28, 8, 0, 0, 7); x.fill(); x.restore();
        x.save(); x.translate(32, -88); x.rotate(tilt); circle(x, 0, 0, 30, "#2b52d6"); x.strokeStyle = "#ff3d3d"; x.lineWidth = 4; x.beginPath(); x.arc(9, -4, 9.5, 0, 7); x.stroke(); circle(x, 9, -4, 7, C.ink); circle(x, 11, -7, 2.2, C.white);
        x.fillStyle = "#5e6675"; x.beginPath(); x.moveTo(26, -9); x.lineTo(50, 2 + Math.max(0, Math.sin(t * 8)) * -4); x.lineTo(25, 8); x.fill(); x.restore(); x.restore();
      } else if (q === 2) {
        for (let i = 0; i < 2; i++) { x.save(); x.translate(i ? 230 : -230, -200); x.rotate((i ? 1 : -1) * (0.55 + Math.sin(t * 1.4 + i) * 0.1)); x.fillStyle = "#9a78ec"; x.beginPath(); x.moveTo(-14, 0); x.lineTo(14, 0); x.lineTo(92, 460); x.lineTo(-92, 460); x.fill(); x.restore(); }
        x.fillStyle = C.yellow; x.beginPath(); x.ellipse(0, 128, 200, 40, 0, 0, 7); x.fill();
        ["Cardinal?", "Roadrunner?", "Me?"].forEach((s, i) => { const on = Math.floor(t * 1.3) % 3 === i, px = (i - 1) * 200, z = on ? 1.12 : 1; x.save(); x.translate(px, 104 + (on ? -8 : 0)); x.scale(z, z); box(x, -78, -84, 156, 110, 14, on ? C.white : "#c7b4f5"); text(x, s, 0, -10, 24, C.ink); x.restore(); star(x, px, -26 - (on ? 26 : 0), on ? 34 : 22, on ? C.yellow : "#9a78ec", t * (on ? 1.4 : 0)); });
        text(x, "State bird of Texas", 0, -124, 40, C.white);
      } else {
        // Texas, with a patch for each ecoregion
        const map = [[-52, -172], [28, -172], [28, -82], [66, -70], [110, -62], [150, -56], [168, -40], [172, 10], [186, 44], [150, 74], [108, 104], [80, 140], [90, 178], [40, 158], [6, 104], [-28, 74], [-58, 100], [-92, 66], [-138, 8], [-52, 8]];
        x.save(); x.scale(pop, pop); x.beginPath(); map.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fillStyle = C.ink; x.lineWidth = 16; x.strokeStyle = C.ink; x.stroke(); x.fill(); x.clip();
        const spots = [[-110, 30], [-20, -140], [-20, -60], [0, 0], [40, -46], [52, 30], [84, -40], [98, 30], [136, 0], [130, 70], [20, 90], [70, 130]], shades = [C.amber, C.yellow, C.lime, C.pink, C.cyan, C.green, C.white, C.violet, "#2c8a4b", C.blue, "#ffb3d2", "#0fb5a3"];
        spots.forEach(([a, b], i) => { const on = clamp(since * 3 - i * 0.55 - 0.3); circle(x, a, b, 62 * ease(on), shades[i]); });
        spots.forEach(([a, b], i) => { if (since * 3 - i * 0.55 > 1) circle(x, a, b + Math.sin(t * 3 + i) * 3, 9, C.ink); });
        x.restore();
        const n = Math.min(12, Math.floor(Math.max(0, since * 3 - 0.8) / 0.55)); if (n > 0) { circle(x, -210, -80, 62, C.ink); text(x, result.current >= 0 ? "12!" : "?", -210, -76, 60, C.yellow); }
      }
      x.restore();
      if (result.current >= 0 && cheered !== q) { cheered = q; if (result.current === questions[q].right) for (let i = 0; i < 4; i++) paper.burst(w * (0.15 + i * 0.23), h * 0.55, 20, h * 1.1); }
      if (result.current < 0) cheered = -1;
      paper.draw(x, dt, 8 * u, h * 1.6);
    };
  };
}

function star(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, fill: string, turn: number) {
  x.fillStyle = fill; x.beginPath();
  for (let i = 0; i < 10; i++) { const a = turn - Math.PI / 2 + (i / 5) * Math.PI, d = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); }
  x.fill();
}

const grades: Array<[Pose, string]> = [
  ["hmph", "Zero stars. Bold. RangerStar starts from the beginning, luckily for you."],
  ["eyeroll", "One star. The caterpillar did better."],
  ["smug", "Two stars. You've been outside at least once."],
  ["shades", "Three stars. Okay, ranger. I see you."],
  ["cheer", "Four stars! Fine, I'm impressed. Don't tell anyone I said that."],
];

export function MoQuiz() {
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState(-1);
  const [stars, setStars] = useState(0);
  const which = useRef(0), result = useRef(-1);
  const over = n >= questions.length;
  const q = questions[Math.min(n, questions.length - 1)];
  const calm = useCalm();
  /** Moves the quiz on, and tells the drawing before the page changes. */
  const go = (question: number, answer: number) => {
    which.current = Math.min(question, questions.length - 1);
    result.current = answer;
    setN(question);
    setPicked(answer);
  };
  const [start] = useState(() => drawing(which, result));

  const right = picked === q.right;
  const pose: Pose = over ? grades[stars][0] : picked < 0 ? "smug" : right ? (["laugh", "shades", "cheer", "cheer"] as const)[n] : (["eyeroll", "hmph", "laugh", "eyeroll"] as const)[n];
  const line = over ? grades[stars][1] : picked < 0 ? q.ask : right ? q.yes : q.no;

  return (
    <div className="grid items-end gap-x-6 gap-y-0 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="relative flex flex-col">
        <div key={line} className="toy-pop relative z-10 ml-0 min-h-[116px] rounded-[2rem] bg-white px-7 py-6 font-display text-2xl font-extrabold leading-tight text-soap-ink sm:min-h-[132px] sm:text-3xl" aria-live="polite">
          {line}
          <span aria-hidden="true" className="absolute -bottom-6 left-[46%] h-0 w-0 border-l-[18px] border-r-[18px] border-t-[28px] border-l-transparent border-r-transparent border-t-white" />
        </div>
        <img key={pose} src={`/assets/toybox/mo/${pose}.webp`} alt="Mo, a gray mockingbird in a ranger hat" width={560} height={560} className="toy-bob mx-auto mt-4 h-auto w-[64%] max-w-[250px] sm:max-w-[420px] lg:w-[92%]" />
      </div>
      <div className="relative z-10 overflow-hidden rounded-[2rem] bg-white text-soap-ink lg:mb-10">
        <Scene start={start} still={calm ? 3 + n * 0.01 + (picked >= 0 ? 0.001 : 0) : 3} label={["A striped monarch caterpillar munches through a milkweed leaf", "A red, blue, and green bird hops along a branch", "Three contestants under spotlights compete to be the state bird of Texas", "A map of Texas fills with twelve colored regions"][Math.min(n, 3)]} className="aspect-[16/9]" />
        <div className="p-5 sm:p-7">
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="font-display text-lg font-bold">{over ? "Quiz finished" : `Question ${n + 1} of ${questions.length}`}</p>
            <p className="flex gap-1" aria-label={`${stars} of ${questions.length} stars`}>
              {questions.map((_, i) => <Star key={i} aria-hidden="true" className={cn("h-7 w-7 text-soap-ink transition-colors", i < stars ? "fill-soap-yellow" : "fill-soap-mist")} />)}
            </p>
          </div>
          {over ? (
            <div className="flex flex-wrap gap-3">
              <Pill to="https://rangerstar.app/">Play RangerStar</Pill>
              <button type="button" onClick={() => { go(0, -1); setStars(0); }} className="min-h-[52px] rounded-full border-[3px] border-soap-ink px-6 font-display text-lg font-bold outline-none hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow">Take the quiz again</button>
            </div>
          ) : (
            <>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {q.answers.map((a, i) => (
                  <button
                    key={a}
                    type="button"
                    disabled={picked >= 0}
                    onClick={() => { go(n, i); if (i === q.right) setStars((s) => s + 1); }}
                    className={cn(
                      "min-h-[60px] rounded-2xl border-[4px] px-3 py-2.5 font-display text-lg font-bold leading-tight outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-blue",
                      picked < 0 && "border-soap-ink hover:bg-soap-yellow",
                      picked >= 0 && i === q.right && "border-soap-ink bg-soap-green",
                      picked >= 0 && i !== q.right && (i === picked ? "border-soap-ink bg-soap-pink" : "border-soap-mist"),
                    )}
                  >
                    {a}
                  </button>
                ))}
              </div>
              {picked >= 0 && <p className="mt-4 text-lg font-bold leading-snug lg:hidden">{line}</p>}
              <button
                type="button"
                onClick={() => go(n + 1, -1)}
                className={cn("mt-4 min-h-[52px] rounded-full bg-soap-ink px-7 font-display text-lg font-bold text-white outline-none hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-blue", picked < 0 && "invisible")}
              >
                {n === questions.length - 1 ? "See my stars" : "Next question"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
