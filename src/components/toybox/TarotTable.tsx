import { useState, type ReactNode } from "react";
import { Pill } from "@/components/site";
import { cn } from "@/lib/utils";

/* Three cards to turn over. The readings are shortened from Nostrdamus's own. */

interface Card {
  name: string;
  bg: string;
  art: ReactNode;
  /** Past, present, and future, shortened from the app's readings. */
  says: [string, string, string];
}

const INK = "#1d0f30", W = "#ffffff", Y = "#ffd234", P = "#ff4f98", CY = "#19e0ea", V = "#7c52e0", G = "#2ee66b", A = "#ff8a1f";
const ray = (cx: number, cy: number, n: number, r1: number, r2: number, fill: string) => Array.from({ length: n }, (_, i) => <path key={i} d={`M${cx - 4} ${cy - r1}L${cx} ${cy - r2}L${cx + 4} ${cy - r1}Z`} fill={fill} transform={`rotate(${(i / n) * 360} ${cx} ${cy})`} />);
const starPath = (cx: number, cy: number, r: number, n = 8, dip = 0.42) => `M${Array.from({ length: n * 2 }, (_, i) => { const a = (i / n) * Math.PI - Math.PI / 2, d = i % 2 ? r * dip : r; return `${(cx + Math.cos(a) * d).toFixed(1)} ${(cy + Math.sin(a) * d).toFixed(1)}`; }).join("L")}Z`;

