import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import people from "./contributors.json";

/* Faces of the people who sent code, bug reports, and ideas. Click one to read what they sent. */

interface Person {
  id: string;
  name: string;
  /** False for people with no profile picture we can show. */
  pic: boolean;
  npub?: string;
  count: number;
}
interface Work {
  /** patch, pr, commit, or issue */
  kind: string;
  project: string;
  title: string;
  url?: string;
}

const PEOPLE = people as Person[];
const FACES = "/assets/blog/soapbox-2026-year-in-review/community";
const FILLS = ["bg-soap-pink", "bg-soap-yellow", "bg-soap-green", "bg-soap-cyan", "bg-soap-amber", "bg-soap-lime"];
const KINDS: Record<string, string> = { patch: "Code", pr: "Code", commit: "Code", issue: "Report or idea" };

/** Rows on show before "Show all" is pressed, by the number of columns. */
const rows = (columns: number) => (columns >= 12 ? 4 : columns >= 8 ? 5 : 6);

const initial = (name: string) => (Array.from(name.replace(/^npub1/, "")).find((c) => /[\p{L}\p{N}]/u.test(c)) ?? "?").toUpperCase();

function Face({ person, index, className }: { person: Person; index: number; className?: string }) {
  if (person.pic) return <img src={`${FACES}/${person.id}.webp`} alt="" loading="lazy" width={200} height={200} className={cn("aspect-square w-full rounded-full border-[5px] border-white bg-white object-cover sm:border-[7px]", className)} />;
  return (
    <span className={cn("flex aspect-square w-full items-center justify-center rounded-full border-[5px] border-white font-display text-3xl font-extrabold text-soap-ink sm:border-[7px] sm:text-4xl", FILLS[index % FILLS.length], className)}>
      {initial(person.name)}
    </span>
  );
}

export function ContributorWall() {
  const list = useRef<HTMLUListElement>(null);
  const [columns, setColumns] = useState(12);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [work, setWork] = useState<Record<string, Work[]> | null>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const count = () => setColumns(getComputedStyle(el).gridTemplateColumns.split(" ").length);
    const watch = new ResizeObserver(count);
    watch.observe(el);
    count();
    return () => watch.disconnect();
  }, []);

  const choose = (i: number) => {
    setOpen(i);
    if (!work) void import("./contributions.json").then((m) => setWork(m.default as Record<string, Work[]>));
  };

  const first = rows(columns) * columns;
  const shown = all ? PEOPLE : PEOPLE.slice(0, first);
  const spare = all ? (columns - (PEOPLE.length % columns)) % columns : 0;
  const person = open === null ? null : PEOPLE[open];
  const sent = person && work ? work[person.id] ?? [] : null;

  return (
    <div className="mt-12">
      <ul ref={list} aria-label="Community contributors" className="grid grid-cols-5 gap-2.5 sm:grid-cols-8 sm:gap-4 lg:grid-cols-12">
        {shown.map((p, i) => (
          <li key={p.id}>
            <button
              type="button"
              title={p.name}
              aria-label={`${p.name}: see contributions`}
              onClick={() => choose(i)}
              className="group block w-full rounded-full outline-none focus-visible:ring-4 focus-visible:ring-soap-yellow"
            >
              <Face person={p} index={i} className="transition-colors group-hover:border-soap-yellow" />
            </button>
          </li>
        ))}
        {spare > 0 && (
          <li style={{ gridColumn: `span ${spare}` }}>
            <Link
              to="/get-involved"
              className={cn(
                "flex h-full w-full items-center justify-center rounded-full border-[5px] border-dashed border-white text-center font-display font-extrabold leading-tight outline-none transition-colors hover:border-soap-yellow hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow",
                spare === 1 ? "text-xl sm:text-2xl" : "text-xl sm:text-3xl",
              )}
            >
              {spare < 3 ? "You?" : "Your face here?"}
            </Link>
          </li>
        )}
      </ul>

      {PEOPLE.length > first && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            aria-expanded={all}
            onClick={() => setAll(!all)}
            className="rounded-full bg-white px-8 py-4 font-display text-xl font-extrabold text-soap-ink outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow"
          >
            {all ? "Show fewer contributors" : `Show all ${PEOPLE.length} contributors`}
          </button>
        </div>
      )}

      <Dialog open={open !== null} onOpenChange={(v) => { if (!v) setOpen(null); }}>
        <DialogContent className="flex max-h-[85vh] w-[calc(100%-1.5rem)] max-w-xl flex-col gap-0 overflow-hidden rounded-[2rem] border-0 bg-white p-0 text-soap-ink shadow-none sm:rounded-[2rem]">
          {person && open !== null && (
            <>
              <div className="flex items-center gap-5 bg-soap-yellow p-6 pr-12 sm:p-8 sm:pr-14">
                <div className="w-20 shrink-0 sm:w-28"><Face person={person} index={open} /></div>
                <div className="min-w-0">
                  <DialogTitle className="break-words font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{person.name}</DialogTitle>
                  <DialogDescription className="mt-1 text-lg font-medium text-soap-ink">
                    {person.count === 1 ? "1 contribution in 2026" : `${person.count} contributions in 2026`}
                  </DialogDescription>
                  {person.npub && (
                    <a href={`https://ditto.pub/${person.npub}`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-lg font-bold underline decoration-2 underline-offset-4 outline-none hover:decoration-4 focus-visible:ring-4 focus-visible:ring-soap-ink">
                      See profile on Ditto
                    </a>
                  )}
                </div>
              </div>
              <ul className="min-h-[7rem] overflow-y-auto overscroll-contain px-6 py-3 sm:px-8">
                {(sent ?? []).map((w, i) => {
                  const body = (
                    <>
                      <span className="block text-lg font-bold leading-snug [overflow-wrap:anywhere]">
                        {w.title}
                        {w.url && <ArrowUpRight aria-hidden="true" className="ml-1 inline h-5 w-5 align-[-0.2em]" />}
                      </span>
                      <span className="mt-0.5 block text-base">{w.project}, {KINDS[w.kind].toLowerCase()}</span>
                    </>
                  );
                  return (
                    <li key={i} className="border-b-2 border-soap-mist py-3.5 last:border-0">
                      {w.url ? <a href={w.url} target="_blank" rel="noopener noreferrer" className="block outline-none hover:underline hover:decoration-2 hover:underline-offset-4 focus-visible:ring-4 focus-visible:ring-soap-blue">{body}</a> : body}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
