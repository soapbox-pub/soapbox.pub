import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Panel, Pill, Pills, Shot, TextLink } from "@/components/site";
import { ConnectsTo } from "@/components/network/Connections";
import { MKStackPostsFeed } from "@/components/MKStackPostsFeed";
import { SupportCard } from "@/components/SupportCard";
import { Commands } from "@/components/mkstack/Commands";
import { DerbyHero } from "@/components/mkstack/DerbyHero";
import { HillClimb } from "@/components/mkstack/HillClimb";
import { KitPhone } from "@/components/mkstack/KitPhone";
import { PitStop } from "@/components/mkstack/PitStop";
import { PromptDemos } from "@/components/mkstack/PromptDemos";
import { YourSeat } from "@/components/mkstack/YourSeat";
import { useSEO } from "@/hooks/useSEO";
import { cn } from "@/lib/utils";

const SOURCE = "https://gitlab.com/soapbox-pub/mkstack";

const code = (c: string) => <code className="break-words rounded-lg bg-soap-mist px-1.5 py-0.5 font-mono text-[0.86em]">{c}</code>;

const apps = [
  { name: "Chorus", body: "Groups for activists and community organizers, with a wallet for raising money across borders.", image: "/assets/mkstack-apps/chorus-screenshot.png", alt: "Chorus, showing a grid of groups", href: "https://chorus.community/", rim: "border-soap-blue bg-soap-blue" },
  { name: "Treasures", body: "Geocaching with no company in the middle. Hide a cache, and explorers around the world can find it.", image: "/assets/mkstack-apps/treasures-screenshot.png", alt: "The Treasures geocaching site", href: "https://treasures.to/", rim: "border-soap-lime bg-soap-lime" },
  { name: "Blobbi", body: "Virtual pets that hatch, grow up, and live on your own account.", image: "/assets/mkstack-apps/blobbi-screenshot.png", alt: "Blobbi, a virtual pet on Nostr", href: "https://www.blobbi.pet/", rim: "border-soap-pink bg-soap-pink" },
];

/** The three stages, with commands that work as written. */
const stages: Array<{ title: string; color: string; name: string; lines: string[]; body: ReactNode }> = [
  {
    title: "Install the kit", color: "#ff4f98", name: "install commands",
    lines: ["npm install -g @getstacks/stacks", "stacks https://gitlab.com/soapbox-pub/mkstack.git my-app"],
    body: <>You need <TextLink to="https://nodejs.org">Node.js</TextLink> 24 or newer. The second command makes a folder named {code("my-app")}, helps you connect an AI model, and starts Dork.</>,
  },
  {
    title: "Build with Dork", color: "#19e0ea", name: "build commands",
    lines: ["cd my-app", "npm run dev", "stacks agent"],
    body: <>Keep {code("npm run dev")} running to see your app at localhost:8080. Open a second terminal for {code("stacks agent")}, and tell Dork what to build.</>,
  },
  {
    title: "Put your app online", color: "#a6db3c", name: "publish commands",
    lines: ["npm run build", "nsyte deploy ./dist"],
    body: <>The build is a folder of plain files that runs on any web host, including GitHub Pages. <TextLink to="https://nsyte.run/docs/">nsyte</TextLink> publishes the folder to Nostr, and <TextLink to="/npanel">npanel</TextLink> can serve the site on your own domain.</>,
  },
];

const providers: Array<{ name: string; href: string; body: ReactNode }> = [
  { name: "OpenRouter", href: "https://openrouter.ai/", body: <>One account for hundreds of models. Choose OpenRouter from the list, then paste a key from <TextLink to="https://openrouter.ai/settings/keys">your settings</TextLink>.</> },
  { name: "PayPerQ", href: "https://ppq.ai/", body: <>Pay for each question, with no subscription. Choose PayPerQ from the list, then paste a key from <TextLink to="https://ppq.ai/api-docs">the API page</TextLink>.</> },
  { name: "Routstr", href: "https://www.routstr.com/", body: <>Pay with Bitcoin and no account. Choose "Custom provider", enter {code("https://api.routstr.com/v1")}, and paste a Cashu token from a wallet such as <TextLink to="https://cashu.me">cashu.me</TextLink> as the key.</> },
];

/** What the template and its skills contain. The number is the Nostr spec (NIP) behind each one. */
const included: Array<{ name: string; color: string; items: Array<[string, string?]> }> = [
  { name: "Accounts", color: "#ff4f98", items: [["Sign-up and private keys", "01"], ["Browser extensions", "07"], ["Remote signers", "46"], ["Account switching"], ["Encryption", "44"]] },
  { name: "Social", color: "#7c52e0", items: [["Profiles and profile editing", "01"], ["Comments", "22"], ["Custom emoji", "30"], ["Follower and like counts", "85"], ["Endless feeds"]] },
  { name: "Money and media", color: "#ffd234", items: [["Lightning tips", "57"], ["Wallet connection", "47"], ["On-chain Bitcoin wallet"], ["File uploads", "94"], ["AI chat"]] },
  { name: "Foundations", color: "#19e0ea", items: [["Relay settings", "65"], ["Links to posts and people", "19"], ["About 50 interface components"], ["Light and dark themes"], ["iPhone and Android builds"]] },
];
/** Specs the agent can look up in Nostrbook when you ask for them. */
const lookups: Array<[string, string]> = [["Follow lists", "02"], ["Private messages", "17"], ["Reposts", "18"], ["Articles", "23"], ["Reactions", "25"], ["Public chat", "28"], ["Group chat", "29"], ["Calendars", "52"], ["Live events", "53"], ["Cashu wallets", "60"], ["Nutzaps", "61"], ["Chess", "64"]];

