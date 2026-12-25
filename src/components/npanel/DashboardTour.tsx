import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { DashboardMock } from "./DashboardMock";
import { AnalyticsDemo, ErrorsDemo, TorDemo } from "./FeatureDemos";

const tabs: Array<{ name: string; body: string; demo: ReactNode }> = [
  { name: "Sites", body: "Add a domain, name the site that belongs there, and npanel does the rest.", demo: <DashboardMock /> },
  { name: "Visitors", body: "See who's here now, where they came from, and which pages they love. npanel sets no cookies, and nobody can be followed from one day to the next.", demo: <AnalyticsDemo /> },
  { name: "Crashes", body: "Read the error, the line of code, and what the visitor pressed just before the crash.", demo: <ErrorsDemo /> },
  { name: "Onion addresses", body: "Flip one switch, and each site gets its own address on Tor. Tor Browser offers the address to your visitors.", demo: <TorDemo /> },
];

/** npanel's dashboard, one part at a time. */
export function DashboardTour() {
  const [at, setAt] = useState(0);
  return (
    <div>
      <div role="tablist" aria-label="Parts of the dashboard" className="flex flex-wrap gap-2.5">
        {tabs.map((tab, i) => (
          <button
            key={tab.name}
            type="button"
            role="tab"
            id={`tour-tab-${i}`}
            aria-selected={i === at}
            aria-controls="tour-panel"
            onClick={() => setAt(i)}
            className={cn(
              "min-h-[48px] rounded-full border-[3px] border-soap-ink px-5 font-display text-lg font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-blue sm:px-6",
              i === at ? "bg-soap-ink text-white" : "hover:bg-soap-yellow",
            )}
          >
            {tab.name}
          </button>
        ))}
      </div>
      <p className="mt-5 max-w-3xl text-lg font-medium leading-relaxed sm:min-h-[3.5rem] sm:text-xl">{tabs[at].body}</p>
      <div role="tabpanel" id="tour-panel" aria-labelledby={`tour-tab-${at}`} className={cn("mt-6 rounded-[2rem]", at > 0 && "bg-soap-violet p-4 sm:p-8 lg:px-24")}>
        {tabs[at].demo}
      </div>
    </div>
  );
}
