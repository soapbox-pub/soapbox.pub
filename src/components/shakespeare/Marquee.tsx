import { Pill, Pills } from "@/components/site";

/* Real apps on a theater sign. The pictures were taken for the 2026 year in review. */

const apps = [
  { id: "satoride", name: "SatoRide", what: "Pay for rides and parking in Kenya", color: "bg-soap-amber" },
  { id: "flappy-1a", name: "Flappy 1°A", what: "A flying game in Spanish", color: "bg-soap-cyan" },
  { id: "nationverse", name: "NationVerse", what: "Found a country and hold elections", color: "bg-soap-lime" },
  { id: "pixel-odyssey", name: "Pixel Odyssey", what: "An endless role-playing game", color: "bg-soap-pink" },
  { id: "popart-treasures", name: "PopArt Treasures", what: "Print art cards with hidden prizes", color: "bg-soap-yellow" },
  { id: "keks-generator", name: "K.E.K.S. Generator", what: "18 quintillion cookie flavors", color: "bg-soap-pink" },
  { id: "pistachio-supremacy", name: "Pistachio Supremacy", what: "Proof that pistachios are the best nut", color: "bg-soap-lime" },
  { id: "rainbow-weird", name: "Rainbow Dimensions", what: "Bend shapes with your cursor", color: "bg-soap-cyan" },
];

/** A row of light bulbs that chase along the sign. */
function Bulbs() {
  return (
    <span aria-hidden="true" className="flex justify-between overflow-hidden px-3 sm:px-5">
      {Array.from({ length: 34 }, (_, i) => (
        <span key={i} className={`h-2.5 w-2.5 shrink-0 rounded-full bg-white motion-safe:animate-[bulb_1.2s_steps(1)_infinite] sm:h-3.5 sm:w-3.5 ${i > 15 ? "hidden sm:block" : ""}`} style={{ animationDelay: `${(i % 3) * -0.4}s` }} />
      ))}
    </span>
  );
}

export function Marquee() {
  return (
    <div>
      <style>{"@keyframes bulb{0%{background:#ffffff}33.3%{background:#ff4f98}66.6%{background:#ffffff}}"}</style>
      <div className="rounded-[2rem] bg-soap-yellow py-3.5 text-soap-ink sm:py-5">
        <Bulbs />
        <div className="mx-3.5 my-3 rounded-[1.25rem] bg-white px-5 py-7 sm:mx-5 sm:my-4 sm:px-10 sm:py-9">
          <h2 className="text-balance font-display text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-7xl">Now playing: real apps</h2>
          <p className="mt-4 max-w-3xl text-lg font-medium leading-relaxed sm:text-xl">More than 500 builders have shared over 2,100 projects through Shakespeare's Git server. These eight are live, so step inside.</p>
        </div>
        <Bulbs />
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 lg:grid-cols-4">
        {apps.map((a) => (
          <li key={a.id}>
            <a href={`https://${a.id}.shakespeare.wtf`} target="_blank" rel="noopener noreferrer" className={`group block h-full overflow-hidden rounded-[1.25rem] p-1.5 text-soap-ink outline-none transition-colors hover:bg-white focus-visible:ring-4 focus-visible:ring-white sm:p-2 ${a.color}`}>
              <img src={`/assets/blog/soapbox-2026-year-in-review/shakespeare/${a.id}.webp`} alt="" loading="lazy" width={560} height={350} className="block h-auto w-full rounded-[0.9rem]" />
              <span className="block px-2 pb-2.5 pt-3">
                <span className="block font-display text-xl font-extrabold leading-tight group-hover:underline sm:text-2xl">{a.name}</span>
                <span className="mt-1 block text-base font-medium leading-snug sm:text-lg sm:leading-snug">{a.what}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <Pills>
        <Pill to="/showcase" look="yellow">See the whole showcase</Pill>
      </Pills>
    </div>
  );
}
