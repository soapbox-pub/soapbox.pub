import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Real communities in Armada, with made-up members. Captured by the app's own screenshot tests. */
const crews = [
  { id: "raid-crew", word: "raid crew", color: "#ff4f98", alt: "A gaming community called Cozy Co-op, with channels for announcements, clips, and game night, plus reactions and a thread" },
  { id: "band", word: "band", color: "#7c52e0", alt: "A band's community called Static Bloom, planning a show in channels for demos, lyrics, and the setlist" },
  { id: "book-club", word: "book club", color: "#ff8a1f", alt: "A book club called Dog-Eared, voting on next month's book, with a spoilers channel" },
  { id: "dev-team", word: "dev team", color: "#19e0ea", alt: "A development team fixing a crash in a thread" },
  { id: "family", word: "family", color: "#2ee66b", alt: "A family's community called The Okafors, with channels for birthdays, trips, photos, and recipes" },
];

/** The heading and the app change together, for the kind of group the reader runs. */
export function CrewSwitcher() {
  const [now, setNow] = useState(0);
  const [mine, setMine] = useState(false);
  const shell = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mine || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let near = false;
    const watch = new IntersectionObserver(([e]) => (near = e.isIntersecting));
    if (shell.current) watch.observe(shell.current);
    const id = setInterval(() => near && setNow((n) => (n + 1) % crews.length), 3200);
    return () => {
      clearInterval(id);
      watch.disconnect();
    };
  }, [mine]);
  const crew = crews[now];

  return (
    <div ref={shell}>
      <div className="grid items-end gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <h2 className="font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-7xl sm:leading-[1]">
          A group chat for your{" "}
          <span className="inline-block rounded-[0.28em] px-[0.2em] pb-[0.1em] transition-colors" style={{ backgroundColor: crew.color }}>{crew.word}</span>
        </h2>
        <p className="max-w-xl text-pretty text-lg font-medium leading-relaxed sm:text-xl">
          If your friends know Discord, they already know Armada: channels, threads, roles, reactions, voice, and video.
          Sign-up takes no email, no phone number, and no ID.
        </p>
      </div>
      <div className="mt-8 flex flex-wrap gap-2.5" role="group" aria-label="Kind of group">
        {crews.map((c, i) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={i === now}
            onClick={() => { setNow(i); setMine(true); }}
            className={cn("min-h-[48px] rounded-full border-[3px] px-5 font-display text-lg font-bold outline-none first-letter:uppercase transition-colors focus-visible:ring-4 focus-visible:ring-soap-blue", i === now ? "border-soap-ink bg-soap-ink text-white" : "border-soap-mist bg-soap-mist hover:border-soap-yellow hover:bg-soap-yellow")}
          >
            {c.word}
          </button>
        ))}
      </div>
      <div className="mt-8 overflow-hidden rounded-[2.25rem] p-4 transition-colors duration-500 sm:rounded-[2.5rem] sm:p-8 lg:p-10" style={{ backgroundColor: crew.color }}>
        <div className="relative mx-auto aspect-[1170/2532] max-w-[300px] overflow-hidden rounded-[2.25rem] border-[9px] border-soap-ink bg-soap-ink sm:aspect-[2400/1520] sm:max-w-5xl sm:rounded-[1.5rem]">
          {crews.map((c, i) => (
            <picture key={c.id} aria-hidden={i !== now} className={cn("absolute inset-0 transition-opacity duration-300", i === now ? "opacity-100" : "opacity-0")}>
              <source media="(min-width: 640px)" srcSet={`/assets/armada/crews/${c.id}.webp`} />
              <img src={`/assets/armada/crews/${c.id}-phone.webp`} alt={i === now ? c.alt : ""} loading="lazy" className="h-full w-full rounded-[1.6rem] object-cover sm:rounded-[0.9rem]" />
            </picture>
          ))}
        </div>
      </div>
    </div>
  );
}
