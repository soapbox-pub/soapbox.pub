import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Pill } from "@/components/site";
import { cn } from "@/lib/utils";

/* Three real demos, each made from the one prompt shown. The prompt types itself, then the app opens. */

const demos = [
  { name: "Chess", prompt: "Build a chess game with NIP 64", image: "/assets/demos/mkstack-chess-game.png", alt: "A chess app with a new game being set up", href: "https://chess-l0d7ms7m3-mks-projects-1f1254c4.vercel.app/chess" },
  { name: "Book reviews", prompt: "Build a decentralized goodreads alternative. Use OpenLibrary API for book data.", image: "/assets/demos/mkstack-bookstr-demo.png", alt: "NostrReads, a book review site", href: "https://bookstr123-87phkwjcy-mks-projects-1f1254c4.vercel.app/" },
  { name: "Group chat", prompt: "Build me a group chat application", image: "/assets/demos/group-chat-app-demo.png", alt: "A group chat app with a channel list and messages", href: "https://groupchat-74z9j26wq-mks-projects-1f1254c4.vercel.app/" },
];

export function PromptDemos() {
  const [pick, setPick] = useState(0);
  const [typed, setTyped] = useState(0);
  const [near, setNear] = useState(false);
  const shell = useRef<HTMLDivElement>(null);
  const d = demos[pick], ready = typed >= d.prompt.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setTyped(999); return; }
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); watch.disconnect(); } }, { threshold: 0.35 });
    if (shell.current) watch.observe(shell.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!near || ready) return;
    const timer = window.setTimeout(() => setTyped((n) => n + 1), 1500 / d.prompt.length + 8);
    return () => window.clearTimeout(timer);
  }, [near, ready, typed, d.prompt.length]);

  const choose = (i: number) => {
    setPick(i);
    setTyped(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 999 : 0);
    setNear(true);
  };

  return (
    <div ref={shell}>
      <div role="group" aria-label="Demos" className="flex flex-wrap gap-2.5">
        {demos.map((q, i) => (
          <button key={q.name} type="button" aria-pressed={i === pick} onClick={() => choose(i)} className={cn("min-h-[52px] rounded-full px-6 font-display text-xl font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-blue", i === pick ? "bg-soap-ink text-white" : "bg-white hover:bg-soap-yellow")}>{q.name}</button>
        ))}
      </div>
      <div className="mt-7 max-w-5xl rounded-[2rem] bg-soap-ink p-3 sm:p-5">
        <p className="flex min-h-[96px] items-start gap-3 px-2 pb-4 pt-2 font-mono text-lg font-bold leading-snug text-white sm:min-h-[72px] sm:text-2xl sm:leading-snug">
          <span aria-hidden="true" className="shrink-0 text-soap-pink">&gt;</span>
          <span><span className="sr-only">{d.prompt}</span><span aria-hidden="true">{d.prompt.slice(0, typed)}<span className={cn("ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-soap-lime", ready && "motion-safe:animate-pulse")} /></span></span>
        </p>
        <div className="relative overflow-hidden rounded-[1.25rem] bg-[#2f1d4b]">
          <div className="aspect-[16/10] sm:aspect-[16/8]">
            <img key={d.name} src={d.image} alt={d.alt} className={cn("h-full w-full object-cover object-top transition-all duration-700 ease-out", ready ? "translate-y-0 opacity-100" : "translate-y-full opacity-0")} />
          </div>
        </div>
      </div>
      <Pill to={d.href} className="mt-6">Open the {d.name.toLowerCase()} demo <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
    </div>
  );
}