export default function MKStack() {
  useSEO({
    title: "MKStack - The Starter Kit for Nostr Apps | Soapbox",
    description:
      "Skip the setup and build the fun part. MKStack is a free, open source starter kit for social apps, with login, profiles, uploads, and an AI agent that builds the features you ask for.",
    type: "website",
    image: "/assets/og/mkstack.jpg",
    keywords: "mkstack, nostr app template, nostr starter kit, ai app builder, dork ai, react nostr template, build a nostr app, nostr development, soapbox",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "MKStack",
      description: "A free, open source starter kit for building Nostr apps with AI",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Cross-platform",
      url: "https://soapbox.pub/mkstack",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@type": "Organization", name: "Soapbox" },
    },
  });

  return (
    <Layout>
      <section className="overflow-hidden bg-soap-blue text-white">
        <div className="px-5 pt-10 sm:px-8 sm:pt-12">
          <div className="mx-auto grid max-w-7xl items-end gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <h1 className="text-balance font-display text-[3.4rem] font-extrabold leading-[0.95] tracking-tight sm:text-7xl sm:leading-[0.93] xl:text-[5.5rem]">MKStack skips to the fun&nbsp;part</h1>
            <div>
              <p className="max-w-xl text-pretty text-xl font-bold leading-snug sm:text-2xl sm:font-semibold sm:leading-snug">
                Got an idea for an app? Start with a kit that already has login, profiles, and uploads, plus an AI agent that builds the features you ask for.
              </p>
              <Pills className="mt-5">
                <Pill to="#start" look="yellow">Start building</Pill>
                <Pill to={SOURCE} look="white">View the source <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
              </Pills>
            </div>
          </div>
        </div>
        <div className="mt-4"><DerbyHero /></div>
      </section>

      <section className="overflow-hidden bg-soap-cyan text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto max-w-7xl">
            <Heading title="Start at the top of the hill" size="xl" className="relative z-10 lg:max-w-xl">
              <p>
                Each new social app needs the same dull parts before anyone can say hello. MKStack finished them for you, so your first day goes to the idea you're excited about.
              </p>
            </Heading>
          </div>
        </div>
        <div className="mt-6 lg:-mt-52"><HillClimb /></div>
      </section>

      <Band>
        <Heading title="Snap together a social app" size="xl">
          <p>
            Pick an idea, add parts from the kit, and use the result. The app on this phone works, so join, write a post, and tip your friends.
          </p>
        </Heading>
        <div className="mt-12"><KitPhone /></div>
      </Band>

      <Band tone="violet">
        <Heading title="Ask Dork, keep rolling" size="xl">
          <p className="text-xl font-bold sm:text-2xl">
            Dork is the AI agent in your terminal. Ask for a feature, and he reads your code, looks up how Nostr does the job, and writes the change into your app.
          </p>
        </Heading>
        <div className="mt-10"><PitStop /></div>
        <Panel tone="white" className="mt-8 text-lg leading-relaxed">
          <p>
            Already have a favorite agent? MKStack comes ready for Claude Code, OpenCode, and other coding agents. The kit includes 19 skills that teach them how to add tips, comments, uploads, and more without breaking your app.
          </p>
        </Panel>
      </Band>

      <Band tone="amber">
        <Heading title="One prompt, one working app" size="xl">
          <p>Each demo was built with MKStack from the single prompt you see here. Open one and try the result.</p>
        </Heading>
        <div className="mt-10"><PromptDemos /></div>
      </Band>

      <Band>
        <Heading title="Real apps built with MKStack" size="xl">
          <p>
            These started from the same kit. So did <TextLink to="/tools/nostrhub">NostrHub</TextLink>, the <TextLink to="https://gitlab.com/soapbox-pub/ditto-extension">Ditto Extension</TextLink>, and the desktop in <TextLink to="/din">DinOS</TextLink>.
          </p>
        </Heading>
        <ul className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-2">
          {apps.map((a, i) => (
            <li key={a.name} className={cn(i === 0 && "items-center gap-10 md:col-span-2 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]")}>
              <Shot src={a.image} alt={a.alt} className={a.rim} imgClassName="aspect-[16/10] object-cover object-top" />
              <div className={cn("mt-6", i === 0 && "lg:mt-0")}>
                <h3 className="font-display text-4xl font-extrabold leading-tight">{a.name}</h3>
                <p className="mt-2 max-w-xl text-xl leading-snug">{a.body}</p>
                <Pill to={a.href} look="line" size="sm" className="mt-5">Visit {a.name} <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Pill>
              </div>
            </li>
          ))}
        </ul>
        <Pills className="mt-14"><Pill to="https://nostrhub.io/apps?tag=mkstack">Browse more MKStack apps <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill></Pills>
      </Band>

      <Band tone="yellow" id="start" className="scroll-mt-16">
        <Heading title="From terminal to live site" size="xl">
          <p>Copy these commands into your terminal. MKStack is free, and dedicated to the public domain.</p>
        </Heading>
        <ol className="mt-14">
          {stages.map((s, i) => (
            <li key={s.title} className="relative grid grid-cols-[56px_minmax(0,1fr)] gap-x-4 pb-14 last:pb-0 sm:grid-cols-[84px_minmax(0,1fr)] sm:gap-x-8">
              {i < stages.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[22px] top-10 w-3 bg-soap-ink sm:left-[35px] sm:w-[14px]" />}
              <span aria-hidden="true" className="relative flex h-14 w-14 items-center justify-center rounded-full border-[6px] border-soap-ink font-display text-2xl font-extrabold sm:h-[84px] sm:w-[84px] sm:border-[8px] sm:text-4xl" style={{ backgroundColor: s.color }}>{i + 1}</span>
              <div className="grid min-w-0 gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
                <div className="min-w-0 pt-1.5 sm:pt-4">
                  <h3 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">{s.title}</h3>
                  <div className="mt-3 text-lg leading-relaxed [&_code]:bg-white">{s.body}</div>
                </div>
                <Commands lines={s.lines} name={s.name} className="self-start max-sm:-ml-[72px]" />
              </div>
            </li>
          ))}
        </ol>

        <Panel tone="white" className="mt-14 text-lg leading-relaxed">
          <h3 className="font-display text-3xl font-extrabold leading-tight">Choose who powers Dork</h3>
          <p className="mt-3 max-w-3xl">
            Dork asks for an AI provider the first time he runs. To add another, run {code("stacks configure")}. Anthropic, OpenAI, Moonshot, and Z.ai are on the list too.
          </p>
          <ul className="mt-7 grid gap-x-10 gap-y-7 lg:grid-cols-3">
            {providers.map((p) => (
              <li key={p.name} className="min-w-0">
                <h4 className="font-display text-2xl font-bold"><TextLink to={p.href}>{p.name}</TextLink></h4>
                <p className="mt-2">{p.body}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </Band>

      <Band tone="mist">
        <Heading title="Included in the kit">
          <p>
            Apps made with MKStack run on <TextLink to="/blog/nostr101">Nostr</TextLink>, an open network where people keep one account across thousands of apps. The numbers are NIPs, the specs that let those apps understand each other.
          </p>
        </Heading>
        <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {included.map((k) => (
            <div key={k.name}>
              <h3 className="flex items-center gap-3 font-display text-2xl font-bold"><span aria-hidden="true" className="h-6 w-6 shrink-0 rounded-full" style={{ backgroundColor: k.color }} />{k.name}</h3>
              <ul className="mt-3 text-lg leading-snug">
                {k.items.map(([name, nip]) => (
                  <li key={name} className="flex justify-between gap-3 border-b-[3px] border-white py-2.5"><span>{name}</span>{nip && <TextLink to={`https://nostrhub.io/nip/${nip}`} className="shrink-0 font-mono text-base">{nip}</TextLink>}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 max-w-4xl">
          <h3 className="font-display text-2xl font-bold">More specs your agent can look up</h3>
          <p className="mt-2 text-lg leading-relaxed">
            The kit connects your agent to <TextLink to="/tools/nostrbook">Nostrbook</TextLink>, so you can ask for any published NIP. Popular ones: {lookups.map(([name, nip], i) => <span key={nip}>{i > 0 && (i === lookups.length - 1 ? ", and " : ", ")}<span className="whitespace-nowrap">{name.toLowerCase().replace("cashu", "Cashu")} ({nip})</span></span>)}.
          </p>
        </div>
      </Band>

      <Band>
        <Heading title="Builders on MKStack">
          <p>Posts from developers and first-timers who have built with the kit, loaded live from Nostr.</p>
        </Heading>
        <div className="mt-12"><MKStackPostsFeed /></div>
      </Band>

      <ConnectsTo id="mkstack" tone="blue" />

      <section className="overflow-hidden bg-soap-lime text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto max-w-7xl">
            <Heading title="Show your friends by tonight" size="xl">
              <p>Bring the idea. The kit is built, and Dork is in the passenger seat.</p>
            </Heading>
            <Pills>
              <Pill to="#start">Start building</Pill>
              <Pill to="/blog/mkstack-tutorial" look="line">Watch the video tutorial</Pill>
            </Pills>
          </div>
        </div>
        <YourSeat />
      </section>

      <Band className="py-10 sm:py-14">
        <SupportCard />
      </Band>
    </Layout>
  );
}
