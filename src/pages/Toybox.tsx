import { Layout } from "@/components/Layout";
import { AppCard } from "@/components/AppShowcase";
import { SEO } from "@/components/SEO";
import { Band, Heading, Pill, Pills, TextLink } from "@/components/site";
import { ColorToys } from "@/components/toybox/ColorToys";
import { MoQuiz } from "@/components/toybox/MoQuiz";
import { PaperToys } from "@/components/toybox/PaperToys";
import { StarDrawing } from "@/components/toybox/StarDrawing";
import { TarotTable } from "@/components/toybox/TarotTable";
import { ToyChest } from "@/components/toybox/ToyChest";
import { ToyMachine } from "@/components/toybox/ToyMachine";
import { TreasureHunt } from "@/components/toybox/TreasureHunt";
import { toys } from "@/lib/showcaseApps";

const order = [
  "RangerStar", "Bookstr", "Polaroids",
  "Treasures", "Birdstar", "Blobbi Island",
  "Surveil", "Espy", "Lief",
  "Nostrdamus", "Nests", "Clawstr",
  "Relaying Earth", "Color Slide", "Plektos",
  "ZapTrax", "Podstr", "Zappix",
];
// An app missing from the list goes last.
const place = (name: string) => (order.includes(name) ? order.indexOf(name) : order.length);
const inDitto = toys.filter((t) => t.pill === "Ditto support").length;
const sorted = [...toys].sort((a, b) => place(a.name) - place(b.name));

export default function Toybox() {
  return (
    <Layout>
      <SEO
        title="Toybox: Playful Apps by the Soapbox Team"
        description={`${toys.length} free, playful apps from the Soapbox team: nature quizzes, book videos, scrapbooks, treasure hunts, constellations, tarot, virtual pets, and more. One Nostr account goes with you.`}
        type="website"
        image="/assets/og/toybox.jpg"
        keywords="soapbox toybox, nostr apps, experimental nostr, treasures geocaching, clawstr, surveil, espy, nostrdamus, lief, birdstar, blobbi island, polaroids, bookstr, relaying earth, color slide, nostr nests, plektos, zaptrax, podstr, zappix"
      />

      <section className="overflow-hidden bg-soap-lime pt-10 text-soap-ink sm:pt-12">
        <div className="pointer-events-none relative z-10 px-5 sm:px-8">
          <div className="mx-auto grid max-w-7xl items-end gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <h1 className="text-balance font-display text-[3.35rem] font-extrabold leading-[0.95] tracking-tight sm:text-7xl sm:leading-[0.93] xl:text-[5.5rem]">Open the Toybox and play</h1>
            <div className="[&_a]:pointer-events-auto">
              <p className="max-w-xl text-pretty text-xl font-medium leading-snug sm:text-2xl sm:leading-snug">
                Our team makes apps for the joy of playing with them. Dig into {toys.length} free ones, and bring one account along for the ride.
              </p>
              <Pills className="mt-5"><Pill to="#toys">See all {toys.length} apps</Pill></Pills>
            </div>
          </div>
        </div>
        <ToyChest />
      </section>

      <Band tone="cyan">
        <Heading title="Learn the wild things outside your door" size="xl">
          <p>
            RangerStar turns the birds, bugs, and plants in your corner of Texas into quick games. Your teacher is Mo, a mockingbird with very high standards.
          </p>
        </Heading>
        <div className="mt-10"><MoQuiz /></div>
      </Band>

      <Band>
        <Heading title="Paper toys for books, photos, and letters" size="xl">
          <p>
            Open a story, shake a picture, and seal an envelope. These three bring back the things you used to hold in your hands.
          </p>
        </Heading>
        <div className="mt-12"><PaperToys /></div>
      </Band>

      <section className="overflow-hidden bg-soap-amber text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl">
          <Heading title="Hunt for real treasure outdoors" size="xl">
            <p>
              Treasures turns a walk into an adventure. Follow the map to a box a stranger hid, scan the code inside to prove your find, then hide one of your own. Pick a hiding spot below to start.
            </p>
          </Heading>
          <Pills><Pill to="https://treasures.to/">Open the treasure map</Pill></Pills>
        </div></div>
        <div className="-mt-4 sm:-mt-20"><TreasureHunt /></div>
      </section>

      <section className="relative overflow-hidden bg-[#121b45] text-white">
        <div className="pointer-events-none relative z-10 px-5 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl">
          <Heading title="Fill the sky with your own constellations" size="xl" className="[&_a]:pointer-events-auto">
            <p>
              Birdstar names birds by their songs all day, then becomes a star map at night. Point your phone up, connect any stars you like, and publish your shape for the world to find.
            </p>
            <Pills><Pill to="https://birdstar.app/" look="yellow">Open Birdstar</Pill></Pills>
          </Heading>
        </div></div>
        <div className="-mt-6 xl:-mt-[200px]"><StarDrawing /></div>
      </section>

      <Band tone="violet">
        <TarotTable>
          <Heading title="Ask the cards about your day" size="xl">
            <p>
              Nostrdamus shuffles a deck of 78 tarot cards and deals you three. Tap a card to turn it over.
            </p>
          </Heading>
        </TarotTable>
      </Band>

      <Band tone="pink">
        <Heading title="Play with color" size="xl">
          <p>One toy for your fidgety hands, and one for your eyes.</p>
        </Heading>
        <div className="mt-12"><ColorToys /></div>
      </Band>

      <Band id="toys" className="scroll-mt-16">
        <Heading title={`All ${toys.length} apps in the Toybox`} size="xl">
          <p>
            You can also use {inDitto} of them inside <TextLink to="/ditto">Ditto</TextLink>, so your letters, palettes, and treasures show up in your feed.
          </p>
        </Heading>
        <ul className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((app) => <li key={app.name}><AppCard app={app} /></li>)}
        </ul>
      </Band>

      <section className="overflow-hidden bg-soap-yellow text-soap-ink">
        <div className="pointer-events-none relative z-10 px-5 pt-20 sm:px-8 sm:pt-28 [&_a]:pointer-events-auto"><div className="mx-auto max-w-7xl">
          <Heading title="Make toy number 19 with DinOS" size="xl">
            <p>
              Tell Din about the app you wish you had. The assistant writes the code, tests the app on your computer, and puts your finished toy online for friends to play with.
            </p>
          </Heading>
          <Pills>
            <Pill to="/din">Build with DinOS</Pill>
            <Pill to="/toolbox" look="white">Open the Toolbox</Pill>
          </Pills>
          <p className="mt-6 text-lg">Want to build in a browser tab? <TextLink to="/shakespeare" className="hover:decoration-white">Shakespeare</TextLink> does that too.</p>
        </div></div>
        <div className="relative -mt-10 xl:-mt-[255px]"><ToyMachine /></div>
      </section>
    </Layout>
  );
}
