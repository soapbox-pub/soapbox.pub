import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Bird, CalendarDays, CookingPot, Gamepad2, KeyRound, ReceiptText, type LucideIcon } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Pill, Pills, TextLink, toneClass, type Tone } from "@/components/site";
import { NetworkField, productNode, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { EcosystemMap } from "@/components/network/EcosystemMap";
import { BridgeTraffic } from "@/components/home/BridgeTraffic";
import { CreateLaunchShare } from "@/components/home/CreateLaunchShare";
import { ProductDot } from "@/components/network/Connections";
import { useSEO } from "@/hooks/useSEO";
import { ARMADA_ON_PINK, getProduct, type ProductId } from "@/lib/ecosystem";
import { toys } from "@/lib/showcaseApps";
import { getFeaturedPosts, formatDate } from "@/lib/blog/utils";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

const heroNodes: FieldNode[] = [
  { id: "f1", x: 700, y: 40, r: 74, color: "#ffd234" },
  { id: "f2", x: 1625, y: 440, r: 108, color: "#ffd234" },
  { id: "f3", x: 700, y: 905, r: 62, color: "#19e0ea" },
  { id: "f4", x: 1560, y: 845, r: 80, color: "#a6db3c" },
  { id: "f5", x: 1160, y: 915, r: 54, color: "#19e0ea" },
  productNode("npanel", 985, 235, 114),
  productNode("din", 1355, 215, 166),
  productNode("armada", 950, 625, 136),
  productNode("ditto", 1330, 625, 142),
];
const heroEdges: FieldEdge[] = [
  { a: "f1", b: "npanel", far: true },
  { a: "f2", b: "din", far: true },
  { a: "f3", b: "armada", far: true },
  { a: "f4", b: "ditto", far: true },
  { a: "f5", b: "ditto", far: true },
  { a: "npanel", b: "din" },
  { a: "din", b: "ditto" },
  { a: "ditto", b: "armada" },
  { a: "armada", b: "npanel" },
];

const heroNodesTall: FieldNode[] = [
  { id: "f1", x: 20, y: 110, r: 62, color: "#ffd234" },
  { id: "f2", x: 650, y: 330, r: 84, color: "#ffd234" },
  { id: "f3", x: -5, y: 420, r: 44, color: "#19e0ea" },
  { id: "f4", x: 610, y: 620, r: 56, color: "#a6db3c" },
  productNode("npanel", 175, 165, 80),
  productNode("din", 430, 145, 116),
  productNode("armada", 160, 440, 94),
  productNode("ditto", 420, 450, 100),
];
const heroEdgesTall = heroEdges.filter((e) => e.a !== "f5");

function Hero() {
  return (
    <section className="relative overflow-hidden bg-soap-blue text-white lg:h-[clamp(620px,54vw,880px)]">
      <NetworkField
        width={1600}
        height={900}
        nodes={heroNodes}
        edges={heroEdges}
        lively
        labels
        labelClassName="text-lg xl:text-xl"
        className="absolute right-0 top-0 hidden h-full lg:block"
      />
      <div className="pointer-events-none relative mx-auto flex h-full max-w-7xl flex-col justify-center px-5 pt-12 sm:px-8 sm:pt-16 lg:px-0 lg:pt-0 max-xl:lg:px-8">
        <h1 className="font-display text-[clamp(3.4rem,15.5vw,6rem)] font-extrabold leading-[0.9] tracking-tight lg:text-[clamp(4rem,6.5vw,6.75rem)]">
          <span className="block">Taking back</span> <span className="block">the internet.</span>
        </h1>
        <p className="mt-6 max-w-[21ch] text-2xl font-semibold leading-[1.2] min-[420px]:max-w-md lg:mt-8 lg:max-w-[30vw] lg:text-[clamp(1.5rem,1.9vw,2rem)]">
          Free, open source apps and tools that work together on an open network.
        </p>
        <div className="pointer-events-auto mt-8 flex flex-wrap gap-3 self-start">
          <Pill to="/din" look="ink">Meet DinOS</Pill>
          <Pill to="#together" look="white">Explore the ecosystem</Pill>
        </div>
      </div>
      <NetworkField
        width={600}
        height={640}
        nodes={heroNodesTall}
        edges={heroEdgesTall}
        lineWidth={24}
        lively
        labels
        labelClassName="text-base sm:text-2xl"
        className="mx-auto mt-2 w-full max-w-2xl lg:hidden"
      />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* The four main apps, joined in a square like the logo                */
/* ------------------------------------------------------------------ */

const four: Array<{ id: ProductId; tone: Tone; shot: string; alt: string; title: string; body: string }> = [
  {
    id: "din",
    tone: "blue",
    shot: "/assets/din/film-still.webp",
    alt: "A DinOS desktop with a forest theme, with a cleared inbox, sent invoices, a space game, and a beat machine open",
    title: "The AI operating system",
    body: "DinOS puts you in control. Say what you want, and your whole computer goes to work for you. Version 1 is coming in 2027.",
  },
  {
    id: "npanel",
    tone: "amber",
    shot: "/assets/npanel/dashboard.webp",
    alt: "npanel's dashboard, listing the sites it serves",
    title: "Control your stack, ship fast",
    body: "npanel serves all your sites and apps from your own server, on your own domains. Soapbox, Ditto, and Armada all run on npanel.",
  },
  {
    id: "ditto",
    tone: "violet",
    shot: "/assets/media-kit/screenshots/ditto/desktop-2.webp",
    alt: "Ditto's home feed with a galaxy theme",
    title: "Fully customizable social media",
    body: "Ditto gives your profile its own colors, fonts, and wallpaper. Post, stream, play games, and follow people on Mastodon and Bluesky.",
  },
  {
    id: "armada",
    tone: "pink",
    shot: "/assets/media-kit/screenshots/armada/desktop-1.webp",
    alt: "An Armada community with channels, voice messages, and a member list",
    title: "Encrypted chats for groups",
    body: "Armada has channels, threads, voice rooms, and custom emoji, all end-to-end encrypted.",
  },
];

function FourApps() {
  return (
    <section className="grid lg:grid-cols-2" aria-label="Our main apps">
      {four.map((app, i) => {
        const p = getProduct(app.id);
        const mark = app.id === "armada" ? { ...p, ...ARMADA_ON_PINK } : p;
        const left = i % 2 === 0;
        const top = i < 2;
        return (
          <div key={app.id} className={cn("relative flex flex-col overflow-hidden pl-5 pt-10 sm:pl-8 lg:pl-0 lg:pt-14", toneClass(app.tone))}>
            {/* The square's sides. Each tile draws the halves that start at its dot. */}
            <span aria-hidden="true" className={cn("absolute hidden h-[18px] bg-white lg:block", top ? "top-[107px]" : "top-[107px]", left ? "left-[112px] right-0" : "left-0 w-[112px]")} />
            <span aria-hidden="true" className={cn("absolute left-[103px] hidden w-[18px] bg-white lg:block", top ? "bottom-0 top-[112px]" : "top-0 h-[112px]")} />

            <ProductDot product={mark} size={120} className="relative hidden lg:absolute lg:left-[52px] lg:top-[56px] lg:flex" />
            <ProductDot product={mark} size={84} className="lg:hidden" />

            <div className="pr-5 pt-5 sm:pr-8 lg:pl-[200px] lg:pr-10 lg:pt-[104px]">
              <h2 className="text-balance font-display text-[2.75rem] font-extrabold leading-[0.98] tracking-tight xl:text-6xl">{app.title}</h2>
              <p className="mt-4 max-w-md text-xl font-medium leading-snug">{app.body}</p>
              <Pills className="mt-6">
                <Pill to={p.to!} look={app.tone === "amber" || app.tone === "pink" ? "ink" : "white"}>About {p.name}</Pill>
                <Pill to={p.href ?? "https://gitworkshop.dev/npub10qdp2fc9ta6vraczxrcs8prqnv69fru2k6s2dj48gqjcylulmtjsg9arpj/npanel"} look="line">{app.id === "din" ? "Early preview" : app.id === "npanel" ? "Download" : "Launch"} <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
              </Pills>
            </div>
            <Link to={p.to!} tabIndex={-1} aria-hidden="true" className="mt-auto block h-[280px] pt-10 sm:h-[380px] lg:ml-[200px]">
              <img src={app.shot} alt={app.alt} loading="lazy" className="h-full w-full rounded-tl-[1.75rem] border-l-[10px] border-t-[10px] border-white object-cover object-left-top" />
            </Link>
          </div>
        );
      })}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Toybox                                                              */
/* ------------------------------------------------------------------ */

const toy = (name: string, x: number, y: number, r: number): FieldNode => {
  const t = toys.find((a) => a.name === name)!;
  const full = /rangerstar|birdstar|clawstr|surveil|polaroids|bookstr|nostrdamus|plektos|podstr|zaptrax|relaying|colorslide/.test(t.icon);
  return { id: name, x, y, r, color: full ? "#100b15" : "#ffffff", icon: t.icon, iconScale: full ? 1 : 0.68, label: name, href: t.url };
};
const toyNodes: FieldNode[] = [
  toy("Treasures", 90, 170, 74), toy("Birdstar", 300, 90, 66), toy("Espy", 330, 350, 58), toy("Lief", 520, 220, 78),
  toy("Nostrdamus", 700, 80, 56), toy("Surveil", 730, 360, 70), toy("Blobbi Island", 910, 190, 84), toy("Polaroids", 1090, 370, 62),
  toy("Bookstr", 1120, 80, 58), toy("Nests", 1290, 230, 70), toy("Clawstr", 1490, 100, 64), toy("RangerStar", 1490, 350, 76),
];
const chain = (nodes: FieldNode[], extra: Array<[string, string]> = []): FieldEdge[] => [
  ...nodes.slice(1).map((n, i) => ({ a: nodes[i].id, b: n.id })),
  ...extra.map(([a, b]) => ({ a, b })),
];
const toyEdges = chain(toyNodes, [["Treasures", "Espy"], ["Birdstar", "Lief"], ["Lief", "Surveil"], ["Nostrdamus", "Blobbi Island"], ["Nests", "RangerStar"]]);
const toyNodesTall: FieldNode[] = [
  toy("Treasures", 95, 90, 66), toy("Birdstar", 300, 70, 56), toy("Espy", 505, 100, 62),
  toy("Lief", 440, 300, 68), toy("Surveil", 230, 280, 60), toy("Nostrdamus", 75, 380, 52),
  toy("Blobbi Island", 215, 500, 74), toy("Polaroids", 440, 510, 60), toy("Nests", 545, 690, 46), toy("Bookstr", 330, 700, 52), toy("RangerStar", 110, 690, 62),
];
const toyEdgesTall = chain(toyNodesTall);

const idea = (id: string, x: number, y: number, r: number, color: string, Icon: LucideIcon): FieldNode => ({
  id, x, y, r, color, label: id, inside: <Icon className="h-[46%] w-[46%] text-soap-ink" strokeWidth={2.25} aria-hidden="true" />,
});
const ideaNodes: FieldNode[] = [
  idea("Invoice tracker", 610, 80, 58, "#ffd234", ReceiptText),
  idea("Salon bookings", 675, 265, 60, "#19e0ea", CalendarDays),
  idea("Bird quiz", 640, 455, 58, "#a6db3c", Bird),
  idea("Potluck sign-up", 385, 490, 56, "#ff8a1f", CookingPot),
  idea("Pixel game", 360, 62, 54, "#ff4f98", Gamepad2),
  productNode("din", 130, 180, 100),
  productNode("shakespeare", 170, 420, 84),
  { id: "app", x: 415, y: 275, r: 98, color: "#ffffff", rim: true, inside: <span className="text-center font-display text-[5.4cqw] font-extrabold leading-[0.95] text-soap-ink">Your app</span> },
];
const ideaEdges: FieldEdge[] = [
  { a: "din", b: "app" }, { a: "shakespeare", b: "app" },
  ...["Invoice tracker", "Salon bookings", "Bird quiz", "Potluck sign-up", "Pixel game"].map((b) => ({ a: "app", b })),
];

/* ------------------------------------------------------------------ */
/* Out in the world                                                    */
/* ------------------------------------------------------------------ */

interface Place {
  id: string;
  photo: string;
  focus?: string;
  place: string;
  title: string;
  to: string;
}

const places: Place[] = [
  { id: "oslo", photo: "/assets/media-kit/leo-using-agora-oslo-freedom-forum-may-2026.jpg", focus: "50% 25%", place: "Oslo", title: "Powering human rights movements in 40+ countries", to: "/blog/agora-is-live" },
  { id: "caracas", photo: "/assets/media-kit/caracas-earthquake-relief-agora.webp", place: "Caracas", title: "Earthquake relief with no middlemen", to: "/blog/venezuela-earthquake-relief-bitcoin" },
  { id: "gaza", photo: "/assets/media-kit/gaza-forbes-photo.webp", place: "Gaza", title: "Bitcoin aid for families in Gaza", to: "/blog/gaza-families-bitcoin-crowdfunding-agora" },
  { id: "nairobi", photo: "/assets/media-kit/mk-with-bitcoin-babies-merchants-kenya-june-2026-agora.jpg", focus: "50% 25%", place: "Nairobi", title: "Financial sovereignty for women in Kenya", to: "/blog/bitcoin-babies-circular-economy-kenya" },
  { id: "austin", photo: "/assets/blog/building-zuka/team.jpg", place: "Austin", title: "Building alongside activists", to: "/blog/building-zuka" },
  { id: "taipei", photo: "/assets/media-kit/open-source-ai-training-taipei.webp", place: "Taipei", title: "Training in open source AI", to: "/shakespeare-community" },
];

const spotWide: Record<string, [number, number, number]> = {
  oslo: [205, 210, 185], caracas: [600, 160, 132], gaza: [985, 215, 158],
  nairobi: [990, 710, 180], austin: [585, 620, 150], taipei: [195, 740, 135],
};
const spotTall: Record<string, [number, number, number]> = {
  oslo: [165, 165, 150], caracas: [460, 260, 118], gaza: [150, 660, 125],
  nairobi: [445, 760, 142], austin: [150, 1140, 128], taipei: [455, 1230, 118],
};

function placeNodes(spots: Record<string, [number, number, number]>, titleClass = ""): FieldNode[] {
  return places.map((p) => {
    const [x, y, r] = spots[p.id];
    return {
      id: p.id, x, y, r, photo: p.photo, focus: p.focus, to: p.to,
      caption: (
        <>
          <span className="block font-display text-2xl font-extrabold leading-none text-soap-yellow lg:text-3xl">{p.place}</span>
          <span className={cn("mx-auto mt-1 block text-[0.95rem] font-semibold leading-tight sm:text-lg sm:leading-snug", titleClass)}>{p.title}</span>
        </>
      ),
    };
  });
}
const placesWide = placeNodes(spotWide);
const placesTall = placeNodes(spotTall, "max-w-[9.5em]");
/** Lines run between the bubbles without crossing a caption, so each layout has its own. */
const placeEdgesWide: FieldEdge[] = [{ a: "oslo", b: "caracas" }, { a: "caracas", b: "gaza" }, { a: "gaza", b: "austin" }, { a: "austin", b: "nairobi" }, { a: "austin", b: "taipei" }];
const placeEdgesTall: FieldEdge[] = places.slice(1).map((p, i) => ({ a: places[i].id, b: p.id }));

const press = [
  { name: "Forbes", src: "/assets/logos/press/forbes.svg", href: "https://www.forbes.com/sites/digital-assets/2026/07/16/when-the-financial-system-cant-reach-people-in-crisis-bitcoin-can/", height: "h-8" },
  { name: "TechCrunch", src: "/assets/logos/press/techcrunch.svg", href: "https://techcrunch.com/2025/07/16/jack-dorsey-pumps-10m-into-a-nonprofit-focused-on-open-source-social-media/", height: "h-6" },
  { name: "Associated Press", src: "/assets/logos/press/ap.svg", href: "https://apnews.com/press-release/pr-newswire/world-liberty-congress-launches-agora-at-oslo-freedom-forum-to-power-global-support-for-human-rights-movements-8ac37ef4848992ef07a67acb9c1ff370", height: "h-9" },
  { name: "USA Today", src: "/assets/logos/press/usatoday.svg", href: "https://www.usatoday.com/story/special/contributor-content/2026/02/01/shakespeare-ai-alex-gleasons-open-source-alternative-for-ai-web-building/88464569007/", height: "h-8" },
  { name: "Bitcoin Magazine", src: "/assets/logos/press/bitcoinmagazine.png", href: "https://bitcoinmagazine.com/conference/a-bitcoiner-must-be-on-nostr", height: "h-10" },
  { name: "Yahoo Finance", src: "/assets/logos/press/yahoofinance.svg", href: "https://finance.yahoo.com/sectors/technology/articles/soapbox-launches-ditto-customizable-social-180400117.html", height: "h-7" },
];

/* ------------------------------------------------------------------ */
/* Infrastructure                                                      */
/* ------------------------------------------------------------------ */

/** Snapshots. Update them when the sources publish new figures. */
const scale = [
  { value: 570215, label: "users on relay.mostr.pub", source: "AOS relay stats", href: "https://stats.andotherstuff.org/" },
  { value: 158187, label: "users on relay.ditto.pub", source: "AOS relay stats", href: "https://stats.andotherstuff.org/" },
  { value: 59938, label: "users bridged between networks", source: "mostr.pub", href: "https://mostr.pub/" },
  { value: 1422, label: "monthly Ditto users", source: "Ditto trends", href: "https://ditto.pub/trends" },
];

function Infrastructure() {
  return (
    <section className="overflow-hidden bg-soap-cyan text-soap-ink">
      <div className="px-5 pb-6 pt-20 sm:px-8 sm:pt-28">
        <div className="mx-auto max-w-7xl">
          <Heading title="Free public internet infrastructure" size="xl">
            <p>
              Soapbox runs the bridge between Nostr and Mastodon, plus some of the largest relays on the open network. Each car is a real event passing through our relays right now, and any app can use the road for free.
            </p>
          </Heading>
        </div>
      </div>
      <BridgeTraffic />
      <div className="bg-soap-blue px-5 pb-20 pt-10 text-white sm:px-8 sm:pb-24">
        <dl className="mx-auto grid max-w-7xl grid-cols-1 gap-x-8 gap-y-9 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {scale.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-lg font-semibold leading-snug">
                {s.label}
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="mt-1 block w-fit text-base font-medium underline underline-offset-4">{s.source}</a>
              </dt>
              <dd className="font-display text-5xl font-extrabold tabular-nums tracking-tight xl:text-6xl">{s.value.toLocaleString("en-US")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* One key                                                             */
/* ------------------------------------------------------------------ */

const keyNodes: FieldNode[] = [
  productNode("ditto", 130, 120, 82),
  productNode("din", 480, 110, 84),
  productNode("armada", 515, 420, 80),
  productNode("npanel", 110, 445, 76),
  { id: "key", x: 310, y: 275, r: 104, color: "#ffd234", label: "Your key", inside: <KeyRound className="h-1/2 w-1/2 text-soap-ink" strokeWidth={2.5} /> },
];
const keyEdges: FieldEdge[] = ["ditto", "din", "armada", "npanel"].map((id) => ({ a: "key", b: id }));

/* ------------------------------------------------------------------ */

export default function Index() {
  const posts = getFeaturedPosts().slice(0, 3);

  useSEO({
    title: "Soapbox: Taking back the internet",
    description:
      "Soapbox builds free, open source apps and tools that work together: DinOS, the AI operating system; npanel for hosting your own sites; Ditto for social media; and Armada for encrypted chat.",
    type: "website",
    image: "/assets/og/home.jpg",
    keywords:
      "soapbox, nostr, what is nostr, nostr apps, best nostr apps, nostr client, decentralized, social media, open source, dinos, npanel, ditto, armada, agora, shakespeare, fediverse, activitypub",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Soapbox",
      url: "https://soapbox.pub",
      logo: { "@type": "ImageObject", url: "https://soapbox.pub/assets/logo.svg" },
      description:
        "Soapbox builds open source, decentralized tools on the Nostr protocol: social media, fundraising, communities, and creative apps that people own.",
      sameAs: ["https://x.com/soapbox_pub", "https://github.com/soapbox-pub", "https://ditto.pub", "https://din.computer"],
    },
    additionalStructuredData: [
      { "@context": "https://schema.org", "@type": "WebSite", name: "Soapbox", url: "https://soapbox.pub" },
    ],
  });

  return (
    <Layout>
      <Hero />

      <Band id="together" className="scroll-mt-16">
        <Heading title="One network, thousands of apps">
          <p>
            Soapbox apps run on <TextLink to="/blog/nostr101">Nostr</TextLink>, an open network with no company in charge. One account signs you in to all of them, plus thousands from other developers, and your posts, themes, and sites move between them.
          </p>
        </Heading>
        <EcosystemMap className="mt-12" />
      </Band>

      <Band tone="ink"><CreateLaunchShare /></Band>

      <FourApps />

      <section className="overflow-hidden bg-soap-lime pt-20 text-soap-ink sm:pt-28">
        <div className="px-5 sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <Heading title="Infinite apps for work and play">
              <p>
                Install apps from our team and from developers all over the open network. Learn local
                wildflowers, plan events, stream music, publish a podcast, or hide a geocache.
              </p>
            </Heading>
            <Pill to="/toybox">Open the Toybox</Pill>
          </div>
        </div>
        <NetworkField width={1600} height={500} nodes={toyNodes} edges={toyEdges} lineWidth={18} activeLine="#ffd234" lively labels labelClassName="text-base" className="mt-12 hidden w-full md:block" style={{ marginBottom: "2.5rem" }} />
        <NetworkField width={600} height={800} nodes={toyNodesTall} edges={toyEdgesTall} lineWidth={14} lively labels labelClassName="text-[11px] min-[400px]:text-xs" className="mt-10 w-full md:hidden" />
        <div className="px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="mx-auto grid max-w-7xl items-center gap-x-10 gap-y-6 overflow-hidden rounded-[2rem] bg-soap-ink p-7 text-white sm:p-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div>
              <h3 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">Build your own</h3>
              <p className="mt-5 max-w-lg text-xl font-medium leading-snug">
                Describe an app and an AI agent writes the code. Build on your own computer with DinOS, or in
                any browser with Shakespeare. You own the source either way.
              </p>
              <Pills>
                <Pill to="/din" look="yellow">Build with DinOS</Pill>
                <Pill to="/shakespeare" look="line">Build with Shakespeare</Pill>
              </Pills>
            </div>
            <NetworkField width={760} height={560} nodes={ideaNodes} edges={ideaEdges} lineWidth={20} lively labels labelClassName="text-[11px] sm:text-base" className="w-full" />
          </div>
        </div>
      </section>

      <Band tone="ink" className="pb-24">
        <Heading title="Tools built for freedom">
          <p>
            Activists, journalists, censored communities, and families cut off from banks use Soapbox tools around the world.
          </p>
        </Heading>
        <NetworkField width={1200} height={1060} nodes={placesWide} edges={placeEdgesWide} line="#ffd234" lineWidth={20} className="mt-14 hidden md:block" />
        <NetworkField width={600} height={1480} nodes={placesTall} edges={placeEdgesTall} line="#ffd234" lineWidth={16} className="mt-12 md:hidden" />
        <div className="mt-14 border-t-[3px] border-white/20 pt-10">
          <h3 className="font-display text-xl font-bold">In the news</h3>
          <ul className="mt-6 flex flex-wrap items-center gap-x-12 gap-y-8">
            {press.map((p) => (
              <li key={p.name}>
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="block outline-none transition-opacity hover:opacity-70 focus-visible:ring-4 focus-visible:ring-soap-yellow">
                  <img src={p.src} alt={p.name} className={cn("w-auto brightness-0 invert", p.height)} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Infrastructure />

      <Band>
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <Heading title="Don't trust. Verify.">
              <p>
                Your account is a key that only you hold. The same key works in all Soapbox apps and across the Nostr network. Our code is public, so anyone can verify our claims. You can leave any time with all of your data.
              </p>
            </Heading>
            <Pills>
              <Pill to="https://gitlab.com/soapbox-pub">Browse the code</Pill>
              <Pill to="/blog/comparing-protocols" look="line">How Nostr works</Pill>
            </Pills>
          </div>
          <div className="rounded-[2rem] bg-soap-blue p-4 pb-10 text-white sm:p-8 sm:pb-14">
            <NetworkField width={620} height={550} nodes={keyNodes} edges={keyEdges} lineWidth={20} lively labels labelClassName="text-base sm:text-lg" />
          </div>
        </div>
      </Band>

      <Band tone="mist">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Heading title="Latest from Soapbox" />
          <Pill to="/blog" look="line">All posts</Pill>
        </div>
        <ul className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link to={`/blog/${post.slug}`} className="group block outline-none">
                <span className="block aspect-[16/9] overflow-hidden rounded-[1.75rem] border-[8px] border-white transition-colors group-hover:border-soap-yellow group-focus-visible:border-soap-yellow">
                  <img src={post.coverImage} alt="" loading="lazy" className="h-full w-full object-cover" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-bold leading-tight group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4">{post.title}</h3>
                <p className="mt-2 text-soap-ink/75">{formatDate(post.date)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Band>

      <section className="relative overflow-hidden bg-soap-violet px-5 py-24 text-white sm:px-8 sm:py-36">
        <span aria-hidden="true" className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-soap-yellow sm:h-[26rem] sm:w-[26rem]" />
        <span aria-hidden="true" className="absolute -bottom-28 right-[18%] hidden h-64 w-64 rounded-full bg-soap-pink md:block" />
        <div className="relative mx-auto max-w-7xl">
          <h2 className="max-w-4xl font-display text-6xl font-extrabold leading-[0.95] tracking-tight sm:text-8xl">Join the open internet</h2>
          <p className="mt-6 max-w-lg text-2xl font-semibold leading-snug">Create a Ditto account without an email or a phone number.</p>
          <Pills>
            <Pill to="https://ditto.pub" look="yellow">Join Ditto <ArrowRight className="h-5 w-5" aria-hidden="true" /></Pill>
            <Pill to="/armada" look="line">Try Armada</Pill>
          </Pills>
        </div>
      </section>
    </Layout>
  );
}
