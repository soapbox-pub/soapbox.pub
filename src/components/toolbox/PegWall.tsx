import { useEffect, useRef, useState } from "react";
import { repoIcons } from "@/lib/repoIcons";
import { Pill, TextLink } from "@/components/site";
import { DinFace } from "@/components/din/DinFace";
import { cn } from "@/lib/utils";
import { toolImage } from "./art";
import { localUrl, reposOf, shelf as tools } from "./links";

/* A pegboard with every developer tool on a hook. Pick a job and the right tools jump forward, or take one down to see what it does. */

interface Job { name: string; picks: Array<[tool: string, why: string]> }
const jobs: Job[] = [
  { name: "Build an app", picks: [["MKStack", "Start with login, profiles, and uploads already working."], ["Nostrify", "Connect your own code to the network."], ["Stacks", "Browse templates for other kinds of projects."]] },
  { name: "Host websites", picks: [["npanel", "Put all your sites online from one server you own."], ["Relay Kit", "Set up a website gateway through a simple dashboard."]] },
  { name: "Run a relay", picks: [["Ditto Relay", "Serve a big community, with search built in."], ["Relay Kit", "Launch several services on one server."]] },
  { name: "Train my AI agent", picks: [["Nostrbook", "Give your agent the whole protocol to look things up in."], ["MKStack", "Hand your agent 19 skills for building Nostr apps."]] },
  { name: "Write a spec", picks: [["NostrHub", "Publish your proposal and get feedback from experts."], ["Nostrbook", "Check which event kinds are taken."]] },
  { name: "Fix a bug", picks: [["Nostr WS Inspector", "Read the messages your app sends, inside Chrome."], ["Nostrbook", "Look up what each event should contain."]] },
  { name: "Reach Mastodon", picks: [["Mostr", "Follow people across the two networks."]] },
  { name: "Protect my account", picks: [["Ditto Extension", "Sign in to sites without handing over your key."], ["Mi", "Store a copy of your own posts in your browser."]] },
];

