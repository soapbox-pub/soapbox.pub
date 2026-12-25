import { useEffect, useRef, useState, type ReactNode } from "react";
import { Play } from "lucide-react";
import { ProductDot, ProductLink } from "@/components/network/Connections";
import { TextLink } from "@/components/site";
import { getProduct, type ProductId } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

const MO = "/assets/toybox/rangerstar-icon.png";
const SHOT = "/assets/toybox/rangerstar-screenshot.webp";

/** Fades and lifts its content once `on` is true. */
function Pop({ on, className, children }: { on: boolean; className?: string; children: ReactNode }) {
  return <div className={cn("transition-all duration-200 ease-out", on ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0", className)}>{children}</div>;
}

function Create({ step }: { step: number }) {
  return (
    <div className="flex h-full flex-col justify-between gap-4 p-5">
      <Pop on={step >= 1} className="ml-auto max-w-[92%] rounded-[1.4rem] rounded-br-md bg-soap-ink px-5 py-4 text-lg font-semibold leading-snug text-white">
        Make me a nature course for where I live, with a grumpy bird who quizzes me.
      </Pop>
      <Pop on={step >= 2} className="overflow-hidden rounded-[1.4rem] border-[6px] border-white bg-white">
        <img src={SHOT} alt="" className="aspect-[16/9] w-full rounded-[0.9rem] object-cover object-top" />
      </Pop>
    </div>
  );
}

function Launch({ step }: { step: number }) {
  const rows = [
    ["Domain", "rangerstar.app"],
    ["Certificate", "Installed"],
    ["Status", "Live"],
  ];
  return (
    <div className="flex h-full flex-col justify-center gap-4 p-5 text-soap-ink">
      <Pop on={step >= 3} className="flex items-center gap-4 rounded-[1.4rem] bg-white p-4">
        <img src={MO} alt="" className="h-16 w-16 rounded-full object-cover" />
        <p className="font-display text-2xl font-extrabold">RangerStar</p>
      </Pop>
      <dl className="rounded-[1.4rem] bg-white px-5 py-2">
        {rows.map(([name, value], i) => (
          <div key={name} className="flex items-center justify-between gap-4 border-b-[3px] border-soap-mist py-3.5 text-lg last:border-0">
            <dt>{name}</dt>
            <dd className={cn("flex items-center gap-2.5 font-bold transition-opacity duration-150", step >= 4 + i ? "opacity-100" : "opacity-0")}>
              {i > 0 && <span className="h-4 w-4 rounded-full bg-soap-lime" aria-hidden="true" />}
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Share({ step }: { step: number }) {
  return (
    <div className="flex h-full flex-col justify-center gap-4 p-5 text-soap-ink">
      <Pop on={step >= 7} className="overflow-hidden rounded-[1.4rem] border-[6px] border-white bg-white">
        <img src={SHOT} alt="" className="aspect-[16/8] w-full rounded-[0.9rem] object-cover object-top" />
        <div className="flex items-center gap-3 px-2 pb-2 pt-3">
          <img src={MO} alt="" className="h-12 w-12 rounded-full object-cover" />
          <p className="min-w-0 flex-1 font-display text-xl font-extrabold leading-tight">RangerStar</p>
          <span className="flex items-center gap-1.5 rounded-full bg-soap-violet px-4 py-2 font-display font-bold text-white">
            <Play className="h-4 w-4 fill-current" aria-hidden="true" /> Run
          </span>
        </div>
      </Pop>
      <Pop on={step >= 8} className="flex items-center gap-3 rounded-full bg-soap-ink py-2 pl-2 pr-5 text-white">
        <ProductDot product={getProduct("armada")} size={44} />
        <p className="min-w-0 truncate font-semibold">Shared in #general</p>
      </Pop>
    </div>
  );
}

const parts: Array<{ word: string; at: ProductId; bg: string; starts: number; scene: (p: { step: number }) => ReactNode; body: ReactNode }> = [
  {
    word: "Create.",
    at: "din",
    bg: "bg-soap-green",
    starts: 1,
    scene: Create,
    body: <>Describe an app, a game, or a website to <TextLink to="/din">DinOS</TextLink>. Din writes the code and opens a live preview.</>,
  },
  {
    word: "Launch.",
    at: "npanel",
    bg: "bg-soap-amber",
    starts: 3,
    scene: Launch,
    body: <>Publish in one step. <TextLink to="/npanel">npanel</TextLink> serves your project from your own server, on your own domain.</>,
  },
  {
    word: "Share.",
    at: "ditto",
    bg: "bg-soap-violet",
    starts: 7,
    scene: Share,
    body: <>Post your app on <TextLink to="/ditto">Ditto</TextLink>, where friends can run it inside the feed, or drop the link in an <TextLink to="/armada">Armada</TextLink> chat.</>,
  },
];
const LAST = 8;

/** One real app, from a request in Din to a live site to a card in a feed. Plays once, on arrival. */
export function CreateLaunchShare() {
  const box = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(LAST);
      return;
    }
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        watch.disconnect();
      }
    }, { rootMargin: "0px 0px -12% 0px" });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || step >= LAST) return;
    const timer = setTimeout(() => setStep(step + 1), step === 0 ? 60 : step === 1 ? 400 : 170);
    return () => clearTimeout(timer);
  }, [seen, step]);

  return (
    <div ref={box}>
      <h2 className="sr-only">Create. Launch. Share.</h2>
      <ol className="grid grid-cols-1 gap-y-16 lg:grid-cols-3 lg:gap-x-8">
        {parts.map(({ word, at, bg, starts, scene: Scene, body }, i) => {
          const on = step >= starts;
          return (
            <li key={word} className="relative flex min-w-0 flex-col">
              <p aria-hidden="true" className="font-display text-[4rem] font-extrabold leading-none tracking-tight sm:text-8xl lg:text-[clamp(4rem,6.6vw,6.4rem)]">{word}</p>
              <div className="relative mt-7 flex items-center">
                {i < parts.length - 1 && (
                  <span aria-hidden="true" className="absolute left-0 top-1/2 hidden h-[16px] w-[calc(100%+2rem)] -translate-y-1/2 bg-[#4a3566] lg:block">
                    <span className="block h-full origin-left bg-soap-yellow transition-transform duration-300 ease-out" style={{ transform: `scaleX(${step >= parts[i + 1].starts ? 1 : 0})` }} />
                  </span>
                )}
                <ProductLink product={getProduct(at)} className="relative rounded-full outline-none focus-visible:ring-4 focus-visible:ring-soap-yellow">
                  <span className="sr-only">{getProduct(at).name}</span>
                  <ProductDot product={getProduct(at)} size={104} rim={on ? "#ffd234" : "#ffffff"} className="transition-transform hover:scale-110" />
                </ProductLink>
              </div>
              <div className={cn("mt-7 h-[420px] overflow-hidden rounded-[2rem]", bg)} aria-hidden="true"><Scene step={step} /></div>
              <div className="mt-6 text-xl font-medium leading-snug">{body}</div>
            </li>
          );
        })}
      </ol>
      <p className="mt-10 text-lg text-white/75">Pictured: <TextLink to="https://rangerstar.app">RangerStar</TextLink>, a nature game from our team.</p>
    </div>
  );
}
