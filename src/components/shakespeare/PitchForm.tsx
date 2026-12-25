import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { readIdea, SHOWS, type Show } from "./cast";
import { OpeningNight } from "./OpeningNight";

const APP_URL = "https://shakespeare.diy";
const chips = ["Quiz", "Space game", "Garden plan", "Band page", "Trip map"];

/** The top of the page: a headline, a box for the visitor's idea, and the theater that stages it. */
export function PitchForm({ heading, lead }: { heading: React.ReactNode; lead: React.ReactNode }) {
  const [draft, setDraft] = useState("");
  const [show, setShow] = useState<Show>();
  const [copied, setCopied] = useState(false);

  const stage = (next: Show) => { setShow({ ...next }); setCopied(false); };
  const build = () => {
    if (show && navigator.clipboard) navigator.clipboard.writeText(`Build me an app: ${show.idea}`).then(() => setCopied(true), () => {});
    window.open(APP_URL, "_blank", "noopener");
  };

  return (
    <section className="overflow-hidden bg-soap-magenta pt-9 text-white sm:pt-10">
      <div className="mx-auto max-w-[84rem] px-5 sm:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          {heading}
          <div>
            {lead}
            <form
              className="mt-4 flex rounded-full border-[3px] border-white bg-white focus-within:border-soap-yellow focus-within:ring-4 focus-within:ring-soap-yellow"
              onSubmit={(e) => { e.preventDefault(); stage(draft.trim() ? readIdea(draft) : SHOWS[0]); }}
            >
              <label htmlFor="idea" className="sr-only">Your app idea</label>
              <input id="idea" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={60} autoComplete="off" placeholder="Your app idea" className="min-h-[52px] w-full min-w-0 flex-1 rounded-full bg-transparent pl-4 pr-2 text-lg sm:pl-5 font-semibold text-soap-ink outline-none placeholder:font-medium placeholder:text-soap-ink/65" />
              <button type="submit" className="m-1 shrink-0 rounded-full bg-soap-ink px-4 font-display text-base sm:px-5 font-bold text-white outline-none transition-colors hover:bg-soap-yellow hover:text-soap-ink focus-visible:bg-soap-yellow focus-visible:text-soap-ink sm:text-lg">Raise the curtain</button>
            </form>
            {/* One line that scrolls sideways on a phone. */}
            <div role="group" aria-label="Ideas to try" className="-mx-5 mt-3 flex gap-2 overflow-x-auto lg:gap-1.5 min-[1400px]:gap-2 px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 md:flex-wrap">
              {chips.map((c, i) => {
                const on = show?.idea === SHOWS[i].idea;
                return (
                  <button key={c} type="button" aria-pressed={on} onClick={() => { setDraft(SHOWS[i].idea); stage(SHOWS[i]); }} className={cn("min-h-[44px] shrink-0 rounded-full border-[3px] px-3 font-display text-base lg:text-[0.95rem] min-[1400px]:px-3.5 min-[1400px]:text-base font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-yellow", on ? "border-soap-yellow bg-soap-yellow text-soap-ink" : "border-white hover:bg-white hover:text-soap-ink")}>{c}</button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      {/* Sized by the window's height, so the whole theater fits under the headline. */}
      <div className="relative mt-5">
        <OpeningNight show={show} className="h-[470px] sm:h-[clamp(430px,calc(100svh-345px),700px)]" />
      </div>
      <div className="bg-soap-ink px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-[84rem] flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <p className="font-display text-xl font-bold leading-snug sm:text-2xl" aria-live="polite">
            {copied ? "Copied. Paste your idea into Shakespeare to start." : "Free, open source, and ready in your browser"}
          </p>
          <button type="button" onClick={build} className="inline-flex min-h-[52px] max-w-full items-center gap-2 rounded-full border-[3px] border-soap-yellow bg-soap-yellow px-6 font-display text-lg font-bold text-soap-ink outline-none transition-colors hover:border-white hover:bg-white focus-visible:ring-4 focus-visible:ring-white">
            <span className="truncate">{show ? `Build "${show.title}" for real` : "Build your app"}</span> <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