export function PegWall() {
  const [job, setJob] = useState<number | null>(null);
  const [tool, setTool] = useState<string | null>(null);
  const mine = useRef(false); // the reader has pressed something
  const shell = useRef<HTMLDivElement>(null);
  const bench = useRef<HTMLDivElement>(null);
  const picks = job === null ? null : jobs[job].picks;
  const held = tools.find((t) => t.name === tool);

  // Jobs take turns until someone picks one.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setJob(0); return; }
    let on = false, n = -1;
    const next = () => { if (on && !mine.current && !document.hidden) { n = (n + 1) % jobs.length; setJob(n); } };
    const first = window.setTimeout(next, 1400), timer = window.setInterval(next, 4600);
    const watch = new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { threshold: 0.25 });
    if (shell.current) watch.observe(shell.current);
    return () => { window.clearTimeout(first); window.clearInterval(timer); watch.disconnect(); };
  }, []);

  const show = () => { if (window.innerWidth < 1024) window.setTimeout(() => bench.current?.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 60); };
  const pickJob = (i: number) => { mine.current = true; setTool(null); setJob(job === i && !tool ? null : i); show(); };
  const pickTool = (name: string) => { mine.current = true; setJob(null); setTool(tool === name ? null : name); show(); };

  return (
    <div ref={shell} className="flex flex-col">
      <style>{"@keyframes peg-sway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}@keyframes peg-in{0%{transform:translateY(-34px) rotate(-7deg);opacity:0}100%{transform:none;opacity:1}}"}</style>
      <div role="group" aria-label="Jobs" className="flex flex-wrap items-center gap-2 xl:gap-1.5">
        <span className="mr-2 font-display text-2xl font-extrabold max-sm:w-full">I want to</span>
        {jobs.map((j, i) => (
          <button key={j.name} type="button" aria-pressed={job === i} onClick={() => pickJob(i)} className={cn("min-h-[46px] rounded-full border-[3px] border-soap-ink px-4 font-display text-lg font-bold xl:px-3 xl:text-base min-[1400px]:px-3.5 min-[1400px]:text-[1.06rem] leading-none outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-blue", job === i ? "bg-soap-ink text-white" : "hover:bg-white")}>{j.name.charAt(0).toLowerCase() + j.name.slice(1)}</button>
        ))}
      </div>

      <div
        className="order-3 mt-5 rounded-[2rem] border-[8px] lg:order-2 border-soap-ink bg-[#ffc107] px-2 pb-4 pt-5 sm:px-5"
        style={{ backgroundImage: "radial-gradient(circle, #c98a00 3.6px, transparent 4.2px)", backgroundSize: "30px 30px", backgroundPosition: "15px 6px" }}
      >
        <ul className="grid grid-cols-3 gap-y-3 min-[480px]:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
          {tools.map((t, i) => {
            const src = toolImage(t.name), lit = picks ? picks.some(([n]) => n === t.name) : tool === t.name, dim = picks ? !lit : tool !== null && !lit;
            return (
              <li key={t.name} className="flex justify-center">
                <button type="button" aria-pressed={tool === t.name} onClick={() => pickTool(t.name)} className="group flex w-full flex-col items-center rounded-2xl px-0.5 pb-1 outline-none focus-visible:ring-4 focus-visible:ring-soap-ink">
                  <span className="relative block h-[118px] w-[94px] lg:h-[clamp(92px,13.6svh,150px)] lg:w-[clamp(74px,10.9svh,120px)]">
                    {/* the outline painted on the wall behind the tool */}
                    <img src={src ?? t.icon} alt="" className={cn("absolute inset-0 h-full w-full object-contain brightness-0 transition-opacity duration-300", lit ? "opacity-25" : "opacity-0")} />
                    <span className={cn("absolute inset-0 origin-[50%_8%] transition-transform duration-500 [transition-timing-function:cubic-bezier(.3,1.6,.5,1)]", lit ? "-translate-y-2.5 scale-[1.17]" : "group-hover:-translate-y-1 group-hover:rotate-6", dim && "scale-[.88]")}>
                      <img src={src ?? t.icon} alt="" className={cn("h-full w-full origin-[50%_8%] object-contain transition-opacity duration-300", dim && "opacity-40", lit && "motion-safe:animate-[peg-sway_1.1s_ease-in-out_infinite]")} style={{ animationDelay: `${(i % 5) * -0.2}s` }} />
                    </span>
                    <span aria-hidden="true" className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 rounded-full border-[4px] border-soap-ink bg-white" />
                  </span>
                  <span className={cn("mt-1.5 rounded-full px-2.5 py-1 text-center font-display text-[0.95rem] font-bold leading-tight transition-colors sm:text-base", lit ? "bg-soap-ink text-white" : "bg-soap-yellow group-hover:bg-white")}>{t.name.replace("Nostr WS", "WS")}</span>
                </button>
              </li>
            );
          })}
          <li className="flex justify-center max-md:col-span-1">
            <button type="button" aria-pressed={tool === "DinOS"} onClick={() => pickTool("DinOS")} className="group flex w-full flex-col items-center rounded-2xl px-0.5 pb-1 outline-none focus-visible:ring-4 focus-visible:ring-soap-ink">
              <span className="relative flex h-[118px] w-[94px] items-center justify-center lg:h-[clamp(92px,13.6svh,150px)] lg:w-[clamp(74px,10.9svh,120px)]">
                <span className={cn("block aspect-square w-[92%] rounded-full border-[6px] border-soap-ink bg-soap-green transition-all duration-500 [transition-timing-function:cubic-bezier(.3,1.6,.5,1)]", tool === "DinOS" ? "scale-110" : "group-hover:scale-105", (picks || (tool && tool !== "DinOS")) && "scale-90 opacity-40")}><DinFace /></span>
              </span>
              <span className={cn("mt-1.5 rounded-full px-2.5 py-1 text-center font-display text-[0.95rem] font-bold leading-tight transition-colors sm:text-base", tool === "DinOS" ? "bg-soap-ink text-white" : "bg-soap-yellow group-hover:bg-white")}>New to code?</span>
            </button>
          </li>
        </ul>
      </div>

      {/* the workbench, where picked tools land */}
      <div ref={bench} aria-live="polite" className="relative order-2 mt-5 min-h-[372px] w-full scroll-mt-24 rounded-[1.75rem] bg-soap-ink px-5 py-5 text-white sm:min-h-[200px] sm:px-8 lg:order-3 lg:mx-auto lg:-mt-2 lg:min-h-[148px] lg:w-[96%]">
        {held ? (
          <div key={held.name} className="flex flex-wrap items-center gap-x-8 gap-y-4 motion-safe:animate-[peg-in_.45s_cubic-bezier(.3,1.4,.5,1)] lg:flex-nowrap">
            <span className="flex h-[108px] w-[108px] shrink-0 items-center justify-center rounded-full bg-soap-yellow"><img src={toolImage(held.name) ?? held.icon} alt="" className="h-[86px] w-[69px] object-contain" /></span>
            <div className="min-w-0 flex-1 basis-[340px]">
              <h2 className="font-display text-4xl font-extrabold leading-none">{held.name}</h2>
              <p className="mt-2 max-w-3xl text-lg leading-snug sm:text-xl sm:leading-snug">{held.tagline}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {held.url && <Pill to={localUrl(held.url)} look="yellow">{held.ctaLabel ?? "Open tool"}</Pill>}
              {reposOf(held).map((r) => { const Icon = repoIcons[r.host]; return <Pill key={r.url} to={r.url} look="line"><Icon className="h-5 w-5" aria-hidden="true" /> Source</Pill>; })}
            </div>
          </div>
        ) : tool === "DinOS" ? (
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 motion-safe:animate-[peg-in_.45s_cubic-bezier(.3,1.4,.5,1)]">
            <div className="min-w-0 flex-1 basis-[340px]">
              <h2 className="font-display text-4xl font-extrabold leading-none">Never written code? Start with DinOS</h2>
              <p className="mt-2 max-w-3xl text-lg leading-snug sm:text-xl sm:leading-snug">Say what you want to make, and the AI in this free operating system builds the app or website for you.</p>
            </div>
            <Pill to="/din" look="yellow">Discover DinOS</Pill>
          </div>
        ) : picks ? (
          <ul key={job} className="grid gap-x-8 gap-y-5 md:grid-cols-3">
            {picks.map(([name, why], i) => {
              const t = tools.find((q) => q.name === name)!;
              return (
                <li key={name} className="flex items-center gap-4 motion-safe:animate-[peg-in_.45s_cubic-bezier(.3,1.4,.5,1)_backwards]" style={{ animationDelay: `${i * 0.09}s` }}>
                  <span className="flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-full bg-soap-yellow"><img src={toolImage(name)} alt="" className="h-[74px] w-[60px] object-contain" /></span>
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl font-bold leading-tight"><TextLink to={localUrl(t.url!)} className="hover:text-soap-yellow">{t.name}</TextLink></h2>
                    <p className="mt-1 text-lg leading-snug">{why}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="flex min-h-[124px] items-center font-display text-3xl font-extrabold sm:text-4xl">Pick a job, or take a tool off the wall</p>
        )}
      </div>
    </div>
  );
}
