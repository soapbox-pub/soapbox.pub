import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Image as ImageIcon, MessageCircle, Moon, Sun, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

/* Snap parts of the kit onto an app and use the result. Each part is named after the file or skill in the template that provides it. */

type Part = "login" | "posting" | "profiles" | "photos" | "comments" | "tips" | "dark";
const parts: Array<{ id: Part; name: string; file: string; color: string }> = [
  { id: "login", name: "Login", file: "LoginArea", color: "#ff4f98" },
  { id: "posting", name: "Posting", file: "useNostrPublish", color: "#19e0ea" },
  { id: "profiles", name: "Profiles", file: "useAuthor", color: "#ffd234" },
  { id: "photos", name: "Photos", file: "useUploadFile", color: "#a6db3c" },
  { id: "comments", name: "Comments", file: "nostr-comments", color: "#ff8a1f" },
  { id: "tips", name: "Bitcoin tips", file: "nwc", color: "#b79cf2" },
  { id: "dark", name: "Dark mode", file: "useTheme", color: "#2ee66b" },
];

type Pic = "monstera" | "cactus" | "bowl" | "rail" | "mic" | "keys";
interface Post { who: string; face: string; key: string; text: string; pic?: Pic; reply?: [string, string] }
const ideas: Array<{ id: string; name: string; color: string; ask: string; posts: Post[] }> = [
  {
    id: "plants", name: "Plant swap", color: "#a6db3c", ask: "What are you growing?",
    posts: [
      { who: "Fern", face: "#ff8a1f", key: "npub1x7k…4qd", text: "My monstera had babies. Who wants one?", pic: "monstera", reply: ["Gus", "Me! I'll trade you a cactus."] },
      { who: "Gus", face: "#19e0ea", key: "npub1p0z…s9w", text: "This cactus finally bloomed.", pic: "cactus", reply: ["Fern", "Worth the four-year wait."] },
    ],
  },
  {
    id: "skate", name: "Skate spots", color: "#ff8a1f", ask: "Found a new spot?",
    posts: [
      { who: "Dre", face: "#a6db3c", key: "npub1m2t…h8c", text: "The old pool is drained. Bring helmets.", pic: "bowl", reply: ["Kit", "On my way."] },
      { who: "Kit", face: "#ff4f98", key: "npub1q5v…2lr", text: "New rail behind the library!", pic: "rail", reply: ["Dre", "That thing is perfect."] },
    ],
  },
  {
    id: "mic", name: "Open mic", color: "#ff4f98", ask: "What are you playing?",
    posts: [
      { who: "Lou", face: "#ffd234", key: "npub1d9s…7mn", text: "Sign-ups are open. I'm going first.", pic: "mic", reply: ["Bea", "Save me the last slot."] },
      { who: "Bea", face: "#b79cf2", key: "npub1r4j…e3x", text: "Learned the whole solo. Finally.", pic: "keys", reply: ["Lou", "Encore already?"] },
    ],
  },
];

