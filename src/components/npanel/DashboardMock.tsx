import { Cable, Globe, History, Plus, Settings, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { chartPath, noise, useOnScreen, useTicker } from "./hooks";
import { Screen } from "./Screen";

interface MockSite {
  title: string;
  host: string;
  icon: string;
  /** The icon has a solid background, so it fills the circle. */
  full?: boolean;
  visitors: string;
  change: number;
  seed: number;
}

/** Soapbox's own sites with example traffic. */
const SITES: MockSite[] = [
  { title: "Ditto", host: "ditto.pub", icon: "/assets/npanel/apps/ditto-pub.webp", full: true, visitors: "18.6k", change: 12, seed: 1 },
  { title: "Armada", host: "armada.buzz", icon: "/assets/npanel/apps/armada-buzz.webp", full: true, visitors: "7.2k", change: 31, seed: 7 },
  { title: "Shakespeare", host: "shakespeare.diy", icon: "/assets/npanel/apps/shakespeare-diy.webp", visitors: "11.4k", change: 9, seed: 13 },
  { title: "Agora", host: "agora.spot", icon: "/assets/npanel/apps/agora-spot.webp", full: true, visitors: "3.9k", change: 18, seed: 21 },
  { title: "NostrHub", host: "nostrhub.io", icon: "/assets/toolbox/nostrhub-icon.png", visitors: "2.1k", change: -4, seed: 33 },
];
const NEW_SITE: MockSite = { title: "Soapbox", host: "soapbox.pub", icon: "/assets/npanel/apps/soapbox-pub.webp", visitors: "0", change: 0, seed: 51 };

/** soapbox.pub's nsite address (kind 35128, d=soapbox). */
const NEW_SITE_ADDRESS = "naddr1qqrhxmmpwp3x77qzypup59f8q40hfs0hqgc0zquyvzdng4y032m2pfk25aqztqnlnldw2qcyqqqgjwqs2e02h";

/** Ticks in one pass, 120 ms each. */
const LOOP = 140;

/** The dashboard, with a site being added to it over and over. */
export function DashboardMock() {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const t = useTicker(120, on, 110) % LOOP;

  const open = t >= 14 && t < 64;
  const host = NEW_SITE.host.slice(0, Math.max(0, Math.floor((t - 20) / 1.2)));
  const address = NEW_SITE_ADDRESS.slice(0, Math.max(0, (t - 36) * 4));
  const added = t >= 64;

  return (
    <div ref={ref} aria-hidden="true">
      <Screen title="panel.example.com">
        <div className="relative flex">
          <div className="hidden w-52 shrink-0 flex-col gap-1 bg-white/5 p-4 md:flex">
            <span className="mb-4 flex items-center gap-2.5 px-1 font-display text-xl font-bold">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff8a1f]"><img src="/assets/network/npanel.svg" alt="" className="h-6 w-6" /></span>
              npanel
            </span>
            <SideItem icon={Globe} label="Sites" active />
            <SideItem icon={Cable} label="Tunnels" />
            <SideItem icon={Users} label="Users" />
            <SideItem icon={Settings} label="Settings" />
            <SideItem icon={History} label="Activity" />
          </div>

          <div className="min-w-0 flex-1 p-4 sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <p className="font-display text-3xl font-extrabold">Sites</p>
              <span className={cn("inline-flex h-11 items-center gap-1.5 rounded-full px-5 font-display font-bold text-soap-ink transition-colors", t >= 10 && t < 14 ? "bg-white" : "bg-soap-yellow")}>
                <Plus className="h-5 w-5" /> Add site
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {added && <SiteCard site={NEW_SITE} deploying={t < 88} />}
              {SITES.map((s, i) => <SiteCard key={s.host} site={s} className={slot(i, added)} />)}
            </div>
          </div>

          <div className={cn("absolute inset-0 flex items-start justify-center bg-soap-night/80 px-4 pt-10 transition-opacity duration-300 sm:pt-16", open ? "opacity-100" : "opacity-0")}>
            <div className="w-full max-w-lg rounded-[1.75rem] bg-white p-6 text-soap-ink sm:p-7">
              <p className="font-display text-2xl font-bold">Add site</p>
              <p className="mt-4 text-base font-bold">Domain</p>
              <p className="mt-1.5 h-12 truncate rounded-2xl bg-soap-mist px-4 font-mono text-[15px] leading-[3rem]">{host}</p>
              <p className="mt-4 text-base font-bold">nsite</p>
              <p className="mt-1.5 h-12 truncate rounded-2xl bg-soap-mist px-4 font-mono text-[15px] leading-[3rem]">{address}</p>
              <div className="mt-6 flex justify-end">
                <span className={cn("inline-flex h-12 items-center rounded-full px-7 font-display text-lg font-bold", t >= 60 ? "bg-soap-yellow" : "bg-soap-ink text-white")}>Add</span>
              </div>
            </div>
          </div>
        </div>
      </Screen>
    </div>
  );
}

/** Hides cards so the grid stays the same height when the new site arrives. */
function slot(i: number, added: boolean): string | undefined {
  if (i === 0) return undefined;
  if (i === 1) return added ? "max-sm:hidden" : undefined;
  if (i === 2) return "max-sm:hidden";
  if (i === 3) return added ? "max-lg:hidden" : "max-sm:hidden";
  return "max-lg:hidden";
}

function SideItem({ icon: Icon, label, active }: { icon: LucideIcon; label: string; active?: boolean }) {
  return (
    <span className={cn("flex h-11 items-center gap-3 rounded-full px-4 text-base font-semibold", active && "bg-white text-soap-ink")}>
      <Icon className="h-5 w-5" /> {label}
    </span>
  );
}

function SiteCard({ site, deploying, className }: { site: MockSite; deploying?: boolean; className?: string }) {
  const values = Array.from({ length: 24 }, (_, i) => Math.max(2, (30 + 25 * Math.sin((i + site.seed) / 3.2) + 30 * noise(site.seed * 100 + i)) * (0.4 + (0.6 * i) / 24)));
  return (
    <div className={cn("flex h-[208px] flex-col justify-between rounded-3xl bg-white/10 p-5", className)}>
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white"><img src={site.icon} alt="" className={site.full ? "h-full w-full object-cover" : "h-8 w-8 object-contain"} /></span>
        <span className="min-w-0">
          <span className="block truncate font-display text-lg font-bold leading-tight">{site.title}</span>
          <span className="block truncate text-base text-white/75">{site.host}</span>
        </span>
      </div>
      {deploying ? (
        <p className="font-display text-lg font-bold text-soap-yellow">Deploying</p>
      ) : (
        <>
          <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-10 w-full">
            {site.visitors !== "0" && <path d={chartPath(values, 30)} fill="none" stroke="#19e0ea" strokeWidth="4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
          </svg>
          <p className="flex items-baseline justify-between text-base">
            <span><span className="font-display text-xl font-bold">{site.visitors}</span> visitors today</span>
            {site.change !== 0 && <span className={cn("font-bold", site.change > 0 ? "text-soap-lime" : "text-soap-pink")}>{site.change > 0 ? "+" : ""}{site.change}%</span>}
          </p>
        </>
      )}
    </div>
  );
}