const deck: Card[] = [
  { name: "The Sun", bg: CY, art: <><g className="toy-turn">{ray(50, 58, 14, 33, 47, A)}</g><circle cx="50" cy="58" r="30" fill={Y} /><circle cx="40" cy="54" r="3.6" fill={INK} /><circle cx="60" cy="54" r="3.6" fill={INK} /><path d="M39 63a11 11 0 0 0 22 0Z" fill={INK} /><path d="M0 118Q25 98 50 112T100 106V150H0Z" fill={G} />{[14, 34, 66, 86].map((x, i) => <g key={x}><path d={`M${x} 142V${118 + (i % 2) * 6}`} stroke="#17803c" strokeWidth="3" /><path d={starPath(x, 116 + (i % 2) * 6, 9, 8, 0.6)} fill={i % 2 ? P : W} /><circle cx={x} cy={116 + (i % 2) * 6} r="3.4" fill={Y} /></g>)}</>,
    says: ["You have experienced a time of great success and happiness.", "Live in the moment and enjoy the simple pleasures of life.", "A great sense of joy and happiness."] },
  { name: "The Moon", bg: "#2b2f86", art: <><path d="M62 24a32 32 0 1 0 12 50a27 27 0 0 1-12-50Z" fill={Y} /><path d="M41 58q6 5 12 0" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />{[[18, 20], [82, 34], [14, 78], [88, 92], [74, 14]].map(([x, y]) => <path key={x} d={starPath(x, y, 6, 4, 0.36)} fill={W} />)}<path d="M0 124Q30 104 56 122T100 114V150H0Z" fill={V} /><path d="M30 124l4-22 7 7h9l7-7 4 22-4 12H34Z" fill={INK} /><circle cx="41" cy="118" r="2.4" fill={Y} /><circle cx="51" cy="118" r="2.4" fill={Y} /></>,
    says: ["You have been a victim of your own fears and anxieties.", "Listen to your intuition, and don't be afraid to look within.", "You will be free from your fears and your illusions."] },
  { name: "The Star", bg: V, art: <><g className="toy-turn"><path d={starPath(50, 50, 38, 8, 0.45)} fill={Y} /></g><path d={starPath(50, 50, 20, 8, 0.5)} fill={W} />{[[14, 22], [86, 20], [12, 84], [88, 82]].map(([x, y]) => <path key={`${x}${y}`} d={starPath(x, y, 8, 4, 0.36)} fill={CY} />)}<path d="M0 122H100V150H0Z" fill={CY} /><path d="M8 130h22M44 138h30M70 129h20" stroke={W} strokeWidth="4" strokeLinecap="round" /><path d="M42 104h16l-2 18q-6 5-12 0Z" fill={P} /></>,
    says: ["You found a sense of hope and faith in the darkness.", "Have a sense of purpose, and believe in yourself.", "You will find your true purpose in life."] },
  { name: "The Fool", bg: Y, art: <><circle cx="80" cy="24" r="12" fill={W} /><path d="M0 104H54V150H0Z" fill={V} /><path d="M0 104H54V112H0Z" fill={G} /><path d="M66 150q8-14 16 0t18 0V150Z" fill={CY} /><g transform="rotate(8 46 80)"><path d="M38 66h16l5 28H33Z" fill={P} /><path d="M38 92l-6 13M53 92l11 9" stroke={INK} strokeWidth="6" strokeLinecap="round" /><circle cx="46" cy="54" r="11" fill="#8a5a3c" /><path d="M34 52q-8-16 4-17 6-13 13-1 12-1 7 18Z" fill={G} /><circle cx="33" cy="51" r="3" fill={INK} /><circle cx="59" cy="51" r="3" fill={INK} /><circle cx="43" cy="55" r="1.8" fill={INK} /><circle cx="51" cy="55" r="1.8" fill={INK} /><path d="M54 72l20-22" stroke="#7a3f10" strokeWidth="4" strokeLinecap="round" /><circle cx="76" cy="47" r="9" fill={A} /></g></>,
    says: ["A significant leap of faith, when you embraced the unknown.", "Trust your instincts, and don't be afraid to take a chance.", "The promise of a grand adventure."] },
  { name: "Wheel of Fortune", bg: P, art: <><g className="toy-turn">{[Y, CY, W, G, A, V, W, INK].map((c, i) => <path key={i} d="M50 62L50 18A44 44 0 0 1 81.1 30.9Z" fill={c} transform={`rotate(${i * 45} 50 62)`} />)}</g><circle cx="50" cy="62" r="44" fill="none" stroke={INK} strokeWidth="6" /><circle cx="50" cy="62" r="11" fill={INK} /><circle cx="50" cy="62" r="5" fill={Y} /><path d="M42 8h16L50 25Z" fill={INK} /><path d="M50 104L28 142H72Z" fill={INK} /></>,
    says: ["You have a history of good luck.", "You are at a crossroads. A time of great opportunity.", "Embrace the changes that are coming, and you will find your fortune."] },
  { name: "The Magician", bg: INK, art: <><path d="M20 104Q50 90 80 104V150H20Z" fill={V} /><circle cx="50" cy="70" r="18" fill="#f0b48c" /><path d="M36 78q14 26 28 0l-3 26H39Z" fill={W} /><path d="M26 58H74L62 52 56 14 38 52Z" fill={P} /><path d={starPath(52, 38, 7, 5)} fill={Y} /><circle cx="44" cy="69" r="2.4" fill={INK} /><circle cx="57" cy="69" r="2.4" fill={INK} /><path d="M76 104L90 74" stroke={Y} strokeWidth="5" strokeLinecap="round" /><path d={starPath(91, 68, 11, 8, 0.4)} fill={W} />{[[14, 40], [16, 84], [82, 36]].map(([x, y]) => <path key={x} d={starPath(x, y, 6, 4, 0.36)} fill={CY} />)}</>,
    says: ["You have a history of turning your dreams into reality.", "Focus your intentions and take inspired action.", "Your dreams will become a reality."] },
  { name: "Strength", bg: A, art: <><g className="toy-turn">{ray(50, 62, 16, 36, 47, Y)}</g><circle cx="50" cy="62" r="36" fill="#c4581c" /><circle cx="50" cy="66" r="24" fill={Y} /><circle cx="30" cy="42" r="8" fill={Y} /><circle cx="70" cy="42" r="8" fill={Y} /><circle cx="41" cy="60" r="3.4" fill={INK} /><circle cx="59" cy="60" r="3.4" fill={INK} /><path d="M45 68h10l-5 6Z" fill={INK} /><path d="M42 78q8 6 16 0" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M18 122q32-22 64 0v28H18Z" fill={G} />{[30, 50, 70].map((x) => <circle key={x} cx={x} cy={124} r="6" fill={P} />)}</>,
    says: ["You have shown great strength and courage.", "Be courageous, and have compassion for yourself and others.", "You will overcome a major challenge in your life."] },
  { name: "The World", bg: G, art: <><ellipse cx="50" cy="70" rx="40" ry="52" fill="none" stroke="#17803c" strokeWidth="9" />{Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <circle key={i} cx={50 + Math.cos(a) * 40} cy={70 + Math.sin(a) * 52} r="6" fill={i % 2 ? P : Y} />; })}<circle cx="50" cy="70" r="26" fill="#0a8cf0" /><path d="M32 60q10-14 20-8 2 10-8 12t-6 12q-8-4-6-16ZM56 74q14-6 16 2-4 14-14 16-6-8-2-18Z" fill={G} /><circle cx="43" cy="68" r="2.6" fill={INK} /><circle cx="57" cy="68" r="2.6" fill={INK} /><path d="M44 77q6 5 12 0" stroke={INK} strokeWidth="2.8" fill="none" strokeLinecap="round" /></>,
    says: ["You have a history of celebrating your accomplishments.", "Start a new chapter in your life. Take a victory lap.", "You will feel a sense of wholeness and completion."] },
];

