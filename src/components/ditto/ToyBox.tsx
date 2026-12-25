import { useEffect, useRef, useState, type ReactNode } from "react";
import { Apple, Heart, Moon, Music, Music2, Play, RotateCcw, Sparkles, Square, Star, Sun, Triangle, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { FrogGame } from "./FrogGame";
import { MOMENTS } from "./moments";
import { play, songOf } from "./ocarina";
import { blobbi } from "./themes";

/* A feed where each post is a toy. All of them work. */

/** A drawn face, for the made-up people in these posts. */
function Face({ skin, hair, back, long }: { skin: string; hair: string; back: string; long?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="h-12 w-12 shrink-0 rounded-full" style={{ backgroundColor: back }}>
      {long && <rect x="9" y="17" width="30" height="31" rx="12" fill={hair} />}
      <circle cx="24" cy="27" r="13" fill={skin} />
      <path d="M10.500 26a13.500 13.500 0 0 1 27 0c-6 0-10-2-13-6-3 4-8 6-14 6Z" fill={hair} />
      <circle cx="19.500" cy="28.500" r="1.900" fill="#1d0f30" /><circle cx="28.500" cy="28.500" r="1.900" fill="#1d0f30" />
      <path d="M20 33q4 4 8 0" stroke="#1d0f30" strokeWidth="1.900" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function Post({ face, name, did, likes, children, title, body, className }: { face: ReactNode; name: string; did: string; likes: number; children: ReactNode; title: string; body: string; className?: string }) {
  const [liked, setLiked] = useState(false);
  return (
    <li className={cn("flex min-w-0 flex-col", className)}>
      <div className="flex flex-1 flex-col rounded-[2rem] bg-white p-4 text-soap-ink sm:p-5">
        <div className="flex items-center gap-3">
          {face}
          <p className="min-w-0 flex-1 text-lg leading-tight"><strong className="font-display font-bold">{name}</strong> {did}</p>
          <button
            type="button"
            aria-pressed={liked}
            aria-label={`Like ${name}'s post`}
            onClick={() => setLiked(!liked)}
            className="flex min-h-11 items-center gap-1.5 rounded-full px-3 font-display text-lg font-bold tabular-nums outline-none transition-colors hover:bg-soap-mist focus-visible:ring-4 focus-visible:ring-soap-blue"
          >
            <Heart className={cn("h-6 w-6 transition-transform duration-300", liked && "scale-125 fill-soap-pink text-soap-pink")} strokeWidth={2.5} aria-hidden="true" /> {likes + (liked ? 1 : 0)}
          </button>
        </div>
        <div className="mt-4 flex flex-1 flex-col">{children}</div>
      </div>
      <h3 className="mt-5 font-display text-3xl font-extrabold leading-none tracking-tight">{title}</h3>
      <p className="mt-2.5 max-w-lg text-lg leading-snug">{body}</p>
    </li>
  );
}

const PETS = ["catti", "pandi", "mushie", "droppi", "owli", "flammi", "bloomi", "rosey", "breezy", "leafy", "crysti", "froggi", "cloudi"];
const CARE: Array<{ name: string; icon: LucideIcon; color: string; adds: number }> = [
  { name: "Feed", icon: Apple, color: "#ff4f98", adds: 22 },
  { name: "Play", icon: Sparkles, color: "#ffd234", adds: 16 },
  { name: "Sing", icon: Music2, color: "#19e0ea", adds: 12 },
];

/** An egg that takes three presses to hatch, then a pet to look after. */
function Pet() {
  const [cracks, setCracks] = useState(0);
  const [which, setWhich] = useState(0);
  const [mood, setMood] = useState(30);
  const [floats, setFloats] = useState<Array<{ id: number; x: number; Icon: LucideIcon; color: string }>>([]);
  const body = useRef<HTMLSpanElement>(null);
  const id = useRef(0);
  const hatched = cracks >= 3;

  const wiggle = (big: boolean) => body.current?.animate?.(
    big ? [{ transform: "scale(1)" }, { transform: "translateY(-16%) rotate(-9deg) scale(.96,1.06)" }, { transform: "translateY(0) rotate(7deg) scale(1.08,.93)" }, { transform: "scale(1)" }]
      : [{ transform: "rotate(0)" }, { transform: "rotate(-12deg)" }, { transform: "rotate(12deg)" }, { transform: "rotate(-6deg)" }, { transform: "rotate(0)" }],
    { duration: 480, easing: "ease-out" },
  );
  const throwUp = (Icon: LucideIcon, color: string, n: number) => {
    const made = Array.from({ length: n }, (_, i) => ({ id: ++id.current, x: 18 + ((i * 37 + id.current * 13) % 64), Icon, color }));
    setFloats((f) => [...f.slice(-14), ...made]);
  };
  const crack = () => {
    if (cracks === 2) {
      setWhich((which + 1) % PETS.length);
      setMood(30);
      throwUp(Star, "#ffd234", 8);
    }
    setCracks(cracks + 1);
    wiggle(false);
  };
  const care = (c: (typeof CARE)[number]) => {
    setMood((m) => Math.min(100, m + c.adds));
    throwUp(mood + c.adds >= 100 ? Heart : c.icon, c.color, mood + c.adds >= 100 ? 9 : 4);
    wiggle(true);
  };

  return (
    <div className="flex flex-1 flex-col">
      <style>{`@keyframes ditto-float { from { transform: translateY(0) scale(.4); opacity: 0 } 25% { opacity: 1; transform: translateY(-40px) scale(1.1) } to { transform: translateY(-190px) scale(.8); opacity: 0 } }`}</style>
      <div className="relative flex min-h-[270px] flex-1 items-end justify-center overflow-hidden rounded-[1.25rem] bg-soap-cyan">
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[24%] bg-[#23c258]" />
        <span ref={body} className="relative mb-[5%] block h-[230px] w-[230px] origin-bottom">
          {hatched ? (
            <img src={blobbi(PETS[which])} alt="A newly hatched Blobbi" className="h-full w-full motion-safe:animate-[ditto-hop_1.3s_ease-in-out_infinite]" />
          ) : (
            <button type="button" onClick={crack} aria-label="Crack the egg" className="h-full w-full cursor-pointer outline-none transition-transform hover:scale-105 focus-visible:scale-110">
              <svg viewBox="0 0 200 200" aria-hidden="true" className="h-full w-full">
                <path d="M100 22c36 0 62 58 62 98s-28 62-62 62-62-22-62-62 26-98 62-98Z" fill="#fff3da" />
                <g fill="#ff4f98"><circle cx="74" cy="88" r="11" /><circle cx="130" cy="112" r="14" /><circle cx="86" cy="146" r="13" /></g>
                <circle cx="112" cy="66" r="8" fill="#7c52e0" /><circle cx="58" cy="124" r="7" fill="#7c52e0" />
                <g fill="none" stroke="#1d0f30" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
                  {cracks > 0 && <path d="m100 24-10 22 16 12-12 20" />}
                  {cracks > 1 && <path d="m40 112 18-8 10 16 18-10 12 18 18-14 14 14 16-12 14 8" />}
                </g>
              </svg>
            </button>
          )}
        </span>
        {floats.map(({ id, x, Icon, color }) => (
          <Icon key={id} aria-hidden="true" className="pointer-events-none absolute bottom-[34%] h-9 w-9 fill-current opacity-0 motion-safe:animate-[ditto-float_1.3s_ease-out]" style={{ left: `${x}%`, color, animationDelay: `${(id % 4) * 0.07}s` }} />
        ))}
      </div>
      {hatched ? (
        <>
          <div className="mt-4 flex items-center gap-3">
            <Heart className="h-6 w-6 shrink-0 fill-soap-pink text-soap-pink" aria-hidden="true" />
            <span role="meter" aria-label="Happiness" aria-valuenow={mood} aria-valuemin={0} aria-valuemax={100} className="h-5 flex-1 overflow-hidden rounded-full bg-soap-mist"><span className="block h-full rounded-full bg-soap-pink transition-all duration-500" style={{ width: `${mood}%` }} /></span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {CARE.map((c) => (
              <button key={c.name} type="button" onClick={() => care(c)} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 font-display text-lg font-bold outline-none transition-transform hover:scale-105 focus-visible:ring-4 focus-visible:ring-soap-blue" style={{ backgroundColor: c.color }}>
                <c.icon className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" /> {c.name}
              </button>
            ))}
            <button type="button" onClick={() => setCracks(0)} aria-label="Hatch another egg" title="Hatch another egg" className="flex h-12 w-12 items-center justify-center rounded-full bg-soap-ink text-white outline-none transition-colors hover:bg-soap-violet focus-visible:ring-4 focus-visible:ring-soap-blue"><RotateCcw className="h-5 w-5" strokeWidth={2.75} aria-hidden="true" /></button>
          </div>
        </>
      ) : (
        <button type="button" onClick={crack} className="mt-4 min-h-12 rounded-full bg-soap-pink px-6 font-display text-lg font-bold outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-blue">{["Hatch the egg", "Crack!", "One more"][cracks]}</button>
      )}
    </div>
  );
}

/** Which way each hole's arrow points. The lowest hole is a letter A. */
const TURN = ["", "rotate-180", "rotate-90", "-rotate-90", ""];

/** Words in, song out, with the same rules Ditto uses. */
function Song() {
  const [words, setWords] = useState("Good morning to all the frogs in my garden");
  const [now, setNow] = useState(-1);
  const stop = useRef<(() => void) | null>(null);
  const { notes, bpm } = songOf(words || "la");
  const on = now >= 0;
  useEffect(() => () => stop.current?.(), []);

  const toggle = () => {
    stop.current?.();
    stop.current = null;
    if (on) return setNow(-1);
    setNow(0);
    stop.current = play(notes, bpm, setNow);
  };
  return (
    <div className="flex flex-1 flex-col">
      <label className="sr-only" htmlFor="ditto-song">Post to play as a song</label>
      <textarea
        id="ditto-song"
        value={words}
        maxLength={120}
        rows={2}
        onChange={(e) => { stop.current?.(); setNow(-1); setWords(e.target.value); }}
        className="w-full resize-none rounded-[1.25rem] border-[3px] border-soap-mist bg-white px-4 py-3 text-xl leading-snug outline-none focus:border-soap-blue"
      />
      <div aria-hidden="true" className="relative mt-3 min-h-[176px] flex-1 overflow-hidden rounded-[1.25rem] bg-soap-mist">
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className="absolute inset-x-0 h-[3px] bg-soap-pink/40" style={{ top: `${14 + i * 18}%` }} />)}
        <div className="absolute inset-0 flex px-3">
          {notes.map((n, i) => (
            <span key={i} className="relative min-w-0" style={{ flexGrow: 0.6 + n.beats * 0.4, flexBasis: 0 }}>
              <span
                className={cn("absolute left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-display text-base font-extrabold transition-all duration-200", n.hole ? "bg-soap-yellow text-soap-ink" : "bg-soap-violet text-white", i === now && "scale-150", on && i > now && "scale-75 opacity-40")}
                style={{ top: `calc(${14 + (4 - n.hole) * 18}% + 1.500px)` }}
              >
                {n.hole ? <Triangle className={cn("h-4 w-4 fill-current", TURN[n.hole])} /> : "A"}
              </span>
            </span>
          ))}
        </div>
      </div>
      <button type="button" onClick={toggle} className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-soap-cyan px-6 font-display text-lg font-bold outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-blue">
        {on ? <Square className="h-5 w-5 fill-current" aria-hidden="true" /> : <Play className="h-5 w-5 fill-current" aria-hidden="true" />} {on ? "Stop the song" : "Play the song"}
      </button>
    </div>
  );
}

function ColorMoment({ worn, onWear }: { worn: number; onWear: (i: number) => void }) {
  const next = (worn + 1) % MOMENTS.length, m = MOMENTS[next];
  return (
    <div className="flex flex-1 flex-col">
      <button type="button" onClick={() => onWear(next)} aria-label={`Try the ${m.name} theme`} className="group flex min-h-[250px] flex-1 overflow-hidden rounded-[1.25rem] outline-none focus-visible:ring-4 focus-visible:ring-soap-blue">
        {m.colors.map((c, i) => <span key={i} className="flex-1 transition-all duration-500 group-hover:flex-[1.4]" style={{ backgroundColor: c, transitionDelay: `${i * 50}ms` }} />)}
      </button>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-xl font-bold">{m.name}</p>
        <button type="button" onClick={() => onWear(next)} className="min-h-12 rounded-full px-6 font-display text-lg font-bold outline-none transition-transform hover:scale-105 focus-visible:ring-4 focus-visible:ring-soap-blue" style={{ backgroundColor: m.band }}>Try this theme</button>
      </div>
    </div>
  );
}

const ARCANA: Array<{ name: string; icon: LucideIcon; color: string; back: string }> = [
  { name: "The Sun", icon: Sun, color: "#ff8a1f", back: "#ffd234" },
  { name: "The Moon", icon: Moon, color: "#7c52e0", back: "#cbb8ff" },
  { name: "The Star", icon: Star, color: "#0a8cf0", back: "#19e0ea" },
  { name: "The Lovers", icon: Heart, color: "#ed1c6b", back: "#ffb3d2" },
  { name: "The Song", icon: Music, color: "#0b7a3b", back: "#2ee66b" },
];
const FORTUNES = [
  "An old friend sends you a very good song.",
  "Your strangest hobby finds its people.",
  "A frog will matter more than you expect.",
  "Paint something. Purple is lucky today.",
];

function Tarot() {
  const [deal, setDeal] = useState(0);
  const [up, setUp] = useState<boolean[]>([false, false, false]);
  const all = up.every(Boolean);
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex min-h-[250px] flex-1 items-center justify-center gap-2.5 rounded-[1.25rem] bg-soap-violet px-3 py-6 [perspective:900px] sm:gap-3">
        {[0, 1, 2].map((i) => {
          const card = ARCANA[(deal * 2 + i * 3 + 1) % ARCANA.length];
          return (
            <button
              key={i}
              type="button"
              aria-label={up[i] ? card.name : `Turn over card ${i + 1}`}
              onClick={() => setUp(up.map((u, j) => u || i === j))}
              className={cn("relative aspect-[5/8] w-[30%] max-w-[118px] rounded-xl outline-none transition-transform duration-500 [transform-style:preserve-3d] focus-visible:ring-4 focus-visible:ring-soap-yellow", up[i] ? "[transform:rotateY(180deg)]" : "hover:-translate-y-2", i === 0 && !up[0] && "-rotate-3", i === 2 && !up[2] && "rotate-3")}
            >
              <span className="absolute inset-0 flex items-center justify-center rounded-xl border-[5px] border-white bg-soap-ink [backface-visibility:hidden]"><Sparkles className="h-9 w-9 text-soap-yellow" aria-hidden="true" /></span>
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl border-[5px] border-white px-1 text-soap-ink [backface-visibility:hidden] [transform:rotateY(180deg)]" style={{ backgroundColor: card.back }}>
                <card.icon className="h-11 w-11 fill-current sm:h-12 sm:w-12" style={{ color: card.color }} aria-hidden="true" />
                <span className="font-display text-base font-extrabold leading-none">{card.name}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex min-h-12 items-center justify-between gap-3">
        <p aria-live="polite" className="font-display text-xl font-bold leading-tight">{all ? FORTUNES[deal % FORTUNES.length] : "Three cards for today"}</p>
        <button
          type="button"
          onClick={() => { if (all) { setUp([false, false, false]); setDeal(deal + 1); } else setUp([true, true, true]); }}
          className="min-h-12 shrink-0 rounded-full bg-soap-ink px-6 font-display text-lg font-bold text-white outline-none transition-colors hover:bg-soap-violet focus-visible:ring-4 focus-visible:ring-soap-blue"
        >
          {all ? "Shuffle" : "Reveal"}
        </button>
      </div>
    </div>
  );
}

export function ToyBox({ worn, onWear }: { worn: number; onWear: (i: number) => void }) {
  return (
    <ul className="grid gap-x-7 gap-y-14 lg:grid-cols-12">
      <Post className="lg:col-span-7" face={<Face skin="#8a5a3c" hair="#120a1f" back="#19e0ea" />} name="Theo" did="posted a game" likes={48} title="Play games inside posts" body="Friends share arcade games, puzzles, and quizzes that run right in the feed. Play along, then post a game of your own.">
        <FrogGame />
      </Post>
      <Post className="lg:col-span-5" face={<Face skin="#f3c9a5" hair="#d8431f" back="#ffd234" long />} name="Wren" did="found an egg" likes={112} title="Raise a virtual pet" body="Your Blobbi hatches, grows up, and follows you around the app. Feed your pet daily to keep a streak alive.">
        <Pet />
      </Post>
      <Post className="lg:col-span-4" face={<Face skin="#5c3a26" hair="#6b3fa0" back="#ff4f98" />} name="Odell" did="wrote a post" likes={27} title="Turn any post into a song" body="Ditto composes an ocarina tune from the words. Share the song, and the author gets the credit.">
        <Song />
      </Post>
      <Post className="lg:col-span-4" face={<Face skin="#e8a87c" hair="#3a1d12" back="#a6db3c" long />} name="Marisol" did="shared five colors" likes={63} title="Wear a friend's colors" body="Post a palette from your day. Anybody who loves the colors can turn them into a theme.">
        <ColorMoment worn={worn} onWear={onWear} />
      </Post>
      <Post className="lg:col-span-4" face={<Face skin="#c98a5b" hair="#120a1f" back="#cbb8ff" />} name="Jun" did="drew a fortune" likes={85} title="Draw your daily tarot" body="Turn over three cards each day, then post your reading for friends to argue about.">
        <Tarot />
      </Post>
    </ul>
  );
}
