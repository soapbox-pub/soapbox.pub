import { cn } from "@/lib/utils";
import { Panel } from "@/components/site";
import { chartPath, noise, useOnScreen, useTicker } from "./hooks";
import { Browser, Onion, Screen } from "./Screen";

const traffic = Array.from({ length: 30 }, (_, i) => 40 + 30 * Math.sin(i / 3) + 40 * noise(i + 4) + i * 2);
const sources = [
  { name: "Direct", value: 4210, pct: 100 },
  { name: "primal.net", value: 2655, pct: 63 },
  { name: "ditto.pub", value: 1712, pct: 41 },
  { name: "Google", value: 1340, pct: 32 },
  { name: "DuckDuckGo", value: 610, pct: 15 },
];

/** An analytics page with example numbers. */
export function AnalyticsDemo() {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const tick = useTicker(1400, on, 3);
  return (
    <div ref={ref}>
      <Panel tone="white">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="font-display text-2xl font-bold">ditto.pub</p>
          <p className="flex items-center gap-2 text-base font-semibold">
            <span className="h-3.5 w-3.5 rounded-full bg-soap-lime" aria-hidden="true" />
            <span className="tabular-nums">{38 + Math.floor(noise(tick) * 14)}</span> here now
          </p>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
          {[["Visitors", "12.4k", "+18%"], ["Visits", "15.9k", "+21%"], ["Pageviews", "31.7k", "+9%"], ["Bounce rate", "41%", "-3%"]].map(([label, value, change]) => (
            <div key={label}>
              <dt className="text-base">{label}</dt>
              <dd className="font-display text-3xl font-extrabold tabular-nums">{value}</dd>
              <dd className="text-base font-bold text-soap-line">{change}</dd>
            </div>
          ))}
        </dl>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="mt-5 h-36 w-full" aria-hidden="true">
          <path d={chartPath(traffic, 40, true)} fill="#e9f4ff" />
          <path d={chartPath(traffic, 40)} fill="none" stroke="#0a8cf0" strokeWidth="7" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <ul className="mt-5 space-y-2 text-base font-semibold">
          {sources.map((s) => (
            <li key={s.name} className="relative flex justify-between overflow-hidden rounded-full px-4 py-1.5">
              <span className="absolute inset-y-0 left-0 rounded-full bg-soap-mist" style={{ width: `${s.pct}%` }} aria-hidden="true" />
              <span className="relative">{s.name}</span>
              <span className="relative tabular-nums">{s.value.toLocaleString("en-US")}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-base">Example numbers.</p>
      </Panel>
    </div>
  );
}

const source: Array<[number, string]> = [
  [86, "const { data: author } = useAuthor(event.pubkey);"],
  [87, "const quoted = useQuotedEvent(event);"],
  [88, "const preview = quoted.content.slice(0, 280);"],
  [89, ""],
  [90, "return ("],
];

/** The same error as the browser reports it, and after npanel maps it. */
export function ErrorsDemo() {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const mapped = useTicker(3500, on, 1) % 2 === 1;
  return (
    <div ref={ref}>
      <Screen title="Errors, ditto.pub" bodyClassName="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="font-display text-2xl font-bold text-soap-pink">TypeError</p>
            <p className="mt-1 text-lg leading-snug">Cannot read properties of undefined (reading 'content')</p>
          </div>
          <p className="text-base font-semibold">214 events, 61 visitors</p>
        </div>

        {/* The two traces share one grid cell, so switching never changes the height. */}
        <div className="mt-6 grid rounded-3xl bg-white/10 font-mono text-sm leading-7 sm:text-[15px]" aria-hidden="true">
          <div className={cn("min-w-0 overflow-hidden py-4 transition-opacity duration-500 [grid-area:1/1]", mapped ? "opacity-100" : "opacity-0")}>
            <p className="truncate px-5 pb-3 text-soap-yellow">src/components/NoteCard.tsx:88:17</p>
            {source.map(([n, code]) => (
              <p key={n} className={cn("flex gap-4 whitespace-pre px-5", n === 88 && "bg-soap-pink text-soap-ink")}><span className={cn(n !== 88 && "text-white/60")}>{n}</span>{code}</p>
            ))}
          </div>
          <div className={cn("min-w-0 overflow-hidden px-5 py-4 transition-opacity duration-500 [grid-area:1/1]", mapped ? "opacity-0" : "opacity-100")}>
            <p className="truncate pb-3 text-white/75">What the browser saw</p>
            {["at r (assets/index-B4f2a.js:1:48213)", "at Xo (assets/index-B4f2a.js:1:9921)", "at Lc (assets/index-B4f2a.js:9:21877)", "at assets/index-B4f2a.js:9:30204"].map((l) => <p key={l} className="truncate">{l}</p>)}
          </div>
        </div>

        <div className="mt-6 space-y-1 font-mono text-sm leading-7 sm:text-[15px]">
          <p className="truncate"><span className="text-soap-cyan">click</span> button "Show quote"</p>
          <p className="truncate"><span className="text-soap-cyan">fetch</span> wss://relay.ditto.pub <span className="text-soap-yellow">timeout</span></p>
          <p className="truncate"><span className="text-soap-cyan">console</span> bunker secret=<span className="text-soap-lime">[Filtered]</span></p>
        </div>
      </Screen>
    </div>
  );
}

/** Our sites and the onion addresses npanel gives them. */
const ONIONS = [
  { site: "ditto.pub", icon: "ditto-pub", onion: "dittogaou6img6ldhtznnddehtohdn2ghgk2uaqpduwt55wl7g25iyad.onion" },
  { site: "armada.buzz", icon: "armada-buzz", onion: "armadahvhvaj57ojv7mavkqaecdajzejansfiksp5mdscczyh5g7stid.onion" },
  { site: "shakespeare.diy", icon: "shakespeare-diy", onion: "shakesgymvtvfljn342mpofrgld25mda6wbwtaheyjm4s3e5jic6o3ad.onion" },
  { site: "agora.spot", icon: "agora-spot", onion: "edpb37c5faxbzamaxsusel22lur35mtmm4gncr5magh35je2yckdsxid.onion" },
  { site: "soapbox.pub", icon: "soapbox-pub", onion: "soapbox4snc2na2sn22weuuvs7wx6bl3p7mus5fsetfu25xdw2yhciyd.onion" },
];

/** Tor Browser on Ditto's onion address, and each site tied to its own. */
export function TorDemo() {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const typed = Math.min(ONIONS[0].onion.length, useTicker(45, on, 100) + 1);
  return (
    <div ref={ref} className="space-y-6">
      <Browser url={ONIONS[0].onion.slice(0, typed)} onion>
        <p className="flex items-center gap-3 bg-soap-yellow px-5 py-3 text-base font-semibold text-soap-ink">
          <Onion className="h-6 w-6 shrink-0" /> ditto.pub is available as an onion site.
        </p>
        <img src="/assets/images/ditto/dj-desktop.png" alt="Ditto open in a browser" loading="lazy" className="block h-56 w-full object-cover object-top sm:h-72" />
      </Browser>
      <ul className="space-y-3">
        {ONIONS.map((o) => (
          <li key={o.site} className="flex items-center">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-[6px] border-white bg-white"><img src={`/assets/npanel/apps/${o.icon}.webp`} alt="" className={o.icon === "shakespeare-diy" ? "h-9 w-9" : "h-full w-full object-cover"} /></span>
            <span className="h-2.5 w-8 shrink-0 bg-white sm:w-16" aria-hidden="true" />
            <span className="flex h-16 min-w-0 flex-1 items-center gap-3 rounded-full bg-white pl-3 pr-6 text-soap-ink">
              <Onion className="h-10 w-10 shrink-0" />
              <span className="min-w-0">
                <span className="block font-display text-lg font-bold leading-tight">{o.site}</span>
                <span className="block truncate font-mono text-sm">{o.onion}</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
