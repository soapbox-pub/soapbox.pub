import { useState } from "react";
import { ArrowUpRight, Shuffle } from "lucide-react";
import { ProductDot } from "@/components/network/Connections";
import { useOpenIssues, type IssueKind } from "@/hooks/useOpenIssues";
import { getProduct } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

const kinds: Array<{ id: IssueKind | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "bug", label: "Bugs" },
  { id: "design", label: "Design" },
  { id: "feature", label: "Features" },
];
const names: Record<IssueKind, string> = { bug: "Bug", design: "Design", feature: "Feature" };
const PAPER = ["bg-white", "bg-soap-yellow", "bg-[#ffc4dc]", "bg-[#c6f7fa]", "bg-white", "bg-[#dcf3ad]", "bg-soap-yellow", "bg-white"];
const PIN = ["#ff4f98", "#0a8cf0", "#7c52e0", "#ed4c18", "#a6db3c"];
const TILT = ["-rotate-[1.2deg]", "rotate-[0.9deg]", "-rotate-[0.5deg]", "rotate-[1.4deg]", "-rotate-[0.9deg]", "rotate-[0.4deg]"];
const SHOWN = 6;

const when = (t: number) => new Date(t * 1000).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** The square's notice board, with real open issues pinned to it. */
export function IssueBoard() {
  const { issues, live } = useOpenIssues();
  const [kind, setKind] = useState<IssueKind | "all">("all");
  const [page, setPage] = useState(0);
  const list = issues.filter((i) => kind === "all" || i.kind === kind), pages = Math.max(1, Math.ceil(list.length / SHOWN)), at = page % pages;
  // The last page fills up from the front, so the board is never half empty.
  const notes = [...list, ...list.slice(0, SHOWN)].slice(at * SHOWN, at * SHOWN + Math.min(SHOWN, list.length));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5" role="group" aria-label="Kind of issue">
        {kinds.map((k) => (
          <button
            key={k.id}
            type="button"
            aria-pressed={kind === k.id}
            onClick={() => { setKind(k.id); setPage(0); }}
            className={cn("min-h-12 rounded-full border-[3px] border-soap-ink px-6 font-display text-lg font-extrabold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-yellow", kind === k.id ? "bg-soap-ink text-white" : "bg-white text-soap-ink hover:bg-soap-yellow")}
          >
            {k.label}
          </button>
        ))}
        {pages > 1 && (
          <button type="button" onClick={() => setPage((p) => p + 1)} className="ml-auto inline-flex min-h-12 items-center gap-2 rounded-full border-[3px] border-soap-ink bg-soap-ink px-6 font-display text-lg font-extrabold text-white outline-none transition-colors hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow">
            <Shuffle className="h-5 w-5" strokeWidth={2.75} aria-hidden="true" /> Show more issues
          </button>
        )}
      </div>

      <div className="mt-7">
        <div className="rounded-[2rem] border-[14px] border-[#a85c1e] bg-[#e9a65c] p-5 sm:p-8">
          <ul className="grid gap-x-7 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((n, i) => {
              const p = getProduct(n.project);
              return (
                <li key={n.id} className={cn("relative transition-transform hover:rotate-0", TILT[i % TILT.length])}>
                  <a href={n.href} target="_blank" rel="noopener noreferrer" className={cn("group flex h-full min-h-[218px] flex-col p-6 pt-8 text-soap-ink outline-none focus-visible:ring-4 focus-visible:ring-soap-blue", PAPER[(i + at * 3) % PAPER.length])}>
                    <span aria-hidden="true" className="absolute -top-3 left-1/2 h-7 w-7 -translate-x-1/2 rounded-full border-[5px] border-white" style={{ backgroundColor: PIN[(i + at) % PIN.length] }} />
                    <span className="flex items-center gap-2.5 font-display text-lg font-bold">
                      <ProductDot product={p} size={36} rim="#1d0f30" /> {p.name}
                    </span>
                    <span className="mt-3 block break-words font-display text-2xl font-extrabold leading-[1.12] decoration-[3px] underline-offset-4 group-hover:underline">{n.title}</span>
                    <span className="mt-auto flex items-center justify-between gap-3 pt-4 text-base">
                      {names[n.kind]}, opened {when(n.opened)} <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <div aria-hidden="true" className="mx-auto flex max-w-3xl justify-between px-10"><span className="h-14 w-6 bg-[#a85c1e]" /><span className="h-14 w-6 bg-[#a85c1e]" /></div>
      </div>
      <p className="mt-2 text-lg">{live ? "Live from our public issue trackers." : "These issues were open on December 25, 2026. Open one to see where things stand today."}</p>
    </div>
  );
}