/** The pictures people post. Simple shapes in the site's colors. */
function Picture({ pic, className }: { pic: Pic; className?: string }) {
  const art: Record<Pic, ReactNode> = {
    monstera: <><rect width="200" height="110" fill="#19e0ea" /><circle cx="168" cy="26" r="15" fill="#ffd234" /><g fill="#1ba34b"><ellipse cx="78" cy="42" rx="17" ry="31" transform="rotate(-42 78 42)" /><ellipse cx="122" cy="42" rx="17" ry="31" transform="rotate(42 122 42)" /></g><ellipse cx="100" cy="32" rx="17" ry="30" fill="#2ee66b" /><path d="M100 88V34M100 76L74 44M100 76l26-32" stroke="#0f7a35" strokeWidth="4" strokeLinecap="round" fill="none" /><path d="M76 78h48l-7 32H83z" fill="#ff4f98" /><rect x="71" y="72" width="58" height="12" rx="4" fill="#ff7fb4" /></>,
    cactus: <><rect width="200" height="110" fill="#ffd234" /><circle cx="38" cy="32" r="18" fill="#ff8a1f" /><rect x="84" y="20" width="32" height="68" rx="16" fill="#1ba34b" /><path d="M84 60H70a8 8 0 0 1-8-8V42M116 52h12a8 8 0 0 0 8-8V34" stroke="#1ba34b" strokeWidth="14" strokeLinecap="round" fill="none" /><circle cx="100" cy="17" r="11" fill="#ff4f98" /><circle cx="100" cy="17" r="4" fill="#fff" /><path d="M74 84h52l-7 26H81z" fill="#7c52e0" /></>,
    bowl: <><rect width="200" height="110" fill="#0a8cf0" /><path d="M0 38h34q8 58 66 58t66-58h34v72H0z" fill="#cfe6ff" /><path d="M34 38q8 58 66 58t66-58" fill="none" stroke="#1d0f30" strokeWidth="5" /><g transform="rotate(38 58 62)"><rect x="34" y="58" width="46" height="6" rx="3" fill="#ff4f98" /><circle cx="42" cy="68" r="5" fill="#1d0f30" /><circle cx="72" cy="68" r="5" fill="#1d0f30" /><path d="M50 57l8-18 9 18" stroke="#7c52e0" strokeWidth="8" strokeLinecap="round" fill="none" /><rect x="50" y="16" width="16" height="26" rx="8" fill="#ffd234" /><circle cx="58" cy="9" r="9" fill="#8a5a3c" /></g></>,
    rail: <><rect width="200" height="110" fill="#ff8a1f" /><rect y="84" width="200" height="26" fill="#1d0f30" /><path d="M26 46l148 22M48 50v34M150 65v19" stroke="#fff" strokeWidth="7" strokeLinecap="round" /><g transform="translate(92 22) rotate(9)"><rect x="-24" y="24" width="48" height="6" rx="3" fill="#2ee66b" /><path d="M-10 23l8-15 12 15" stroke="#1d0f30" strokeWidth="8" strokeLinecap="round" fill="none" /><rect x="-9" y="-12" width="16" height="24" rx="8" fill="#fff" /><circle cy="-19" r="9" fill="#f3c9a5" /></g></>,
    mic: <><rect width="200" height="110" fill="#7c52e0" /><path d="M100 0L40 110h120z" fill="#ffd234" opacity=".35" /><rect y="92" width="200" height="18" fill="#1d0f30" /><path d="M100 96V48" stroke="#fff" strokeWidth="5" /><rect x="86" y="12" width="28" height="42" rx="14" fill="#ff4f98" /><path d="M88 26h24M88 35h24" stroke="#1d0f30" strokeWidth="3" /><path d="M80 34a20 20 0 0 0 40 0" stroke="#fff" strokeWidth="5" fill="none" /></>,
    keys: <><rect width="200" height="110" fill="#ff4f98" /><g transform="rotate(-7 100 55)"><rect x="22" y="30" width="156" height="56" rx="8" fill="#1d0f30" />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={30 + i * 15.8} y="44" width="13.6" height="36" rx="3" fill={i === 4 ? "#ffd234" : "#fff"} />)}{[0, 1, 3, 4, 5, 7].map((i) => <rect key={i} x={39.5 + i * 15.8} y="44" width="9" height="21" rx="2" fill="#1d0f30" />)}</g><circle cx="168" cy="22" r="8" fill="#fff" /><path d="M175 22V2" stroke="#fff" strokeWidth="4" /></>,
  };
  return <svg viewBox="0 0 200 110" aria-hidden="true" className={cn("block w-full rounded-xl", className)}>{art[pic]}</svg>;
}

function Face({ color, blank, size = 36 }: { color: string; blank?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="shrink-0">
      <circle cx="20" cy="20" r="20" fill={blank ? "#c9cfdb" : color} />
      {!blank && <><circle cx="14" cy="17" r="2.6" fill="#1d0f30" /><circle cx="26" cy="17" r="2.6" fill="#1d0f30" /><path d="M12 24a8.5 8.5 0 0 0 16 0z" fill="#1d0f30" /></>}
    </svg>
  );
}

