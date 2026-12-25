import { Database, KeyRound, PenLine } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Pill, Pills, StepLine, TextLink } from "@/components/site";
import { ProductDot, ProductLink } from "@/components/network/Connections";
import { EcosystemMap } from "@/components/network/EcosystemMap";
import { DoorWorlds } from "@/components/ecosystem/DoorWorlds";
import { OneDay } from "@/components/ecosystem/OneDay";
import { PostPond } from "@/components/ecosystem/PostPond";
import { YourDoor } from "@/components/ecosystem/YourDoor";
import { useSEO } from "@/hooks/useSEO";
import { products, type Layer } from "@/lib/ecosystem";
import { tools, toys } from "@/lib/showcaseApps";

const layers: Array<{ id: Layer; title: string; body: string }> = [
  { id: "apps", title: "Apps", body: "An operating system, web hosting, social media, fundraising, and group chat." },
  { id: "building", title: "Developer tools", body: "The same open source tools we use to build our own apps, for programmers and beginners." },
  { id: "underneath", title: "Infrastructure", body: "Relays, shared libraries, and the bridge to Mastodon and Bluesky." },
];

export default function Ecosystem() {
  useSEO({
    title: "The Soapbox Ecosystem: One Account for a Whole Internet",
    description:
      `Soapbox makes four main apps, ${toys.length} small ones, and ${tools.length} developer tools that share one account and one open network: DinOS, npanel, Ditto, Armada, Agora, and more. Explore the map of how they connect.`,
    type: "website",
    image: "/assets/og/ecosystem.jpg",
    keywords: "soapbox ecosystem, nostr ecosystem, one account, ditto, agora, armada, dinos, npanel, mkstack, nostrify, mostr bridge, nostr apps",
  });

  return (
    <Layout>
      <section className="overflow-hidden bg-soap-blue pt-9 text-white sm:pt-10">
        <div className="px-5 pb-8 sm:px-8">
          <div className="mx-auto grid max-w-7xl items-end gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
            <h1 className="font-display text-[3.1rem] font-extrabold leading-[0.95] tracking-tight sm:text-6xl sm:leading-[0.95] lg:text-[3.5rem] xl:text-[4.4rem]">Soapbox opens a whole internet with one key</h1>
            <div>
              <p className="max-w-xl text-pretty text-xl font-bold leading-snug">
                Make one account, then walk through any door. We build four main apps, {toys.length} small ones, and {tools.length} developer tools, and your name, friends, and posts come along.
              </p>
              <Pills className="mt-5">
                <Pill to="#map">See the map</Pill>
                <Pill to="/blog/nostr101" look="white">What is Nostr?</Pill>
              </Pills>
            </div>
          </div>
        </div>
        <DoorWorlds />
      </section>

      <Band id="map" className="scroll-mt-16">
        <Heading title="Apps that work better together" size="xl">
          <p>Build a website with Din, host your site on npanel, and share the link with friends on Ditto and Armada. Your account, your friends, and your work follow you from app to app.</p>
        </Heading>
        <EcosystemMap className="mt-12" />
      </Band>

      <section className="overflow-hidden bg-soap-pink text-soap-ink">
        <OneDay>
          <Heading title="Spend a whole day with one account" size="xl">
            <p>
              Eight apps, one garden, and zero new passwords. Drag the sun across the sky to see how each app hands your day to the next.
            </p>
          </Heading>
        </OneDay>
      </section>

      <section className="relative overflow-hidden bg-soap-cyan text-soap-ink">
        <div className="relative z-10 px-5 pb-8 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl">
          <Heading title="Post once, show up all over" size="xl">
            <p>
              Your posts belong to you, so they aren't stuck inside the app where you made them. Toss one in and watch the ripple.
            </p>
          </Heading>
        </div></div>
        <PostPond />
      </section>

      <Band tone="yellow">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <Heading title="One account for all apps" size="xl">
            <p>
              Most apps keep your account and your posts on their own computers, so nothing outside can
              use them. Ours are built on <TextLink to="/blog/nostr101" className="hover:decoration-white">Nostr</TextLink>, where your posts
              sit on public servers and carry your signature. Any app can read them, and nobody can fake
              them.
            </p>
          </Heading>
          <StepLine
            down
            steps={[
              { mark: <KeyRound className="h-8 w-8" />, color: "#ff4f98", title: "One key, one account", body: "Create one key and sign in to all Soapbox apps, plus hundreds from other developers." },
              { mark: <PenLine className="h-8 w-8" />, color: "#19e0ea", title: "Signed posts", body: "A post, a fundraiser, a playlist, or a geocache is the same kind of signed note underneath." },
              { mark: <Database className="h-8 w-8" />, color: "#a6db3c", title: "Relays store your data", body: "Relays are servers that store notes and hand them out. Anyone can run one, and you can use several." },
            ]}
          />
        </div>
      </Band>

      <Band tone="mist">
        <Heading title={`Meet all ${products.length} projects`} size="xl">
          <p>Free to use, and made by one small team. Pick a circle to look closer.</p>
        </Heading>
        <div className="mt-14 space-y-16">
          {layers.map((layer) => (
            <div key={layer.id} className="grid gap-x-12 gap-y-7 border-t-[6px] border-soap-blue pt-7 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
              <div>
                <h3 className="font-display text-4xl font-extrabold leading-none tracking-tight">{layer.title}</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed">{layer.body}</p>
              </div>
              <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
                {products.filter((p) => p.layer === layer.id).map((p) => (
                  <li key={p.id}>
                    <ProductLink product={p} className="group flex gap-4 outline-none">
                      <ProductDot product={p} size={72} rim={p.color === "#ffffff" ? "#0a8cf0" : "#ffffff"} className="transition-transform group-hover:-rotate-12 group-hover:scale-110" />
                      <span className="min-w-0">
                        <span className="block font-display text-2xl font-extrabold leading-tight group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4 group-focus-visible:underline">{p.name}</span>
                        <span className="mt-1 block text-lg leading-snug">{p.about}</span>
                      </span>
                    </ProductLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Band>

      <Band tone="ink">
        <div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-2">
          <div>
            <Heading title="Open a door of your own" size="xl">
              <p>
                Describe an app to Din, or start from MKStack. Your app joins the same open network and works with the same accounts, so your first visitors already have a key.
              </p>
            </Heading>
            <Pills>
              <Pill to="/din" look="yellow">Build with Din</Pill>
              <Pill to="/mkstack" look="line">Start from MKStack</Pill>
              <Pill to="/toolbox" look="line">All {tools.length} developer tools</Pill>
            </Pills>
          </div>
        <YourDoor />
        </div>
      </Band>
    </Layout>
  );
}
