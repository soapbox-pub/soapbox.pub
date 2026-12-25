import { cn } from "@/lib/utils";

/* Real photos, resized for the web and otherwise untouched. Places and dates come from the media kit. */
const photos = [
  { src: "kenya-market", alt: "M. K. Fain and two merchants smile in front of a wooden market stall in Kenya", place: "Kenya, June 2026", what: "Meeting merchants who take Bitcoin", box: "sm:col-span-7", shape: "aspect-[4/3]", focus: "50% 40%" },
  { src: "brazil-alex", alt: "Alex Gleason grins and gives a thumbs up at a workshop", place: "Brazil, November 2025", what: "Shakespeare workshop at SatsConf", box: "sm:col-span-5", fill: true, focus: "50% 14%" },
  { src: "breakout-award", alt: "Four members of Team Soapbox stand arm in arm and hold their award", place: "And Other Stuff hackathon", what: "Winning the Breakout award", box: "sm:col-span-5", fill: true, focus: "50% 38%" },
  { src: "nairobi-hackathon", alt: "Alex Gleason leans over a laptop while a hackathon team shows their project", place: "Nairobi, June 2026", what: "Judging the BTC++ hackathon", box: "sm:col-span-7", shape: "aspect-[3/2]", focus: "50% 40%" },
  { src: "nairobi-agora", alt: "Alex Gleason presents Agora in front of a large screen that reads Connecting the world to unstoppable funding", place: "Nairobi, June 2026", what: "Agora on stage at BTC++", box: "sm:col-span-4", shape: "aspect-[4/3]", focus: "30% 50%" },
  { src: "taipei-training", alt: "A classroom of people working on laptops", place: "Taipei, Taiwan", what: "Training in open source AI", box: "sm:col-span-4", shape: "aspect-[4/3]", focus: "50% 55%" },
  { src: "oslo-stage", alt: "A speaker on the Oslo Freedom Forum stage in front of a wide orange screen", place: "Oslo, June 2026", what: "Nostr at the Oslo Freedom Forum", box: "sm:col-span-4", shape: "aspect-[4/3]", focus: "50% 60%" },
];

export function PhotoWall() {
  return (
    <ul className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-12">
      {photos.map((p) => (
        <li key={p.src} className={cn("flex flex-col", p.box)}>
          {/* A filled photo is as tall as the one beside it. */}
          <div className={cn("relative overflow-hidden rounded-[2rem]", p.fill ? "aspect-[4/3] sm:aspect-auto sm:flex-1" : p.shape)}>
            <img src={`/assets/about/${p.src}.webp`} alt={p.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: p.focus }} />
          </div>
          <p className="mt-4 font-display text-2xl font-extrabold leading-tight">{p.place}</p>
          <p className="mt-0.5 text-lg">{p.what}</p>
        </li>
      ))}
    </ul>
  );
}