const FIRST: Part[] = ["login", "posting", "profiles", "photos"];

export function KitPhone() {
  const [idea, setIdea] = useState(0);
  const [on, setOn] = useState<Set<Part>>(new Set());
  const [joined, setJoined] = useState(false);
  const [mine, setMine] = useState<Array<{ text: string; pic?: Pic }>>([]);
  const [draft, setDraft] = useState("");
  const [pic, setPic] = useState<Pic | undefined>();
  const [tips, setTips] = useState<Record<string, number>>({});
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [night, setNight] = useState(false);
  const touched = useRef(false);
  const shell = useRef<HTMLDivElement>(null);
  const feed = useRef<HTMLDivElement>(null);
  const app = ideas[idea], has = (p: Part) => on.has(p);

  // The first parts snap on by themselves when the phone comes into view.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOn(new Set(FIRST)); return; }
    const timers: number[] = [];
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      watch.disconnect();
      FIRST.forEach((p, i) => timers.push(window.setTimeout(() => { if (!touched.current) setOn((s) => new Set(s).add(p)); }, 700 + i * 650)));
    }, { threshold: 0.4 });
    if (shell.current) watch.observe(shell.current);
    return () => { watch.disconnect(); timers.forEach(window.clearTimeout); };
  }, []);

  const toggle = (p: Part) => {
    touched.current = true;
    const next = new Set(on);
    if (next.has(p)) next.delete(p); else next.add(p);
    setOn(next);
    if (p === "dark") setNight(next.has("dark"));
    if (p === "login" && !next.has("login")) setJoined(false);
    if (p === "comments" && next.has("comments")) setOpen({ "0": true });
  };
  const pick = (i: number) => { touched.current = true; setIdea(i); setMine([]); setTips({}); setOpen({}); setDraft(""); setPic(undefined); if (on.size === 0) setOn(new Set(FIRST)); feed.current?.scrollTo({ top: 0 }); };
  const post = () => {
    if (!draft.trim() && !pic) return;
    setMine([{ text: draft.trim(), pic }, ...mine]); setDraft(""); setPic(undefined);
    feed.current?.scrollTo({ top: 0, behavior: "smooth" });
  };
  const tip = useCallback((key: string, el: HTMLElement) => {
    setTips((t) => ({ ...t, [key]: (t[key] ?? 0) + 21 }));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // coins jump off the button
    for (let i = 0; i < 9; i++) {
      const c = document.createElement("span");
      c.style.cssText = `position:absolute;left:50%;top:50%;width:14px;height:14px;border-radius:99px;background:${["#ffd234", "#ff8a1f"][i % 2]};border:2px solid #1d0f30;pointer-events:none;z-index:5`;
      el.appendChild(c);
      const a = (i / 9) * Math.PI - Math.PI, d = 46 + (i % 3) * 16;
      c.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d - 7}px, ${Math.sin(a) * d - 7}px) scale(1)`, opacity: 1, offset: 0.55 }, { transform: `translate(${Math.cos(a) * d * 1.3 - 7}px, ${Math.sin(a) * d * 0.4 + 26}px) scale(.8)`, opacity: 0 }], { duration: 850, easing: "ease-out" }).onfinish = () => c.remove();
    }
  }, []);

  const ink = night ? "text-white" : "text-soap-ink", card = night ? "bg-[#35214f]" : "bg-white";
  const count = on.size;
  const status = count === 0 ? "Pick a part to begin" : !has("login") ? "Add Login so friends can join" : !joined ? "Press Join on the phone" : !has("posting") ? "Add Posting to share something" : mine.length === 0 ? "Write a post and press Send" : count < parts.length ? "Posted! Snap on another part" : "All seven parts are working";

  const row = (key: string, who: string, face: string, id: string, text: string, picture: Pic | undefined, reply: [string, string] | undefined, self?: boolean) => (
    <li key={key} className={cn("rounded-2xl p-3 transition-colors duration-300", card, self && "motion-safe:animate-[kit-in_.5s_cubic-bezier(.3,1.5,.5,1)]")}>
      <div className="flex items-center gap-2.5">
        <Face color={face} blank={!has("profiles")} />
        <p className={cn("min-w-0 truncate leading-tight", has("profiles") ? "font-display text-lg font-bold" : "font-mono text-sm")}>{has("profiles") ? who : id}</p>
      </div>
      {text && <p className="mt-2 text-base leading-snug">{text}</p>}
      {picture && has("photos") && <Picture pic={picture} className="mt-2.5 motion-safe:animate-[kit-in_.45s_ease-out]" />}
      {(has("comments") || has("tips")) && (
        <div className="mt-2.5 flex gap-2">
          {has("comments") && (
            <button type="button" aria-expanded={!!open[key]} onClick={() => setOpen({ ...open, [key]: !open[key] })} className={cn("inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-sm font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-blue", night ? "bg-[#4d3370] hover:bg-[#5d4085]" : "bg-soap-mist hover:bg-soap-amber")}>
              <MessageCircle className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" /> {reply ? "1 comment" : "Comments"}
            </button>
          )}
          {has("tips") && (
            <button type="button" onClick={(e) => tip(key, e.currentTarget)} className="relative inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-soap-yellow px-3.5 text-sm font-bold text-soap-ink outline-none transition-transform focus-visible:ring-4 focus-visible:ring-soap-blue motion-safe:active:scale-90">
              <Zap className="h-4 w-4 fill-current" aria-hidden="true" /> {tips[key] ? `${tips[key]} sats` : "Tip"}
            </button>
          )}
        </div>
      )}
      {has("comments") && open[key] && (
        <p className={cn("mt-2 rounded-xl px-3 py-2 text-base leading-snug", night ? "bg-[#4d3370]" : "bg-soap-mist")}>{reply ? <><strong>{has("profiles") ? reply[0] : "npub1…"}</strong> {reply[1]}</> : "Friends reply here."}</p>
      )}
    </li>
  );

  return (
    <div ref={shell} className="grid items-center gap-x-0 gap-y-10 lg:grid-cols-[minmax(0,1fr)_400px]">
      <style>{"@keyframes kit-in{from{transform:scale(.86) translateY(-10px);opacity:0}to{transform:none;opacity:1}}"}</style>
      <div className="min-w-0">
        <div role="group" aria-label="App ideas" className="flex flex-wrap gap-2.5">
          {ideas.map((a, i) => (
            <button key={a.id} type="button" aria-pressed={i === idea} onClick={() => pick(i)} className={cn("min-h-[48px] rounded-full px-5 font-display text-lg font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-blue", i === idea ? "bg-soap-ink text-white" : "bg-soap-mist hover:bg-soap-yellow")}>{a.name}</button>
          ))}
        </div>
        <ul className="mt-7 grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-2.5">
          {parts.map((p) => {
            const lit = has(p.id);
            return (
              <li key={p.id} className="flex items-center">
                <button
                  type="button"
                  aria-pressed={lit}
                  onClick={() => toggle(p.id)}
                  className={cn("flex min-h-[52px] w-full items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 sm:min-h-[56px] sm:gap-4 sm:pl-2 sm:pr-6 text-left text-soap-ink outline-none transition-[background-color,transform] duration-300 focus-visible:ring-4 focus-visible:ring-soap-blue lg:w-[430px]", !lit && "bg-soap-mist hover:bg-[#d3e8ff]")}
                  style={lit ? { backgroundColor: p.color } : undefined}
                >
                  <span aria-hidden="true" className={cn("flex h-9 w-9 shrink-0 items-center sm:h-11 sm:w-11 justify-center rounded-full border-[5px] transition-all duration-300", lit ? "border-white bg-soap-ink" : "border-white bg-white")}>
                    <span className={cn("block rounded-full transition-all duration-300", lit ? "h-3.5 w-3.5 bg-white" : "h-4 w-4")} style={lit ? undefined : { backgroundColor: p.color }} />
                  </span>
                  <span className="min-w-0 flex-1 font-display text-lg font-bold leading-tight sm:text-xl">{p.name}</span>
                  <span className="hidden font-mono text-sm lg:block">{p.file}</span>
                </button>
                {/* the plug that runs from the part to the phone */}
                <span aria-hidden="true" className="hidden h-[14px] flex-1 overflow-hidden lg:block"><span className="block h-full origin-left transition-transform duration-500 ease-out" style={{ backgroundColor: p.color, transform: `scaleX(${lit ? 1 : 0})` }} /></span>
              </li>
            );
          })}
        </ul>
        <p aria-live="polite" className="mt-6 font-display text-2xl font-extrabold">{status}</p>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[400px] rounded-[3rem] bg-soap-ink p-3.5">
        <div className={cn("relative flex h-[640px] flex-col overflow-hidden rounded-[2.2rem] transition-colors duration-500", ink)} style={{ backgroundColor: night ? "#1d0f30" : app.color }}>
          <header className="flex min-h-[72px] items-center gap-2 px-4 pb-2 pt-4">
            <p className="min-w-0 flex-1 truncate font-display text-3xl font-extrabold">{app.name}</p>
            {has("dark") && (
              <button type="button" onClick={() => setNight(!night)} aria-label={night ? "Switch to light mode" : "Switch to dark mode"} className="flex h-11 w-11 items-center justify-center rounded-full bg-soap-ink text-soap-yellow outline-none focus-visible:ring-4 focus-visible:ring-white" style={night ? { backgroundColor: "#4d3370" } : undefined}>{night ? <Sun className="h-5 w-5" strokeWidth={2.75} /> : <Moon className="h-5 w-5 fill-current" />}</button>
            )}
            {has("login") && (joined ? <Face color="#ff4f98" size={44} /> : (
              <button type="button" onClick={() => { touched.current = true; setJoined(true); }} className={cn("min-h-[44px] rounded-full px-5 font-display text-lg font-bold outline-none focus-visible:ring-4 focus-visible:ring-white motion-safe:animate-[kit-in_.5s_cubic-bezier(.3,1.5,.5,1)]", night ? "bg-white text-soap-ink" : "bg-soap-ink text-white")}>Join</button>
            ))}
          </header>
          {count === 0 ? (
            <div className="m-4 flex flex-1 items-center justify-center rounded-3xl border-[4px] border-dashed border-current p-8 text-center font-display text-3xl font-extrabold">Your app goes here</div>
          ) : (
            <div ref={feed} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 pb-4">
              {has("posting") && joined && (
                <form onSubmit={(e) => { e.preventDefault(); post(); }} className={cn("mb-3 rounded-2xl p-3", card)}>
                  <label className="sr-only" htmlFor="kit-post">Write a post</label>
                  <input id="kit-post" value={draft} maxLength={90} onChange={(e) => setDraft(e.target.value)} placeholder={app.ask} className={cn("w-full bg-transparent px-1 py-1.5 text-lg outline-none", night ? "placeholder:text-white/75" : "placeholder:text-soap-ink/70")} />
                  {pic && <Picture pic={pic} className="mt-1" />}
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    {has("photos") ? (
                      <button type="button" onClick={() => setPic(pic ? undefined : app.posts[(mine.length + 1) % 2].pic)} className={cn("inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 font-bold outline-none focus-visible:ring-4 focus-visible:ring-soap-blue", night ? "bg-[#4d3370]" : "bg-soap-mist")}><ImageIcon className="h-5 w-5" aria-hidden="true" /> {pic ? "Remove photo" : "Add a photo"}</button>
                    ) : <span />}
                    <button type="submit" disabled={!draft.trim() && !pic} className="min-h-[44px] rounded-full bg-soap-pink px-5 font-display text-lg font-bold text-soap-ink outline-none transition-opacity focus-visible:ring-4 focus-visible:ring-soap-blue disabled:opacity-50">Send</button>
                  </div>
                </form>
              )}
              <ul className="space-y-3">
                {mine.map((m, i) => row(`m${mine.length - i}`, "You", "#ff4f98", "npub1you…", m.text, m.pic, undefined, true))}
                {app.posts.map((p, i) => row(String(i), p.who, p.face, p.key, p.text, p.pic, p.reply))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
