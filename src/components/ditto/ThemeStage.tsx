import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { appShot, blobbi, inkOn, loadFont, PLAIN, swatch, themes, wallpaper, type DittoTheme } from "./themes";
import { stores } from "./stores";

/* The page's header wears real Ditto themes. Each one spreads out from the dot that was pressed. */

interface Worn {
  theme: DittoTheme;
  /** Where the theme spreads from, in the header's own pixels. */
  x: number;
  y: number;
  turn: number;
}

const loadImage = (src: string) => {
  const img = new Image();
  img.src = src;
  return img.decode().catch(() => undefined);
};

/** One theme across the whole header: its wallpaper, the app wearing it, and a pet. */
function Look({ worn, spread, onDone }: { worn: Worn; spread: boolean; onDone?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  const { theme: t, x, y } = worn;

  useLayoutEffect(() => {
    const el = box.current;
    if (!spread || !el?.animate) return;
    const far = Math.hypot(Math.max(x, el.clientWidth - x), Math.max(y, el.clientHeight - y));
    const run = el.animate(
      [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }],
      { duration: 950, easing: "cubic-bezier(.6,.05,.3,1)" },
    );
    run.onfinish = () => done.current?.();
    return () => run.cancel();
  }, [spread, x, y]);

  const wall = wallpaper(t);
  return (
    <div ref={box} aria-hidden="true" className="absolute inset-0 overflow-hidden bg-soap-violet">
      {wall && <img src={wall} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <div className="ditto-window">
        <div className="h-full w-full overflow-hidden rounded-[1.75rem] border-[8px] border-white bg-white">
          <picture>
            <source media="(min-width: 1024px)" srcSet={appShot(t, "wide")} />
            <img src={appShot(t, "phone")} alt="" className="h-full w-full rounded-[1.1rem] object-cover object-left-top" />
          </picture>
        </div>
        <img src={blobbi(t.pet)} alt="" className="absolute -right-5 bottom-[8%] h-32 w-32 motion-safe:animate-[ditto-hop_1.1s_ease-in-out_infinite] sm:h-44 sm:w-44 lg:-right-14 lg:bottom-[14%] lg:h-52 lg:w-52" />
      </div>
    </div>
  );
}

export function ThemeStage() {
  const shell = useRef<HTMLElement>(null);
  const dots = useRef<Array<HTMLButtonElement | null>>([]);
  const [now, setNow] = useState<Worn>({ theme: PLAIN, x: 0, y: 0, turn: 0 });
  const [before, setBefore] = useState<Worn | null>(null);
  // Themes change by themselves until the reader picks one.
  const [auto, setAuto] = useState(true);
  const wanted = useRef("");
  const t = now.theme;

  const wear = useCallback(async (theme: DittoTheme) => {
    wanted.current = theme.id;
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    await Promise.all([loadImage(wallpaper(theme)!), loadImage(appShot(theme, wide ? "wide" : "phone")), loadImage(blobbi(theme.pet)), loadFont(theme.font)]);
    if (wanted.current !== theme.id || !shell.current) return;
    const frame = shell.current.getBoundingClientRect();
    const dot = dots.current[themes.indexOf(theme)]?.getBoundingClientRect();
    setNow((old) => {
      if (old.theme === theme) return old;
      setBefore(old);
      return { theme, x: dot ? dot.left + dot.width / 2 - frame.left : 0, y: dot ? dot.top + dot.height / 2 - frame.top : 0, turn: old.turn + 1 };
    });
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void wear(themes[0]);
      setAuto(false);
    }
  }, [wear]);

  useEffect(() => {
    if (!auto) return;
    const next = themes[(themes.indexOf(t) + 1) % themes.length];
    let timer = 0;
    // Runs only while the header is on screen.
    const watch = new IntersectionObserver(([e]) => {
      window.clearTimeout(timer);
      if (e.isIntersecting) timer = window.setTimeout(() => void wear(next), t === PLAIN ? 1300 : 3200);
    }, { threshold: 0.25 });
    if (shell.current) watch.observe(shell.current);
    return () => {
      window.clearTimeout(timer);
      watch.disconnect();
    };
  }, [auto, t, wear]);

  const pick = (theme: DittoTheme) => {
    setAuto(false);
    void wear(theme);
  };

  const calm = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return (
    <section ref={shell} className="ditto-stage relative overflow-hidden">
      <style>{`
        @keyframes ditto-hop { 0%, 100% { transform: translateY(0) scale(1.05, .95) } 45% { transform: translateY(-16%) scale(.97, 1.04) } }
        .ditto-stage { --win: calc(100vw - 40px); padding-bottom: calc(var(--win) * 1.18 + 52px) }
        .ditto-window { position: absolute; left: 20px; width: var(--win); height: calc(var(--win) * 1.18); bottom: 32px }
        @media (min-width: 640px) and (max-width: 1023px) { .ditto-stage { --win: 460px } .ditto-window { left: calc(50% - 230px) } }
        @media (min-width: 1024px) {
          .ditto-stage { --col: min(100vw - 64px, 1280px); --win: min(var(--col) * .53, (100svh - 170px) * 1.125); min-height: clamp(620px, calc(100svh - 64px), 900px); padding-bottom: 0 }
          .ditto-window { left: calc(50% + var(--col) / 2 - var(--win) - var(--col) * .015); height: calc(var(--win) * .8889); bottom: auto; top: calc(50% - var(--win) * .4444 - 28px) }
        }
      `}</style>
      {before && <Look key={before.turn} worn={before} spread={false} />}
      <Look key={now.turn} worn={now} spread={now.turn > 0 && !calm} onDone={() => setBefore(null)} />

      <div className="relative mx-auto max-w-[1344px] px-5 pt-6 sm:px-8 lg:flex lg:min-h-[inherit] lg:items-center lg:py-10">
        <div className="rounded-[2rem] p-6 transition-colors delay-200 duration-500 sm:p-9 lg:w-[43.5%] lg:max-w-[580px] xl:p-11" style={{ backgroundColor: t.background, color: t.text }}>
          <h1 className="font-display text-[3.2rem] font-extrabold leading-[0.96] tracking-tight sm:text-7xl lg:text-[clamp(3.4rem,5.5vw,5.4rem)]">
            Ditto makes the internet{" "}
            <span
              className="inline-flex h-[1.12em] w-[2.05em] -rotate-3 items-center justify-center rounded-[0.22em] align-[-0.2em] transition-colors delay-200 duration-500"
              style={{ backgroundColor: t.primary, color: inkOn(t.primary) }}
            >
              <span className="block whitespace-nowrap leading-none" style={{ fontFamily: `"${t.font}", "Outfit Variable", sans-serif`, fontSize: `${t.scale}em`, fontWeight: t === PLAIN ? 800 : 400 }}>fun</span>
            </span>{" "}
            again
          </h1>
          <p className="mt-6 max-w-md text-pretty text-xl font-medium leading-snug sm:text-2xl sm:leading-snug">
            Decorate your own corner of the internet, play games in your feed, and hang out with friends from Mastodon and Bluesky.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2 sm:gap-3">
            <a
              href="https://ditto.pub"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[52px] items-center gap-1.5 rounded-full px-5 sm:min-h-[56px] sm:gap-2 sm:px-7 font-display text-xl font-bold outline-none transition-transform duration-200 hover:scale-105 focus-visible:ring-4 focus-visible:ring-soap-yellow"
              style={{ backgroundColor: t.primary, color: inkOn(t.primary) }}
            >
              Join Ditto <ArrowUpRight className="hidden h-6 w-6 sm:block" aria-hidden="true" />
            </a>
            {stores.map((s) => (
              <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Get Ditto on ${s.name}`} title={s.name} className="flex h-12 w-12 items-center sm:h-14 sm:w-14 justify-center rounded-full border-[3px] border-soap-ink/15 bg-white outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow">
                <img src={s.icon} alt="" className="h-7 w-7 rounded" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* the theme dots, on the lower edge of the app */}
      <div className="ditto-window pointer-events-none">
        <div role="group" aria-label="Ditto themes" className="pointer-events-auto absolute inset-x-2 -bottom-4 flex flex-col items-center sm:inset-x-0 lg:-bottom-[72px]">
          <p aria-live="polite" className={cn("max-w-full truncate rounded-t-2xl bg-white px-5 pb-0.5 pt-2.5 font-display text-lg font-bold leading-tight text-soap-ink", t === PLAIN && "opacity-0")}>{t.name} theme</p>
          <div className="flex w-full max-w-[600px] justify-between rounded-full bg-white p-1.5 sm:p-2.5">
            {themes.map((theme, i) => (
              <button
                key={theme.id}
                ref={(el) => { dots.current[i] = el; }}
                type="button"
                onClick={() => pick(theme)}
                aria-label={`${theme.name} theme`}
                aria-pressed={theme === t}
                title={theme.name}
                className={cn("aspect-square w-[11.6%] max-w-[62px] overflow-hidden rounded-full border-[3px] outline-none transition-transform duration-200 hover:scale-110 focus-visible:ring-4 focus-visible:ring-soap-yellow sm:border-[5px]", theme === t ? "scale-110 border-soap-ink" : "border-transparent")}
              >
                <img src={swatch(theme)} alt="" className="h-full w-full rounded-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