const when = ["Past", "Present", "Future"];

const Face = ({ card }: { card: Card }) => (
  <span className="flex h-full w-full flex-col rounded-[1.1rem] bg-white p-[5%] sm:rounded-[1.5rem]">
    <svg viewBox="0 0 100 150" preserveAspectRatio="xMidYMid slice" className="min-h-0 w-full flex-1 rounded-xl sm:rounded-2xl" style={{ backgroundColor: card.bg }} aria-hidden="true">{card.art}</svg>
    <span className="flex h-[15%] items-center justify-center text-center font-display text-[clamp(0.72rem,1.7vw,1.35rem)] font-extrabold leading-none text-soap-ink">{card.name}</span>
  </span>
);

const Back = () => (
  <svg viewBox="0 0 100 160" className="h-full w-full rounded-[1.1rem] bg-soap-ink sm:rounded-[1.5rem]" aria-hidden="true">
    <rect x="7" y="7" width="86" height="146" rx="8" fill="none" stroke={Y} strokeWidth="2.5" />
    <g>{ray(50, 80, 16, 27, 35, Y)}</g>
    <circle cx="50" cy="80" r="23" fill={Y} />
    <path d="M58 63a19 19 0 1 0 5 28a15 15 0 0 1-5-28Z" fill={INK} />
    {[[22, 28], [78, 28], [22, 132], [78, 132]].map(([x, y]) => <path key={`${x}${y}`} d={starPath(x, y, 7, 4, 0.36)} fill={P} />)}
  </svg>
);

export function TarotTable({ children }: { children: ReactNode }) {
  const [draw, setDraw] = useState(0);
  const [open, setOpen] = useState([false, false, false]);
  // Three different cards each time, walking through the deck.
  const cards = [0, 1, 2].map((i) => deck[(draw * 3 + [3, 4, 0][i] + (draw % 2) * i) % deck.length]);
  const flip = (i: number) => setOpen((o) => o.map((v, j) => (j === i ? true : v)));
  const all = open.every(Boolean);

  return (
    <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div>
        {children}
      <div className="mt-8 flex flex-wrap gap-3">
        <Pill to="https://nostrdamus.me/" look="yellow">Get your daily reading</Pill>
        <button
          type="button"
          onClick={() => { if (!all) { setOpen([true, true, true]); return; } setOpen([false, false, false]); window.setTimeout(() => setDraw((d) => d + 1), 350); }}
          className="min-h-[52px] rounded-full border-[3px] border-white px-6 font-display text-lg font-bold outline-none transition-colors hover:border-soap-yellow hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow"
        >
          {all ? "Draw three new cards" : "Turn all three over"}
        </button>
      </div>
      </div>
      <div>
      <ul className="grid grid-cols-3 gap-3 sm:gap-6">
        {cards.map((card, i) => (
          <li key={i} className="min-w-0">
            <p className="mb-5 text-center font-display text-lg font-extrabold sm:text-3xl">{when[i]}</p>
            <button
              type="button"
              onClick={() => flip(i)}
              aria-label={open[i] ? `${when[i]}: ${card.name}` : `Turn over the ${when[i].toLowerCase()} card`}
              className={cn("group block aspect-[100/160] w-full rounded-[1.5rem] outline-none [perspective:1100px] focus-visible:ring-4 focus-visible:ring-soap-yellow", !open[i] && "toy-float")}
              style={{ animationDelay: `${i * -0.9}s` }}
            >
              <span className={cn("relative block h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.3,1.4,0.5,1)] [transform-style:preserve-3d] motion-reduce:transition-none", open[i] ? "[transform:rotateY(180deg)]" : "group-hover:[transform:rotateY(-16deg)_rotateZ(-2deg)]")}>
                <span className="absolute inset-0 [backface-visibility:hidden]"><Back /></span>
                <span className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]"><Face card={card} /></span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <ul className="mt-7 grid gap-3 sm:min-h-[132px] sm:grid-cols-3 sm:gap-6" aria-live="polite">
        {cards.map((card, i) => (
          <li key={i} className={cn("min-h-[60px] text-lg font-bold leading-snug transition-opacity duration-700 sm:text-center sm:text-xl", open[i] ? "opacity-100" : "opacity-0")}>
            {open[i] && <><span className="sm:hidden">{when[i]}: </span>{card.says[i]}</>}
          </li>
        ))}
      </ul>
      </div>
    </div>
  );
}
