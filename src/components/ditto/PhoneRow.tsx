/* Real pages of ditto.pub, each wearing a different theme. The row drifts, and stops under the pointer. */

const pages = [
  { name: "Games", image: "games", path: "webxdc" },
  { name: "Music", image: "music", path: "music" },
  { name: "Treasures", image: "treasures", path: "treasures" },
  { name: "Emoji packs", image: "emoji", path: "emojis" },
  { name: "Shorts", image: "vines", path: "shorts" },
  { name: "Ocarina songs", image: "ocarina", path: "ocarina" },
  { name: "Badges", image: "badges", path: "badges" },
  { name: "World", image: "world", path: "world" },
  { name: "Magic decks", image: "decks", path: "decks" },
  { name: "Color moments", image: "colors", path: "colors" },
  { name: "Memory cards", image: "memory", path: "memory-cards" },
];

const more = [
  ["Posts", ""], ["Photos", "photos"], ["Livestreams", "streams"], ["Podcasts", "podcasts"], ["Articles", "articles"], ["Books", "books"], ["Events", "events"], ["Polls", "polls"], ["Quizzes", "quizzes"], ["Letters", "letters"], ["3D objects", "objects"], ["Follow packs", "packs"],
];

export function PhoneRow() {
  return (
    <>
      <style>{`
        @keyframes ditto-drift { to { transform: translateX(-50%) } }
        .ditto-row { animation: ditto-drift 70s linear infinite; width: max-content }
        .ditto-row:hover, .ditto-row:focus-within { animation-play-state: paused }
        @media (prefers-reduced-motion: reduce) { .ditto-row { animation: none } }
      `}</style>
      <div className="overflow-x-auto overflow-y-hidden [scrollbar-width:none] motion-safe:overflow-hidden">
        <ul className="ditto-row flex">
          {[0, 1].flatMap((copy) => pages.map((p) => (
            <li key={`${copy}-${p.name}`} aria-hidden={copy === 1 || undefined} className="mr-5 w-[210px] shrink-0 sm:mr-7 sm:w-[270px]">
              <a href={`https://ditto.pub/${p.path}`} tabIndex={copy ? -1 : undefined} target="_blank" rel="noopener noreferrer" className="group block outline-none">
                <span className="block aspect-[390/720] overflow-hidden rounded-[2rem] border-[8px] border-soap-ink bg-soap-ink transition-colors duration-200 group-hover:border-soap-violet group-focus-visible:border-soap-violet">
                  <img src={`/assets/ditto/pages/${p.image}.webp`} alt="" width={480} height={935} loading="lazy" className="h-full w-full rounded-[1.4rem] object-cover object-top" />
                </span>
                <span className="mt-3 block text-center font-display text-xl font-bold">{p.name}</span>
              </a>
            </li>
          )))}
        </ul>
      </div>
      <div className="mt-10 px-5 sm:px-8"><div className="mx-auto max-w-7xl">
        <p className="max-w-5xl font-display text-2xl font-bold leading-[1.5]">
          {more.map(([name, path], i) => (
            <span key={name}>
              <span className="whitespace-nowrap">
              <a href={`https://ditto.pub/${path}`} target="_blank" rel="noopener noreferrer" className="underline decoration-transparent decoration-[3px] underline-offset-4 outline-none transition-colors hover:decoration-soap-violet focus-visible:decoration-soap-violet">{name}</a>
              {i < more.length - 1 && <span aria-hidden="true" className="mx-[0.4em] inline-block h-[0.42em] w-[0.42em] rounded-full align-[0.12em]" style={{ backgroundColor: ["#ff4f98", "#0a8cf0", "#ffd234", "#2ee66b", "#7c52e0"][i % 5] }} />}
              </span>{" "}
            </span>
          ))}
        </p>
      </div></div>
    </>
  );
}
