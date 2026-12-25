import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { DinFace } from "@/components/din/DinFace";
import { getProduct, type ProductId } from "@/lib/ecosystem";
import { toys } from "@/lib/showcaseApps";
import { cn } from "@/lib/utils";

interface App {
  name: string;
  icon: string;
  href?: string;
  color: string;
  /** Share of the circle the icon covers. */
  scale: number;
}

const ours = (id: ProductId): App => {
  const p = getProduct(id);
  return { name: p.name, icon: p.icon, href: p.href, color: p.color, scale: p.iconScale };
};
const toy = (name: string, scale = 1): App => {
  const t = toys.find((a) => a.name === name)!;
  return { name, icon: t.icon, href: t.url, color: "#ffffff", scale };
};
const apps: App[] = [
  ours("ditto"), toy("RangerStar"), ours("armada"), toy("Bookstr"),
  toy("Polaroids"), toy("Birdstar"), toy("Treasures", 0.66), ours("agora"),
  toy("Nests", 0.7), toy("Clawstr"), ours("nostrhub"), toy("Blobbi Island", 0.76),
];

/** One press of Din's button signs in to app after app. Runs once, when it scrolls into view. */
export function OneLogin() {
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [done, setDone] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(apps.length);
      return;
    }
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        watch.disconnect();
      }
    }, { rootMargin: "0px 0px -30% 0px" });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || done >= apps.length) return;
    // Slow for the first one, then faster and faster.
    const timer = setTimeout(() => setDone(done + 1), done === 0 ? 900 : Math.max(70, 330 - done * 45));
    return () => clearTimeout(timer);
  }, [seen, done]);

  const again = () => {
    setDone(0);
    setSeen(true);
  };

  return (
    <div ref={box} className="rounded-[2.25rem] bg-soap-ink p-5 sm:p-9">
      <button
        type="button"
        onClick={again}
        className={cn(
          "mx-auto flex items-center gap-4 rounded-full bg-white py-2.5 pl-2.5 pr-7 font-display text-2xl font-extrabold text-soap-ink outline-none transition-transform duration-150 hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow sm:text-3xl",
          seen && done === 0 && "scale-95",
        )}
      >
        <span aria-hidden="true" className="block h-14 w-14 rounded-full bg-soap-green"><DinFace talking={seen && done < apps.length} /></span>
        Log in with Din
      </button>
      <ul className="mt-8 grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4">
        {apps.map((a, i) => {
          const on = i < done;
          return (
            <li key={a.name}>
              <a href={a.href} target="_blank" rel="noopener noreferrer" className="group flex flex-col items-center gap-2.5 text-center text-white outline-none">
                <span className="relative">
                  <span
                    className={cn("flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full border-[6px] transition-all duration-300 group-hover:scale-110 group-focus-visible:border-soap-yellow sm:h-24 sm:w-24", on ? "border-soap-green" : "scale-90 border-[#4a3566] opacity-45")}
                    style={{ backgroundColor: a.color }}
                  >
                    <img src={a.icon} alt="" loading="lazy" className={a.scale === 1 ? "h-full w-full object-cover" : "object-contain"} style={a.scale === 1 ? undefined : { width: `${a.scale * 100}%`, height: `${a.scale * 100}%` }} />
                  </span>
                  <span aria-hidden="true" className={cn("absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-soap-green text-soap-ink transition-transform duration-300", on ? "scale-100" : "scale-0")}>
                    <Check className="h-6 w-6" strokeWidth={4} />
                  </span>
                </span>
                <span className="font-display text-base font-bold leading-tight sm:text-lg">{a.name}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
