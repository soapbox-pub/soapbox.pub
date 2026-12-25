import { useEffect, useState } from "react";

/** Soapbox's own npanel. It publishes the list of sites it serves for anyone to read. */
const LIST = "https://npanel.soapbox.pub/api/sites";

export interface GatewaySite {
  host: string;
  icon: string;
  /** Size of the icon in its circle. Icons with a solid background fill it. */
  scale?: number;
}

const local = (host: string, file: string, scale = 1): GatewaySite => ({ host, icon: `/assets/npanel/apps/${file}.webp`, scale });

/** Shown first, and on their own when the list can't be reached. Checked on December 25, 2026. */
const KNOWN: GatewaySite[] = [
  local("ditto.pub", "ditto-pub"),
  local("armada.buzz", "armada-buzz"),
  local("shakespeare.diy", "shakespeare-diy", 0.7),
  local("agora.spot", "agora-spot"),
  { host: "rangerstar.app", icon: "/assets/toybox/rangerstar-icon.png" },
  local("birdstar.app", "birdstar-app"),
  local("soapbox.pub", "soapbox-pub", 0.7),
  local("treasures.to", "treasures", 0.7),
  local("yourspace.live", "yourspace-live"),
  { host: "nostrhub.io", icon: "/assets/toolbox/nostrhub-icon.png", scale: 0.66 },
  local("dittoroma.com", "dittoroma-com"),
  local("dreamith.to", "dreamith-to"),
];
/** Live extras with names short enough for a sign. */
const EXTRA = ["din.computer", "lief.to", "bookstr.xyz", "polaroids.club", "bitmap.lat", "surveil.cards"];
/** How many sites the list held when this page was written. */
const COUNT = 28;

/** The sites Soapbox's npanel serves right now, and how many there are. */
export function useGatewaySites(): { sites: GatewaySite[]; count: number; live: boolean } {
  const [state, setState] = useState({ sites: KNOWN, count: COUNT, live: false });
  useEffect(() => {
    const stop = new AbortController();
    const timer = window.setTimeout(() => stop.abort(), 8000);
    fetch(LIST, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { sites?: Array<{ hostname: string; icon: string | null }> }) => {
        const all = data.sites ?? [];
        if (!all.length) return;
        const up = new Set(all.map((s) => s.hostname));
        const extra = all.filter((s) => EXTRA.includes(s.hostname) && s.icon).map((s) => ({ host: s.hostname, icon: s.icon as string }));
        setState({ sites: [...KNOWN.filter((s) => up.has(s.host)), ...extra], count: all.length, live: true });
      })
      .catch(() => {})
      .finally(() => window.clearTimeout(timer));
    return () => {
      window.clearTimeout(timer);
      stop.abort();
    };
  }, []);
  return state;
}
